import json
import os
from typing import Optional

_STORE_READY = False
_STORE_ENABLED = False
_PSYCOPG_IMPORT_ERROR: Optional[Exception] = None

try:
    import psycopg2  # type: ignore
except Exception as exc:  # pragma: no cover - environment dependent
    psycopg2 = None  # type: ignore
    _PSYCOPG_IMPORT_ERROR = exc


def _database_url() -> str:
    return os.getenv("DATABASE_URL", "").strip()


def init_snapshot_store() -> None:
    global _STORE_READY, _STORE_ENABLED
    if _STORE_READY:
        return
    _STORE_READY = True

    db_url = _database_url()
    if not db_url:
        print("ℹ️ snapshot_store: DATABASE_URL not set, running in memory-only mode")
        return
    if psycopg2 is None:
        print(f"⚠️ snapshot_store: psycopg2 unavailable ({_PSYCOPG_IMPORT_ERROR}), persistence disabled")
        return

    try:
        with psycopg2.connect(db_url, connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS soul_last_snapshot (
                        telegram_user_id BIGINT PRIMARY KEY,
                        last_snapshot_payload JSONB NOT NULL,
                        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                        last_level_selection INTEGER NULL
                    )
                    """
                )
        _STORE_ENABLED = True
        print("✅ snapshot_store: persistence initialized")
    except Exception as exc:
        print(f"⚠️ snapshot_store: init failed ({exc}), persistence disabled")


def load_last_snapshot(user_id: int) -> Optional[dict]:
    if not _STORE_ENABLED or not user_id:
        return None
    try:
        with psycopg2.connect(_database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT last_snapshot_payload FROM soul_last_snapshot WHERE telegram_user_id = %s",
                    (user_id,),
                )
                row = cur.fetchone()
        if not row:
            return None
        payload = row[0]
        if isinstance(payload, str):
            return json.loads(payload)
        return payload
    except Exception as exc:
        print(f"⚠️ snapshot_store: load failed for {user_id} ({exc})")
        return None


def list_snapshot_user_ids() -> list[int]:
    """Все, у кого сохранён паспорт. Нужны, чтобы кнопка мини-приложения встала в их чат."""
    if not _STORE_ENABLED:
        return []
    try:
        with psycopg2.connect(_database_url(), connect_timeout=8) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT telegram_user_id FROM soul_last_snapshot")
                rows = cur.fetchall()
    except Exception as exc:
        print(f"⚠️ snapshot_store: user id list failed ({exc})", flush=True)
        return []
    return [int(row[0]) for row in rows if row and row[0]]


def list_notification_profiles() -> list[tuple[int, str, str, str, bool | None, str]]:
    """Короткие поля для утренней рассылки, без полного текста паспорта.

    Возвращает (user_id, fio, birth_date, locale, notifications_enabled, passport_access).
    notifications_enabled is None, если человек ещё не переключал ритм.
    """
    if not _STORE_ENABLED:
        return []
    query = """
        SELECT telegram_user_id,
               COALESCE(
                   NULLIF(NULLIF(NULLIF(last_snapshot_payload->'profile'->>'fio', ''), '—'), '-'),
                   NULLIF(NULLIF(NULLIF(last_snapshot_payload->'passport_v2'->'meta'->>'full_fio', ''), '—'), '-'),
                   NULLIF(NULLIF(NULLIF(last_snapshot_payload->>'fio', ''), '—'), '-')
               ),
               COALESCE(
                   CASE WHEN last_snapshot_payload->'profile'->>'birth_date' ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{4}$'
                        THEN last_snapshot_payload->'profile'->>'birth_date' END,
                   CASE WHEN last_snapshot_payload->'passport_v2'->'meta'->>'dob' ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{4}$'
                        THEN last_snapshot_payload->'passport_v2'->'meta'->>'dob' END,
                   CASE WHEN last_snapshot_payload->>'birth_date' ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{4}$'
                        THEN last_snapshot_payload->>'birth_date' END
               ),
               lower(COALESCE(last_snapshot_payload->>'locale', '')),
               last_snapshot_payload->>'notifications_enabled',
               COALESCE(last_snapshot_payload->>'passport_access', '')
        FROM soul_last_snapshot
    """
    try:
        with psycopg2.connect(_database_url(), connect_timeout=8) as conn:
            with conn.cursor() as cur:
                cur.execute(query)
                rows = cur.fetchall()
    except Exception as exc:
        print(f"⚠️ snapshot_store: notification list failed ({exc})", flush=True)
        return []
    found = []
    for user_id, fio, birth, locale, enabled, access in rows:
        flag = None
        if enabled == "true":
            flag = True
        elif enabled == "false":
            flag = False
        found.append((int(user_id), fio or "", birth or "", locale or "", flag, access or ""))
    return found


def store_notification_preference(user_id: int, enabled: bool) -> bool:
    """Set only the switch; never rewrite a concurrently updated passport."""
    if not _STORE_ENABLED or not user_id or type(enabled) is not bool:
        return False
    try:
        with psycopg2.connect(_database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """UPDATE soul_last_snapshot
                       SET last_snapshot_payload = jsonb_set(
                           last_snapshot_payload, '{notifications_enabled}', to_jsonb(%s::boolean), true
                       ) WHERE telegram_user_id = %s""",
                    (enabled, user_id),
                )
                return cur.rowcount == 1
    except Exception:
        print("⚠️ snapshot_store: failed to save notification preference", flush=True)
        return False


def list_last_snapshots() -> list[tuple[int, dict]]:
    """Все сохранённые профили: нужны утренней рассылке после перезапуска."""
    if not _STORE_ENABLED:
        return []
    try:
        with psycopg2.connect(_database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT telegram_user_id, last_snapshot_payload FROM soul_last_snapshot"
                )
                rows = cur.fetchall()
    except Exception as exc:
        print(f"⚠️ snapshot_store: list failed ({exc})")
        return []
    found = []
    for user_id, payload in rows:
        if isinstance(payload, str):
            try:
                payload = json.loads(payload)
            except Exception:
                continue
        if isinstance(payload, dict):
            found.append((int(user_id), payload))
    return found


def claim_retention_day(day: str, locale: str = "ru") -> bool:
    """True, если утренний ритм этой версии за этот день ещё никто не отправлял."""
    locale = (locale or "ru").strip().lower()
    if locale not in ("ru", "en"):
        locale = "ru"
    if not _STORE_ENABLED or not day:
        return True
    try:
        with psycopg2.connect(_database_url(), connect_timeout=8) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS soul_retention_day (
                        day DATE NOT NULL,
                        locale TEXT NOT NULL DEFAULT 'ru',
                        sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                        PRIMARY KEY (day, locale)
                    )
                    """
                )
                cur.execute(
                    """
                    INSERT INTO soul_retention_day (day, locale)
                    VALUES (%s, %s)
                    ON CONFLICT (day, locale) DO NOTHING
                    RETURNING day
                    """,
                    (day, locale),
                )
                return cur.fetchone() is not None
    except Exception as exc:
        print(f"⚠️ snapshot_store: retention claim failed ({exc})", flush=True)
        return True


def claim_passport_issue(user_id: int) -> bool:
    """Consume the invitation once, even for simultaneous opens on two devices."""
    if not _STORE_ENABLED or not user_id:
        return False
    try:
        with psycopg2.connect(_database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """UPDATE soul_last_snapshot
                       SET last_snapshot_payload = last_snapshot_payload - 'issue_pending'
                       WHERE telegram_user_id = %s
                         AND last_snapshot_payload->'issue_pending' = 'true'::jsonb""",
                    (user_id,),
                )
                return cur.rowcount == 1
    except Exception:
        print("⚠️ snapshot_store: could not claim passport issue", flush=True)
        return False


def save_last_snapshot(user_id: int, payload: dict, last_level_selection: int | None = None) -> None:
    if not _STORE_ENABLED or not user_id or not payload:
        return
    try:
        # Seed only on INSERT. On every update the database owns this flag,
        # so a stale cached profile cannot reissue a claimed passport.
        snapshot = dict(payload)
        snapshot.pop("issue_pending", None)
        if snapshot.get("locale") == "ru" and snapshot.get("profile"):
            snapshot["issue_pending"] = True
        serialized = json.dumps(snapshot, ensure_ascii=False)
        with psycopg2.connect(_database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO soul_last_snapshot (telegram_user_id, last_snapshot_payload, updated_at, last_level_selection)
                    VALUES (%s, %s::jsonb, NOW(), %s)
                    ON CONFLICT (telegram_user_id)
                    DO UPDATE SET
                        last_snapshot_payload = (CASE
                            WHEN soul_last_snapshot.last_snapshot_payload ? 'notifications_enabled'
                            THEN jsonb_set(EXCLUDED.last_snapshot_payload, '{notifications_enabled}',
                                           soul_last_snapshot.last_snapshot_payload->'notifications_enabled', true)
                            ELSE EXCLUDED.last_snapshot_payload END - 'issue_pending')
                            || CASE WHEN soul_last_snapshot.last_snapshot_payload->'issue_pending' = 'true'::jsonb
                                    THEN '{"issue_pending":true}'::jsonb ELSE '{}'::jsonb END,
                        updated_at = NOW(),
                        last_level_selection = COALESCE(EXCLUDED.last_level_selection, soul_last_snapshot.last_level_selection)
                    """,
                    (user_id, serialized, last_level_selection),
                )
    except Exception as exc:
        print(f"⚠️ snapshot_store: save failed for {user_id} ({exc})")

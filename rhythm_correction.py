"""Date-scoped, explicitly enabled correction of an earlier daily message."""
from datetime import datetime, timedelta
import os

from app_locale import get_locale
import bot
import numerology_v2
from retention_v2 import build_daily_push
import snapshot_store


def _correction_day():
    today = datetime.now(bot.MSK).date()
    return today if os.getenv("PASSPORT_RHYTHM_CORRECTION_DATE") == today.isoformat() else None


def _claim(day, locale):
    # A separate, durable key. Do not modify the ordinary daily claim.
    if not snapshot_store._STORE_ENABLED:
        return False
    try:
        with snapshot_store.psycopg2.connect(snapshot_store._database_url(), connect_timeout=8) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO soul_retention_day (day, locale)
                    SELECT %s, %s
                    WHERE EXISTS (
                        SELECT 1 FROM soul_retention_day WHERE day = %s AND locale = %s
                    )
                    ON CONFLICT (day, locale) DO NOTHING
                    RETURNING day
                    """,
                    (day, f"{locale}-correction", day, locale),
                )
                return cur.fetchone() is not None
    except Exception:
        print("retention correction: durable claim unavailable", flush=True)
        return False


async def send_rhythm_correction(context):
    day = _correction_day()
    if day is None:
        return
    locale = get_locale()
    if not _claim(day, locale):
        print(f"retention correction: skipped date={day} locale={locale}", flush=True)
        return
    audience = bot._retention_audience()
    sent = failed = 0
    for user_id, identity, paid in audience:
        try:
            calc = numerology_v2.calculate_passport(
                identity["last"], identity["first"], identity.get("middle") or "",
                identity["day"], identity["month"], identity["year"], today=day,
            )
            if not calc.get("foundation_only"):
                failed += 1
                continue
            push = build_daily_push(calc, is_paid=paid, correction=True)
            if await bot._send_retention_message(context, user_id, push):
                sent += 1
            else:
                failed += 1
        except Exception:
            failed += 1
    print(
        f"retention correction: date={day} locale={locale} audience={len(audience)} sent={sent} failed={failed}",
        flush=True,
    )


def register_rhythm_correction(application):
    if application.job_queue is not None and _correction_day() is not None:
        application.job_queue.run_once(
            send_rhythm_correction, when=timedelta(seconds=30),
            name="retention_correction_once",
        )

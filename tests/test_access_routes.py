"""Чтение, уведомления и профиль на /webapp и /app. Боевая база не используется."""

import asyncio
import hashlib
import hmac
import json
import os
import time
from urllib.parse import urlencode

os.environ.pop("DATABASE_URL", None)
os.environ.pop("PUBLIC_WEBHOOK_URL", None)
os.environ.pop("RAILWAY_PUBLIC_DOMAIN", None)
os.environ.pop("RAILWAY_STATIC_URL", None)
for _name in ("TOKEN", "TELEGRAM_BOT_TOKEN", "TELEGRAM_TOKEN", "TG_BOT_TOKEN", "TG_TOKEN", "BOT_TOKEN_FILE"):
    os.environ.pop(_name, None)
os.environ["BOT_TOKEN"] = "123456:TESTTOKEN"
os.environ["WEBHOOK_SECRET"] = "test-webhook-secret"
os.environ.setdefault("APP_LOCALE", "ru")

import telegram
from telegram import User
from telegram.ext import Application
from telegram.request import BaseRequest


async def _noop(self, *args, **kwargs):
    return None


async def _blocked(self, *args, **kwargs):
    raise RuntimeError("telegram network blocked in local access test")


async def _init_offline(self, *args, **kwargs):
    self.bot._bot_user = User(id=1, is_bot=True, first_name="Test", username="test_bot")
    return None


BaseRequest.post = _blocked
telegram.Bot.initialize = _noop
telegram.Bot.get_me = _noop
telegram.Bot.set_webhook = _noop
telegram.Bot.set_my_commands = _noop
telegram.Bot.set_chat_menu_button = _noop
Application.initialize = _init_offline
Application.start = _noop

import server  # noqa: E402
from app_locale import get_locale  # noqa: E402
from request_guard import reset_limits  # noqa: E402

FAKE_TOKEN = "123456:TESTTOKEN"
OWNER = 424242
OTHER = 111
CALLS = []


def _loader(user_id):
    CALLS.append(("load", int(user_id)))
    return {"passport_profile": {"birth_place": "", "spiritual_name": "", "spiritual_level": ""}, "marker": "stub"}


def _notify(user_id, enabled):
    CALLS.append(("notify", int(user_id), bool(enabled)))
    return True


def _save(user_id, payload):
    CALLS.append(("save", int(user_id)))


def _track(*args, **kwargs):
    CALLS.append(("track",))


server.get_cached_webapp_payload = _loader
server.set_notifications_enabled = _notify
server.save_last_snapshot = _save
server.track_event = _track
def _close_update(coro, timeout=180.0):
    if hasattr(coro, "close"):
        coro.close()
    return None


server._run_on_loop = _close_update

ROUTES = (
    ("GET", "/data/{uid}", None),
    ("POST", "/data/{uid}/notifications", {"enabled": True}),
    ("POST", "/data/{uid}/profile", {"birth_place": "test", "spiritual_name": "test", "spiritual_level": "1"}),
)


def _sign(user_id, token=FAKE_TOKEN):
    auth_date = str(int(time.time()))
    user = json.dumps({"id": user_id, "first_name": "Test"}, separators=(",", ":"))
    pairs = {"auth_date": auth_date, "query_id": "AAE", "user": user}
    check = "\n".join(f"{key}={value}" for key, value in sorted(pairs.items()))
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
    digest = hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()
    return urlencode({**pairs, "hash": digest})


def _tamper(raw):
    return raw.replace("query_id=AAE", "query_id=BBB", 1)


GOOD = _sign(OWNER)


def _hit(client, prefix, method, path, uid, header):
    CALLS.clear()
    headers = {"X-Telegram-Init-Data": header} if header is not None else {}
    kwargs = {"headers": headers}
    body = None
    for route_method, route_path, route_body in ROUTES:
        if route_method == method and route_path == path:
            body = route_body
    if body is not None:
        kwargs["json"] = body
    response = client.open(prefix + path.format(uid=uid), method=method, **kwargs)
    touched = [item for item in CALLS if item[0] in {"load", "notify", "save"}]
    return response.status_code, response.get_json(silent=True), touched


def test_locale_is_explicit():
    assert get_locale() == os.environ["APP_LOCALE"]


def test_owner_routes_reject_before_storage():
    client = server.app.test_client()
    cases = (
        ("good", GOOD, OWNER, 200, True),
        ("missing", None, OWNER, 401, False),
        ("tampered", _tamper(GOOD), OWNER, 401, False),
        ("foreign", GOOD, OTHER, 401, False),
    )
    for prefix in ("/webapp", "/app"):
        for method, path, _body in ROUTES:
            for _name, header, uid, status, stored in cases:
                code, payload, touched = _hit(client, prefix, method, path, uid, header)
                assert code == status, (prefix, method, path, _name, code, payload)
                if status == 401:
                    assert payload == {"error": "unauthorized"}
                    assert touched == []
                else:
                    assert touched


def test_bad_init_data_is_401_not_500():
    client = server.app.test_client()
    for header in ("я" * 80, "a" * 9000, GOOD + "&auth_date=1", "%"):
        response = client.get("/webapp/data/424242", headers={"X-Telegram-Init-Data": header})
        assert response.status_code == 401
        assert response.get_json() == {"error": "unauthorized"}


def test_notification_switch_requires_boolean_and_successful_save(monkeypatch):
    client = server.app.test_client()
    path = f"/app/data/{OWNER}/notifications"
    headers = {"X-Telegram-Init-Data": GOOD}
    for bad in ({}, {"enabled": "false"}, {"enabled": 1}, [True]):
        CALLS.clear()
        assert client.post(path, headers=headers, json=bad).status_code == 400
        assert not any(c[0] == "notify" for c in CALLS)
    assert client.post(path, headers=headers, json={"enabled": False}).get_json() == {"ok": True, "enabled": False}
    monkeypatch.setattr(server, "set_notifications_enabled", lambda *_: False)
    assert client.post(path, headers=headers, json={"enabled": True}).status_code == 503


def test_webhook_rejects_without_matching_secret():
    client = server.app.test_client()
    missing = client.post("/", json={"update_id": 1})
    wrong = client.post("/", json={"update_id": 1}, headers={"X-Telegram-Bot-Api-Secret-Token": "other"})
    assert missing.status_code == 401
    assert wrong.status_code == 401
    ok = client.post("/", json={"update_id": 1}, headers={"X-Telegram-Bot-Api-Secret-Token": "test-webhook-secret"})
    assert ok.status_code == 200


def test_form_stays_open_for_different_people_behind_one_proxy():
    reset_limits()
    client = server.app.test_client()
    body = {"last": "Test", "first": "Ann", "middle": "", "d": 1, "m": 1, "y": 2000}
    codes = []
    for index in range(9):
        response = client.post(
            "/mysoulpassport/handoff",
            json=body,
            environ_base={"REMOTE_ADDR": "100.64.0.8"},
            headers={
                "X-Real-IP": f"203.0.113.{index + 1}",
                "X-Forwarded-For": "198.51.100.9",
            },
        )
        codes.append(response.status_code)
    assert codes == [200] * 9


def test_same_person_is_limited_and_forwarded_header_does_not_reset_it():
    reset_limits()
    client = server.app.test_client()
    body = {"last": "Test", "first": "Ann", "middle": "", "d": 1, "m": 1, "y": 2000}
    codes = []
    for index in range(9):
        response = client.post(
            "/mysoulpassport/handoff",
            json=body,
            environ_base={"REMOTE_ADDR": "100.64.0.8"},
            headers={
                "X-Real-IP": "203.0.113.50",
                "X-Forwarded-For": f"198.51.100.{index}",
            },
        )
        codes.append(response.status_code)
    assert codes[:8] == [200] * 8
    assert codes[8] == 429
    message = "Too many requests" if os.environ["APP_LOCALE"] == "en" else "Слишком много запросов"
    assert client.post(
        "/mysoulpassport/handoff",
        json=body,
        environ_base={"REMOTE_ADDR": "100.64.0.8"},
        headers={"X-Real-IP": "203.0.113.50"},
    ).get_json()["error"] == message


def test_missing_client_ip_does_not_block_a_small_crowd():
    reset_limits()
    client = server.app.test_client()
    body = {"last": "Test", "first": "Ann", "middle": "", "d": 1, "m": 1, "y": 2000}
    codes = []
    for index in range(9):
        response = client.post(
            "/mysoulpassport/handoff",
            json=body,
            environ_base={"REMOTE_ADDR": "100.64.0.8"},
            headers={"X-Forwarded-For": f"203.0.113.{index}"},
        )
        codes.append(response.status_code)
    assert codes == [200] * 9


def test_site_form_then_paid_pdf():
    reset_limits()
    client = server.app.test_client()
    opened = client.post(
        "/mysoulpassport/handoff",
        json={"last": "Sample", "first": "Ann", "middle": "", "d": 5, "m": 5, "y": 1995},
        headers={"X-Real-IP": "203.0.113.77"},
    )
    assert opened.status_code == 200
    code = opened.get_json()["code"]
    unpaid = client.get(f"/mysoulpassport/pdf/{code}")
    assert unpaid.status_code == 403
    from unittest.mock import patch
    promo = "test-only-promo"
    with patch.dict(os.environ, WEB_PROMO_CODE=""):
        assert client.post("/mysoulpassport/promo", json={"code": code, "promo": promo}).status_code == 400
    with patch.dict(os.environ, WEB_PROMO_CODE=promo):
        paid = client.post("/mysoulpassport/promo", json={"code": code, "promo": promo})
    assert paid.status_code == 200
    pdf = client.get(f"/mysoulpassport/pdf/{code}")
    assert pdf.status_code == 200
    assert pdf.mimetype == "application/pdf"
    assert pdf.data.startswith(b"%PDF")
    assert len(pdf.data) > 1000


def test_paid_miniapp_pdf_and_unpaid_refusal():
    client = server.app.test_client()
    previous = server.owns_full_passport

    def paid(user):
        try:
            return int(getattr(user, "id", user)) == OWNER
        except (TypeError, ValueError):
            return False

    server.owns_full_passport = paid
    try:
        query = {"fio": "Sample Ann", "date": "05.05.1995", "user_id": str(OWNER)}
        pdf = client.get("/api/miniapp/pdf", query_string=query)
        assert pdf.status_code == 200
        assert pdf.mimetype == "application/pdf"
        assert pdf.data.startswith(b"%PDF")
        denied = client.get("/api/miniapp/pdf", query_string={**query, "user_id": str(OTHER)})
        assert denied.status_code == 403
    finally:
        server.owns_full_passport = previous


def test_non_admin_payment_click_does_not_continue():
    class Query:
        data = "approve_1"
        answered = False

        async def answer(self):
            self.answered = True

    class Update:
        callback_query = Query()
        effective_user = type("User", (), {"id": 1})()

    asyncio.run(server.admin_payment_callback(Update(), None))
    assert Update.callback_query.answered is True


def test_passport_reading_mode_is_russian_and_opt_in(monkeypatch):
    from app_locale import free_ru_passport_enabled

    monkeypatch.setenv("APP_LOCALE", "ru")
    for value, expected in (("", False), ("0", False), ("typo", False), ("true", True)):
        monkeypatch.setenv("PASSPORT_FREE_RU", value)
        assert free_ru_passport_enabled() is expected
    monkeypatch.setenv("APP_LOCALE", "en")
    assert not free_ru_passport_enabled()


def test_russian_miniapp_reading_does_not_grant_pdf_or_modify_entitlements(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    monkeypatch.setattr(server, "owns_full_passport", lambda uid: uid == OWNER)
    # Exercise locked layers as well as the production foundation-only calculation tested below.
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", False)
    client = server.app.test_client()
    data = {"fio": "Тестов Тест Тестович", "date": "16.07.2000"}

    new = client.post("/api/miniapp/passport", json={**data, "user_id": OTHER}).get_json()
    assert new["free_reading"] and not new["is_paid"]
    assert new["tabs"]["passport"]["sections"]
    assert not any(section.get("locked") for section in new["tabs"]["passport"]["sections"])
    assert not new["tabs"]["passport"]["synthesis"]["locked"]
    assert new["tabs"]["pdf"]["ready"]
    assert "pay" not in new
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", True)
    free_pdf = client.post("/api/miniapp/pdf", json={**data, "user_id": OTHER})
    assert free_pdf.status_code == 200 and free_pdf.data.startswith(b"%PDF")

    existing = client.post("/api/miniapp/passport", json={**data, "user_id": OWNER}).get_json()
    assert existing["is_paid"] and existing["tabs"]["pdf"]["ready"]
    old_pdf = client.post("/api/miniapp/pdf", json={**data, "user_id": OWNER})
    assert old_pdf.status_code == 200 and old_pdf.data.startswith(b"%PDF")
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", False)
    # Flag rollback restores the old offer for new users, not for prior purchasers.
    monkeypatch.setenv("PASSPORT_FREE_RU", "0")
    monkeypatch.delenv("PASSPORT_MANUAL_CARD", raising=False)
    previous = client.post("/api/miniapp/passport", json={**data, "user_id": OTHER}).get_json()
    assert previous["pay"]["method"] == "bot"
    assert "card" not in previous["pay"]
    assert not previous["free_reading"]
    assert any(section.get("locked") for section in previous["tabs"]["passport"]["sections"])
    assert client.post("/api/miniapp/passport", json={**data, "user_id": OWNER}).get_json()["is_paid"]


def test_new_russian_user_gets_app_button_after_entering_birth_details(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    import bot

    user_id = 76508901
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    monkeypatch.setattr(bot, "user_storage", {})
    monkeypatch.setattr(bot, "results", {})
    monkeypatch.setattr(bot, "WEBAPP_PAYLOAD_CACHE", {})
    monkeypatch.setattr(bot, "load_last_snapshot", lambda uid: None)
    monkeypatch.setattr(bot, "has_practitioner_access", lambda uid: False)
    saved = {}
    monkeypatch.setattr(bot, "save_last_snapshot", lambda uid, payload: saved.update({uid: payload}))
    user = SimpleNamespace(id=user_id, username=None)
    chat = SimpleNamespace(id=user_id, send_message=AsyncMock(), send_document=AsyncMock())
    message = SimpleNamespace(text="Тестов Тест Тестович 16.07.2000", reply_text=AsyncMock())
    invoice = AsyncMock()
    ctx = SimpleNamespace(user_data={}, bot=SimpleNamespace(send_invoice=invoice))
    initial = SimpleNamespace(effective_user=user, effective_chat=chat, message=message)
    asyncio.run(bot.handle_text(initial, ctx))

    invoice.assert_not_awaited()
    message.reply_text.assert_not_awaited()
    assert chat.send_message.await_count >= 1
    args, kwargs = chat.send_message.await_args_list[0]
    assert "бесплатно" in args[0]
    assert kwargs["reply_markup"].inline_keyboard[0][0].web_app is not None
    chat.send_document.assert_awaited_once()
    sent = chat.send_document.await_args.kwargs["document"]
    assert sent.filename == "Паспорт_души.pdf"
    assert saved[user_id]["passport_access"] == "basic"  # not a paid entitlement
    assert not bot.owns_full_passport(user)


def test_old_payment_button_opens_free_app_instead_of_checkout(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    import bot

    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    monkeypatch.setattr(bot, "get_cached_webapp_payload", lambda uid: {
        "profile": {"fio": "Тестов Тест Тестович", "birth_date": "16.07.2000"},
        "passport_access": "basic",
    })
    for name in ("retention_paywall", "unlock_full_report"):
        query = SimpleNamespace(data=name, from_user=SimpleNamespace(id=OTHER, username=None),
                                answer=AsyncMock(), message=SimpleNamespace(chat_id=OTHER, reply_text=AsyncMock()))
        ctx = SimpleNamespace(user_data={}, bot=SimpleNamespace(send_message=AsyncMock(), send_invoice=AsyncMock()))
        asyncio.run(bot.main_menu_callback(SimpleNamespace(callback_query=query), ctx))
        query.message.reply_text.assert_not_awaited()
        ctx.bot.send_invoice.assert_not_awaited()
        ctx.bot.send_message.assert_awaited_once()
        assert ctx.bot.send_message.await_args.kwargs["reply_markup"].inline_keyboard[0][0].web_app

def test_passport_series_matches_codes_for_saved_profile(monkeypatch):
    client = server.app.test_client()
    monkeypatch.setenv("APP_LOCALE", "ru")
    for last, first, middle in (
        ("Тестова", "Мария", "Алексеевна"),
        ("Северцев", "Илья", "Андреевич"),
    ):
        common = {"date": "21.04.1993"}
        code = client.post("/api/codes", json={**common, "last": last, "first": first, "middle": middle})
        passport = client.post("/api/miniapp/passport", json={**common, "fio": f"{last} {first} {middle}"})
        assert code.status_code == passport.status_code == 200
        series = passport.get_json()["meta"]["personal_code"]
        assert series == code.get_json()["code"]
        assert series.replace(" ", "") == code.get_json()["code_plain"]
        assert len(series.replace(" ", "")) == 9


def test_passport_still_opens_when_personal_code_needs_fathers_name(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    client = server.app.test_client()
    passport = client.post("/api/miniapp/passport", json={"fio": "Тестова Мария", "date": "21.04.1993"})
    assert passport.status_code == 200
    assert "personal_code" not in passport.get_json()["meta"]
    code = client.post("/api/codes", json={"last": "Тестова", "first": "Мария", "date": "21.04.1993"})
    assert code.status_code == 400


def test_codes_life_stage_respects_completed_birthdays_and_period_limits():
    from datetime import date

    born = date(2000, 7, 16)
    assert server.soul_codes.current_life_stage(born, as_of=date(2000, 7, 15)) is None
    for age, expected_stage, expected_period in (
        (0, 1, 1), (8, 1, 1), (9, 1, 2), (16, 1, 2), (17, 1, 3),
        (24, 1, 3), (25, 2, 4), (26, 2, 4), (32, 2, 4), (33, 2, 5),
        (40, 2, 5), (41, 2, 6), (48, 2, 6), (49, 3, 7), (56, 3, 7),
        (57, 3, 8), (64, 3, 8), (65, 3, 9), (72, 3, 9),
    ):
        stage = server.soul_codes.current_life_stage(born, as_of=date(2000 + age, 7, 16))
        assert (stage["completed_years"], stage["stage"], stage["active_position"]) == (age, expected_stage, expected_period)
    assert server.soul_codes.current_life_stage(born, as_of=date(2025, 7, 15))["stage"] == 1
    assert server.soul_codes.current_life_stage(born, as_of=date(2049, 7, 15))["stage"] == 2
    assert server.soul_codes.current_life_stage(born, as_of=date(2073, 7, 16)) is None


def test_today_stage_reuses_codes_text_and_works_without_a_patronymic(monkeypatch):
    from datetime import date

    monkeypatch.setenv("APP_LOCALE", "ru")
    original = server.soul_codes.current_life_stage
    monkeypatch.setattr(server.soul_codes, "current_life_stage", lambda born, codes=None: original(born, codes, as_of=date(2026, 12, 16)))
    client = server.app.test_client()
    fields = {"last": "Тестова", "first": "Мария", "middle": "Алексеевна", "date": "16.07.2000"}

    response = client.post("/api/codes", json=fields)
    passport = client.post("/api/miniapp/passport", json=fields)
    assert response.status_code == passport.status_code == 200
    codes = response.get_json()
    current = passport.get_json()["tabs"]["today"]["life_stage"]
    assert current["title"] == "Созидание"
    assert current["ages"] == "25–48 лет"
    assert current["active_period"] == "25–32 года"
    assert current["completed_years"] == 26
    assert current["active_position"] == codes["current_stage"]["active_position"] == 4
    assert current["positions"] == codes["stages"][1]["positions"]
    assert current["positions"][0]["task_full"]

    fallback = client.post("/api/miniapp/passport", json={**fields, "middle": ""}).get_json()
    stage = fallback["tabs"]["today"]["life_stage"]
    assert stage["title"] == "Созидание" and stage["positions"] == []


def test_atlas_library_is_public_but_never_calculates_personal_cards(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", False)

    def unexpected_calc(*args, **kwargs):
        raise AssertionError("Public atlas must not calculate a personal profile")

    monkeypatch.setattr(server.numerology_v2, "calculate_passport", unexpected_calc)
    client = server.app.test_client()
    groups = client.get("/api/atlas/groups")
    assert groups.status_code == 200 and groups.get_json()
    search = client.get("/api/atlas/search", query_string={"q": "спина"})
    assert search.status_code == 200 and search.get_json()
    item = search.get_json()[0]
    url = f"/api/atlas/symptom/{item['id']}"
    details = client.get(url)
    assert details.status_code == 200
    data = details.get_json()
    assert data["title"] == item["title"] and data["personal_link"] is None
    assert data["disclaimer"]
    profile = {"fio": "Тестова Мария Алексеевна", "date": "21.04.1993"}
    assert client.post(url, json=profile).get_json() == data
    assert client.post("/api/atlas/personal-focus", json=profile).get_json() == []
    assert client.get("/api/atlas/symptom/unknown-test-id").status_code == 404


def test_passport_book_deep_link_is_private_and_preserves_pdf_entitlement(monkeypatch):
    from types import SimpleNamespace
    import bot as bot_module

    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    hits = []

    async def reply(text, **kwargs):
        hits.append(("reply", text))

    async def send(**kwargs):
        hits.append(("send", kwargs["chat_id"], kwargs["document"].filename))

    def packet(uid):
        hits.append(("profile", uid))
        return {"profile": {"fio": "Тестова Мария Алексеевна", "birth_date": "21.04.1993"}}

    def generate(identity):
        hits.append(("generate", identity["first"]))
        return b"%PDF-test"

    monkeypatch.setattr(bot_module, "owns_full_passport", lambda user: user.id == OWNER)
    monkeypatch.setattr(bot_module, "get_cached_webapp_payload", packet)
    monkeypatch.setattr(bot_module, "_passport_book_bytes", generate)
    context = SimpleNamespace(args=["passport_pdf"], user_data={}, bot=SimpleNamespace(send_document=send))

    def update(uid, kind, chat_id=None):
        return SimpleNamespace(
            effective_user=SimpleNamespace(id=uid),
            effective_chat=SimpleNamespace(type=kind, id=uid if chat_id is None else chat_id),
            message=SimpleNamespace(reply_text=reply),
        )

    asyncio.run(bot_module.start(update(OWNER, "group", -1500), context))
    assert hits == []
    asyncio.run(bot_module.start(update(OTHER, "private"), context))
    assert ("profile", OTHER) in hits and ("send", OTHER, "Паспорт_души.pdf") in hits
    hits.clear()
    asyncio.run(bot_module.start(update(OWNER, "private"), context))
    assert ("profile", OWNER) in hits and ("send", OWNER, "Паспорт_души.pdf") in hits
    assert ("generate", "Мария") in hits and not context.user_data


def test_passport_book_renderer_uses_current_chapters_and_portrait(monkeypatch):
    import bot as bot_module
    import soul_passport_pdf

    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", True)
    snapshots = []

    def render(person, today=None):
        snapshots.append(person)
        return b"%PDF-test"

    monkeypatch.setattr(soul_passport_pdf, "build_soul_passport_pdf_from_person", render)
    p = {"last":"Тестова","first":"Мария","middle":"Алексеевна","day":21,"month":4,"year":1993}
    assert bot_module._passport_book_bytes(p).startswith(b"%PDF-")
    assert snapshots[0]["first"] == "Мария"
    assert server.soul_codes.calculate_codes(*p.values())["code"]

def test_passport_book_bytes_render_real_pdf_without_a_network(monkeypatch):
    import bot as bot_module

    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setattr(server.numerology_v2, "FOUNDATION_ONLY", True)
    data = bot_module._passport_book_bytes(
        {"last":"Тестова","first":"Мария","middle":"Алексеевна","day":21,"month":4,"year":1993}
    )
    assert data.startswith(b"%PDF-") and len(data) > 20_000


def test_transfer_route(monkeypatch):
    reset_limits()
    client = server.app.test_client()
    monkeypatch.setenv("WEB_TRANSFER_ENABLED", "1")
    monkeypatch.delenv("WEB_TRANSFER_RUB", raising=False)
    monkeypatch.setenv("WEB_TRANSFER_DETAILS", "Demo bank")
    monkeypatch.setenv("DATABASE_URL", "unused")
    monkeypatch.setattr(server.web_transfer, "order", lambda code, amount: ("SP123", amount))
    url = "/mysoulpassport/transfer"
    monkeypatch.setenv("APP_LOCALE", "ru")
    response = client.post(url, json={"code": "0123456789ab"})
    assert response.get_json() == {"rub": 3333, "reference": "SP123", "details": "Demo bank"}
    assert response.cache_control.no_store
    for region in ("en-US", "en-GB", "en-AU"):
        monkeypatch.setenv("APP_LOCALE", region)
        assert client.post(url, json={}).status_code == 404
        assert server.office_boot_payload()["pay"] == "stars"


def test_transfer_report_admin(tmp_path, monkeypatch):
    import pytest
    from types import SimpleNamespace as NS
    from unittest.mock import AsyncMock
    import site_pass
    pg = pytest.importorskip("pgserver").get_server(tmp_path / "review")
    reset_limits()
    monkeypatch.setenv("DATABASE_URL", pg.get_uri())
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("WEB_TRANSFER_ENABLED", "1")
    monkeypatch.setenv("WEB_TRANSFER_DETAILS", "Test")
    monkeypatch.setattr(site_pass, "_STORE_READY", False)
    monkeypatch.setattr(site_pass, "_STORE_ENABLED", False)
    send = AsyncMock()
    monkeypatch.setattr(type(server.tg_app.bot), "send_message", send)
    monkeypatch.setattr(server, "_run_on_loop", lambda coro, timeout: asyncio.run(coro))
    client = server.app.test_client()
    profile = dict(first="Анна", last="Примерова", middle="", d=3, m=4, y=1990)
    code = client.post("/mysoulpassport/handoff", json=profile).get_json()["code"]
    assert client.get(f"/mysoulpassport/pdf/{code}").status_code == 403
    url = "/mysoulpassport/transfer"
    ref = client.post(url, json={"code": code}).get_json()["reference"]
    payload = dict(reference=ref, code=code, source="threads")
    assert client.post(url+"/report", json=dict(payload,code="000000000000")).status_code == 409
    for _ in range(2):
        assert client.post(url+"/report", json=payload).get_json()["status"] == "pending"
    send.assert_awaited_once()
    msg = send.await_args.kwargs
    assert msg["chat_id"] == server.ADMIN_ID and ref in msg["text"] and "Threads" in msg["text"]
    assert code not in msg["text"]
    button = msg["reply_markup"].inline_keyboard[0][0].callback_data
    review = server.transfer_review.handler(server.ADMIN_ID)
    q = NS(from_user=NS(id=1), message=NS(chat=NS(id=server.ADMIN_ID)),
           data=button.replace("check","yes"), answer=AsyncMock(),
           edit_message_reply_markup=AsyncMock(), edit_message_text=AsyncMock())
    def click():
        asyncio.run(review(NS(callback_query=q), None))
    click()
    assert not site_pass.load_site_pass(code)["paid"]
    q.from_user.id = server.ADMIN_ID
    q.data = button
    click()
    assert not site_pass.load_site_pass(code)["paid"]
    q.data = q.edit_message_reply_markup.await_args.kwargs["reply_markup"].inline_keyboard[0][0].callback_data
    click()
    assert site_pass.load_site_pass(code)["paid"]
    assert client.get(f"/mysoulpassport/access/{code}").get_json()["paid"]
    assert client.get(f"/mysoulpassport/pdf/{code}").data.startswith(b"%PDF")
    assert server.transfer_review.decide(button.split(":")[-1], True) is None
    assert client.post(url+"/report", json=payload).status_code == 409

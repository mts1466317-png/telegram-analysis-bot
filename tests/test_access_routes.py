"""Чтение, уведомления и профиль на /webapp и /app. Боевая база не используется."""

import asyncio
import hashlib
import hmac
import json
import os
import re
import time
from urllib.parse import urlencode

import pytest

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
import drevo_library  # noqa: E402
from app_locale import get_locale  # noqa: E402
from foundation import PLANETS  # noqa: E402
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
    promo = "egor" if os.environ["APP_LOCALE"] == "en" else "егор"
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


def test_social_task_is_expanded_only_in_russian_app(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    client = server.app.test_client()
    data = {"last": "Тестов", "first": "Иван", "middle": "Петрович", "d": 11, "m": 2, "y": 2000}
    app = client.post("/api/miniapp/passport", json=data).get_json()
    web = client.post("/mysoulpassport/narrative", json=data).get_json()["reading"]
    mobile = app["tabs"]["passport"]["sections"][7]["cards"][0]
    assert "planet" not in mobile
    assert mobile["social_topics"][0] == ["task", "Преодолевать препятствия и защищать"]
    assert len(mobile["social_topics"]) == 9
    assert "social_topics" not in web["tabs"]["passport"]["sections"][7]["cards"][0]


def test_combined_example_is_not_sent_to_the_app(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    client = server.app.test_client()
    data = {"fio": "Тестов Иван Петрович", "date": "11.02.2000", "preview_integration": True}
    response = client.post("/api/miniapp/passport", json=data).get_json()
    card = response["tabs"]["passport"]["sections"][8]["cards"][0]
    assert len(card["task_topics"]) == 10
    assert "integration" not in card
    assert "Как связаны ваши три задачи" not in json.dumps(response, ensure_ascii=False)


@pytest.mark.parametrize("day, themes", [
    (1, ("первопроходц", "достоинств", "авторств", "ответственност")),
    (2, ("приняти", "забот", "помощ", "коллег")),
    (3, ("мужеств", "защищ", "инициатив")),
    (4, ("ясно мыслить", "инструкци", "письме")),
    (5, ("мудрост", "щедрост", "организаци", "примером", "наставничеств")),
    (6, ("чувство меры", "красот", "разборчивост")),
    (7, ("терпен", "стойкост", "дисциплин", "мастерств")),
    (8, ("свободу мысли", "страшно", "замен", "провер")),
    (9, ("сострадан", "вдохновен", "веру и смысл", "духовн")),
])
def test_life_task_development_in_russian_app(monkeypatch, day, themes):
    # В сентябре 1998 сумма цифр месяца и года равна 36. Дни с 1 по 9 дают все девять задач.
    monkeypatch.setenv("APP_LOCALE", "ru")
    client = server.app.test_client()
    data = {"fio": "Тестов Иван Петрович", "date": f"{day:02d}.09.1998"}
    response = client.post("/api/miniapp/passport", json=data).get_json()
    section = response["tabs"]["passport"]["sections"][3]
    assert section["id"] == "drevo_4"
    assert "приобрести в этом воплощении" in section["toc_description"]
    assert "в течение всей жизни" in section["lead"]
    card, = section["cards"]
    keys = [key for key, label in card["task_topics"] if label.strip()]
    assert keys == ["task", "qualities", "purpose", "starting_point", "manifestation",
                    "harmony", "risks", "practice", "progress"]
    assert all(card[key].strip() for key in keys)
    examples = card["manifestation"].split("\n\n")
    assert len(examples) == 4 and all(" — " in text for text in examples)
    assert len(card["week_steps"]) == len(set(card["week_steps"])) == 3
    assert all(step.strip() for step in card["week_steps"])
    assert card["reflection"].endswith("?")
    text = json.dumps(section, ensure_ascii=False).lower()
    assert all(theme in text for theme in themes)
    assert "planet" not in card
    assert all(not re.search(rf"\b{planet.lower()}\b", text) for planet in PLANETS.values())


def test_life_task_preserves_shared_narrative_and_other_sections(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    calc, original = server.build_user_narrative("Тестов", "Иван", "Петрович", 16, 7, 2000)
    saved = json.dumps(original, ensure_ascii=False)
    api = server.miniapp_api_v2
    mobile = api.build_miniapp_payload(original, free_reading=True)
    api.apply_miniapp_life_task(mobile, calc["life_task"])
    assert json.dumps(original, ensure_ascii=False) == saved
    common = api.build_miniapp_payload(original, free_reading=True)
    sections = common["tabs"]["passport"]["sections"]
    changed = mobile["tabs"]["passport"]["sections"]
    assert "week_steps" not in sections[3]["cards"][0]
    assert "week_steps" in changed[3]["cards"][0]
    assert sections[:3] + sections[4:] == changed[:3] + changed[4:]
    data = {"last": "Тестов", "first": "Иван", "middle": "Петрович", "d": 16, "m": 7, "y": 2000}
    web = server.app.test_client().post("/mysoulpassport/narrative", json=data).get_json()["reading"]
    assert "week_steps" not in web["tabs"]["passport"]["sections"][3]["cards"][0]


@pytest.mark.parametrize("day, themes", [
    (7, ("цельность", "духовная гордыня", "совест", "без свидетелей")),
    (8, ("милосерди", "обряд памяти", "взаимност", "усталост")),
    (9, ("рыцарство духа", "справедливост", "защит", "достоинств")),
    (1, ("знани", "опыт", "раскаяни", "возмещу расходы", "простить")),
    (2, ("вера", "наставничество", "фанатизм", "личный пример", "совету")),
    (3, ("любовь", "красот", "границ", "песн", "творчеств")),
    (4, ("дисциплина духа", "самопознани", "высшее я", "совест", "вину")),
    (5, ("пробуждени", "озарени", "семи дней", "свобод")),
    (6, ("чуткост", "сострадани", "догадк", "знака", "пожелание добра")),
])
def test_spiritual_development_in_russian_app(monkeypatch, day, themes):
    monkeypatch.setenv("APP_LOCALE", "ru")
    data = {"fio": "Тестов Иван Петрович", "date": f"{day:02d}.09.1998"}
    response = server.app.test_client().post("/api/miniapp/passport", json=data).get_json()
    section = response["tabs"]["passport"]["sections"][8]
    assert section["id"] == "drevo_9" and not section["locked"]
    assert "развивать и гармонизировать" in section["lead"]
    assert "развивать и гармонизировать" in section["toc_description"]
    card, = section["cards"]
    keys = [key for key, label in card["task_topics"] if label.strip()]
    assert keys == ["task", "qualities", "balance", "starting_point", "harmony",
                    "manifestation", "risks", "practice", "progress", "questions"]
    # Уже открытые версии приложения разбивают каждую тему на абзацы как строку.
    assert all(card[key].strip() for key in keys)
    examples = card["manifestation"].split("\n\n")
    assert len(examples) == 4
    assert len({s.split(" — ", 1)[0] for s in examples if " — " in s}) == 4
    questions = card["questions"].split("\n\n")
    assert len(questions) == 3
    assert all(q.startswith(f"{i}. ") and q.endswith("?") for i, q in enumerate(questions, 1))
    text = json.dumps(section, ensure_ascii=False).lower()
    assert all(theme in text for theme in themes)
    assert "integration" not in card and "planet" not in card
    assert all(not re.search(rf"\b{planet.lower()}\b", text) for planet in PLANETS.values())


@pytest.mark.parametrize("day", range(1, 10))
@pytest.mark.parametrize("social", range(1, 10))
def test_spiritual_app_text_matches_calculation(monkeypatch, day, social):
    monkeypatch.setenv("APP_LOCALE", "ru")
    # Фамилия З добавляет 9, месяц и год добавляют 36. Отчество отсутствует.
    data = {"last": "З", "first": "АБВГДЕЁЖЗ"[social - 1], "middle": "", "d": day, "m": 9, "y": 1998}
    section = server._miniapp_passport(data)["tabs"]["passport"]["sections"][8]
    expected = (day + social - 1) % 9 + 1
    source = server.miniapp_api_v2._app_tasks_ru("spiritual_tasks_app_ru.json")[str(expected)]
    card, = section["cards"]
    assert card["task_topics"][0] == ("task", source["heading"])
    assert all(card[k] == source[k] for k, _ in card["task_topics"])


def test_spiritual_app_text_is_isolated(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    api = server.miniapp_api_v2
    calc, original = server.build_user_narrative("Тестов", "Иван", "Петрович", 29, 2, 2000)
    saved = json.dumps(original, ensure_ascii=False)
    mobile = api.build_miniapp_payload(original, free_reading=True)
    before = api.build_miniapp_payload(original, free_reading=True)
    for missing in (None, 0, 10):
        api.apply_miniapp_spiritual_task(mobile, missing)
        assert mobile == before
    sections = mobile["tabs"]["passport"]["sections"]
    sections[8]["locked"] = True
    api.apply_miniapp_spiritual_task(mobile, calc["spiritual_task"])
    sections[8]["locked"] = False
    assert mobile == before
    api.apply_miniapp_spiritual_task(mobile, calc["spiritual_task"])
    assert json.dumps(original, ensure_ascii=False) == saved
    assert "balance" in sections[8]["cards"][0]
    assert "balance" not in before["tabs"]["passport"]["sections"][8]["cards"][0]
    assert sections[:8] == before["tabs"]["passport"]["sections"][:8]
    data = {"last": "Тестов", "first": "Иван", "middle": "Петрович", "d": 29, "m": 2, "y": 2000}
    web = server.app.test_client().post("/mysoulpassport/narrative", json=data).get_json()["reading"]
    assert "task_topics" not in web["tabs"]["passport"]["sections"][8]["cards"][0]


@pytest.mark.parametrize("month", range(1, 13))
@pytest.mark.parametrize("middle, program", [
    ("Денисович", 1), ("Иванович", 2), ("Олегович", 3),
    ("Антонович", 4), ("Фёдорович", 5), ("Степанович", 6),
    ("Петрович", 7), ("Андреевич", 8), ("Григорьевич", 9), ("", None),
])
def test_family_chapters_keep_independent_sources(monkeypatch, month, middle, program):
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    data = {"last": "Тестов", "first": "Иван", "middle": middle, "d": 16, "m": month, "y": 2000}
    passport = server._miniapp_passport(data)
    assert passport["meta"].get("patronymic_missing", False) is (program is None)
    sections = passport["tabs"]["passport"]["sections"]
    # Группировка в оглавлении не должна менять порядок расчётов и глав в API.
    assert [s["id"] for s in sections] == [f"drevo_{i}" for i in range(1, 10)]
    assert [s["title"] for s in sections[4:7]] == [
        "Вибрация родового эгрегора", "Энергетика Высшего Я", "Родовая программа",
    ]
    # Авторские описания одинаковы для всех вариантов, в том числе без отчества.
    assert sections[4]["lead"] == (
        "Настрой на вибрации родового эгрегора помогает в достижении жизненных задач воплощённого духа."
    )
    assert sections[6]["lead"] == (
        "Задача рода, выполнение которой будет возмещением энергозатрат на воплощение через родовой эгрегор. "
        "Это даёт усиление энергии для выполнения задачи духа и увеличивает жизненную силу и естественную "
        "защиту от негатива других людей."
    )
    for chapter in (sections[4], sections[6]):
        assert chapter.get("toc_description", chapter["lead"]) == chapter["lead"]
    # Эгрегор = свёртка суммы букв фамилии. Тестов: 2+6+1+2+7+3 = 21 → 3.
    number = 3
    source = server.miniapp_api_v2._app_tasks_ru("egregor_app_ru.json")[str(number)]
    card, = sections[4]["cards"]
    assert card["task_topics"][0] == ("task", source["heading"])
    assert all(card[key] == source[key] for key, _ in card["task_topics"])
    program_card, = sections[6]["cards"]
    if program is None:
        assert program_card["manifestation"] == "Недостаточно данных."
        assert not program_card["risks"] and not program_card["recommendations"]
    else:
        expected = drevo_library.block("ancestral_program", program)
        assert all(program_card[key] == value for key, value in expected.items())


@pytest.mark.parametrize("month", range(1, 10))
def test_egregor_reading_in_russian_app(monkeypatch, month):
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    # Тестов → 3, глава Марса: те же темы при любом месяце.
    themes = ("защит", "девять дыханий", "безопасн")
    data = {"fio": "Тестов Иван Петрович", "date": f"16.{month:02d}.2000"}
    response = server.app.test_client().post("/api/miniapp/passport", json=data).get_json()
    section = response["tabs"]["passport"]["sections"][4]
    assert section["lead"] == drevo_library.BY_KEY["egregor"]["lead"]
    assert "фамилии" not in section["definition"]
    assert "общее энергетическое поле" in section["definition"]
    physical = response["tabs"]["passport"]["sections"][0]
    astral = response["tabs"]["passport"]["sections"][1]
    assert "definition" not in physical
    assert "definition" not in astral
    passport_text = json.dumps(response["tabs"]["passport"], ensure_ascii=False)
    assert "считается по дню рождения" not in passport_text
    assert "считается по месяцу рождения" not in passport_text
    assert "Как считается" not in passport_text
    card, = section["cards"]
    keys = [key for key, label in card["task_topics"] if label.strip()]
    assert keys == ["task", "resources", "family", "manifestation", "conditions", "tuning",
                    "situations", "risks", "practice", "progress", "questions"]
    assert all(card[key].strip() for key in keys)
    assert all(card[key].strip() for key in ("intro_note", "goal", "action_title", "action",
                                              "recommendations_title", "recommendations", "reflection"))
    assert card["reflection"].endswith("?")
    assert section["toc_description"] == section["lead"]
    assert card["task_topics"][0][1] != section["lead"]
    questions = card["questions"].split("\n\n")
    assert len(set(questions)) == len(questions) == 4
    assert all(q.endswith("?") and not q[0].isdigit() for q in questions)
    text = json.dumps(section, ensure_ascii=False).lower()
    assert all(theme in text for theme in themes)
    assert "planet" not in card and "integration" not in card
    assert all(not re.search(rf"\b{planet.lower()}\b", text) for planet in PLANETS.values())


def test_egregor_app_text_is_isolated(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    api = server.miniapp_api_v2
    calc, original = server.build_user_narrative("Тестов", "Иван", "Петрович", 29, 2, 2000)
    saved = json.dumps(original, ensure_ascii=False)
    mobile = api.build_miniapp_payload(original, free_reading=True)
    before = api.build_miniapp_payload(original, free_reading=True)
    for missing in (None, 0, 10):
        api.apply_miniapp_egregor(mobile, missing)
        assert mobile == before
    sections = mobile["tabs"]["passport"]["sections"]
    sections[4]["locked"] = True
    api.apply_miniapp_egregor(mobile, calc["egregor"])
    sections[4]["locked"] = False
    assert mobile == before
    api.apply_miniapp_egregor(mobile, calc["egregor"])
    assert json.dumps(original, ensure_ascii=False) == saved
    common = before["tabs"]["passport"]["sections"]
    assert "tuning" in sections[4]["cards"][0] and "tuning" not in common[4]["cards"][0]
    assert sections[:4] + sections[5:] == common[:4] + common[5:]
    data = {"last": "Тестов", "first": "Иван", "middle": "Петрович", "d": 29, "m": 2, "y": 2000}
    web = server.app.test_client().post("/mysoulpassport/narrative", json=data).get_json()["reading"]
    assert "task_topics" not in web["tabs"]["passport"]["sections"][4]["cards"][0]

@pytest.mark.parametrize("prefix", ["/webapp", "/app"])
def test_issue_only_for_signed_owner_once(monkeypatch, prefix):
    pending = {OWNER: True}
    monkeypatch.setattr(server, "claim_passport_issue", lambda uid: pending.pop(uid, False))
    path = f"{prefix}/data/{OWNER}/issue"
    with server.app.test_client() as client:
        for signature in ("", _sign(OTHER), _tamper(GOOD)):
            assert client.post(path, headers={"X-Telegram-Init-Data": signature}).status_code == 401
        for expected in (True, False):
            response = client.post(path, headers={"X-Telegram-Init-Data": _sign(OWNER)})
            assert response.get_json() == {"first": expected}


def test_private_ceremony_command(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    monkeypatch.setattr(server, "ADMIN_ID", OWNER)
    monkeypatch.setattr(server, "is_en", lambda: False)
    handler = next(h for h in server.tg_app.handlers[0] if "ceremony" in getattr(h, "commands", ()))
    reply = AsyncMock()
    for uid, chat in [(OTHER, "private"), (OWNER, "group"), (OWNER, "private")]:
        update = SimpleNamespace(effective_user=SimpleNamespace(id=uid), effective_chat=SimpleNamespace(type=chat),
                                 message=SimpleNamespace(reply_text=reply))
        asyncio.run(handler.callback(update, None))
        if uid != OWNER or chat != "private":
            reply.assert_not_awaited()
    reply.assert_awaited_once()
    button = reply.await_args.kwargs["reply_markup"].inline_keyboard[0][0]
    assert button.web_app.url == f"{server.MINI_APP_URL}?view=folio&ceremony=preview"


@pytest.mark.parametrize("prefix", ["/webapp", "/app"])
def test_ceremony_preview_is_private_and_never_claims_issue(monkeypatch, prefix):
    monkeypatch.setattr(server, "ADMIN_ID", OWNER)
    monkeypatch.setattr(server, "is_en", lambda: False)
    monkeypatch.setattr(server, "claim_passport_issue", lambda uid: pytest.fail("preview consumed issuance"))
    with server.app.test_client() as client:
        for uid, signer, status in [(OTHER, OTHER, 403), (OWNER, OTHER, 401), (OWNER, OWNER, 200), (OWNER, OWNER, 200)]:
            response = client.post(f"{prefix}/data/{uid}/issue?preview=1",
                                   headers={"X-Telegram-Init-Data": _sign(signer)})
            assert response.status_code == status
            if status == 200:
                assert response.get_json() == {"preview": True}


def test_diary_reminder_requires_owner_and_explicit_opt_in(monkeypatch):
    state = {}
    def preference(uid, enabled):
        if enabled is not None:
            state[uid] = enabled
        return state.get(uid, False)
    monkeypatch.setattr(server.diary_reminders, 'preference', preference)
    monkeypatch.setattr(server, 'is_en', lambda: False)
    with server.app.test_client() as client:
        path = f'/webapp/data/{OWNER}/diary-reminder'
        headers = {"X-Telegram-Init-Data": _sign(OWNER)}
        assert client.get(path, headers=headers).get_json() == {'enabled':False}
        assert client.post(path, headers={"X-Telegram-Init-Data": _sign(OTHER)}, json={'enabled':True}).status_code == 401
        assert client.post(path, headers=headers, json={'enabled':1}).status_code == 400
        assert state == {}
        for flag in (True, False):
            assert client.post(path, headers=headers, json={'enabled':flag}).get_json() == {'enabled':flag}
            assert client.get(path, headers=headers).get_json() == {'enabled':flag}


def test_diary_reminder_rechecks_subscriptions(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    def query(sql, args):
        if 'SELECT' in sql:
            return [(OWNER,), (OTHER,)]
        return [(OWNER,)] if args[1] == OWNER else []
    monkeypatch.setattr(server.diary_reminders, '_query', query)
    send = AsyncMock()
    ctx = SimpleNamespace(job=SimpleNamespace(data='https://example.org/webapp?tab=today&diary=1'),
                          bot=SimpleNamespace(send_message=send))
    asyncio.run(server.diary_reminders.evening(ctx))
    send.assert_awaited_once()
    buttons = send.await_args.kwargs['reply_markup'].inline_keyboard
    assert buttons[0][0].web_app.url == ctx.job.data
    assert buttons[1][0].web_app.url == ctx.job.data + '&gratitude=1'
    assert send.await_args.kwargs['chat_id'] == OWNER


def test_diary_return_private_opt_in(monkeypatch):
    calls = []
    monkeypatch.setattr(server, 'is_en', lambda: False)
    monkeypatch.setattr(server.diary_reminders, 'schedule_return', lambda *args: calls.append(args) or 123)
    with server.app.test_client() as client:
        url = f'/webapp/data/{OWNER}/diary-return'
        headers = {"X-Telegram-Init-Data": _sign(OWNER)}
        data = {'ticket': 'af'*16, 'delay': 'hour'}
        assert client.post(url, headers={"X-Telegram-Init-Data": _sign(OTHER)}, json=data).status_code == 401
        for extra in [{'delay': 'soon'}, {'ticket': 'invalid'}, {'note': 'private'}]:
            assert client.post(url, headers=headers, json={**data, **extra}).status_code == 400
        assert not calls
        assert client.post(url, headers=headers, json=data).get_json() == {'due': 123}
        assert calls == [(OWNER, 'af'*16, 'hour')]


def test_diary_return_delivery(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    def query(sql, args=()):
        if 'SELECT' in sql:
            return [(OWNER, 'a'*32), (OTHER, 'b'*32), (1, 'c'*32)]
        return [(True,)] if args[0] == OWNER else [(False,)] if args[0] == OTHER else []
    monkeypatch.setattr(server.diary_reminders, '_query', query)
    send = AsyncMock()
    ctx = SimpleNamespace(job=SimpleNamespace(data='https://example.org/webapp?diary=1'),
                          bot=SimpleNamespace(send_message=send))
    asyncio.run(server.diary_reminders.send_returns(ctx))
    send.assert_awaited_once()
    kwargs = send.await_args.kwargs
    assert kwargs['chat_id'] == OWNER
    assert kwargs['reply_markup'].inline_keyboard[0][0].web_app.url.endswith('&revisit='+'a'*32)
    assert 'a'*32 not in kwargs['text']

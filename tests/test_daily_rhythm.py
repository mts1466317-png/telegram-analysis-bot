import asyncio
import html
from datetime import date, datetime
from types import SimpleNamespace

import pytest
import bot
import content_v2
import numerology_v2
import retention_v2
from miniapp_en import TEXT_EN


@pytest.mark.parametrize("locale", ["ru", "en"])
def test_push_uses_the_same_focus_as_today(monkeypatch, locale):
    monkeypatch.setenv("APP_LOCALE", locale)
    calc = numerology_v2.calculate_passport("Test", "Ada", "", 1, 4, 1990, today=date(2026, 12, 17))
    card = next(c for c in content_v2.foundation_today_cards(calc) if c["horizon"] == "Личный день")
    expected = TEXT_EN.get(card["focus"], card["focus"]) if locale == "en" else card["focus"]
    for paid in (True, False):
        push = retention_v2.build_daily_push(calc, is_paid=paid)
        assert html.escape(expected) in push["text"]
        assert "17.12.2026" in push["text"]
        assert push["cta"]["action"] == "open_today"


def test_only_durable_opt_in_gets_one_telegram_message(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    class FrozenDate(datetime):
        @classmethod
        def now(cls, tz=None):
            return cls(2026, 12, 1, 9, 0, tzinfo=bot.MSK).astimezone(tz)

    monkeypatch.setattr(bot, "datetime", FrozenDate)
    monkeypatch.setattr(bot, "_retention_sent_days", set())
    monkeypatch.setattr(bot, "claim_retention_day", lambda *_: True)
    monkeypatch.setattr(bot, "_retention_paid", lambda *_: False)
    monkeypatch.setattr(bot, "list_notification_profiles", lambda: [
        (1, "Test Ada", "01.12.1990", "ru", True, "basic"),
        (2, "Test Ada", "08.05.1990", "ru", False, "basic"),
        (3, "Test Ada", "08.05.1990", "ru", None, "basic"),
        (4, "Test Ada", "08.05.1990", "en", True, "basic"),
        (5, "Test Ada", "invalid", "ru", True, "basic"),
    ])
    monkeypatch.setattr(bot, "user_storage", {2: {"notifications_enabled": True}})
    sent = []

    async def send_message(**params):
        sent.append(params)

    context = SimpleNamespace(bot=SimpleNamespace(send_message=send_message))
    asyncio.run(bot.send_retention_pushes(context))
    asyncio.run(bot.send_retention_pushes(context))
    assert [message["chat_id"] for message in sent] == [1]
    assert "01.12.2026" in sent[0]["text"]
    assert "tab=today" in sent[0]["reply_markup"].inline_keyboard[0][0].web_app.url


def test_correction_once_opt_in_and_never_tomorrow(monkeypatch):
    from unittest.mock import AsyncMock
    import rhythm_correction as correction

    class FrozenDate(datetime):
        day_of_month = 16

        @classmethod
        def now(cls, tz=None):
            return cls(2026, 12, cls.day_of_month, 16, 0, tzinfo=bot.MSK).astimezone(tz)

    monkeypatch.setattr(correction, "datetime", FrozenDate)
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_RHYTHM_CORRECTION_DATE", "2026-12-16")
    monkeypatch.setattr(bot, "_retention_paid", lambda *_: False)
    monkeypatch.setattr(bot, "list_notification_profiles", lambda: [
        (1, "Test Ada", "01.12.1990", "ru", True, "basic"),
        (2, "Test Ada", "01.12.1990", "ru", False, "basic"),
        (3, "Test Ada", "01.12.1990", "ru", None, "basic"),
        (4, "Test Ada", "01.12.1990", "en", True, "basic"),
    ])
    claimed = set()
    def claim(day, locale):
        key = (day, locale)
        if key in claimed:
            return False
        claimed.add(key)
        return True
    monkeypatch.setattr(correction, "_claim", claim)
    send = AsyncMock(return_value=True)
    monkeypatch.setattr(bot, "_send_retention_message", send)
    context = object()
    asyncio.run(correction.send_rhythm_correction(context))
    asyncio.run(correction.send_rhythm_correction(context))
    FrozenDate.day_of_month = 17
    asyncio.run(correction.send_rhythm_correction(context))
    send.assert_awaited_once()
    _, uid, msg = send.await_args.args
    assert uid == 1
    assert "16.12.2026" in msg["text"] and "Доброе утро" not in msg["text"]
    assert msg["cta"]["action"] == "open_today"

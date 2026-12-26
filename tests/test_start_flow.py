"""Regression coverage for the Telegram /start entry point (no network/storage)."""
import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
import bot


@pytest.fixture
def flow(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    monkeypatch.setenv("PASSPORT_FREE_RU", "1")
    monkeypatch.setattr(bot, "track_event", Mock())
    monkeypatch.setattr(bot, "get_practitioner_subscription_state", lambda _: "none")
    monkeypatch.setattr(bot, "has_practitioner_access", lambda _: False)
    monkeypatch.setattr(bot, "USER_JOURNEY_STATE", {})
    monkeypatch.setattr(bot, "user_storage", {})
    monkeypatch.setattr(bot, "WEBAPP_PAYLOAD_CACHE", {})
    monkeypatch.setattr(bot, "get_cached_webapp_payload", lambda _: {})
    monkeypatch.setattr(bot, "save_last_snapshot", Mock())
    monkeypatch.setattr(bot, "send_mini_app_offer", AsyncMock())
    monkeypatch.setattr(bot, "send_pdf_report", AsyncMock(return_value=True))
    update = SimpleNamespace(
        effective_user=SimpleNamespace(id=987654321, username="synthetic"),
        effective_chat=SimpleNamespace(id=987654321, type="private", send_message=AsyncMock()),
        message=SimpleNamespace(text="/start", reply_text=AsyncMock()),
    )
    context = SimpleNamespace(args=[], user_data={}, bot=SimpleNamespace(username="test_bot"))
    return update, context


def _callbacks(markup):
    return [button.callback_data for row in markup.inline_keyboard for button in row]


@pytest.mark.parametrize("prior_step", [None, "compat_partner", "brand_line"])
def test_ru_start_first_message_is_input(flow, prior_step):
    update, context = flow
    context.user_data.update(step=prior_step, unrelated="preserved")
    asyncio.run(bot.start(update, context))
    update.message.reply_text.assert_awaited_once()
    args, kwargs = update.message.reply_text.await_args
    assert args[0] == bot.build_birth_input_prompt()
    assert _callbacks(kwargs["reply_markup"]) == ["compat_start", "brand_start", "practitioner_entry"]
    assert context.user_data == {"step": "fio_birth_line", "unrelated": "preserved"}
    assert bot.USER_JOURNEY_STATE[update.effective_user.id]["next_step"] == "fio_birth_line"


def test_text_start_and_following_input(flow):
    update, context = flow
    update.message.text = "Старт"
    asyncio.run(bot.handle_text(update, context))
    assert update.message.reply_text.await_count == 1
    assert context.user_data["step"] == "fio_birth_line"
    update.message.reply_text.reset_mock()
    update.message.text = "Иванов Иван Иванович 12.05.1991"
    asyncio.run(bot.handle_text(update, context))
    bot.send_mini_app_offer.assert_awaited_once()
    bot.send_pdf_report.assert_awaited_once()
    bot.save_last_snapshot.assert_called_once()
    assert context.user_data["step"] is None
    assert bot.user_storage[update.effective_user.id]["fio"] == "Иванов Иван Иванович"


def test_invalid_input_still_prompts(flow):
    update, context = flow
    asyncio.run(bot.start(update, context))
    update.message.reply_text.reset_mock()
    update.message.text = "Иванов"
    asyncio.run(bot.handle_text(update, context))
    update.message.reply_text.assert_awaited_once()
    assert update.message.reply_text.await_args.args[0] == bot.t("input_format_error")
    assert context.user_data["step"] == "fio_birth_line"
    bot.save_last_snapshot.assert_not_called()


@pytest.mark.parametrize("state", ["active", "expired"])
def test_practitioner_start_unmodified(flow, monkeypatch, state):
    update, context = flow
    monkeypatch.setattr(bot, "get_practitioner_subscription_state", lambda _: state)
    monkeypatch.setattr(bot, "practitioner_dashboard_message", lambda _: "dashboard")
    monkeypatch.setattr(bot, "practitioner_renewal_message", lambda _: "renewal")
    asyncio.run(bot.start(update, context))
    assert update.message.reply_text.await_args.args[0] == ("dashboard" if state == "active" else "renewal")
    assert "step" not in context.user_data


@pytest.mark.parametrize("locale, chat_type", [("en","private"),("ru","group")])
def test_other_entry_flows_unchanged(flow, monkeypatch, locale, chat_type):
    update, context = flow
    monkeypatch.setenv("APP_LOCALE", locale)
    update.effective_chat.type = chat_type
    asyncio.run(bot.start(update, context))
    assert update.message.reply_text.await_count == 2
    assert _callbacks(update.message.reply_text.await_args.kwargs["reply_markup"])[0] == "get_stats"


def test_pdf_deep_link_still_has_precedence(flow, monkeypatch):
    update, context = flow
    context.args = ["passport_pdf"]
    request = AsyncMock()
    monkeypatch.setattr(bot, "_send_requested_passport_book", request)
    asyncio.run(bot.start(update, context))
    request.assert_awaited_once_with(update, context)
    update.message.reply_text.assert_not_awaited()


def test_old_get_passport_button_still_works(flow):
    update, context = flow
    query = SimpleNamespace(data="get_stats", answer=AsyncMock(), message=update.message)
    update.callback_query = query
    asyncio.run(bot.main_menu_callback(update, context))
    query.answer.assert_awaited_once()
    assert update.message.reply_text.await_args.args[0] == bot.build_birth_input_prompt()
    assert context.user_data["step"] == "fio_birth_line"

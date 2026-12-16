# -*- coding: utf-8 -*-
"""
Retention-движок персональных уведомлений для Telegram-бота («Паспорт души 2.0»).
Автоматически формирует живые, не-спамные сообщения без цифр, формул и планет:
- Ежедневный ритм («Твой настрой на сегодня»)
- Начало нового месяца (1-го числа: «Фокус твоего нового месяца»)
- День рождения + смена Личного года (и особый акцент при смене 7-летнего цикла!)
"""

import datetime
import html
from content_v2_part_d import TIME_FOCUS
from content_v2 import foundation_today_cards
from app_locale import is_en
from miniapp_en import TEXT_EN


def _first_name(calc: dict) -> str:
    parts = str(calc.get("full_fio") or "").split()
    name = parts[1] if len(parts) > 1 else (parts[0] if parts else "")
    return html.escape(name)


def should_send_events(dob_day: int, dob_month: int, today: datetime.date = None) -> list[str]:
    """Возвращает список событий на сегодня для конкретного пользователя."""
    today = today or datetime.date.today()
    events = ["daily"]
    if today.day == 1:
        events.append("monthly")
    if today.day == dob_day and today.month == dob_month:
        events.append("birthday")
    return events


def _line(text: str) -> str:
    if is_en():
        return TEXT_EN.get(text, text)
    return text


def _ages(text: str) -> str:
    raw = str(text or "")
    if is_en() and raw.endswith(" лет"):
        return "ages " + raw[: -len(" лет")]
    return raw


def _foundation_quiet(calc: dict) -> dict:
    first_name = _first_name(calc)
    if is_en():
        text = f"Good morning, {first_name}. Today's rhythm is not calculated in this mode."
    else:
        text = f"Доброе утро, {first_name}. Ритм на сегодня в этом режиме не считается."
    return {"text": text, "cta": None}


def build_daily_push(calc: dict, is_paid: bool = False, *, correction: bool = False) -> dict:
    """Утреннее сообщение: короткий персональный ритм на день + мягкий CTA."""
    if calc.get("foundation_only"):
        card = next((row for row in foundation_today_cards(calc) if row["horizon"] == "Личный день"), None)
        if card is None:
            raise ValueError("Missing personal day for daily rhythm")
        focus = html.escape(_line(card["focus"]))
        date = html.escape(card["period"])
        first_name = _first_name(calc)
        greeting, heading, label = (
            (f"Good morning, {first_name}!", "Your rhythm for", "Open Today")
            if is_en() else
            (f"Доброе утро, {first_name}!", "Твой ритм на", "Открыть «Сегодня»")
        )
        if correction:
            greeting = f"Updated rhythm, {first_name}" if is_en() else f"{first_name}, вот твой ритм на сегодня"
        return {
            "text": f"✨ <b>{greeting}</b>\n<i>{heading} {date}:</i>\n\n{focus}",
            "cta": {"label": label, "action": "open_today"},
        }
    day_focus = _line(TIME_FOCUS.get(calc["personal_day"], TIME_FOCUS[1])["day"])
    first_name = _first_name(calc)

    if is_paid and is_en():
        return {
            "text": (
                f"✨ <b>Good morning, {first_name}!</b>\n"
                f"<i>Your personal day on {calc['today']}:</i>\n\n"
                f"{day_focus}\n\n"
                "The Soul Passport app has something new: "
                "you can now read yourself together with another person."
            ),
            "cta": {"label": "Read yourself with someone else", "action": "open_pair"},
        }

    if is_paid:
        return {
            "text": (
                f"✨ <b>Доброе утро, {first_name}!</b>\n"
                f"<i>Твой личный день на {calc['today']}:</i>\n\n"
                f"{day_focus}\n\n"
                "В приложении «Паспорт души» появились новые изменения: "
                "теперь можно разобрать себя вместе с другим человеком."
            ),
            "cta": {"label": "Разобрать себя с другим", "action": "open_pair"},
        }

    if is_en():
        return {
            "text": (
                f"✨ <b>Good morning, {first_name}!</b>\n"
                f"<i>Your rhythm for {calc['today']}:</i>\n\n"
                f"{day_focus}\n\n"
                "This is only one layer of your Soul Passport. "
                "Inside there are six more, on talents, money, and the periods of your life."
            ),
            "cta": {"label": "Open the full Soul Passport", "action": "open_paywall"},
        }

    text = (
        f"✨ <b>Доброе утро, {first_name}!</b>\n"
        f"<i>Твой личный день на {calc['today']}:</i>\n\n"
        f"{day_focus}\n\n"
        "📖 <i>Это лишь один слой твоего «Паспорта души». Внутри — ещё 6 уровней о талантах, деньгах и твоих эпохах.</i>"
    )
    return {"text": text, "cta": {"label": "🔓 Открыть полный Паспорт души", "action": "open_paywall"}}


def build_monthly_push(calc: dict) -> dict:
    """Сообщение 1-го числа месяца: фокус нового личного месяца."""
    if calc.get("foundation_only"):
        return _foundation_quiet(calc)
    month_focus = _line(TIME_FOCUS.get(calc["personal_month"], TIME_FOCUS[1])["month"])
    first_name = _first_name(calc)

    if is_en():
        text = (
            f"🌙 <b>A new personal month, {first_name}</b>\n\n"
            f"{month_focus}\n\n"
            "Keep this as a guide for the weeks ahead. It helps decisions stay calmer and clearer."
        )
        cta = {"label": "Open my passport", "action": "open_miniapp"}
    else:
        text = (
            f"🌙 <b>Новый личный месяц, {first_name}</b>\n\n"
            f"{month_focus}\n\n"
            "Сохрани этот ориентир на ближайшие недели — он поможет принимать решения спокойнее и точнее."
        )
        cta = {"label": "✨ Открыть мой Паспорт", "action": "open_miniapp"}
    return {"text": text, "cta": cta}


def build_birthday_push(calc: dict) -> dict:
    """Особое сообщение в день рождения: новый личный год (+ проверка смены 7-летнего цикла)."""
    if calc.get("foundation_only"):
        return _foundation_quiet(calc)
    year_focus = _line(TIME_FOCUS.get(calc["personal_year"], TIME_FOCUS[1])["year"])
    cycle_focus = _line(TIME_FOCUS.get(calc["cycle_energy"], TIME_FOCUS[1])["cycle"])
    first_name = _first_name(calc)

    is_new_7yr_cycle = (calc["age"] % 7 == 0)

    if is_en():
        text = (
            f"🎉 <b>Happy birthday, {first_name}!</b>\n\n"
            "A new personal year starts today.\n"
            f"<b>The year's main line:</b> {year_focus}\n"
        )
        if is_new_7yr_cycle:
            text += (
                f"\n🌟 <b>A special moment:</b> this year a new seven-year stage opens ({_ages(calc['cycle_range'])}).\n"
                f"{cycle_focus}\n"
            )
        text += "\nLook at your updated Soul Passport to see the fresh map of your rhythms."
        cta = {"label": "Open the updated passport", "action": "open_miniapp"}
    else:
        text = (
            f"🎉 <b>С днём рождения, {first_name}!</b>\n\n"
            "Сегодня у тебя начинается новый личный год.\n"
            f"<b>Главный вектор года:</b> {year_focus}\n"
        )
        if is_new_7yr_cycle:
            text += (
                f"\n🌟 <b>Особый момент:</b> в этом году у тебя открывается новый семилетний этап ({calc['cycle_range']})!\n"
                f"{cycle_focus}\n"
            )
        text += "\nЗагляни в свой обновлённый «Паспорт души», чтобы увидеть свежую карту ритмов."
        cta = {"label": "📖 Открыть обновлённый Паспорт", "action": "open_miniapp"}

    return {"text": text, "cta": cta}


if __name__ == "__main__":
    import numerology_v2
    numerology_v2.FOUNDATION_ONLY = False
    c = numerology_v2.calculate_passport("Малеев", "Егор", "Олегович", 16, 7, 2000, datetime.date(2026, 11, 30))
    d = build_daily_push(c, is_paid=False)
    m = build_monthly_push(c)
    b = build_birthday_push(c)
    assert d["text"] and m["text"] and b["text"]
    print("RETENTION_V2 VERIFIED!")

# -*- coding: utf-8 -*-
"""
Retention-движок персональных уведомлений для Telegram-бота («Паспорт души 2.0»).
Автоматически формирует живые, не-спамные сообщения без цифр, формул и планет:
- Ежедневный ритм («Твой настрой на сегодня»)
- Начало нового месяца (1-го числа: «Фокус твоего нового месяца»)
- День рождения + смена Личного года (и особый акцент при смене 7-летнего цикла!)
"""

import datetime
from content_v2_part_d import TIME_FOCUS


def should_send_events(dob_day: int, dob_month: int, today: datetime.date = None) -> list[str]:
    """Возвращает список событий на сегодня для конкретного пользователя."""
    today = today or datetime.date.today()
    events = ["daily"]
    if today.day == 1:
        events.append("monthly")
    if today.day == dob_day and today.month == dob_month:
        events.append("birthday")
    return events


def build_daily_push(calc: dict, is_paid: bool = False) -> dict:
    """Утреннее сообщение: короткий персональный ритм на день + мягкий CTA."""
    day_focus = TIME_FOCUS.get(calc["personal_day"], TIME_FOCUS[1])["day"]
    first_name = calc["full_fio"].split()[1] if len(calc["full_fio"].split()) > 1 else calc["full_fio"]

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

    text = (
        f"✨ <b>Доброе утро, {first_name}!</b>\n"
        f"<i>Твой ритм на {calc['today']}:</i>\n\n"
        f"{day_focus}\n\n"
        "📖 <i>Это лишь один слой твоего «Паспорта души». Внутри — ещё 6 уровней о талантах, деньгах и твоих эпохах.</i>"
    )
    return {"text": text, "cta": {"label": "🔓 Открыть полный Паспорт души", "action": "open_paywall"}}


def build_monthly_push(calc: dict) -> dict:
    """Сообщение 1-го числа месяца: фокус нового личного месяца."""
    month_focus = TIME_FOCUS.get(calc["personal_month"], TIME_FOCUS[1])["month"]
    first_name = calc["full_fio"].split()[1] if len(calc["full_fio"].split()) > 1 else calc["full_fio"]

    text = (
        f"🌙 <b>Новый личный месяц, {first_name}</b>\n\n"
        f"{month_focus}\n\n"
        f"Сохрани этот ориентир на ближайшие недели — он поможет принимать решения спокойнее и точнее."
    )
    return {
        "text": text,
        "cta": {"label": "✨ Открыть мой Паспорт", "action": "open_miniapp"},
    }


def build_birthday_push(calc: dict) -> dict:
    """Особое сообщение в день рождения: новый личный год (+ проверка смены 7-летнего цикла)."""
    year_focus = TIME_FOCUS.get(calc["personal_year"], TIME_FOCUS[1])["year"]
    cycle_focus = TIME_FOCUS.get(calc["cycle_energy"], TIME_FOCUS[1])["cycle"]
    first_name = calc["full_fio"].split()[1] if len(calc["full_fio"].split()) > 1 else calc["full_fio"]

    is_new_7yr_cycle = (calc["age"] % 7 == 0)

    text = (
        f"🎉 <b>С днём рождения, {first_name}!</b>\n\n"
        f"Сегодня у тебя начинается новый личный год.\n"
        f"<b>Главный вектор года:</b> {year_focus}\n"
    )
    if is_new_7yr_cycle:
        text += (
            f"\n🌟 <b>Особый момент:</b> в этом году у тебя открывается новый семилетний этап ({calc['cycle_range']})!\n"
            f"{cycle_focus}\n"
        )
    text += "\nЗагляни в свой обновлённый «Паспорт души», чтобы увидеть свежую карту ритмов."

    return {
        "text": text,
        "cta": {"label": "📖 Открыть обновлённый Паспорт", "action": "open_miniapp"},
    }


if __name__ == "__main__":
    import numerology_v2
    c = numerology_v2.calculate_passport("Малеев", "Егор", "Олегович", 16, 7, 2000, datetime.date(2026, 11, 30))
    d = build_daily_push(c, is_paid=False)
    m = build_monthly_push(c)
    b = build_birthday_push(c)
    assert d["text"] and m["text"] and b["text"]
    print("RETENTION_V2 VERIFIED!")

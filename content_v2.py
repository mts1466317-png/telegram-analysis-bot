# -*- coding: utf-8 -*-
"""
Единый повествовательный сборщик «Паспорт души 2.0» (`content_v2.py`).
Объединяет новые словари (part_a, part_b, part_c, part_d) и существующие
глубокие описания из `bot.py` (очищая их от технических пометок и планет).
"""

import re
from content_v2_part_a import CONSCIOUSNESS, EXPRESSION
from content_v2_part_b import SOUL_URGE, PERSONALITY
from content_v2_part_c import FINANCE, PARTNERSHIP
import psychosomatics_v2
from content_v2_part_d import (
    describe_matrix_lines,
    KARMIC_DEBTS,
    KARMIC_LESSONS_SHORT,
    MAIN_CHALLENGE,
    TIME_FOCUS,
    build_synthesis,
)

PLANET_KEY_BY_NUM = {
    1: "Солнце",
    2: "Луна",
    3: "Меркурий",
    4: "Венера",
    5: "Марс",
    6: "Юпитер",
    7: "Сатурн",
    8: "Уран",
    9: "Нептун",
    11: "Луна",
    22: "Венера",
    33: "Юпитер",
}

MONTH_NAMES_RU = {
    1: "Январь", 2: "Февраль", 3: "Март", 4: "Апрель",
    5: "Май", 6: "Июнь", 7: "Июль", 8: "Август",
    9: "Сентябрь", 10: "Октябрь", 11: "Ноябрь", 12: "Декабрь",
}


_PLANET_WORD = re.compile(
    r"(?i)\b(?:солнц\w*|лун\w*|меркури\w*|венер\w*|марс\w*|юпитер\w*|сатурн\w*|уран\w*|нептун\w*)\b\s*[—–-]?\s*"
)


def clean_narrative_text(text: str) -> str:
    """Убирает из текстов bot.py служебные пометки и упоминания планет."""
    if not text:
        return ""
    cleaned = re.sub(r"^Планета:\s*[^\n]+\n+", "", text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"\s*\(мастер\)", "", cleaned, flags=re.IGNORECASE)
    cleaned = _PLANET_WORD.sub("", cleaned)
    cleaned = re.sub(r"[ \t]{2,}", " ", cleaned)
    cleaned = re.sub(r"\s+([,.;:])", r"\1", cleaned)
    cleaned = re.sub(r"(?m)^[ \t]+", "", cleaned)
    return cleaned.strip()


def _insufficient_card(title: str) -> dict:
    from app_locale import is_en
    if is_en():
        text = (
            "This part of the name does not give enough letters for a description. "
            "The name itself stays valid. You can write it the way it is spoken if you want this section."
        )
    else:
        text = (
            "Для этого раздела в имени недостаточно букв. "
            "Само имя при этом остаётся действительным. "
            "Если хочешь увидеть раздел, можно записать имя так, как его произносят."
        )
    return {
        "title": title,
        "manifestation": text,
        "risks": "",
        "recommendations": "",
        "professions": "",
        "status": "insufficient",
    }


def _card_or_gap(title: str, source_dict: dict, key: int, field: str, calc: dict) -> dict:
    if field in (calc.get("gaps") or []):
        return _insufficient_card(title)
    return _card_from_dict(title, source_dict, key)


def _card_from_dict(title: str, source_dict: dict, key: int) -> dict:
    item = source_dict.get(key) or source_dict.get(1)
    return {
        "title": title,
        "manifestation": clean_narrative_text(item.get("manifestation", "")),
        "risks": clean_narrative_text(item.get("risks", "")),
        "recommendations": clean_narrative_text(item.get("recommendations", "")),
        "professions": clean_narrative_text(item.get("professions", "")),
    }


def _card_from_legacy_bot(title: str, legacy_dict: dict, num: int) -> dict:
    """Берёт текст из существующего словаря bot.py по ключу планеты."""
    p_name = PLANET_KEY_BY_NUM.get(num, "Солнце")
    item = legacy_dict.get(p_name) or {}
    return {
        "title": title,
        "manifestation": clean_narrative_text(item.get("manifestation", "")),
        "risks": clean_narrative_text(item.get("risks", "")),
        "recommendations": clean_narrative_text(item.get("recommendations", "")),
        "professions": clean_narrative_text(item.get("professions", "")),
    }


def build_karmic_lessons_card(lessons: list) -> dict:
    if not lessons:
        return {
            "title": "Навыки осознанной наработки",
            "manifestation": "В твоём имени уже представлены все базовые качества — у тебя изначально сбалансированный набор инструментов для взаимодействия с миром.",
            "risks": "Привычка полагаться на природный баланс может иногда снижать желание углубляться в одну конкретную специализацию.",
            "recommendations": "Осознанно выбирать главную точку приложения сил и развивать её до уровня мастерства.",
            "professions": "",
        }
    phrases = [KARMIC_LESSONS_SHORT[n] for n in lessons if n in KARMIC_LESSONS_SHORT]
    joined = "; ".join(phrases)
    return {
        "title": "Навыки осознанной наработки",
        "manifestation": (
            f"Есть зоны, которые не даются тебе «на автомате», а становятся твоим сильным козырем, "
            f"когда ты развиваешь их осознанно: {joined}."
        ),
        "risks": "В стрессовых ситуациях именно в этих точках чаще всего возникает внутреннее сопротивление или желание отложить важный шаг.",
        "recommendations": "Относиться к этим качествам как к точкам роста: регулярная спокойная практика быстро превращает их в твоё преимущество.",
        "professions": "",
    }


def _energy_slice(calc: dict) -> dict:
    from miniapp_api_v2 import build_energy_slice
    return build_energy_slice(calc)


_FOUNDATION_TITLES = (
    ("physical", "Физическое тело", "Physical body"),
    ("astral", "Астральное тело", "Astral body"),
    ("mental", "Ментальное тело", "Mental body"),
    ("life_task", "Жизненная задача", "Life task"),
    ("egregor", "Родовой эгрегор", "Family field"),
    ("higher_self", "Вибрация Высшего Я", "Higher self"),
    ("ancestral_program", "Родовая программа", "Ancestral program"),
    ("social", "Социальная задача", "Social task"),
    ("spiritual_task", "Задача духовного развития", "Spiritual task"),
)


def _foundation_meta(calc: dict) -> dict:
    return {
        "full_fio": calc.get("full_fio") or "",
        "dob": calc.get("dob") or "",
        "today": calc.get("today") or "",
        "age": calc.get("age"),
    }


def _foundation_passport(calc: dict, *, expanded_tasks: bool) -> dict:
    """Девять разделов Древа. Старые слои сюда не подставляются."""
    from app_locale import is_en

    if is_en():
        return _foundation_passport_numbers(calc)
    return _foundation_passport_drevo(calc, expanded_tasks=expanded_tasks)


def _foundation_passport_numbers(calc: dict) -> dict:
    cards = []
    for key, _title_ru, title_en in _FOUNDATION_TITLES:
        value = calc.get(key)
        cards.append({
            "title": title_en,
            "manifestation": "Not enough data." if value is None else str(value),
            "risks": "",
            "recommendations": "",
            "professions": "",
        })
    return {
        "foundation_only": True,
        "meta": _foundation_meta(calc),
        "layers": [{"id": "layer_1", "title": "Foundation", "cards": cards}],
        "timeline": foundation_today_cards(calc),
        "synthesis": {},
        "energies": {"title": "Foundation", "cards": []},
    }


def _foundation_passport_drevo(calc: dict, *, expanded_tasks: bool) -> dict:
    import drevo_library
    import task_cards

    layers = []
    for index, row in enumerate(drevo_library.SECTIONS, start=1):
        text = drevo_library.block(row["key"], calc.get(row["key"]))
        lead = row["lead"]
        if expanded_tasks and row["key"] in task_cards.LEADS and text is not None:
            card = task_cards.build_card(row["key"], calc)
            lead = task_cards.LEADS[row["key"]]
        elif text is None:
            card = {
                "title": "",
                "manifestation": "Недостаточно данных.",
                "risks": "",
                "recommendations": "",
                "professions": "",
            }
        else:
            if expanded_tasks:
                text = drevo_library.app_text(row["key"], calc[row["key"]], text)
            card = {
                "title": "",
                "manifestation": text["manifestation"],
                "risks": text["risks"],
                "recommendations": text["recommendations"],
                "professions": "",
            }
        layers.append({
            "id": f"drevo_{index}",
            "title": row["title"],
            "lead": lead,
            "cards": [card],
        })
    return {
        "foundation_only": True,
        "meta": _foundation_meta(calc),
        "layers": layers,
        "timeline": foundation_today_cards(calc),
        "synthesis": {},
        "energies": {"title": "Паспорт", "cards": []},
    }


def foundation_today_cards(calc: dict) -> list:
    """Три карточки «Сегодня»: личный год, месяц и день, каждое число от 1 до 9."""
    cards = []
    year = calc.get("today_year")
    month = MONTH_NAMES_RU.get(calc.get("today_month"), "")
    month_label = f"{month} {year}".strip() if year else month
    rows = (
        ("personal_year", "year", "Личный год", f"{year} год" if year else ""),
        ("personal_month", "month", "Личный месяц", month_label),
        ("personal_day", "day", "Личный день", calc.get("today") or ""),
    )
    for field, kind, horizon, period in rows:
        number = calc.get(field)
        if not isinstance(number, int) or number not in TIME_FOCUS:
            continue
        cards.append({
            "horizon": horizon,
            "period": period,
            "focus": TIME_FOCUS[number][kind],
        })
    return cards


def build_narrative_passport(calc: dict, legacy_dicts: dict = None, *, expanded_tasks: bool = True) -> dict:
    """
    Собирает полный повествовательный «Паспорт души 2.0» (все 7 слоёв + синтез).
    `legacy_dicts` — опциональный словарь со ссылками на существующие словари из `bot.py`:
      {"physical": PHYSICAL_BODY, "astral": ASTRAL_BODY, "mental": MENTAL_BODY,
       "life_task": LIFE_TASK, "egregor": ROD_EGREGOR, "higher_self": HIGHER_SELF,
       "ancestral_program": ROD_PROGRAM, "social": SOCIAL_TASK}
    Если `legacy_dicts` не передан, используются встроенные фолбэки из новых словарей.
    """
    if calc.get("foundation_only"):
        return _foundation_passport(calc, expanded_tasks=expanded_tasks)
    legacy = legacy_dicts or {}

    def _legacy_or(name: str, title: str, num: int, fallback_dict: dict) -> dict:
        if name in legacy and legacy[name]:
            card = _card_from_legacy_bot(title, legacy[name], num)
            if card["manifestation"]:
                return card
        return _card_from_dict(title, fallback_dict, num)

    # Кармический долг (берём первый найденный или 0 — нет долгов)
    debt_key = calc["karmic_debts"][0][0] if calc.get("karmic_debts") else 0
    psycho = psychosomatics_v2.build_psychosomatics_report(calc)

    month_label = f"{MONTH_NAMES_RU.get(calc['today_month'], '')} {calc['today_year']}".strip()
    epoch_titles = ["Первая эпоха", "Вторая эпоха", "Третья эпоха", "Четвёртая эпоха"]

    return {
        "meta": {
            "full_fio": calc["full_fio"],
            "dob": calc["dob"],
            "today": calc["today"],
            "age": calc["age"],
        },
        "layers": [
            {
                "id": "layer_1",
                "title": "1. Ядро личности — с чем ты пришёл в мир",
                "cards": [
                    _card_from_dict("Твоё сознание и способ принимать решения", CONSCIOUSNESS, calc["consciousness"]),
                    _legacy_or("life_task", "Твоя жизненная задача и главный вектор", calc["life_task"], CONSCIOUSNESS),
                ],
            },
            {
                "id": "layer_2",
                "title": "2. Энергоматрица — баланс твоих врождённых ресурсов",
                "lines": describe_matrix_lines(calc["matrix_lines"]),
            },
            {
                "id": "layer_3",
                "title": "3. Твоё звучание в мире — таланты, желания и образ",
                "cards": [
                    _card_or_gap("Природные таланты и инструменты реализации", EXPRESSION, calc["expression"], "expression", calc),
                    _card_or_gap("Истинные желания — чего на самом деле хочет душа", SOUL_URGE, calc["soul_urge"], "soul_urge", calc),
                    _card_or_gap("Первое впечатление — как тебя считывают окружающие", PERSONALITY, calc["personality"], "personality", calc),
                    _legacy_or("egregor", "Сила и поддержка рода", calc["egregor"], EXPRESSION),
                ],
            },
            {
                "id": "layer_4",
                "title": "4. Тонкие тела — гармония тела, чувств и ума",
                "cards": [
                    _legacy_or("physical", "Физическое тело и жизненный ресурс", calc["physical"], CONSCIOUSNESS),
                    _legacy_or("astral", "Астральное тело — мир твоих эмоций", calc["astral"], SOUL_URGE),
                    _legacy_or("mental", "Ментальное тело — как работает твоё мышление", calc["mental"], EXPRESSION),
                    _legacy_or("higher_self", "Высшее Я — зрелая опора духа", calc["higher_self"], CONSCIOUSNESS),
                    _legacy_or("ancestral_program", "Родовая программа — задача, которую ты исцеляешь", calc["ancestral_program"], EXPRESSION),
                ],
            },
            {
                "id": "layer_5",
                "title": "5. Тень и точки роста — что делает тебя сильнее",
                "cards": [
                    _card_from_dict("Глубинный урок трансформации", KARMIC_DEBTS, debt_key),
                    build_karmic_lessons_card(calc["karmic_lessons"]),
                    _card_from_dict("Главный внутренний вызов", MAIN_CHALLENGE, calc["main_challenge"]),
                ],
            },
            {
                "id": "layer_6",
                "title": "6. Прикладная реализация — дело, деньги и близость",
                "cards": [
                    _legacy_or("social", "Социальная задача — чего от тебя ждёт мир", calc["social"], EXPRESSION),
                    _card_from_dict("Финансовый поток — как к тебе приходят деньги", FINANCE, calc["finance"]),
                    _card_or_gap("Код партнёрства — как ты строишь близость", PARTNERSHIP, calc["partnership"], "partnership", calc),
                ],
            },
            {
                "id": "layer_7",
                "title": "7. Навигатор во времени — твои ритмы и эпохи",
                "timeline": [
                    {"horizon": "Семилетний этап", "period": calc["cycle_range"], "focus": TIME_FOCUS[calc["cycle_energy"]]["cycle"]},
                    {"horizon": "Личный год", "period": f"{calc['today_year']} год", "focus": TIME_FOCUS[calc["personal_year"]]["year"]},
                    {"horizon": "Личный месяц", "period": month_label, "focus": TIME_FOCUS[calc["personal_month"]]["month"]},
                    {"horizon": "Личный день", "period": calc["today"], "focus": TIME_FOCUS[calc["personal_day"]]["day"]},
                ],
                "epochs": [
                    {"title": epoch_titles[i], "period": p["range"], "focus": TIME_FOCUS[p["energy"]]["pinnacle"]}
                    for i, p in enumerate(calc["pinnacles"])
                ],
            },
            {
                "id": "layer_8",
                "title": psycho.get("layer_title") or "8. Телесные сигналы и антистресс-карта",
                "cards": psycho["cards"],
                "disclaimer": psycho["disclaimer"],
            },
        ],
        "synthesis": build_synthesis(calc),
        "energies": _energy_slice(calc),
    }

# -*- coding: utf-8 -*-
"""
Продуктовый слой для TG Mini App 2.0 (`miniapp_api_v2.py`).
Делит полный повествовательный паспорт на:
- Бесплатный экран (Retention + Вау-эффект): Личный день/год + Ядро личности + Физическое тело
- Paywall-тизеры (для мягкой конверсии в полный доступ + PDF)
- Полный доступ (все 7 слоёв + Итоговый синтез)
"""

import json
from copy import deepcopy
from functools import lru_cache
from pathlib import Path

RESOURCE_TITLE = "2. Карта ресурсов"
_OFFICE_DIR = Path(__file__).resolve().parent / "site" / "office"
_ENERGY_ORDER = ("will", "mind", "voice", "heart", "body", "work", "ties", "res", "shadow", "path")

# Названия глав совпадают с содержанием PDF.
PLAIN_TITLES = {
    "layer_1": "1. Ядро личности",
    "layer_2": RESOURCE_TITLE,
    "layer_3": "3. Как ты проявляешься в мире",
    "layer_4": "4. Тело, чувства и ум",
    "layer_5": "5. Зоны роста",
    "layer_6": "6. Реализация",
    "layer_7": "7. Ритмы и периоды",
    "layer_8": "8. Телесные сигналы",
}
SYNTHESIS_TITLE = "Итог — твоя формула баланса"

_LIFE_TOPICS = (
    ("qualities", "Какие качества развивать"),
    ("purpose", "Зачем вам эти качества"),
    ("starting_point", "Что пока может даваться трудно"),
    ("manifestation", "В каких ситуациях можно учиться"),
    ("harmony", "Как выглядит гармоничное проявление"),
    ("risks", "Что может помешать"),
    ("practice", "Как развивать эти качества"),
    ("progress", "Как заметить свой рост"),
)
_EGREGOR_TOPICS = (
    ("resources", "Какую поддержку даёт род"),
    ("family", "Как эта сила проявляется в семье"),
    ("manifestation", "Как узнать её в себе"),
    ("conditions", "Когда ощущается поддержка рода"),
    ("tuning", "Как настроиться на эту вибрацию"),
    ("situations", "Как опереться на неё в своём деле"),
    ("risks", "Какие семейные сценарии могут мешать"),
    ("practice", "Практика настройки"),
    ("progress", "Как заметить результат"),
    ("questions", "Вопросы для самопознания"),
)
_SPIRITUAL_TOPICS = (
    ("qualities", "Какие духовные качества развивать"),
    ("balance", "Что важно гармонизировать"),
    ("starting_point", "Что может быть трудно вначале"),
    ("harmony", "Как проявляется внутренняя гармония"),
    ("manifestation", "Духовный рост в повседневной жизни"),
    ("risks", "Как распознать самообман"),
    ("practice", "Духовная практика"),
    ("progress", "Признаки внутренней зрелости"),
    ("questions", "Три вопроса для самопознания"),
)


@lru_cache(maxsize=3)
def _app_tasks_ru(filename: str) -> dict:
    return json.loads(Path(__file__).with_name(filename).read_text(encoding="utf-8"))


def _apply_miniapp_task(payload: dict, number: int | None, *, section_id: str, filename: str,
                        topics: tuple, lead: str, description: str = "", intro_note: str = "",
                        definition: str = "") -> None:
    """Меняет только открытый раздел русского мини-приложения, сохраняя общий паспорт."""
    if not payload.get("foundation_only") or not number:
        return
    for section in payload["tabs"]["passport"]["sections"]:
        if section["id"] != section_id or section.get("locked"):
            continue
        source = _app_tasks_ru(filename).get(str(number))
        if not source:
            return
        card = {"title": "", **deepcopy(source)}
        card["task_topics"] = (("task", card.pop("heading")),) + topics
        if intro_note:
            card["intro_note"] = intro_note
        if definition:
            section["definition"] = definition
        section.update(toc_description=description or lead, lead=lead, cards=[card])
        return


def apply_miniapp_life_task(payload: dict, number: int | None) -> None:
    _apply_miniapp_task(
        payload, number, section_id="drevo_4", filename="life_tasks_app_ru.json", topics=_LIFE_TOPICS,
        description="Качества, которые вам предстоит приобрести в этом воплощении.",
        lead=(
            "Жизненная задача показывает, какие качества вам предстоит приобрести в этом воплощении. "
            "Вы нарабатываете их в течение всей жизни. Что уже получается, а чему вы только учитесь?"
        ),
    )


def apply_miniapp_egregor(payload: dict, number: int | None) -> None:
    from drevo_library import BY_KEY

    _apply_miniapp_task(
        payload, number, section_id="drevo_5", filename="egregor_app_ru.json", topics=_EGREGOR_TOPICS,
        lead=BY_KEY["egregor"]["lead"],
        definition=(
            "В «Паспорте души» родовой эгрегор — общее энергетическое поле, которое связывает поколения рода. "
            "По фамилии мы определяем, на какую вибрацию вы можете настроиться."
        ),
        intro_note=(
            "История вашей семьи может отличаться от этих примеров. Если вы мало знаете о родных "
            "или хотите сохранить дистанцию, опирайтесь на свой опыт или вспомните тех, кто вас поддерживал. "
            "С вас тоже может начаться добрая семейная традиция."
        ),
    )


def apply_miniapp_spiritual_task(payload: dict, number: int | None) -> None:
    _apply_miniapp_task(
        payload, number, section_id="drevo_9", filename="spiritual_tasks_app_ru.json", topics=_SPIRITUAL_TOPICS,
        description="Какие качества важно развивать и гармонизировать на духовном пути.",
        lead=(
            "Задача духовного развития показывает, какие качества вам важно развивать и гармонизировать. "
            "Иногда нужно решиться предложить помощь. А иногда — вовремя заметить, что вы уже решаете за другого. "
            "Вспомните недавний выбор. Что вами двигало и к чему привёл ваш поступок?"
        ),
    )


def _teaser_text(text: str, max_chars: int = 95) -> str:
    text = (text or "").strip()
    if len(text) <= max_chars:
        return text
    cut = text[:max_chars].rsplit(" ", 1)[0]
    return f"{cut}…"


def _resource_section(layer: dict, is_paid: bool) -> dict:
    from passport_book import present_resource

    view = present_resource(layer.get("lines") or [])
    if is_paid:
        return {
            "id": "layer_2",
            "title": RESOURCE_TITLE,
            "lead": view["lead"],
            "lines": view["lines"],
            "locked": False,
        }
    first = view["lines"][0]["description"] if view["lines"] else ""
    return {
        "id": "layer_2",
        "title": RESOURCE_TITLE,
        "locked": True,
        "teaser": _teaser_text(first),
    }


@lru_cache(maxsize=2)
def _energy_catalog(english: bool) -> tuple:
    name = "energies.en.js" if english else "energies.js"
    text = (_OFFICE_DIR / name).read_text(encoding="utf-8")
    start = text.index("[")
    end = text.rindex("]") + 1
    return tuple(json.loads(text[start:end]))


def build_energy_slice(calc: dict) -> dict:
    """Десять коротких карточек. Индекс берётся только из чисел паспорта."""
    from app_locale import is_en
    import numerology_v2

    if calc.get("foundation_only"):
        title = "Foundation" if is_en() else "Фундамент"
        return {"title": title, "cards": []}

    english = is_en()
    indices = numerology_v2.energy_indices(calc)
    catalog = {row["id"]: row for row in _energy_catalog(english)}
    cards = []
    for key in _ENERGY_ORDER:
        row = catalog[key]
        if key == "shadow" and calc.get("main_challenge") == 0:
            cards.append(_shadow_zero_card(row, english))
            continue
        if key not in indices:
            cards.append(_energy_gap_card(row, english))
            continue
        index = indices[key]
        cards.append({
            "id": key,
            "title": row["t"],
            "subtitle": row["s"],
            "color": row["c"],
            "manifestation": row["m"][index],
            "skew": row["r"][index],
            "practice": row["p"][index],
        })
    title = "10 energies" if english else "10 энергий"
    return {"title": title, "cards": cards}


def _shadow_zero_card(row: dict, english: bool) -> dict:
    if english:
        manifestation = "There is no single hidden script here. Several paths are open, and strength shows up where you choose to place it."
        skew = "The difficulty is hesitation while more than one path is still open."
        practice = "Choose one focus for the next step and test it by doing it."
    else:
        manifestation = "Здесь нет одного скрытого сценария. Перед тобой открыты разные пути, и сила проявляется там, куда ты её направляешь."
        skew = "Сложность — колебание, пока ни один путь ещё не выбран."
        practice = "Выбери один фокус на ближайший шаг и проверь его делом."
    return {
        "id": "shadow",
        "title": row["t"],
        "subtitle": row["s"],
        "color": row["c"],
        "manifestation": manifestation,
        "skew": skew,
        "practice": practice,
        "status": "choice",
    }


def _energy_gap_card(row: dict, english: bool) -> dict:
    if english:
        manifestation = "This part does not have enough letters in the name for a description. The name itself stays valid."
        skew = "Nothing here is filled in by a substitute line."
        practice = "You can write the name the way it is spoken if you want this card."
    else:
        manifestation = "Для этой карточки в имени недостаточно букв. Само имя остаётся действительным."
        skew = "Подменная строка сюда не подставляется."
        practice = "Если хочешь увидеть карточку, можно записать имя так, как его произносят."
    return {
        "id": row["id"],
        "title": row["t"],
        "subtitle": row["s"],
        "color": row["c"],
        "manifestation": manifestation,
        "skew": skew,
        "practice": practice,
        "status": "insufficient",
    }


def build_miniapp_payload(passport: dict, is_paid: bool = False, *, free_reading: bool = False) -> dict:
    """
    Преобразует результат `content_v2.build_narrative_passport()` в структуру
    для 4 вкладок TG Mini App:
      1. today    — Ежедневный ритм (всегда бесплатно — Retention)
      2. passport — 7 слоёв (для free: Слой 1 + 1-я карточка Слоя 4 открыты, остальные — тизеры)
      3. pair     — Духовная близость пары
      4. pdf      — Статус полного PDF-разбора и кнопка скачивания/покупки
    """
    full_reading = is_paid or free_reading
    layers_by_id = {layer["id"]: layer for layer in passport.get("layers", [])}
    layer_7 = layers_by_id.get("layer_7", {})
    timeline = layer_7.get("timeline", [])

    # Вкладка 1: «Сегодня» (Retention)
    today_cards = passport.get("timeline") if passport.get("foundation_only") else timeline
    today_tab = {
        "date": passport["meta"]["today"],
        "headline": "Твой ритм на сегодня",
        "cards": today_cards or [],
    }

    # Вкладка 2: «Паспорт» (Free vs Paid)
    passport_sections = []
    for layer in passport.get("layers", []):
        lid = layer["id"]
        if str(lid).startswith("drevo_"):
            passport_sections.append({**layer, "locked": False})
            continue
        if lid == "layer_2":
            passport_sections.append(_resource_section(layer, full_reading))
            continue
        if lid == "layer_7":
            epochs = layer.get("epochs") or []
            title = PLAIN_TITLES["layer_7"]
            if full_reading:
                passport_sections.append({
                    "id": lid,
                    "title": title,
                    "epochs": epochs,
                    "locked": False,
                })
            else:
                teaser = epochs[0].get("focus", "") if epochs else ""
                passport_sections.append({
                    "id": lid,
                    "title": title,
                    "locked": True,
                    "teaser": _teaser_text(teaser),
                })
            continue
        if full_reading:
            passport_sections.append({**layer, "locked": False})
            continue

        # Бесплатно открыт Слой 1 полностью
        if lid == "layer_1":
            passport_sections.append({**layer, "locked": False})
        # В Слое 4 открыта только 1-я карточка (Физическое тело), остальные под замком
        elif lid == "layer_4":
            cards = layer.get("cards", [])
            preview_cards = []
            for idx, c in enumerate(cards):
                if idx == 0:
                    preview_cards.append({**c, "locked": False})
                else:
                    preview_cards.append({
                        "title": c["title"],
                        "teaser": _teaser_text(c.get("manifestation", "")),
                        "locked": True,
                    })
            passport_sections.append({
                "id": lid,
                "title": layer["title"],
                "locked": False,
                "cards": preview_cards,
            })
        # Остальные слои — тизеры для конверсии в платный PDF/доступ
        else:
            teaser_source = ""
            if "cards" in layer and layer["cards"]:
                teaser_source = layer["cards"][0].get("manifestation", "")
            elif "lines" in layer and layer["lines"]:
                teaser_source = layer["lines"][0].get("description", "")
            elif "epochs" in layer and layer["epochs"]:
                teaser_source = layer["epochs"][0].get("focus", "")

            passport_sections.append({
                "id": lid,
                "title": layer["title"],
                "locked": True,
                "teaser": _teaser_text(teaser_source),
            })

    for section in passport_sections:
        plain = PLAIN_TITLES.get(section.get("id"))
        if plain:
            section["title"] = plain

    if passport.get("foundation_only"):
        from task_cards import ASTRAL_LEAD, PHYSICAL_LEAD
        body_leads = {"drevo_1": PHYSICAL_LEAD, "drevo_2": ASTRAL_LEAD}
        for section in passport_sections:
            lead = body_leads.get(section.get("id"))
            if lead and not section.get("locked"):
                section["definition"] = lead

    synthesis = passport.get("synthesis", {})
    synthesis_block = (
        {**synthesis, "title": SYNTHESIS_TITLE, "locked": False}
        if full_reading
        else {
            "title": SYNTHESIS_TITLE,
            "teaser": _teaser_text(synthesis.get("manifestation", "")),
            "locked": True,
        }
    )

    return {
        "meta": passport["meta"],
        "foundation_only": bool(passport.get("foundation_only")),
        "is_paid": is_paid,
        "free_reading": free_reading,
        "tabs": {
            "today": today_tab,
            "passport": {
                "sections": passport_sections,
                "synthesis": synthesis_block,
            },
            "pdf": {
                "ready": bool(full_reading),
                "cta_title": (
                    "Скачать Паспорт души" if full_reading else "Открыть полный Паспорт души + PDF"
                ),
                "cta_subtitle": (
                    "Портрет, паспорт и личные коды в одном файле."
                    if full_reading
                    else "Все 7 слоёв, карта ресурсов, финансовый поток, точки роста и 4 эпохи жизни."
                ),
            },
        },
    }

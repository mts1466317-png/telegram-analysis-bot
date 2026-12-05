# -*- coding: utf-8 -*-
"""
Продуктовый слой для TG Mini App 2.0 (`miniapp_api_v2.py`).
Делит полный повествовательный паспорт на:
- Бесплатный экран (Retention + Вау-эффект): Личный день/год + Ядро личности + Физическое тело
- Paywall-тизеры (для мягкой конверсии в полный доступ + PDF)
- Полный доступ (все 7 слоёв + Итоговый синтез)
"""

import json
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

    indices = numerology_v2.energy_indices(calc)
    catalog = {row["id"]: row for row in _energy_catalog(is_en())}
    cards = []
    for key in _ENERGY_ORDER:
        row = catalog[key]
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
    title = "10 energies — a quick cut" if is_en() else "10 энергий — быстрый срез"
    return {"title": title, "cards": cards}


def build_miniapp_payload(passport: dict, is_paid: bool = False) -> dict:
    """
    Преобразует результат `content_v2.build_narrative_passport()` в структуру
    для 4 вкладок TG Mini App:
      1. today    — Ежедневный ритм (всегда бесплатно — Retention)
      2. passport — 7 слоёв (для free: Слой 1 + 1-я карточка Слоя 4 открыты, остальные — тизеры)
      3. pair     — Точка входа в модуль совместимости
      4. pdf      — Статус полного PDF-разбора и кнопка скачивания/покупки
    """
    layers_by_id = {layer["id"]: layer for layer in passport.get("layers", [])}
    layer_7 = layers_by_id.get("layer_7", {})
    timeline = layer_7.get("timeline", [])

    # Вкладка 1: «Сегодня» (Retention)
    today_tab = {
        "date": passport["meta"]["today"],
        "headline": "Твой ритм на сегодня",
        "cards": timeline,  # Семилетний этап, Личный год, Личный месяц, Личный день
    }

    # Вкладка 2: «Паспорт» (Free vs Paid)
    passport_sections = []
    for layer in passport.get("layers", []):
        lid = layer["id"]
        if lid == "layer_2":
            passport_sections.append(_resource_section(layer, is_paid))
            continue
        if lid == "layer_7":
            epochs = layer.get("epochs") or []
            title = PLAIN_TITLES["layer_7"]
            if is_paid:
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
        if is_paid:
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

    synthesis = passport.get("synthesis", {})
    synthesis_block = (
        {**synthesis, "title": SYNTHESIS_TITLE, "locked": False}
        if is_paid
        else {
            "title": SYNTHESIS_TITLE,
            "teaser": _teaser_text(synthesis.get("manifestation", "")),
            "locked": True,
        }
    )

    return {
        "meta": passport["meta"],
        "is_paid": is_paid,
        "tabs": {
            "today": today_tab,
            "passport": {
                "sections": passport_sections,
                "synthesis": synthesis_block,
            },
            "pdf": {
                "ready": is_paid,
                "cta_title": "Скачать полный PDF «Паспорт души»" if is_paid else "Открыть полный Паспорт души + PDF",
                "cta_subtitle": (
                    "Все 7 слоёв, карта ресурсов, финансовый поток, точки роста и 4 эпохи жизни."
                ),
            },
        },
    }

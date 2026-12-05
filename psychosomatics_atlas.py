# -*- coding: utf-8 -*-
"""
Энциклопедический движок «Атлас психосоматики» (100 карточек, 15 категорий) — `psychosomatics_atlas.py`.
Возможности:
- 100 фундаментальных карточек (физиология + психоэмоциональные состояния + зависимости + детская психосоматика)
- Умный поиск по симптомам, словам и категориям (`search_atlas`)
- Персональная подборка «Твои зоны внимания» (`get_personal_focus`) на базе «Паспорта души»
- Автоматическая персонализация каждой карточки (`get_symptom_detail`)
- Безопасный дисклеймер для сторов (RuStore / Google Play / App Store).
"""

from typing import Optional
from psychosomatics_atlas_part1 import ATLAS_PART_1
from psychosomatics_atlas_part2 import ATLAS_PART_2
from psychosomatics_atlas_part3 import ATLAS_PART_3
from psychosomatics_atlas_part4 import ATLAS_PART_4
from psychosomatics_atlas_part5 import ATLAS_PART_5
from psychosomatics_atlas_part6 import ATLAS_PART_6
from psychosomatics_atlas_part7 import ATLAS_PART_7
from psychosomatics_atlas_part8 import ATLAS_PART_8
from psychosomatics_v2 import DISCLAIMER_RU, build_psychosomatics_report

ALL_ENTRIES = (
    ATLAS_PART_1
    + ATLAS_PART_2
    + ATLAS_PART_3
    + ATLAS_PART_4
    + ATLAS_PART_5
    + ATLAS_PART_6
    + ATLAS_PART_7
    + ATLAS_PART_8
)
ENTRIES_BY_ID = {item["id"]: item for item in ALL_ENTRIES}


def list_categories() -> list[dict]:
    """Возвращает список всех 15 категорий с количеством карточек."""
    counts = {}
    for item in ALL_ENTRIES:
        cat = item["category"]
        counts[cat] = counts.get(cat, 0) + 1
    return [{"category": cat, "count": cnt} for cat, cnt in counts.items()]


STOP_WORDS = {"в", "во", "на", "и", "у", "с", "со", "от", "по", "при", "к", "о", "об", "из", "за", "под", "без"}


def _query_tokens(q: str) -> list[str]:
    words = [w.strip(".,!?;:-()") for w in q.lower().split()]
    tokens = [w for w in words if len(w) >= 2 and w not in STOP_WORDS]
    return tokens


def search_atlas(query: str = "", category: str = "") -> list[dict]:
    """Умный поиск по словам и основам слов (ранжирует по числу совпадений)."""
    q = (query or "").strip().lower()
    cat = (category or "").strip().lower()
    tokens = _query_tokens(q)
    scored = []

    for item in ALL_ENTRIES:
        if cat and item["category"].lower() != cat:
            continue
        if not q:
            scored.append((1, item))
            continue

        haystack = " ".join([
            item["title"],
            item["category"],
            " ".join(item["keywords"]),
            item["emotional_root"],
            item["inner_conflict"],
        ]).lower()

        score = 0
        if q in haystack:
            score += 10
        for tok in tokens:
            stem = tok[:5] if len(tok) > 5 else (tok[:4] if len(tok) > 4 else tok)
            if tok in haystack:
                score += 3
            elif stem in haystack:
                score += 1

        if score > 0:
            scored.append((score, item))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [
        {
            "id": item["id"],
            "category": item["category"],
            "title": item["title"],
            "emotional_root": item["emotional_root"],
        }
        for _, item in scored
    ]


def get_personal_focus(user_calc: dict, limit: int = 10) -> list[dict]:
    """Возвращает подборку карточек Атласа, наиболее резонирующих с Паспортом души пользователя."""
    phys = user_calc.get("physical")
    matched = [
        {
            "id": item["id"],
            "category": item["category"],
            "title": item["title"],
            "emotional_root": item["emotional_root"],
        }
        for item in ALL_ENTRIES
        if phys in item.get("body_zone_ids", [])
    ]
    return matched[:limit]


def get_symptom_detail(symptom_id: str, user_calc: Optional[dict] = None) -> Optional[dict]:
    """Возвращает полный 5-уровневый разбор симптома + персональную связку с Паспортом души."""
    item = ENTRIES_BY_ID.get(symptom_id)
    if not item:
        return None

    personal_link = None
    if user_calc is not None:
        psycho = build_psychosomatics_report(user_calc)
        is_native_zone = user_calc.get("physical") in item.get("body_zone_ids", [])
        pattern_title = psycho["cards"][0]["title"]
        for prefix in ("1. Главный телесный паттерн — ", "1. The main body pattern — "):
            if pattern_title.startswith(prefix):
                pattern_title = pattern_title[len(prefix):]
                break
        trigger_text = psycho["cards"][2]["manifestation"]

        if is_native_zone:
            personal_link = {
                "is_high_resonance": True,
                "headline": "Высокий личный резонанс с твоим Паспортом души",
                "text": (
                    f"Эта область относится к твоим врождённым чувствительным зонам тела. "
                    f"С учётом твоего главного телесного паттерна («{pattern_title}») этот сигнал — "
                    f"точный индикатор того, что пора снизить давление и вернуться в свой ритм. "
                    f"{trigger_text}"
                ),
            }
        else:
            personal_link = {
                "is_high_resonance": False,
                "headline": "Связь с твоим Паспортом души",
                "text": (
                    f"Эта зона не является твоей главной врождённой точкой напряжения — значит, "
                    f"сигнал, скорее всего, вызван конкретной текущей ситуацией или стрессом. "
                    f"Обрати внимание на свой личный триггер: {trigger_text}"
                ),
            }

    return {
        "id": item["id"],
        "category": item["category"],
        "title": item["title"],
        "emotional_root": item["emotional_root"],
        "inner_conflict": item["inner_conflict"],
        "protective_meaning": item["protective_meaning"],
        "reflection_questions": item["reflection_questions"],
        "body_step": item["body_step"],
        "personal_link": personal_link,
        "disclaimer": DISCLAIMER_RU,
    }


if __name__ == "__main__":
    import datetime, numerology_v2
    assert len(ALL_ENTRIES) == 100, f"Expected 100, got {len(ALL_ENTRIES)}"
    assert len(ENTRIES_BY_ID) == 100, "Duplicate IDs found!"
    cats = list_categories()
    assert len(cats) == 15, f"Expected 15 categories, got {len(cats)}"
    calc = numerology_v2.calculate_passport("Малеев", "Егор", "Олегович", 16, 7, 2000, datetime.date(2026, 12, 4))
    focus = get_personal_focus(calc)
    assert len(focus) > 0
    assert len(search_atlas("отит")) >= 1
    assert len(search_atlas("скроллинг")) >= 1
    print(f"ENCYCLOPEDIA ATLAS VERIFIED! Total cards: {len(ALL_ENTRIES)} | Categories: {len(cats)} | Personal focus: {len(focus)}")

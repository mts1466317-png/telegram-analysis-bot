# -*- coding: utf-8 -*-
"""
Энциклопедический движок «Атлас психосоматики» (100 карточек, 15 категорий, 5 супер-групп) — `psychosomatics_atlas.py`.
Обратно совместим со всеми существующими эндпоинтами!
Новое:
- `list_groups()` — 5 понятных укрупнённых разделов для удобного мобильного меню.
- Взвешенный умный поиск `search_atlas()` с синонимами и полем `matched_hint`
  (в первую очередь поднимает точные совпадения по заголовку и ключевым словам).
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

# 5 понятных укрупнённых групп для удобной навигации в приложении
SUPER_GROUPS = [
    {
        "id": "body_movement",
        "title": "Тело, спина и движение",
        "categories": ["Опорно-двигательная система", "Конечности, опора и движение"],
    },
    {
        "id": "chest_head_breath",
        "title": "Грудь, сердце, дыхание и ЛОР",
        "categories": [
            "Сердце и сосуды",
            "Горло и дыхание",
            "Дыхание, голос и ЛОР глубже",
            "Зрение, слух, нос и зубы",
        ],
    },
    {
        "id": "mind_sleep_emotions",
        "title": "Голова, сон, эмоции и привычки",
        "categories": [
            "Голова, сон и нервная система",
            "Психоэмоциональные состояния",
            "Зависимости, компенсации и фобии",
        ],
    },
    {
        "id": "gut_skin_systems",
        "title": "Живот, кожа, гормоны и внутренние системы",
        "categories": [
            "ЖКТ и пищеварение",
            "Кожа, иммунитет и гормональная сфера",
            "Эндокринология, обмен и энергия",
            "Женское и мужское здоровье",
            "Системные и внутренние сигналы",
        ],
    },
    {
        "id": "children",
        "title": "Детская психосоматика",
        "categories": ["Детская психосоматика"],
    },
]

STOP_WORDS = {"в", "во", "на", "и", "у", "с", "со", "от", "по", "при", "к", "о", "об", "из", "за", "под", "без", "меня", "мне", "болит", "сильно"}

SYNONYMS = {
    "жжет": ["жжение", "изжога", "груди"],
    "жжёт": ["жжение", "изжога", "груди"],
    "печет": ["жжение", "изжога", "груди"],
    "печёт": ["жжение", "изжога", "груди"],
    "грудь": ["груди", "сердце"],
    "спину": ["спина", "поясница", "лопатки"],
    "спине": ["спина", "поясница", "лопатки"],
    "уснуть": ["бессонница", "сон"],
    "сплю": ["бессонница", "сон"],
    "дышать": ["воздуха", "бронхоспазм", "одышка"],
    "нервы": ["тревога", "стресс", "паника"],
    "устал": ["усталость", "выгорание", "нет сил"],
    "устала": ["усталость", "выгорание", "нет сил"],
}


def list_categories() -> list[dict]:
    """Возвращает список всех 15 категорий с количеством карточек (обратная совместимость)."""
    counts = {}
    for item in ALL_ENTRIES:
        cat = item["category"]
        counts[cat] = counts.get(cat, 0) + 1
    return [{"category": cat, "count": cnt} for cat, cnt in counts.items()]


def list_groups() -> list[dict]:
    """Возвращает 5 укрупнённых разделов с вложенными категориями и счётчиками."""
    cat_counts = {c["category"]: c["count"] for c in list_categories()}
    groups = []
    for g in SUPER_GROUPS:
        sub = [{"category": c, "count": cat_counts.get(c, 0)} for c in g["categories"] if cat_counts.get(c, 0) > 0]
        groups.append({
            "id": g["id"],
            "title": g["title"],
            "total": sum(s["count"] for s in sub),
            "categories": sub,
        })
    return groups


def _query_tokens(q: str) -> list[str]:
    words = [w.strip(".,!?;:-()") for w in q.lower().split()]
    base = [w for w in words if len(w) >= 2 and w not in STOP_WORDS]
    expanded = list(base)
    for w in base:
        for syn in SYNONYMS.get(w, []):
            if syn not in expanded:
                expanded.append(syn)
    return base, expanded


def search_atlas(query: str = "", category: str = "", group_id: str = "") -> list[dict]:
    """
    Взвешенный умный поиск по смыслу:
    - Сначала точные совпадения в заголовке и ключевых словах
    - Затем совпадения по словам, синонимам и основам слов
    - Возвращает `matched_hint`, чтобы пользователь сразу видел, почему карточка подошла.
    """
    q = (query or "").strip().lower()
    cat = (category or "").strip().lower()
    allowed_cats = None
    if group_id:
        for g in SUPER_GROUPS:
            if g["id"] == group_id:
                allowed_cats = {c.lower() for c in g["categories"]}
                break

    base_tokens, expanded_tokens = _query_tokens(q) if q else ([], [])
    scored = []

    for item in ALL_ENTRIES:
        item_cat_low = item["category"].lower()
        if cat and item_cat_low != cat:
            continue
        if allowed_cats is not None and item_cat_low not in allowed_cats:
            continue

        if not q:
            scored.append((1, item, ""))
            continue

        title_low = item["title"].lower()
        kw_list = [k.lower() for k in item["keywords"]]
        kw_joined = " ".join(kw_list)
        body_low = f"{item['emotional_root']} {item['inner_conflict']}".lower()

        score = 0
        matched_kw = ""

        # 1. Точная фраза
        if q in title_low:
            score += 30
        for kw in kw_list:
            if q == kw or q in kw:
                score += 22
                matched_kw = kw
                break

        # 2. Совпадения по исходным словам пользователя (высокий вес!)
        for tok in base_tokens:
            stem = tok[:5] if len(tok) > 5 else (tok[:4] if len(tok) > 4 else tok)
            if tok in title_low or stem in title_low:
                score += 10
            if any(tok in kw or stem in kw for kw in kw_list):
                score += 6
                if not matched_kw:
                    for kw in kw_list:
                        if tok in kw or stem in kw:
                            matched_kw = kw
                            break
            if tok in body_low or stem in body_low:
                score += 2

        # 3. Синонимы (мягкий добор)
        for tok in expanded_tokens:
            if tok in base_tokens:
                continue
            if tok in title_low or tok in kw_joined:
                score += 3

        if score > 0:
            hint = f"По теме: «{matched_kw}»" if matched_kw else item["category"]
            scored.append((score, item, hint))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [
        {
            "id": item["id"],
            "category": item["category"],
            "title": item["title"],
            "emotional_root": item["emotional_root"],
            "matched_hint": hint,
        }
        for _, item, hint in scored
    ]


def get_personal_focus(user_calc: dict, limit: int = 10) -> list[dict]:
    """Возвращает подборку карточек Атласа, наиболее резонирующих с Паспортом души пользователя."""
    if user_calc.get("foundation_only"):
        return []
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
    if user_calc is not None and user_calc.get("foundation_only"):
        user_calc = None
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
    assert len(ALL_ENTRIES) == 100
    assert len(list_groups()) == 5
    res = search_atlas("жжение в груди")
    print("Top 3 for 'жжение в груди':")
    for r in res[:3]:
        print(" -", r["title"], "|", r["matched_hint"])
    assert "груди" in res[0]["title"].lower() or "сердца" in res[0]["title"].lower()
    print("SMART GROUPED ATLAS VERIFIED!")

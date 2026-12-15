# -*- coding: utf-8 -*-
"""
Единый непротиворечивый математический движок «Паспорт души 2.0».
- Поддержка RU (Ё = 7, Е = 6) и EN
- Мастер-числа: строго {11, 22, 33}
- Покомпонентное сведение (100% детерминизм)
- Все 7 слоёв + модуль Совместимости пары
"""

import datetime
from typing import Optional

import foundation

# True: наружу только 9 слотов фундамента. False: прежний расчёт со своими мастер-числами.
FOUNDATION_ONLY = True

RU_MAP = {}
for _num, _letters in {
    1: "АИСЪ", 2: "БЙТЫ", 3: "ВКУЬ", 4: "ГЛФЭ",
    5: "ДМХЮ", 6: "ЕНЦЯ", 7: "ЁОЧ", 8: "ЖПШ", 9: "ЗРЩ",
}.items():
    for _ch in _letters:
        RU_MAP[_ch] = _num

EN_MAP = {}
for _num, _letters in {
    1: "AJS", 2: "BKT", 3: "CLU", 4: "DMV",
    5: "ENW", 6: "FOX", 7: "GPY", 8: "HQZ", 9: "IR",
}.items():
    for _ch in _letters:
        EN_MAP[_ch] = _num

VOWELS_RU = set("АЕЁИОУЫЭЮЯ")
VOWELS_EN = set("AEIOU")
MASTER_NUMBERS = {11, 22, 33}
KARMIC_NUMBERS = {13, 14, 16, 19}


def reduce_num(n: int) -> int:
    n = abs(int(n))
    while n > 9 and n not in MASTER_NUMBERS:
        n = sum(int(d) for d in str(n))
    return n


def reduce_single(n: int) -> int:
    n = abs(int(n))
    while n > 9:
        n = sum(int(d) for d in str(n))
    return n


def detect_lang(text: str) -> str:
    for ch in text:
        if "\u0400" <= ch <= "\u04FF":
            return "ru"
    return "en"


def _char_map(lang: str) -> dict:
    return RU_MAP if lang == "ru" else EN_MAP


def fold_yo(text: str) -> str:
    """Копия для расчёта: Е/е + U+0308 становится Ё/ё. Исходная строка не меняется."""
    if not text:
        return ""
    out = []
    i = 0
    while i < len(text):
        ch = text[i]
        if i + 1 < len(text) and text[i + 1] == "\u0308" and ch in "Ее":
            out.append("Ё" if ch == "Е" else "ё")
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def word_sum(word: str, lang: str = "ru") -> int:
    cmap = _char_map(lang)
    total = 0
    for ch in fold_yo(word):
        if not ch.isalpha():
            continue
        total += cmap.get(ch.upper(), 0)
    return total


def _is_vowel(ch: str, word: str, lang: str) -> bool:
    u = ch.upper()
    if lang == "ru":
        return u in VOWELS_RU
    if u in VOWELS_EN:
        return True
    if u == "Y":
        return not any(c.upper() in VOWELS_EN for c in word)
    return False


def vowels_and_consonants_sum(full_name: str, lang: str = "ru") -> tuple[int, int]:
    cmap = _char_map(lang)
    v_sum, c_sum = 0, 0
    for word in fold_yo(full_name).split():
        for ch in word:
            val = cmap.get(ch.upper(), 0)
            if not val:
                continue
            if _is_vowel(ch, word, lang):
                v_sum += val
            else:
                c_sum += val
    return v_sum, c_sum


def psychomatrix(day: int, month: int, year: int) -> tuple[dict, tuple, dict]:
    all_d = [int(c) for c in f"{day:02d}{month:02d}{year:04d}"]
    n1 = sum(all_d)
    n2 = sum(int(c) for c in str(n1))
    first_nonzero_day = int(str(day)[0])
    n3 = abs(n1 - 2 * first_nonzero_day)
    n4 = sum(int(c) for c in str(n3))
    full_digits = f"{day}{month}{year}{n1}{n2}{n3}{n4}"
    counts = {i: full_digits.count(str(i)) for i in range(1, 10)}
    lines = {
        "purpose": counts[1] + counts[4] + counts[7],
        "self_esteem": counts[1] + counts[2] + counts[3],
        "finance_base": counts[4] + counts[5] + counts[6],
        "family": counts[2] + counts[5] + counts[8],
        "stability": counts[3] + counts[6] + counts[9],
    }
    return counts, (n1, n2, n3, n4), lines


def calculate_passport(
    last: str,
    first: str,
    middle: str,
    day: int,
    month: int,
    year: int,
    today: Optional[datetime.date] = None,
    lang: Optional[str] = None,
    *,
    foundation_only: Optional[bool] = None,
) -> dict:
    today = today or datetime.date.today()
    full_fio = " ".join(p.strip() for p in (last, first, middle) if p and p.strip())
    lang = lang or detect_lang(full_fio)
    drevo = foundation.calculate_foundation(last, first, middle, day, month, year)
    use_foundation = FOUNDATION_ONLY if foundation_only is None else foundation_only
    if use_foundation:
        age = today.year - int(year) - ((today.month, today.day) < (int(month), int(day)))
        return {
            "foundation_only": True,
            "full_fio": full_fio,
            "dob": f"{int(day):02d}.{int(month):02d}.{int(year)}",
            "today": today.strftime("%d.%m.%Y"),
            "today_year": today.year,
            "today_month": today.month,
            "age": age,
            "lang": lang,
            "method": "foundation-cassiopeia",
            "drevo": drevo,
            **drevo,
            **foundation.calculate_rhythms(
                {
                    "birth_day": int(day),
                    "birth_month": int(month),
                },
                today,
            ),
        }
    cmap = _char_map(lang)

    d_r, m_r, y_r = reduce_num(day), reduce_num(month), reduce_num(year)
    last_raw = word_sum(last, lang)
    first_raw = word_sum(first, lang)
    mid_raw = word_sum(middle, lang) if middle else 0

    last_r = reduce_num(last_raw) if last_raw else 0
    first_r = reduce_num(first_raw) if first_raw else 0
    mid_r = reduce_num(mid_raw) if mid_raw else 0

    fio_raw = last_raw + first_raw + mid_raw
    fio_r = reduce_num(last_r + first_r + mid_r)

    # Слой 1
    consciousness = d_r
    life_task = reduce_num(d_r + m_r + y_r)

    # Слой 2
    matrix, add_nums, matrix_lines = psychomatrix(day, month, year)

    # Слой 3
    v_sum, c_sum = vowels_and_consonants_sum(full_fio, lang)
    expression = fio_r
    soul_urge = reduce_num(v_sum)
    personality = reduce_num(c_sum)
    egregor = reduce_num(last_r + mid_r) if mid_r else last_r

    # Слой 4
    physical = reduce_num(fio_r + d_r)
    astral = reduce_num(first_r + m_r)
    mental = reduce_num(last_r + y_r)
    higher_self = reduce_num(fio_r + life_task)
    ancestral_program = reduce_num(mental + egregor)

    # Слой 5
    karmic_debts = []
    if day in KARMIC_NUMBERS:
        karmic_debts.append((day, reduce_single(day), "day"))
    if add_nums[0] in KARMIC_NUMBERS:
        karmic_debts.append((add_nums[0], reduce_single(add_nums[0]), "life_task"))
    if fio_raw in KARMIC_NUMBERS:
        karmic_debts.append((fio_raw, reduce_single(fio_raw), "fio"))

    present = {cmap[ch.upper()] for ch in fold_yo(full_fio) if ch.upper() in cmap}
    gaps = []
    if v_sum == 0:
        gaps.append("soul_urge")
        gaps.append("partnership")
    if c_sum == 0:
        gaps.append("personality")
    if fio_raw == 0:
        gaps.append("expression")
    karmic_lessons = sorted(set(range(1, 10)) - present)

    ch1 = abs(reduce_single(month) - reduce_single(day))
    ch2 = abs(reduce_single(day) - reduce_single(year))
    main_challenge = abs(ch1 - ch2)

    # Слой 6
    social = reduce_num(astral + life_task)
    finance = reduce_num(physical + social)
    partnership = reduce_num(astral + soul_urge)

    # Слой 7
    age = today.year - year - ((today.month, today.day) < (month, day))
    cycle_num = (age // 7) + 1
    cycle_energy = reduce_num(life_task + cycle_num)
    cycle_start = (cycle_num - 1) * 7
    cycle_end = cycle_num * 7 - 1

    p1_end = 36 - reduce_single(life_task)
    p1 = reduce_num(m_r + d_r)
    p2 = reduce_num(d_r + y_r)
    p3 = reduce_num(p1 + p2)
    p4 = reduce_num(m_r + y_r)
    pinnacles = [
        {"range": f"0 – {p1_end} лет", "energy": p1},
        {"range": f"{p1_end + 1} – {p1_end + 9} лет", "energy": p2},
        {"range": f"{p1_end + 10} – {p1_end + 18} лет", "energy": p3},
        {"range": f"{p1_end + 19}+ лет", "energy": p4},
    ]

    personal_year = reduce_num(d_r + m_r + reduce_num(today.year))
    personal_month = reduce_num(personal_year + reduce_num(today.month))
    personal_day = reduce_num(personal_month + reduce_num(today.day))

    return {
        "full_fio": full_fio,
        "method": "passport-2026-12-07",
        "dob": f"{day:02d}.{month:02d}.{year}",
        "today": today.strftime("%d.%m.%Y"),
        "today_year": today.year,
        "today_month": today.month,
        "age": age,
        "lang": lang,
        "consciousness": consciousness,
        "life_task": life_task,
        "matrix": matrix,
        "add_nums": add_nums,
        "matrix_lines": matrix_lines,
        "expression": expression,
        "soul_urge": soul_urge,
        "personality": personality,
        "egregor": egregor,
        "physical": physical,
        "astral": astral,
        "mental": mental,
        "higher_self": higher_self,
        "ancestral_program": ancestral_program,
        "karmic_debts": karmic_debts,
        "karmic_lessons": karmic_lessons,
        "gaps": gaps,
        "main_challenge": main_challenge,
        "social": social,
        "finance": finance,
        "partnership": partnership,
        "cycle_num": cycle_num,
        "cycle_range": f"{cycle_start}–{cycle_end} лет",
        "cycle_energy": cycle_energy,
        "pinnacles": pinnacles,
        "personal_year": personal_year,
        "personal_month": personal_month,
        "personal_day": personal_day,
        "drevo": drevo,
        "foundation_only": False,
    }


_ENERGY_FIELDS = (
    ("will", "consciousness"),
    ("mind", "mental"),
    ("voice", "expression"),
    ("heart", "soul_urge"),
    ("body", "physical"),
    ("work", "social"),
    ("ties", "partnership"),
    ("res", "finance"),
    ("shadow", "main_challenge"),
    ("path", "life_task"),
)


def energy_indices(calc: dict) -> dict:
    """Индекс 0..8 для «10 энергий»: reduce_single(числа паспорта) - 1.

    Нулевой вызов и разделы без буквенной суммы сюда не входят:
    для них карточка строится отдельно, без индекса −1 и без подмены.
    """
    if calc.get("foundation_only"):
        return {}
    gaps = set(calc.get("gaps") or [])
    skip = set()
    if calc.get("main_challenge") == 0:
        skip.add("shadow")
    if "soul_urge" in gaps:
        skip.add("heart")
    if "expression" in gaps:
        skip.add("voice")
    if "partnership" in gaps:
        skip.add("ties")
    indices = {}
    for key, field in _ENERGY_FIELDS:
        if key in skip:
            continue
        raw = calc[field]
        index = reduce_single(raw) - 1
        if index < 0 or index > 8:
            continue
        indices[key] = index
    return indices


def calculate_compatibility(p1: dict, p2: dict) -> dict:
    if p1.get("foundation_only") or p2.get("foundation_only"):
        return {"foundation_only": True}
    return {
        "path_sync": reduce_num(p1["life_task"] + p2["life_task"]),
        "emotional_sync": reduce_num(p1["astral"] + p2["astral"]),
        "daily_sync": reduce_num(p1["physical"] + p2["physical"]),
    }


if __name__ == "__main__":
    FOUNDATION_ONLY = False
    res = calculate_passport("Малеев", "Егор", "Олегович", 16, 7, 2000, datetime.date(2026, 11, 30))
    assert res["consciousness"] == 7
    assert res["life_task"] == 7
    assert res["expression"] == 9
    assert res["soul_urge"] == 11
    assert res["personality"] == 7
    assert res["egregor"] == 1
    assert res["physical"] == 7
    assert res["astral"] == 6
    assert res["mental"] == 9
    assert res["higher_self"] == 7
    assert res["ancestral_program"] == 1
    assert res["social"] == 4
    assert res["finance"] == 11
    assert res["partnership"] == 8
    assert res["cycle_num"] == 4
    assert res["cycle_energy"] == 11
    assert res["personal_year"] == 6
    assert res["personal_month"] == 8
    assert res["personal_day"] == 11
    assert RU_MAP["Ё"] == 7 and RU_MAP["Е"] == 6
    assert word_sum("Пётр") == word_sum("Петр") + 1
    assert word_sum("Е\u0308лка") == word_sum("Ёлка")
    print("ALL NUMEROLOGY_V2 ASSERTS PASSED!")

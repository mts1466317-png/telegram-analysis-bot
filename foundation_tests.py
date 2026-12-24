# -*- coding: utf-8 -*-
"""Приёмка фундамента. Вложенные карты планет не являются числами слотов."""

import datetime

from foundation import SLOT_KEYS, calculate_foundation, calculate_rhythms, reduce_strict, word_sum

f = calculate_foundation("Малеев", "Егор", "Олегович", 16, 7, 2000)
assert [f[k] for k in (
    "physical", "astral", "mental", "life_task", "egregor",
    "higher_self", "ancestral_program", "social", "spiritual_task",
)] == [7, 7, 2, 7, 7, 8, 3, 9, 7], "Эталон письма Кассиопеи 9/9"
assert all(isinstance(f[key], int) and 1 <= f[key] <= 9 for key in SLOT_KEYS), "Мастер-чисел нет"
assert reduce_strict(11) == 2 and reduce_strict(22) == 4 and reduce_strict(33) == 6
# Таблица ставит Ф в колонку 4 (ГЛФЭ), не в 8. Фёдор = 4+7+5+7+9 = 32 → 5.
assert word_sum("Фёдор") == 32 and reduce_strict(word_sum("Фёдор")) == 5
f2 = calculate_foundation("Малеев", "Егор", "", 16, 7, 2000)
assert f2["ancestral_program"] is None
# 9-й слот — сумма жизненной и социальной, не свёртка дня, месяца и года.
other = calculate_foundation("А", "Б", "В", 29, 11, 1987)
assert other["life_task"] == 2 and other["social"] == 6 and other["spiritual_task"] == 8
assert calculate_foundation("", "", "", 1, 1, 2000)["spiritual_task"] is None

# Независимая сверка формул на разных людях: число раздела = выбранный блок текста.
RU = {letter: number for number, letters in {
    1: "АИСЪ", 2: "БЙТЫ", 3: "ВКУЬ", 4: "ГЛФЭ", 5: "ДМХЮ",
    6: "ЕНЦЯ", 7: "ЁОЧ", 8: "ЖПШ", 9: "ЗРЩ",
}.items() for letter in letters}

def _fold(text):
    out, i = [], 0
    while i < len(text):
        ch = text[i]
        if i + 1 < len(text) and text[i + 1] == "\u0308" and ch in "Ее":
            out.append("Ё" if ch == "Е" else "ё")
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)

def _sum(word):
    return sum(RU.get(ch.upper(), 0) for ch in _fold(word) if ch.isalpha())

def _strict(n):
    n = abs(int(n))
    while n > 9:
        n = sum(int(d) for d in str(n))
    return n

def _missing(text):
    return " ".join(str(text or "").split()) in {"", "-", "—"}

def _expect(last, first, middle, day, month, year):
    present = [_sum(part) for part in (last, first, middle) if not _missing(part)]
    life = _strict(sum(int(d) for d in f"{day:02d}{month:02d}{year:04d}"))
    social = _strict(sum(present)) if present else None
    return {
        "physical": _strict(day),
        "astral": _strict(month),
        "mental": _strict(year),
        "life_task": life,
        "egregor": None if _missing(last) else _strict(_sum(last)),
        "higher_self": None if _missing(first) else _strict(_sum(first)),
        "ancestral_program": None if _missing(middle) else _strict(_sum(middle)),
        "social": social,
        "spiritual_task": None if social is None else _strict(life + social),
    }

people = [
    ("Малеев", "Егор", "Олегович", 16, 7, 2000),
    ("Иванова", "Анна", "Сергеевна", 3, 11, 1995),
    ("Петров", "Иван", "", 1, 1, 1990),
    ("Фёдорова", "Алёна", "Игоревна", 15, 8, 1988),
    ("Сидорова", "Мария", "Петровна", 29, 2, 2000),
    ("А", "Б", "В", 29, 11, 1987),
    ("Кузнецов", "Пётр", "-", 9, 12, 2010),
]
for person in people:
    got = calculate_foundation(*person)
    want = _expect(*person)
    assert {key: got[key] for key in want} == want, person
    assert len({value for value in want.values() if isinstance(value, int)}) >= 1
egor_day = calculate_rhythms({"birth_day": 16, "birth_month": 7}, datetime.date(2026, 11, 30))
assert (egor_day["personal_year"], egor_day["personal_month"], egor_day["personal_day"]) == (6, 8, 2)
chain = calculate_rhythms({"birth_day": 9, "birth_month": 1}, datetime.date(2026, 11, 11))
assert (chain["personal_year"], chain["personal_month"], chain["personal_day"]) == (2, 4, 6)
assert all(1 <= chain[key] <= 9 for key in ("personal_year", "personal_month", "personal_day"))
olga = calculate_rhythms({"birth_day": 5, "birth_month": 7}, datetime.date(2026, 12, 14))
assert (olga["personal_year"], olga["personal_month"], olga["personal_day"]) == (4, 7, 3)
print("FOUNDATION TESTS OK")

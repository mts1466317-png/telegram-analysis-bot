# -*- coding: utf-8 -*-
"""Эталон формул Кассиопея (проверено 9/9, 16.07.2000). Мастер-чисел нет."""

RU_LETTERS = {
    1: "АИСЪ",
    2: "БЙТЫ",
    3: "ВКУЬ",
    4: "ГЛФЭ",
    5: "ДМХЮ",
    6: "ЕНЦЯ",
    7: "ЁОЧ",
    8: "ЖПШ",
    9: "ЗРЩ",
}

RU_MAP = {
    letter: number
    for number, letters in RU_LETTERS.items()
    for letter in letters
}

PLANETS = {
    1: "Солнце",
    2: "Луна",
    3: "Марс",
    4: "Меркурий",
    5: "Юпитер",
    6: "Венера",
    7: "Сатурн",
    8: "Уран",
    9: "Нептун",
}

SLOT_KEYS = (
    "physical",
    "astral",
    "mental",
    "life_task",
    "egregor",
    "higher_self",
    "ancestral_program",
    "social",
    "spiritual_task",
)


def reduce_strict(n: int) -> int:
    """Сводит число к 1–9. Мастер-числа не сохраняются. Ноль остаётся нулём."""
    n = abs(int(n))
    while n > 9:
        n = sum(int(digit) for digit in str(n))
    return n


def _fold_yo(text: str) -> str:
    """Е/е с тремой считается буквой Ё/ё. Исходная строка не меняется."""
    if not text:
        return ""
    out = []
    index = 0
    while index < len(text):
        char = text[index]
        if index + 1 < len(text) and text[index + 1] == "\u0308" and char in "Ее":
            out.append("Ё" if char == "Е" else "ё")
            index += 2
            continue
        out.append(char)
        index += 1
    return "".join(out)


def word_sum(word: str) -> int:
    """Сумма русских букв. Буквы вне таблицы дают 0 и в сумму не входят."""
    total = 0
    for char in _fold_yo(word):
        if not char.isalpha():
            continue
        total += RU_MAP.get(char.upper(), 0)
    return total


def _missing(text: str) -> bool:
    clean = " ".join(str(text or "").split())
    return clean in {"", "-", "—"}


def _name_number(text: str) -> int | None:
    if _missing(text):
        return None
    return reduce_strict(word_sum(text))


def _date_digits(day: int, month: int, year: int) -> str:
    return f"{int(day):02d}{int(month):02d}{int(year):04d}"


def calculate_foundation(last: str, first: str, middle: str, day: int, month: int, year: int) -> dict:
    """Девять атомарных слотов. Каждый слот — один компонент, редукция в конце."""
    day = int(day)
    month = int(month)
    year = int(year)
    physical = _name_number(last)
    astral = reduce_strict(day)
    mental = reduce_strict(year)
    life_task = reduce_strict(sum(int(digit) for digit in _date_digits(day, month, year)))
    egregor = reduce_strict(month)
    higher_self = _name_number(first)
    ancestral_program = _name_number(middle)
    present = [
        word_sum(part)
        for part in (last, first, middle)
        if not _missing(part)
    ]
    social = reduce_strict(sum(present)) if present else None
    # Сочетание жизненной и социальной задач. Нет одной из них — слот пустой.
    if social is None:
        spiritual_task = None
    else:
        spiritual_task = reduce_strict(life_task + social)
    numbers = {
        "physical": physical,
        "astral": astral,
        "mental": mental,
        "life_task": life_task,
        "egregor": egregor,
        "higher_self": higher_self,
        "ancestral_program": ancestral_program,
        "social": social,
        "spiritual_task": spiritual_task,
    }
    planets = {
        key: PLANETS[value]
        for key, value in numbers.items()
        if isinstance(value, int) and value in PLANETS
    }
    return {
        **numbers,
        "planets": planets,
        "numbers": dict(numbers),
    }

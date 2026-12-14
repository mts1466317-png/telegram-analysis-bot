# -*- coding: utf-8 -*-
"""Два отдельных расчёта по дате: квадрат Пифагора и матрица.

Формулы не смешиваются между собой и не используют девять слотов паспорта.
Имя хранится только для текста и в числа не входит.
"""

import datetime


def parse_birth_date(value: str) -> datetime.date:
    """YYYY-MM-DD или DD.MM.YYYY. Несуществующий день отклоняется."""
    text = (value or "").strip()
    for fmt in ("%Y-%m-%d", "%d.%m.%Y"):
        try:
            return datetime.datetime.strptime(text, fmt).date()
        except ValueError:
            continue
    raise ValueError("birth date must be YYYY-MM-DD or DD.MM.YYYY")


def _digits(number: int) -> list[int]:
    return [int(char) for char in str(abs(int(number)))]


def _digit_sum_to_one(number: int) -> int:
    total = abs(int(number))
    while total > 9:
        total = sum(_digits(total))
    return total


def reduce_matrix(number: int) -> int:
    """1..22 остаются. Выше 22 сворачивается сложением цифр. 22 не вычитается."""
    total = abs(int(number))
    while total > 22:
        total = sum(_digits(total))
    return total


def calculate_pythagoras(birth_date, name: str = "") -> dict:
    """Квадрат по цифрам даты и четырём рабочим числам. Нули в клетки не входят."""
    day = parse_birth_date(birth_date) if isinstance(birth_date, str) else birth_date
    date_digits = _digits(int(f"{day.day:02d}{day.month:02d}{day.year:04d}"))
    n1 = sum(date_digits)
    n2 = _digit_sum_to_one(n1)
    first_day_digit = int(f"{day.day:02d}"[0])
    # n3 хранится со знаком. Для n4 и для цифр квадрата берётся модуль.
    n3 = n1 - (first_day_digit * 2)
    n4 = _digit_sum_to_one(n3)
    counted = date_digits + _digits(n1) + _digits(n2) + _digits(n3) + _digits(n4)
    counts = {str(digit): counted.count(digit) for digit in range(1, 10)}
    cells = {
        str(digit): (str(digit) * counts[str(digit)]) if counts[str(digit)] else ""
        for digit in range(1, 10)
    }
    return {
        "input": {"name": name or "", "birthDate": day.isoformat()},
        "workingNumbers": {"n1": n1, "n2": n2, "n3": n3, "n4": n4},
        "allDigits": counted,
        "counts": counts,
        "cells": cells,
    }


def calculate_matrix(birth_date, name: str = "") -> dict:
    """Матрица по дню, месяцу и году. Диапазон точек 1..22."""
    day = parse_birth_date(birth_date) if isinstance(birth_date, str) else birth_date
    fold = reduce_matrix
    base_a = day.day
    base_b = day.month
    base_c = fold(sum(_digits(day.year)))
    base_d = fold(base_a + base_b + base_c)
    base_e = fold(base_a + base_b + base_c + base_d)
    point_j = fold(base_a + base_e)
    point_k = fold(base_b + base_e)
    point_l = fold(base_c + base_e)
    point_m = fold(base_d + base_e)
    point_o = fold(base_a + point_j)
    point_p = fold(base_b + point_k)
    point_q = fold(base_c + point_l)
    point_n = fold(base_d + point_m)
    point_s = fold(point_j + base_e)
    point_t = fold(point_k + base_e)
    point_f = fold(base_a + base_b)
    point_g = fold(base_b + base_c)
    point_h = fold(base_c + base_d)
    point_i = fold(base_d + base_a)
    level_2 = fold(point_f + point_g + point_h + point_i)
    level_1 = fold(base_e + level_2)
    point_f2 = fold(point_f + level_2)
    point_g2 = fold(point_g + level_2)
    point_h2 = fold(point_h + level_2)
    point_i2 = fold(point_i + level_2)
    point_f1 = fold(point_f + point_f2)
    point_g1 = fold(point_g + point_g2)
    point_h1 = fold(point_h + point_h2)
    point_i1 = fold(point_i + point_i2)
    earth = fold(base_a + base_c)
    sky = fold(base_b + base_d)
    purpose_personal = fold(earth + sky)
    father_line = fold(point_f + point_h)
    mother_line = fold(point_g + point_i)
    purpose_social = fold(father_line + mother_line)
    purpose_spiritual = fold(purpose_personal + purpose_social)
    point_r = fold(point_m + point_l)
    point_r1 = fold(point_r + point_m)
    point_r2 = fold(point_r + point_l)

    def zone(physical: int, energy: int) -> dict:
        return {
            "physical": physical,
            "energy": energy,
            "emotions": fold(physical + energy),
        }

    return {
        "input": {"name": name or "", "birthDate": day.isoformat()},
        "base": {"A": base_a, "B": base_b, "C": base_c, "D": base_d, "E": base_e},
        "personalSquare": {
            "J": point_j, "K": point_k, "L": point_l, "M": point_m,
            "O": point_o, "P": point_p, "Q": point_q, "N": point_n,
            "S": point_s, "T": point_t,
        },
        "ancestralSquare": {
            "F": point_f, "G": point_g, "H": point_h, "I": point_i,
            "L2": level_2, "L1": level_1,
            "F2": point_f2, "G2": point_g2, "H2": point_h2, "I2": point_i2,
            "F1": point_f1, "G1": point_g1, "H1": point_h1, "I1": point_i1,
        },
        "derived": {
            "earth": earth,
            "sky": sky,
            "fatherLine": father_line,
            "motherLine": mother_line,
            "purposePersonal": purpose_personal,
            "purposeSocial": purpose_social,
            "purposeSpiritual": purpose_spiritual,
            "R": point_r,
            "R1": point_r1,
            "R2": point_r2,
            "karmicTail": [point_m, point_n, base_d],
            "moneyLine": [base_c, point_q, point_l],
            "moneyLine2": [point_l, point_r2, point_r],
            "relationshipLine": [point_m, point_r1, point_r],
        },
        "health": {
            "sahasrara": zone(base_a, base_b),
            "ajna": zone(point_o, point_p),
            "vishuddha": zone(point_j, point_k),
            "anahata": zone(point_s, point_t),
            "manipura": zone(base_e, base_e),
            "svadhisthana": zone(point_l, point_m),
            "muladhara": zone(base_c, base_d),
        },
    }

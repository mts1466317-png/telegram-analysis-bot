# -*- coding: utf-8 -*-
"""Духовная близость двух людей по личному числу и цифрам личного кода.

Степени близости по личному числу взяты из раздела 6 документа.
Проценты, веса и различие полного и частичного совпадения документ не задаёт.
Эти правила ниже помечены как предложение.
"""

import soul_codes

DISCLAIMER = (
    "Совпадение личного числа и цифр личного кода не может являться стопроцентной "
    "гарантией счастья, равно как и различие кодов не может являться гарантией "
    "наличия несовместимости."
)

PROPOSAL_NOTE = (
    "Предложение, не текст документа. В документе нет процентов, весов и определения "
    "полного и частичного совпадения. Ниже предложены правила для показа сравнения."
)

# Предложение: внутри средней степени близость выше, когда личные числа ближе.
MIDDLE_LEVELS = (
    (1, "высокая средняя"),
    (3, "средняя"),
    (5, "пониженная средняя"),
    (7, "минимальный уровень средней степени"),
)

PROPOSED_WEIGHTS = {
    "personal": 40,
    "same_period": 40,
    "shared_digits": 20,
}

CAPTION_NOTE = (
    "Подпись к рисунку 8 называет различие личных чисел 6 и 1 максимальным и относит "
    "его к минимальной близости. Правило пункта 1 называет минимальной только пару 1 и 9. "
    "Сравнение следует правилу пункта 1."
)


class ClosenessError(ValueError):
    """Вход пары нельзя сравнить."""


def _digits_from_code(value) -> list[int]:
    if isinstance(value, (list, tuple)):
        digits = [int(item) for item in value]
    else:
        digits = [int(char) for char in str(value or "") if char.isdigit()]
    if len(digits) != 9 or any(digit < 1 or digit > 9 for digit in digits):
        raise ClosenessError("code")
    return digits


def _middle_level(distance: int) -> str:
    for limit, label in MIDDLE_LEVELS:
        if distance <= limit:
            return label
    return MIDDLE_LEVELS[-1][1]


def compare_personal(left: int, right: int) -> dict:
    """Степень близости по личному числу. Шкала внутри средней степени — предложение."""
    left_n, right_n = int(left), int(right)
    if not (1 <= left_n <= 9 and 1 <= right_n <= 9):
        raise ClosenessError("personal")
    distance = abs(left_n - right_n)
    pair = {left_n, right_n}
    if left_n == right_n:
        degree = "максимальная"
        level = "максимальная духовная близость"
        score = 100
    elif pair == {1, 9}:
        degree = "минимальная"
        level = "минимальная духовная близость"
        score = 10
    else:
        degree = "средняя"
        level = _middle_level(distance)
        score = max(20, 90 - (distance - 1) * 12)
    return {
        "left": left_n,
        "right": right_n,
        "distance": distance,
        "degree": degree,
        "level": level,
        "proposed_score": score,
        "rule_source": "document" if degree != "средняя" or True else "document",
        "middle_scale_is_proposal": degree == "средняя",
    }


def compare_digits(left_digits, right_digits, left_personal=None, right_personal=None) -> dict:
    """Сравнить два готовых кода. Полное и частичное совпадение — предложение."""
    left = _digits_from_code(left_digits)
    right = _digits_from_code(right_digits)
    if left_personal is None:
        left_personal = soul_codes.reduce_digit(sum(left))
    if right_personal is None:
        right_personal = soul_codes.reduce_digit(sum(right))

    same_period = []
    for index, (digit_a, digit_b) in enumerate(zip(left, right)):
        if digit_a != digit_b:
            continue
        meta = soul_codes.POSITIONS[index]
        same_period.append({
            "position": meta["position"],
            "age": meta["age"],
            "digit": digit_a,
            "task_title": soul_codes.TASK_TITLES[digit_a],
            "left_repeats": left.count(digit_a),
            "right_repeats": right.count(digit_a),
            "match_kind": "полное",
        })

    shared = []
    partial = []
    full_digits = {row["digit"] for row in same_period}
    for digit in range(1, 10):
        left_count = left.count(digit)
        right_count = right.count(digit)
        if not left_count or not right_count:
            continue
        row = {
            "digit": digit,
            "task_title": soul_codes.TASK_TITLES[digit],
            "left_repeats": left_count,
            "right_repeats": right_count,
            "same_period": digit in full_digits,
            "match_kind": "полное" if digit in full_digits else "частичное",
        }
        shared.append(row)
        if digit not in full_digits:
            partial.append(row)

    personal = compare_personal(left_personal, right_personal)
    period_score = round(100 * len(same_period) / 9)
    shared_units = sum(min(row["left_repeats"], row["right_repeats"]) for row in shared)
    shared_score = min(100, round(100 * shared_units / 9))
    proposed_percent = round(
        (
            personal["proposed_score"] * PROPOSED_WEIGHTS["personal"]
            + period_score * PROPOSED_WEIGHTS["same_period"]
            + shared_score * PROPOSED_WEIGHTS["shared_digits"]
        )
        / 100
    )
    if proposed_percent >= 75:
        proposed_level = "высокая"
    elif proposed_percent >= 45:
        proposed_level = "средняя"
    else:
        proposed_level = "низкая"

    conclusion = (
        f"По личному числу степень близости: {personal['degree']}, {personal['level']}. "
        f"Совпадений в одинаковых периодах: {len(same_period)}. "
        f"Частичных совпадений цифр, которые есть у обоих, но не на одной позиции: {len(partial)}. "
        f"Предложенный итог: {proposed_level}, {proposed_percent} из 100."
    )
    return {
        "left_digits": left,
        "right_digits": right,
        "left_code": " ".join(
            "".join(str(digit) for digit in left[start:start + 3]) for start in (0, 3, 6)
        ),
        "right_code": " ".join(
            "".join(str(digit) for digit in right[start:start + 3]) for start in (0, 3, 6)
        ),
        "left_personal": int(left_personal),
        "right_personal": int(right_personal),
        "personal": personal,
        "same_period": same_period,
        "shared_digits": shared,
        "partial_matches": partial,
        "full_match_count": len(same_period),
        "partial_match_count": len(partial),
        "proposed_scores": {
            "personal": personal["proposed_score"],
            "same_period": period_score,
            "shared_digits": shared_score,
            "percent": proposed_percent,
            "level": proposed_level,
            "weights": dict(PROPOSED_WEIGHTS),
        },
        "conclusion": conclusion,
        "proposal_note": PROPOSAL_NOTE,
        "disclaimer": DISCLAIMER,
        "caption_note": CAPTION_NOTE,
        "match_rules_are_proposal": True,
        "percent_is_proposal": True,
    }


def _person_from_payload(payload: dict) -> dict:
    if not isinstance(payload, dict):
        raise ClosenessError("name")
    try:
        return soul_codes.calculate_from_payload(payload)
    except soul_codes.CodesError as err:
        raise ClosenessError(str(err)) from None


def compare_people(left_payload: dict, right_payload: dict) -> dict:
    """Посчитать коды двух людей существующим движком и сравнить их."""
    left = _person_from_payload(left_payload)
    right = _person_from_payload(right_payload)
    result = compare_digits(
        left["digits"],
        right["digits"],
        left["personal_number"],
        right["personal_number"],
    )
    result["left_person"] = {
        "last": left["last"],
        "first": left["first"],
        "middle": left["middle"],
        "date": left["date"],
        "code": left["code"],
        "personal_number": left["personal_number"],
        "personal_title": left["personal_title"],
    }
    result["right_person"] = {
        "last": right["last"],
        "first": right["first"],
        "middle": right["middle"],
        "date": right["date"],
        "code": right["code"],
        "personal_number": right["personal_number"],
        "personal_title": right["personal_title"],
    }
    return result


def compare_from_payload(payload: dict) -> dict:
    if not isinstance(payload, dict):
        raise ClosenessError("name")
    if payload.get("left_code") and payload.get("right_code"):
        return compare_digits(payload.get("left_code"), payload.get("right_code"))
    left = payload.get("person_1") or payload.get("left") or {}
    right = payload.get("person_2") or payload.get("right") or {}
    return compare_people(left, right)

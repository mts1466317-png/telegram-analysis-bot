# -*- coding: utf-8 -*-
"""Живой портрет по двум отдельным расчётам. Числа в текст не попадают."""

import json
import re
from functools import lru_cache
from pathlib import Path

from portrait_calc import calculate_matrix, calculate_pythagoras

_DATA = Path(__file__).resolve().parent / "portrait_data"
_BANNED = re.compile(
    r"аркан|энерг|карма|чакр|хвост|матриц|судьб|эзотер|нумеролог|вибрац|"
    r"суждено|обреч|точно будет|неизбежно|гарант",
    re.IGNORECASE,
)
_LATIN = {
    "a": "а", "e": "е", "o": "о", "c": "с", "p": "р", "y": "у", "x": "х",
    "A": "А", "E": "Е", "O": "О", "C": "С", "P": "Р", "H": "Н", "K": "К",
    "M": "М", "T": "Т", "B": "В",
}
_WORD_FIXES = (
    ("энергичного", "бодрого"),
    ("энергичной", "бодрой"),
    ("энергичные", "бодрые"),
    ("энергичный", "бодрый"),
    ("энергично", "бодро"),
    ("энергией", "силами"),
    ("энергию", "силы"),
    ("энергии", "сил"),
    ("энергия", "сила"),
    ("энергий", "сил"),
)


@lru_cache(maxsize=1)
def _library() -> tuple[dict, dict]:
    square = json.loads((_DATA / "pythagoras.json").read_text(encoding="utf-8"))
    matrix = json.loads((_DATA / "matrix.json").read_text(encoding="utf-8"))
    archetypes = {row["id"]: row for row in matrix["archetypes"]}
    return square["cells"], archetypes


def _cyrillic_letter(char: str) -> bool:
    return ("А" <= char <= "я") or char in "Ёё"


def _plain(text: str) -> str:
    chars = list(str(text or "").strip())
    for index, char in enumerate(chars):
        if char not in _LATIN:
            continue
        previous = chars[index - 1] if index else ""
        following = chars[index + 1] if index + 1 < len(chars) else ""
        if _cyrillic_letter(previous) or _cyrillic_letter(following):
            chars[index] = _LATIN[char]
    clean = "".join(chars)
    for source, target in _WORD_FIXES:
        clean = re.sub(source, target, clean, flags=re.IGNORECASE)
    clean = re.sub(r"\s+", " ", clean).strip()
    if clean and clean[-1] not in ".!?":
        clean += "."
    if _BANNED.search(clean):
        return ""
    return clean


def _gender(middle: str) -> str:
    tail = (middle or "").strip().lower()
    if tail.endswith(("овна", "евна", "ична", "инична")):
        return "f"
    if tail.endswith(("ович", "евич", "ич")):
        return "m"
    return ""


def _fold_gender(text: str, gender: str) -> str:
    if gender != "f" or not text:
        return text
    replacements = (
        ("Он ", "Она "),
        (" он ", " она "),
        ("Ему ", "Ей "),
        (" ему ", " ей "),
        ("Его ", "Её "),
        (" его ", " её "),
        ("привык ", "привыкла "),
        ("сам ", "сама "),
        ("должен ", "должна "),
    )
    for source, target in replacements:
        text = text.replace(source, target)

    def swap(source: str, lower: str, upper: str, value: str) -> str:
        def apply(match: re.Match) -> str:
            return upper if match.group(0)[:1].isupper() else lower
        return re.sub(source, apply, value, flags=re.IGNORECASE)

    text = swap(r"\bсклонен\b", "склонна", "Склонна", text)
    text = swap(r"\bспособен\b", "способна", "Способна", text)
    return text


def _cell(cells: dict, number: str, token: str) -> str:
    row = cells.get(number) or {}
    values = row.get("values") or {}
    return _plain(values.get(token, values.get("", "")))


def _position(archetypes: dict, number: int, key: str) -> str:
    row = archetypes.get(number) or {}
    return _plain((row.get("positions") or {}).get(key, ""))


def _advice(archetypes: dict, number: int) -> str:
    row = archetypes.get(number) or {}
    return _plain(row.get("advice", ""))


def _unique(parts: list[str], limit: int) -> list[str]:
    chosen = []
    seen = set()
    for part in parts:
        if not part or part in seen:
            continue
        seen.add(part)
        chosen.append(part)
        if len(chosen) >= limit:
            break
    return chosen


def _without_prefix(text: str, prefix: str) -> str:
    if text.startswith(prefix):
        return text[len(prefix):]
    return text


def _relationships(parts: list[str]) -> str:
    lines = []
    leads = ("", "И ещё ", "При этом ")
    for index, text in enumerate(parts):
        rest = _without_prefix(text, "В отношениях ")
        if rest == text or index == 0:
            lines.append(text)
            continue
        lead = leads[index] if index < len(leads) else "При этом "
        lines.append(lead + _sentence(rest))
    return " ".join(lines)


def _risks(parts: list[str]) -> str:
    lines = []
    for index, text in enumerate(parts):
        rest = _without_prefix(text, "Привычный перекос — ")
        if rest == text:
            lines.append(_with_balance(text) if index else text)
            continue
        if rest.endswith("."):
            rest = rest[:-1]
        if index == 0:
            lines.append(f"Слабое место обычно такое: {rest}.")
        else:
            lines.append(f"Рядом с этим легко уйти в другую крайность: {rest}.")
    return " ".join(lines)


def _with_balance(text: str) -> str:
    if text.startswith(("Слабое место", "Рядом с этим", "Ресурс", "К телесному", "Неплохая", "Хорошая выносливость")):
        return text
    return f"Рабочий баланс здесь простой. {text[0].upper() + text[1:]}"


def _sentence(text: str) -> str:
    if not text:
        return ""
    return text[0].lower() + text[1:]


def _name_parts(full_fio: str) -> tuple[str, str]:
    parts = [part for part in str(full_fio or "").split() if part.strip()]
    if len(parts) >= 2:
        return parts[1], " ".join(parts[2:])
    if parts:
        return parts[0], ""
    return "", ""


def build_portrait(full_fio: str, birth_date: str) -> dict:
    """Один текст на человека. Квадрат и матрица считаются отдельно."""
    cells, archetypes = _library()
    first, middle = _name_parts(full_fio)
    gender = _gender(middle)
    square = calculate_pythagoras(birth_date, first)
    chart = calculate_matrix(birth_date, first)
    base = chart["base"]
    personal = chart["personalSquare"]
    derived = chart["derived"]
    counts = square["counts"]
    tokens = square["cells"]

    def cell(number: str) -> str:
        return _fold_gender(_cell(cells, number, tokens[number]), gender)

    def at(number: int, key: str) -> str:
        return _fold_gender(_position(archetypes, number, key), gender)

    who = first or "Этот человек"
    year, month, day = square["input"]["birthDate"].split("-")
    shown_date = f"{day}.{month}.{year}"

    opening = _unique([
        at(base["A"], "A"),
        at(base["E"], "E"),
        cell("1"),
    ], 3)
    if opening:
        opening[0] = f"{who} ({shown_date}) {_sentence(opening[0])}"

    practice = _unique([
        at(base["B"], "B"),
        cell("5"),
        cell("6"),
        cell("3"),
        cell("7"),
    ], 4)
    money = _unique([
        at(base["C"], "money"),
        at(personal["Q"], "money"),
        at(personal["L"], "money"),
    ], 2)
    relationship_lines = _unique([
        at(personal["M"], "relationship"),
        at(derived["R1"], "relationship"),
        at(derived["R"], "relationship"),
        cell("8"),
    ], 3)
    repeats = []
    seen_numbers = {}
    for number in (
        base["A"], base["B"], base["C"], base["D"], base["E"],
        personal["L"], personal["M"], derived["R"],
    ):
        seen_numbers[number] = seen_numbers.get(number, 0) + 1
    for number, times in seen_numbers.items():
        if times >= 2:
            repeats.append(_fold_gender(_advice(archetypes, number), gender))
    risks = _unique([
        at(personal["M"], "tail"),
        at(base["D"], "tail"),
        *repeats,
        cell("2"),
        cell("4"),
    ], 3)
    growth = _unique([
        at(derived["purposePersonal"], "purpose_personal"),
        at(derived["purposeSocial"], "purpose_social"),
        at(derived["purposeSpiritual"], "purpose_spiritual"),
        cell("9"),
    ], 3)

    # Keep the existing paragraph order and exact text. Semantic IDs allow a
    # reader to omit empty themes without shifting the labels of later themes.
    paragraphs = [
        ("intro", " ".join(opening)),
        ("talents", " ".join(practice)),
        ("money", " ".join(money)),
        ("relationships", _relationships(relationship_lines)),
        ("balance", _risks(risks)),
        ("growth", " ".join(growth)),
    ]
    kept = [(key, part) for key, part in paragraphs if part.strip()]
    text = "\n\n".join(part for _, part in kept)
    if _BANNED.search(text):
        kept = [(key, part) for key, part in kept if not _BANNED.search(part)]
        text = "\n\n".join(part for _, part in kept)
    return {
        "title": "Портрет",
        "text": text,
        "birthDate": square["input"]["birthDate"],
        "sections": [{"id": key, "text": part} for key, part in kept],
    }


def portrait_from_calc(calc: dict) -> dict | None:
    dob = str(calc.get("dob") or "").strip()
    if not dob:
        return None
    try:
        return build_portrait(calc.get("full_fio") or "", dob)
    except (TypeError, ValueError):
        return None

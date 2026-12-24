"""Эталон трёх расчётов фундамента. Порядок чисел совпадает с SLOT_KEYS."""

import pytest

import content_v2
import foundation
import numerology_v2


@pytest.mark.parametrize("last, first, middle, day, month, year, expected", [
    ("Малеев", "Егор", "Олегович", 16, 7, 2000, [7, 7, 2, 7, 7, 8, 3, 9, 7]),
    ("Сентюрин", "Павел", "Семёнович", 3, 4, 1983, [3, 4, 3, 1, 9, 4, 7, 2, 3]),
    ("Сергеев", "Андрей", "Евгеньевич", 26, 10, 1975, [8, 1, 4, 4, 8, 2, 9, 1, 5]),
])
def test_three_reference_calculations(last, first, middle, day, month, year, expected):
    calc = foundation.calculate_foundation(last, first, middle, day, month, year)
    assert [calc[key] for key in foundation.SLOT_KEYS] == expected
    passport = numerology_v2.calculate_passport(last, first, middle, day, month, year)
    assert [passport[key] for key in foundation.SLOT_KEYS] == expected


def test_physical_is_always_a_number_and_egregor_needs_last_name():
    calc = foundation.calculate_foundation("", "Егор", "Олегович", 16, 7, 2000)
    assert isinstance(calc["physical"], int) and calc["physical"] == 7
    assert calc["egregor"] is None
    assert "egregor" not in calc["planets"]
    layers = content_v2.build_narrative_passport({**calc, "foundation_only": True})["layers"]
    assert layers[0]["cards"][0]["manifestation"] != "Недостаточно данных."
    assert layers[4]["cards"][0]["manifestation"] == "Недостаточно данных."

# -*- coding: utf-8 -*-
"""Стандартный PDF паспорта души на двух разных людях."""

from datetime import date

from soul_codes import calculate_codes
from soul_passport_pdf import (
    build_soul_passport_pdf,
    collect_soul_passport_parts,
    portrait_without_identity,
)


def test_portrait_drops_name_and_date():
    text = portrait_without_identity(
        "Егор (16.07.2000) производит впечатление сильного человека.",
        first="Егор",
        dob="16.07.2000",
    )
    assert text.startswith("Производит впечатление")
    assert "Егор" not in text
    assert "16.07.2000" not in text


def test_two_people_get_individual_standard_pdfs():
    people = (
        ("Малеев", "Егор", "Олегович", 16, 7, 2000),
        ("Петрова", "Елена", "Андреевна", 16, 7, 2000),
    )
    seen = []
    for person in people:
        parts = collect_soul_passport_parts(*person, today=date(2026, 12, 19))
        codes = calculate_codes(*person)
        portrait = parts["portrait"]
        assert portrait
        assert person[1] not in portrait
        assert f"{person[3]:02d}.{person[4]:02d}.{person[5]}" not in portrait
        assert "Личный год" not in portrait
        layers = parts["passport"]["layers"]
        assert [layer["title"] for layer in layers] == [
            "Физическое тело",
            "Астральное тело",
            "Ментальное тело",
            "Жизненная задача",
            "Вибрация родового эгрегора",
            "Энергетика Высшего Я",
            "Родовая программа",
            "Социальная задача",
            "Задача духовного развития",
        ]
        for layer in layers:
            card = layer["cards"][0]
            assert card["manifestation"] and card["risks"] and card["recommendations"]
        assert parts["codes"]["code"] == codes["code"]
        assert parts["codes"]["last"] == person[0]
        assert parts["codes"]["first"] == person[1]
        assert parts["codes"]["middle"] == person[2]
        assert parts["codes"]["personal_full"]
        assert len(parts["codes"]["stages"]) == 3
        assert sum(len(stage["positions"]) for stage in parts["codes"]["stages"]) == 9
        assert all(row["task_full"] and row["age"] for row in parts["codes"]["positions"])
        pdf = build_soul_passport_pdf(*person, today=date(2026, 12, 19))
        assert pdf.startswith(b"%PDF") and len(pdf) > 20_000
        # Одна дата 16.07 даёт одно физическое тело: день 16 сводится к 7.
        # Родовой эгрегор берётся из фамилии, поэтому главы рода у двух людей разные.
        seen.append((codes["code"], layers[4]["cards"][0]["manifestation"][:40], portrait[:40]))
    assert seen[0][0] != seen[1][0]
    assert seen[0][1] != seen[1][1]


if __name__ == "__main__":
    test_portrait_drops_name_and_date()
    test_two_people_get_individual_standard_pdfs()
    print("ok")

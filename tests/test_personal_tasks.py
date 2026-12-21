"""Сверка трёх задач на всех сочетаниях дат и имён в методике Древа."""

import pytest

import content_v2
import foundation
import numerology_v2
import soul_passport_pdf

PLANETS = ("Солнце", "Луна", "Марс", "Меркурий", "Юпитер", "Венера", "Сатурн", "Уран", "Нептун")


@pytest.mark.parametrize("life", range(1, 10))
@pytest.mark.parametrize("social", range(1, 10))
def test_three_tasks(monkeypatch, life, social):
    monkeypatch.setenv("APP_LOCALE", "ru")
    # З = 9, следующая буква даёт 1–9. Дата в сентябре 1998 года добавляет к дню 36.
    first = "АБВГДЕЁЖЗ"[social - 1]
    calc = numerology_v2.calculate_passport("З", first, "", life, 9, 1998)
    spiritual = (life + social - 1) % 9 + 1
    assert (calc["life_task"], calc["social"], calc["spiritual_task"]) == (life, social, spiritual)
    passport = content_v2.build_narrative_passport(calc)
    layers = passport["layers"]
    life_card, social_card, spirit_card = (layers[i]["cards"][0] for i in (3, 7, 8))
    planets = [PLANETS[n-1] for n in (life, social, spiritual)]
    assert [c["planet"] for c in (life_card, social_card, spirit_card)] == planets
    assert len({c["task"] for c in (life_card, social_card, spirit_card)}) == 3
    assert len(life_card["task_topics"]) == 9
    assert len(spirit_card["task_topics"]) == 10
    html = soul_passport_pdf._passport_html(passport)
    for card in (life_card, spirit_card):
        for key, label in card["task_topics"]:
            assert card[key].strip() and label in html
        assert len(card["recommendations"].split("\n\n")) == 3
    for label, planet in zip(("Жизненная", "Социальная", "Духовная"), planets):
        assert f"{label} · {planet} — " in spirit_card["integration"]


def test_tasks_without_full_name(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    calc = foundation.calculate_foundation("", "", "", 29, 2, 2000)
    layers = content_v2.build_narrative_passport({**calc, "foundation_only": True})["layers"]
    assert layers[3]["cards"][0]["planet"] == "Венера"
    for index in (7, 8):
        assert layers[index]["cards"][0]["manifestation"] == "Недостаточно данных."

"""Сверка трёх задач на всех сочетаниях дат и имён в методике Древа."""

import json
import re

import pytest

import content_v2
import foundation
import numerology_v2
import soul_passport_pdf
import task_cards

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
    keys = ("life_task", "social", "spiritual_task")
    assert [calc["planets"][key] for key in keys] == planets
    for card, key, planet in zip((life_card, social_card, spirit_card), keys, planets):
        source = task_cards._TEXTS[key][planet]
        assert "planet" not in card
        assert card["task"] == source["task"]
        assert (card.get("task_topics") or card["social_topics"])[0] == ("task", source["heading"])
    assert len({c["task"] for c in (life_card, social_card, spirit_card)}) == 3
    assert len(life_card["task_topics"]) == 9
    assert len(spirit_card["task_topics"]) == 9
    assert spirit_card["task_topics"][-1][0] == "recommendations"
    assert "integration" not in spirit_card
    html = soul_passport_pdf._passport_html(passport)
    for card in (life_card, spirit_card):
        for key, label in card["task_topics"]:
            assert card[key].strip() and label in html
        assert len(card["recommendations"].split("\n\n")) == 3
    assert "Как связаны ваши три задачи" not in html
    preview = task_cards.build_card("spiritual_task", calc, preview_integration=True)
    assert preview["task_topics"][:-1] == spirit_card["task_topics"]
    for key, planet in zip(keys, planets):
        assert task_cards._EXAMPLE[key][planet] in preview["integration"]
        assert task_cards._EXAMPLE[key][planet] not in html
    assert not PLANET_WORD.search(html)


def test_tasks_without_full_name(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    calc = foundation.calculate_foundation("", "", "", 29, 2, 2000)
    layers = content_v2.build_narrative_passport({**calc, "foundation_only": True})["layers"]
    assert calc["planets"]["life_task"] == "Венера"
    assert layers[3]["cards"][0]["task"] == task_cards._TEXTS["life_task"]["Венера"]["task"]
    for index in (7, 8):
        assert layers[index]["cards"][0]["manifestation"] == "Недостаточно данных."


# «Астролог» и «гуманистическая астрология» входят в исходный перечень профессий.
PLANET_WORD = re.compile(
    r"\b(?:планет|солнц|лун|марс|меркур|юпитер|венер|сатурн|уран|нептун)\w*", re.I
)


@pytest.mark.parametrize("number", range(1, 10))
def test_no_planet_labels_in_any_reading_chapter(monkeypatch, number):
    monkeypatch.setenv("APP_LOCALE", "ru")
    calc = {"foundation_only": True, **dict.fromkeys(foundation.SLOT_KEYS, number)}
    passport = content_v2.build_narrative_passport(calc)
    assert not PLANET_WORD.search(json.dumps(passport["layers"], ensure_ascii=False))
    assert not PLANET_WORD.search(soul_passport_pdf._passport_html(passport))
    for layer in passport["layers"]:
        for card in layer["cards"]:
            for key, value in card.items():
                if key == "professions" and layer["id"] == "drevo_8" and number in (4, 8, 9):
                    continue
                assert "астрол" not in str(value).lower()

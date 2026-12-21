"""Один расчёт для приложения и его печатной версии. Сайт пока на коротких текстах."""

import pytest

import content_v2
import drevo_library
import foundation
import miniapp_api_v2
import numerology_v2
import soul_passport_pdf
import task_cards


@pytest.mark.parametrize("number,planet,last,first,middle,total", [
    (1, "Солнце", "Иванов", "Дмитрий", "", 46),
    (2, "Луна", "Иванов", "Пётр", "", 47),
    (3, "Марс", "Тестов", "Иван", "Петрович", 75),
    (4, "Меркурий", "Иванов", "Евгений", "", 49),
    (5, "Юпитер", "Иванова", "Ольга", "", 41),
    (6, "Венера", "Иванов", "Олег", "", 42),
    (7, "Сатурн", "Иванов", "Кирилл", "", 43),
    (8, "Уран", "Иванова", "Мария", "", 44),
    (9, "Нептун", "Малеев", "Егор", "Олегович", 90),
])
def test_social_task_from_name_to_screen_and_pdf(monkeypatch, number, planet, last, first, middle, total):
    monkeypatch.setenv("APP_LOCALE", "ru")
    person = (last, first, middle, 16, 7, 2000)
    assert sum(map(foundation.word_sum, person[:3])) == total
    calc = numerology_v2.calculate_passport(*person)
    assert calc["foundation_only"] and calc["social"] == number
    assert calc["planets"]["social"] == planet
    assert numerology_v2.calculate_passport(last, first, middle, 29, 2, 1996)["social"] == number
    passport = content_v2.build_narrative_passport(calc)
    payload = miniapp_api_v2.build_miniapp_payload(passport, free_reading=True)
    chapter = payload["tabs"]["passport"]["sections"][7]
    assert chapter["title"] == "Социальная задача"
    card = chapter["cards"][0]
    assert "planet" not in card
    assert card["task"] == task_cards._TEXTS["social"][planet]["task"]
    fields = [key for key, label in card["social_topics"] if label]
    assert fields == ["task", "expectations", "manifestation", "value", "professions",
                      "practice", "finance", "risks", "recommendations"]
    assert len(card["professions"].split("\n\n")) == 6
    assert len(card["practice"].split("\n\n")) == 5
    assert len(card["recommendations"].split("\n\n")) == 3
    printed = soul_passport_pdf.collect_soul_passport_parts(*person)["passport"]
    assert printed["layers"][7]["cards"][0] == card
    html = soul_passport_pdf._passport_html(printed)
    for key, title in card["social_topics"]:
        assert card[key].strip() and title in html

    old = content_v2.build_narrative_passport(calc, expanded_tasks=False)
    for i, key in enumerate(foundation.SLOT_KEYS):
        source = drevo_library.block(key, calc[key])
        if source:
            assert old["layers"][i]["cards"][0]["manifestation"] == source["manifestation"]
        if i not in (3, 4, 7, 8) and (key, calc[key]) not in drevo_library._APP_TEXT:
            assert passport["layers"][i] == old["layers"][i]
    assert "social_topics" not in old["layers"][7]["cards"][0]


def test_missing_or_english_data_does_not_invent_a_planet(monkeypatch):
    for locale, number in [("ru", None), ("ru", 0), ("en", 3)]:
        monkeypatch.setenv("APP_LOCALE", locale)
        passport = content_v2.build_narrative_passport({"foundation_only": True, "social": number})
        assert all("social_topics" not in card for layer in passport["layers"] for card in layer["cards"])

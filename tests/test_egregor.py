"""Фамилия выбирает силу рода независимо от месяца и от программы по отчеству."""

from html import escape
from pathlib import Path

import pytest

import content_v2
import drevo_library
import miniapp_api_v2
import numerology_v2
import soul_passport_pdf as pdf
import task_cards


# Таблица букв фундамента: эгрегор = свёртка суммы букв фамилии.
RU = {letter: number for number, letters in {
    1: "АИСЪ", 2: "БЙТЫ", 3: "ВКУЬ", 4: "ГЛФЭ", 5: "ДМХЮ",
    6: "ЕНЦЯ", 7: "ЁОЧ", 8: "ЖПШ", 9: "ЗРЩ",
}.items() for letter in letters}
PLANETS = ("Солнце", "Луна", "Марс", "Меркурий", "Юпитер", "Венера", "Сатурн", "Уран", "Нептун")
FIELDS = ("task", "family", "resources", "manifestation", "situations", "risks", "practice",
          "recommendations", "questions")


def _strict(n):
    n = abs(int(n))
    while n > 9:
        n = sum(int(d) for d in str(n))
    return n


def _last_number(last):
    return _strict(sum(RU.get(ch.upper(), 0) for ch in last if ch.isalpha()))


@pytest.mark.parametrize("month", range(1, 13))
def test_last_name_selects_the_same_chapter_on_screen_and_in_print(monkeypatch, month):
    monkeypatch.setenv("APP_LOCALE", "ru")
    person = ("Тестов", "Иван", "Олегович", 16, month, 2000)
    calc = numerology_v2.calculate_passport(*person)
    number = _last_number("Тестов")
    planet = PLANETS[number - 1]
    assert calc["egregor"] == number
    assert calc["physical"] == _strict(16)
    assert calc["astral"] == _strict(month)
    assert calc["ancestral_program"] == 3
    reading = content_v2.build_narrative_passport(calc)
    app = miniapp_api_v2.build_miniapp_payload(reading, free_reading=True)
    sections = app["tabs"]["passport"]["sections"]
    chapter = sections[4]
    card = chapter["cards"][0]
    assert chapter["title"] == "Вибрация родового эгрегора"
    assert "фамилии" not in chapter["lead"]
    assert "качества рода" in chapter["lead"]
    assert card["task_topics"][0] == ("task", task_cards._TEXTS["egregor"][planet]["heading"])
    assert tuple(key for key, _ in card["task_topics"]) == FIELDS
    assert len(card["questions"].split("\n\n")) == 4
    assert "собственному опыту" in card["family"]
    assert "planet" not in card
    printed = pdf.collect_soul_passport_parts(*person)["passport"]["layers"][4]
    assert printed == reading["layers"][4]
    assert printed["cards"][0] == card
    html = pdf._task_html(printed, card)
    for key, label in card["task_topics"]:
        assert label in html and card[key].strip()
        assert all(escape(p) in html for p in card[key].split("\n\n"))

    website = content_v2.build_narrative_passport(calc, expanded_tasks=False)["layers"]
    assert "task_topics" not in website[4]["cards"][0]
    assert website[4]["cards"][0]["manifestation"] == drevo_library.block("egregor", calc["egregor"])["manifestation"]
    assert reading["layers"][6] == website[6]
    assert card["recommendations"] != sections[6]["cards"][0]["recommendations"]


def test_family_strength_without_patronymic(monkeypatch):
    monkeypatch.setenv("APP_LOCALE", "ru")
    calc = numerology_v2.calculate_passport("Тестов", "Иван", "", 16, 3, 2000)
    layers = content_v2.build_narrative_passport(calc)["layers"]
    planet = PLANETS[_last_number("Тестов") - 1]
    assert layers[4]["cards"][0]["task"] == task_cards._TEXTS["egregor"][planet]["task"]
    assert layers[6]["cards"][0]["manifestation"] == "Недостаточно данных."


def test_nine_distinct_chapters_fit_two_pages_each(monkeypatch):
    from weasyprint import HTML

    monkeypatch.setenv("APP_LOCALE", "ru")
    layers = [
        content_v2.build_narrative_passport({"foundation_only": True, "egregor": number})["layers"][4]
        for number in range(1, 10)
    ]
    for field in FIELDS:
        assert len({layer["cards"][0][field] for layer in layers}) == 9
    fonts = Path(pdf.__file__).resolve().parent / "design" / "fonts"
    style = pdf._fonts_css(fonts) + pdf._page_css()
    chapters = "".join(pdf._task_html(layer, layer["cards"][0]) for layer in layers)
    document = HTML(string=f'<html lang="ru"><style>{style}</style><body>{chapters}</body></html>',
                    url_fetcher=pdf._asset_fetcher(fonts)).render()
    assert len(document.pages) == 18


@pytest.mark.parametrize("locale,number", [("ru", None), ("ru", 0), ("en", 3)])
def test_no_family_text_for_unavailable_or_english_reading(monkeypatch, locale, number):
    monkeypatch.setenv("APP_LOCALE", locale)
    passport = content_v2.build_narrative_passport({"foundation_only": True, "egregor": number})
    assert all("task_topics" not in card for layer in passport["layers"] for card in layer["cards"])

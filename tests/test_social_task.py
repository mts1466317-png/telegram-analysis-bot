"""Один расчёт для приложения и его печатной версии. Сайт пока на коротких текстах."""

import json
import re
from html import escape
from pathlib import Path

import pytest

import content_v2
import drevo_library
import foundation
import miniapp_api_v2
import numerology_v2
import soul_passport_pdf
import task_cards


# По каждой энергии объединены исходные «Области в социуме» (0119db5)
# и «Профессии и направления» (aacdbe5). В девятке важны и сами сферы.
PROFESSIONS = json.loads(
    (Path(__file__).parent / "fixtures" / "social_professions_ru.json").read_text(encoding="utf-8")
)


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
    expected = PROFESSIONS[str(number)]
    missing = [term for term in expected if not re.search(
        rf"(?<![\w-]){re.escape(term)}(?![\w-])", card["professions"], re.I
    )]
    assert not missing, f"Социальная задача {number}. Пропущены {missing}"
    assert len(card["practice"].split("\n\n")) == 5
    assert len(card["recommendations"].split("\n\n")) == 3
    printed = soul_passport_pdf.collect_soul_passport_parts(*person)["passport"]
    assert printed["layers"][7]["cards"][0] == card
    html = soul_passport_pdf._passport_html(printed)
    for key, title in card["social_topics"]:
        assert card[key].strip() and title in html
    assert escape(card["profession_guide"]) in html
    for group in card["professions"].split("\n\n"):
        name, description = group.split(" — ")
        assert name and description
        assert f"<strong>{escape(name)}</strong> — {escape(description)}" in html

    old = content_v2.build_narrative_passport(calc, expanded_tasks=False)
    for i, key in enumerate(foundation.SLOT_KEYS):
        source = drevo_library.block(key, calc[key])
        if source:
            assert old["layers"][i]["cards"][0]["manifestation"] == source["manifestation"]
        if i not in (3, 4, 7, 8) and (key, calc[key]) not in drevo_library._APP_TEXT:
            assert passport["layers"][i] == old["layers"][i]
    assert "social_topics" not in old["layers"][7]["cards"][0]
    assert "profession_guide" not in old["layers"][7]["cards"][0]


def test_social_professions_have_their_own_page(monkeypatch):
    from weasyprint import HTML

    monkeypatch.setenv("APP_LOCALE", "ru")
    layers = [
        content_v2.build_narrative_passport({"foundation_only": True, "social": n})["layers"][7]
        for n in range(1, 10)
    ]
    fonts = Path(soul_passport_pdf.__file__).resolve().parent / "design" / "fonts"
    style = soul_passport_pdf._fonts_css(fonts) + soul_passport_pdf._page_css()
    chapters = "".join(soul_passport_pdf._task_html(layer, layer["cards"][0]) for layer in layers)
    document = HTML(
        string=f'<html lang="ru"><style>{style}</style><body>{chapters}</body></html>',
        url_fetcher=soul_passport_pdf._asset_fetcher(fonts),
    ).render()
    assert len(document.pages) == 3 * len(layers)
    for page in document.pages[1::3]:
        assert page.bookmarks[0][1] == "Профессии и направления"


def test_missing_or_english_data_does_not_invent_a_planet(monkeypatch):
    for locale, number in [("ru", None), ("ru", 0), ("en", 3)]:
        monkeypatch.setenv("APP_LOCALE", locale)
        passport = content_v2.build_narrative_passport({"foundation_only": True, "social": number})
        assert all("social_topics" not in card for layer in passport["layers"] for card in layer["cards"])

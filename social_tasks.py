"""Расширенная социальная задача русского приложения и его PDF."""

import json
from pathlib import Path

from foundation import PLANETS

_BY_PLANET = json.loads(Path(__file__).with_name("social_tasks_ru.json").read_text(encoding="utf-8"))

# Порядок чтения общий для экрана и печати. JSON-объекты по сети могут сортироваться по ключам.
TOPICS = (
    ("task", "Суть задачи"),
    ("expectations", "Чего ждут земные эгрегоры"),
    ("manifestation", "Как это проявляется в жизни"),
    ("value", "Что вы даёте другим"),
    ("professions", "Профессии и направления"),
    ("practice", "Как применить это в работе"),
    ("finance", "За что вам могут платить"),
    ("risks", "Что может помешать"),
    ("recommendations", "Три шага для начала"),
)

LEAD = (
    "Одна профессия может раскрывать разные энергии. "
    "Обратите внимание, какие задачи вам знакомы и за какой помощью к вам обращаются люди."
)


def social_card(number: int) -> dict:
    # В старой версии бота у чисел 3–6 другие планеты. Здесь действует порядок Древа.
    planet = PLANETS[number]
    return {
        "title": "",
        "planet": planet,
        "social_topics": TOPICS,
        **_BY_PLANET[planet],
    }

"""Развёрнутые главы Древа для русского мини-приложения и его PDF."""

import json
from pathlib import Path

from foundation import PLANETS


def _load(name):
    return json.loads(Path(__file__).with_name(name).read_text(encoding="utf-8"))


_TEXTS = {
    "life_task": _load("life_tasks_ru.json"),
    "egregor": _load("egregor_ru.json"),
    "social": _load("social_tasks_ru.json"),
    "spiritual_task": _load("spiritual_tasks_ru.json"),
}
_EXAMPLE = _load("task_example_ru.json")

# Подписи тел не входят в LEADS: иначе сборщик вызвал бы build_card для разделов без карточек задач.
PHYSICAL_LEAD = "Физическое тело считается по дню рождения."
ASTRAL_LEAD = "Астральное тело считается по месяцу рождения."

LEADS = {
    "life_task": "Какие качества важно развить в этом воплощении? Посмотрите, как их можно проявлять в повседневных решениях.",
    "egregor": (
        "В «Паспорте души» родовой эгрегор — общее энергетическое поле, которое связывает поколения семьи. "
        "По фамилии мы определяем его вибрацию. Она подсказывает, на какие качества рода вы можете опереться."
    ),
    "social": (
        "Люди одной профессии могут приносить пользу по-разному. "
        "Обратите внимание, какие задачи вам знакомы и за какой помощью к вам обращаются люди."
    ),
    "spiritual_task": (
        "Что движет вами в момент выбора? Вспомните недавний поступок и прислушайтесь к тому, "
        "какие чувства и намерения за ним стояли."
    ),
}

_FAMILY_NOTE = (
    "Если вы мало знаете о семье или отношения с близкими сложные, можно обратиться к собственному опыту "
    "или вспомнить тех, кто вас поддерживал. С вас тоже может начаться добрая семейная традиция."
)

# Единый порядок для экрана и печати. На странице «Практика» начинается вторая часть главы.
_TOPICS = {
    "life_task": (
        ("qualities", "Какие качества развивать"),
        ("manifestation", "Как это проявляется в жизни"),
        ("relationships", "В отношениях с близкими"),
        ("choice", "Когда трудно выбрать"),
        ("practice", "Упражнение для себя"),
        ("risks", "Две крайности"),
        ("progress", "Как заметить свой рост"),
        ("recommendations", "Три шага на неделю"),
    ),
    "egregor": (
        ("family", "Как эта сила проявляется в семье"),
        ("resources", "Что вы можете получить от рода"),
        ("manifestation", "Как узнать эту силу в себе"),
        ("situations", "Когда эта сила особенно помогает"),
        ("risks", "Что может помешать"),
        ("practice", "Как опираться на силу рода"),
        ("recommendations", "Первый шаг"),
        ("questions", "Вопросы для самопознания"),
    ),
    "social": (
        ("expectations", "Чего от вас ждут окружающие"),
        ("manifestation", "Как это проявляется в жизни"),
        ("value", "Что вы даёте другим"),
        ("professions", "Профессии и направления"),
        ("practice", "Как применить это в работе"),
        ("finance", "За что вам могут платить"),
        ("risks", "Что может помешать"),
        ("recommendations", "Три шага для начала"),
    ),
    "spiritual_task": (
        ("intention", "Внутреннее намерение"),
        ("manifestation", "Момент выбора"),
        ("discernment", "Как распознать самообман"),
        ("connection", "Чему учат встречи с людьми"),
        ("practice", "Духовная практика"),
        ("risks", "Что может увести в сторону"),
        ("progress", "Признаки внутренней зрелости"),
        ("recommendations", "Три вопроса к себе"),
    ),
}


def _shared_example(calc: dict) -> str:
    """Один сюжет для трёх уже рассчитанных планет, в том числе совпадающих."""
    lines = ["Близкий человек хочет сменить работу и просит вашей помощи."]
    for key, label in (
        ("life_task", "Жизненная задача"),
        ("social", "Социальная задача"),
        ("spiritual_task", "Вопрос для духовного роста"),
    ):
        planet = PLANETS.get(calc.get(key))
        if not planet:
            return ""
        lines.append(f"{label} — {_EXAMPLE[key][planet]}")
    return "\n\n".join(lines)


def build_card(key: str, calc: dict, *, preview_integration: bool = False) -> dict:
    """Совместный пример оставлен для редакторского просмотра вне приложения и PDF."""
    planet = PLANETS[calc[key]]
    # Название планеты остаётся ключом справочника. Клиент получает только текст для чтения.
    card = {"title": "", **_TEXTS[key][planet]}
    topics = (("task", card.pop("heading")),) + _TOPICS[key]
    if key == "egregor":
        card["family"] += "\n\n" + _FAMILY_NOTE
    if preview_integration and key == "spiritual_task":
        example = _shared_example(calc)
        if example:
            card["integration"] = example
            topics += (("integration", "Как связаны ваши три задачи"),)
    # Уже открытые версии мини-приложения используют social_topics.
    card["social_topics" if key == "social" else "task_topics"] = topics
    return card

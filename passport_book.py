# -*- coding: utf-8 -*-
"""Собирает PDF «Паспорт души» из повествовательного паспорта и печатного шаблона."""

import importlib.util
import re
from pathlib import Path

from jinja2 import Environment, FileSystemLoader

DESIGN = Path(__file__).resolve().parent / "design"

PHRASES = (
    ("ожидание земных эгрегоров", "от тебя ждут создания гармонии, ценности и привлекательности"),
    ("поддержку земных эгрегоров привлекает качество", "людей и рынок привлекают качество"),
    ("плохо зарабатывает в агрессивной конкуренции. Её деньги", "тебе тяжело зарабатывать в жёсткой конкуренции. Твои деньги"),
    ("Истинные желания — чего на самом деле хочет душа", "Глубинные желания — чего ты хочешь на самом деле"),
    ("Ментальное тело — как работает твоё мышление", "Мышление — как ты думаешь"),
    ("Астральное тело — мир твоих эмоций", "Эмоции и чувства — как ты переживаешь мир"),
    ("Родовая программа — задача, которую ты исцеляешь", "Семейный сценарий — что в нём изменить"),
    ("Социальная задача — чего от тебя ждёт мир", "Твоя роль в обществе — чем ты полезен людям и рынку"),
    ("Тонкие тела — гармония тела, чувств и ума", "Тело, чувства и ум — как устроены твои ресурсы на трёх уровнях"),
    ("Энергоматрица — баланс врождённых ресурсов", "Карта ресурсов — сильные стороны и их уровень"),
    ("Энергоматрица — баланс твоих врождённых ресурсов", "Карта ресурсов — сильные стороны и их уровень"),
    ("Итоговый синтез — твоя формула целостности", "Итог — твоя формула баланса"),
    ("Навигатор во времени — твои ритмы и эпохи", "Ритмы и периоды — когда что работает лучше всего"),
    ("Прикладная реализация — дело, деньги и близость", "Реализация — дело, деньги и отношения"),
    ("Тень и точки роста — что делает тебя сильнее", "Зоны роста — что делает тебя сильнее"),
    ("Физическое тело и жизненный ресурс", "Тело и физический ресурс"),
    ("Финансовый поток — как к тебе приходят деньги", "Доход — как к тебе приходят деньги"),
    ("Код партнёрства — как ты строишь близость", "Отношения и близость — как ты строишь союз"),
    ("Твоё сознание и способ принимать решения", "Как ты думаешь и принимаешь решения"),
    ("Твоя жизненная задача и главный вектор", "Твоя задача и направление развития"),
    ("Природные таланты и инструменты реализации", "Природные таланты и как их использовать"),
    ("Сила и поддержка рода", "Опора на семью и корни"),
    ("Высшее Я — зрелая опора духа", "Внутренняя зрелость и опора"),
    ("Глубинный урок трансформации", "Уроки перемен"),
    ("Навыки осознанной наработки", "Навыки, которые можно прокачать"),
    ("Главный внутренний вызов", "Главный вызов"),
    ("Горизонты: этап, год, месяц, день", "Твои циклы: этап, год, месяц, день"),
    ("Четыре большие эпохи твоей жизни", "Четыре периода твоей жизни"),
    ("Как это проявляется в твоей жизни", "Как это выглядит в жизни"),
    ("целостный портрет твоей природы", "целостный портрет того, как ты устроен"),
    ("семь уровней самопознания", "семь тем"),
    ("энергия рода", "опора семьи"),
    ("право светить от имени рода", "право гордиться своей семьёй"),
    ("приток жизненной энергии", "прилив жизненных сил"),
    ("подавленные эмоции уходят в кости и суставы", "накопленные переживания отражаются на опоре и суставах"),
    ("связь с нематериальным и иррациональным", "понимание скрытых мотивов и того, что не измеряется напрямую"),
    ("интуитивные прозрения", "внезапные озарения"),
    ("уход от ответственности в высшие смыслы", "уход от ответственности в абстрактные рассуждения о смысле"),
    ("самообман под видом интуиции", "принятие желаемого за действительное"),
    ("заземление идей в практических шагах", "перевод идей в практические шаги"),
    ("укрепить родовую идентичность", "укрепить связь со своими корнями"),
    ("точка сборки и опоры для рода", "точка сборки и опоры для семьи"),
    ("эго-конструкции", "устаревшие роли и маски"),
    ("делают тебя неуязвимым", "делают тебя устойчивым"),
    ("Мир проверяет", "Окружение проверяет"),
    ("Мир ждёт", "От тебя ждут"),
    ("Финансовый поток", "Доход"),
    ("Бизнес ценности и бренда", "Бренд и ценности"),
    ("конкретный релиз", "конкретный результат"),
    ("интуитивная проводимость", "сильная интуиция"),
    ("Твоё звучание в мире", "Как ты проявляешься в мире"),
    ("с чем ты пришёл в мир", "характер, решения и жизненная задача"),
    ("Первая эпоха", "Первый период"),
    ("Вторая эпоха", "Второй период"),
    ("Третья эпоха", "Третий период"),
    ("Четвёртая эпоха", "Четвёртый период"),
    ("Эпоха ", "Время "),
    ("Вектор ресурса", "Сфера"),
    ("Личный год", "Год"),
    ("Личный месяц", "Месяц"),
    ("Личный день", "День"),
)

# Согласование до общей подмены: падеж и род берутся из соседнего слова.
AGREE = (
    ("свой род", "свою семью"),
    ("свой Род", "свою семью"),
    ("своего рода", "своей семьи"),
    ("своему роду", "своей семье"),
    ("своим родом", "своей семьёй"),
    ("своём роде", "своей семье"),
    ("своем роде", "своей семье"),
    ("за род", "за семью"),
    ("земных эгрегоров", "земного окружения"),
    ("воплощения амбиций", "реализации амбиций"),
)

WORDS = (
    ("Высшего Я", "внутреннего ядра"),
    ("высшего Я", "внутреннего ядра"),
    ("Высшим Я", "внутренним ядром"),
    ("высшим Я", "внутренним ядром"),
    ("Высшему Я", "внутреннему ядру"),
    ("высшему Я", "внутреннему ядру"),
    ("Высшем Я", "внутреннем ядре"),
    ("высшем Я", "внутреннем ядре"),
    ("Высшее Я", "внутреннее ядро"),
    ("высшее Я", "внутреннее ядро"),
    ("эгрегоров", "окружения"),
    ("эгрегоры", "окружение"),
    ("эгрегора", "окружения"),
    ("эгрегор", "окружение"),
    ("тонких тел", "тела, чувств и ума"),
    ("тонкие тела", "тело, чувства и ум"),
    ("тонким телам", "телу, чувствам и уму"),
    ("воплощений", "жизненных ситуаций"),
    ("воплощения", "жизненного опыта"),
    ("воплощение", "жизненный опыт"),
    ("проводимости", "интуиции"),
    ("проводимость", "интуиция"),
    ("селезёнка", "опора"),
    ("селезенка", "опора"),
    ("восприятие вибраций", "слух и баланс"),
)

ROD = {
    "род": "семья",
    "рода": "семьи",
    "роду": "семье",
    "родом": "семьёй",
    "роде": "семье",
    "родовой": "семейный",
    "родовая": "семейная",
    "родовое": "семейное",
    "родовые": "семейные",
    "родовых": "семейных",
    "родового": "семейного",
    "родовую": "семейную",
    "родовым": "семейным",
    "родовом": "семейном",
    "родовыми": "семейными",
}

EPOCH_STYLE = "color:#345E8C;background:#EBF1F8;border:0.6pt solid #BCCFE4"
RESOURCE_LEVEL = {
    "очень сильная": "очень сильная",
    "мощная": "очень сильная",
    "фундаментальная": "очень сильная",
    "уверенная": "сильная",
    "устойчивая": "сильная",
    "глубокая опора": "сильная",
    "крепкая база": "средняя",
    "гармоничная": "средняя",
    "сбалансированная": "средняя",
    "консервативная": "средняя",
    "гибкая": "развивается",
    "творческая": "развивается",
    "чуткая": "развивается",
    "свободный выбор": "зона роста",
}
_SPHERE_NOM = {1: "одна", 2: "две", 3: "три", 4: "четыре", 5: "пять", 6: "шесть", 7: "семь", 8: "восемь", 9: "девять"}
_SPHERE_PREP = {
    1: "одной сфере", 2: "двум сферам", 3: "трём сферам", 4: "четырём сферам",
    5: "пяти сферам", 6: "шести сферам", 7: "семи сферам", 8: "восьми сферам", 9: "девяти сферам",
}

SECTIONS = (
    ("s1", "01", "Ядро личности", "характер, решения и жизненная задача", "характер, решения и жизненная задача", []),
    ("s2", "02", "Карта ресурсов", "сильные стороны и их уровень", "", []),
    ("s3", "03", "Как ты проявляешься в мире", "таланты, желания и образ", "таланты, желания, первое впечатление и опора на семью", []),
    ("s4", "04", "Тело, чувства и ум", "как устроены твои ресурсы на трёх уровнях", "физический ресурс, эмоции, мышление, зрелость и семейный сценарий", []),
    ("s5", "05", "Зоны роста", "что делает тебя сильнее", "уроки перемен, навыки и главный вызов", []),
    ("s6", "06", "Реализация", "дело, деньги и отношения", "дело, деньги и отношения: роль в обществе и профессии", []),
    ("s7", "07", "Ритмы и периоды", "когда что работает лучше всего", "циклы жизни · четыре периода · итог", []),
    ("s8", "08", "Телесные сигналы", "где тело отвечает на стресс", "телесный паттерн, зона сигнала и триггер зажима", []),
)
SECTIONS_EN = (
    ("s1", "01", "Character", "how you decide, and the task of your life", "character, decisions, and the life task", []),
    ("s2", "02", "Strengths", "where you are strong, and the level of each", "", []),
    ("s3", "03", "Talents and wishes", "how you show up to other people", "talents, wishes, first impression, and family support", []),
    ("s4", "04", "Body, feelings, and thoughts", "how your resources are built", "body, feelings, thinking, steadiness, and the family pattern", []),
    ("s5", "05", "Where it is harder", "and where you can grow", "the lesson, the skills, and the main challenge", []),
    ("s6", "06", "Work, money, and relationships", "how you put your life into practice", "your role, money, and a close relationship", []),
    ("s7", "07", "Life periods", "when each kind of effort works best", "today's rhythms, four periods, and the summary", []),
    ("s8", "08", "Body signals", "where the body answers stress", "the body pattern, the first signal, and the feeling that tightens", []),
)
_LEVEL_EN = {
    "очень сильная": "Very strong",
    "сильная": "Strong",
    "средняя": "Moderate",
    "развивается": "Developing",
    "зона роста": "Room to grow",
}


def _plain(text: str) -> str:
    value = str(text or "")
    for old, new in PHRASES:
        value = value.replace(old, new)
    for old, new in AGREE:
        value = value.replace(old, new)
    for old, new in WORDS:
        value = value.replace(old, new)
    value = re.sub(r"(?i)мастер-[а-яёa-z0-9]+", "", value)
    value = re.sub(r"(?i)планета:\s*", "", value)

    def rod(match: re.Match) -> str:
        word = match.group(1)
        nxt = (match.group(2) or "").lower()
        key = word.lower()
        # «родовой» совпадает у мужского именительного и женского косвенного.
        if key == "родовой" and len(nxt) > 2 and nxt.endswith(("и", "ы", "ой", "ей", "ью")):
            replacement = "семейной"
        else:
            replacement = ROD.get(key, "семья")
        if word[:1].isupper():
            replacement = replacement[:1].upper() + replacement[1:]
        return replacement

    value = re.sub(
        r"(?<![А-Яа-яЁё])([Рр]од(?:а|у|ом|е|овой|овая|овое|овые|овых|ового|овую|овым|овом|овыми)?)"
        r"(?![А-Яа-яЁё])(?:\s+([А-Яа-яЁё]+))?",
        lambda m: rod(m) + ((" " + m.group(2)) if m.group(2) else ""),
        value,
    )
    value = re.sub(r"[ \t]{2,}", " ", value)
    value = re.sub(r" +([,.;:])", r"\1", value)
    return value.strip()


def _years(age, english: bool = False) -> str:
    number = int(age)
    if english:
        return "1 year" if number == 1 else f"{number} years"
    tail = number % 100
    if 11 <= tail <= 14:
        word = "лет"
    elif number % 10 == 1:
        word = "год"
    elif number % 10 in (2, 3, 4):
        word = "года"
    else:
        word = "лет"
    return f"{number} {word}"


def _name(value: str) -> str:
    parts = []
    for word in str(value or "").split():
        parts.append(word[:1].upper() + word[1:] if word else word)
    return " ".join(parts)


def _callouts(card: dict) -> list:
    items = []
    for which, key in (("how", "manifestation"), ("risk", "risks"), ("rec", "recommendations")):
        text = _plain(card.get(key, ""))
        if text:
            items.append({"kind": "callout", "which": which, "text": text})
    return items


def _professions(text: str, english: bool = False) -> dict | None:
    raw = _plain(text)
    if not raw:
        return None
    rows = []
    note = ""
    for line in raw.splitlines():
        line = line.strip(" ·-")
        if not line:
            continue
        if line.lower().startswith("важно:"):
            note = line.split(":", 1)[1].strip()
            continue
        if ":" in line and len(line.split(":", 1)[0]) <= 42:
            cat, listed = line.split(":", 1)
            rows.append({"cat": cat.strip(), "list": listed.strip()})
        elif " — " in line and len(line.split(" — ", 1)[0]) <= 42:
            cat, listed = line.split(" — ", 1)
            rows.append({"cat": cat.strip(), "list": listed.strip()})
    if not rows:
        rows = [{"cat": "Fields" if english else "Сферы", "list": " ".join(raw.split())}]
    return {
        "kind": "prof",
        "title": "Fitting work and fields" if english else "Подходящие профессии и сферы реализации",
        "rows": rows,
        "note": note,
    }


def _card_block(card: dict, with_professions: bool = False, english: bool = False) -> dict:
    items = []
    callouts = _callouts(card)
    if with_professions:
        prof = _professions(card.get("professions", ""), english)
        if prof and callouts:
            items.append(callouts[0])
            items.append(prof)
            items.extend(callouts[1:])
        else:
            items.extend(callouts)
            if prof:
                items.append(prof)
    else:
        items.extend(callouts)
    return {"kind": "sub", "title": _plain(card.get("title", "")), "items": items}


def _resource_chip(level: str) -> str:
    return RESOURCE_LEVEL.get(level.strip().lower(), "средняя")


def present_resource(lines: list) -> dict:
    """Те же сферы и уровни, что в PDF: закрытый словарь и фактическое число строк."""
    rows = []
    seen = set()
    for line in lines or []:
        title = _plain(line.get("title") or "")
        if not title or title in seen:
            continue
        seen.add(title)
        chip = _resource_chip(line.get("level") or "")
        rows.append({
            "title": title,
            "level": chip[:1].upper() + chip[1:],
            "chip": chip,
            "description": _plain(line.get("description") or ""),
        })
    count = len(rows)
    return {
        "lead": _sphere_lead(count) if count in _SPHERE_PREP else "",
        "lines": rows,
    }


def _sphere_lead(count: int) -> str:
    if count == 1:
        opening = "Одна сфера, на которой держится твой способ действовать в мире."
    elif count < 5:
        opening = f"{_SPHERE_NOM[count].capitalize()} сферы, на которых держится твой способ действовать в мире."
    else:
        opening = f"{_SPHERE_NOM[count].capitalize()} сфер, на которых держится твой способ действовать в мире."
    return opening + " Уровень — стартовая мощность, а не приговор."


def _energy_section(passport: dict, english: bool) -> dict | None:
    cards = (passport.get("energies") or {}).get("cards") or []
    how = "Manifestation" if english else "Проявленность"
    skew = "Skew" if english else "Перекос"
    practice = "Practice" if english else "Практика"
    blocks = []
    for card in cards:
        title = _plain(card.get("title") or "")
        subtitle = _plain(card.get("subtitle") or "")
        heading = f"{title} — {subtitle}" if subtitle else title
        items = []
        for which, label, key in (("how", how, "manifestation"), ("risk", skew, "skew"), ("rec", practice, "practice")):
            text = _plain(card.get(key) or "")
            if text:
                items.append({"kind": "callout", "which": which, "label": label, "text": text})
        if items:
            blocks.append({"kind": "sub", "title": heading, "items": items})
    if not blocks:
        return None
    if english:
        return {
            "id": "s9",
            "num": "09",
            "title": "10 energies",
            "sub": "ten short cards",
            "toc_desc": "will, mind, voice, heart, body, work, ties, resources, shadow, and path",
            "leads": ["Ten short cards: how each energy shows up, where it leans, and one practice."],
            "blocks": blocks,
            "color": "#3D4F8C",
            "color_bg": "#E8EDF6",
        }
    return {
        "id": "s9",
        "num": "09",
        "title": "10 энергий",
        "sub": "десять коротких карточек",
        "toc_desc": "воля, разум, голос, сердце, тело, дело, связи, ресурсы, тень и путь",
        "leads": ["Десять коротких карточек: как энергия проявляется, где её перекашивает и какая практика её собирает."],
        "blocks": blocks,
        "color": "#3D4F8C",
        "color_bg": "#E8EDF6",
    }


def _section(index: int, blocks: list, english: bool = False) -> dict:
    sid, num, title, sub, toc, leads = (SECTIONS_EN if english else SECTIONS)[index]
    return {
        "id": sid,
        "num": num,
        "title": title,
        "sub": sub,
        "toc_desc": toc,
        "leads": leads,
        "blocks": blocks,
    }


def passport_document(passport: dict, english: bool = False) -> dict:
    """Переводит повествовательный паспорт в данные печатного шаблона."""
    if english:
        from miniapp_en import _lead, english_narrative
        passport = english_narrative(passport)
    layers = {layer.get("id"): layer for layer in passport.get("layers") or []}
    meta = passport.get("meta") or {}
    sections = []

    sections.append(_section(0, [
        _card_block(card, english=english) for card in (layers.get("layer_1") or {}).get("cards") or []
    ], english))

    rows = []
    resource_view = present_resource((layers.get("layer_2") or {}).get("lines") or [])
    for line in resource_view["lines"]:
        rows.append([
            {"text": line["title"], "bold": True},
            {"text": line["level"], "chip": line["chip"]},
            {"text": line["description"]},
        ])
    if english:
        for row in rows:
            shown = _LEVEL_EN.get(row[1]["chip"], row[1]["text"])
            row[1]["text"] = shown
    resource = _section(1, [{
        "kind": "table",
        "headers": ["Area", "Level", "How it shows up"] if english else ["Сфера", "Уровень", "Как это выглядит в жизни"],
        "rows": rows,
        "col_widths": ["38mm", "33mm"],
    }], english)
    count = len(rows)
    if count in _SPHERE_PREP:
        if english:
            resource["toc_desc"] = "strengths and their level"
            resource["leads"] = [_lead(count)]
        else:
            resource["toc_desc"] = f"сильные стороны и их уровень по {_SPHERE_PREP[count]}"
            resource["leads"] = [resource_view["lead"]]
    sections.append(resource)

    sections.append(_section(2, [
        _card_block(card, english=english) for card in (layers.get("layer_3") or {}).get("cards") or []
    ], english))
    sections.append(_section(3, [
        _card_block(card, english=english) for card in (layers.get("layer_4") or {}).get("cards") or []
    ], english))
    sections.append(_section(4, [
        _card_block(card, english=english) for card in (layers.get("layer_5") or {}).get("cards") or []
    ], english))

    role_blocks = []
    for index, card in enumerate((layers.get("layer_6") or {}).get("cards") or []):
        role_blocks.append(_card_block(card, with_professions=index == 0, english=english))
    sections.append(_section(5, role_blocks, english))

    timeline = (layers.get("layer_7") or {}).get("timeline") or []
    cycle_rows = []
    for row in timeline:
        cycle_rows.append([
            {"text": _plain(row.get("horizon", "")), "bold": True},
            {"text": _plain(row.get("period", ""))},
            {"text": _plain(row.get("focus", ""))},
        ])
    epochs = []
    for row in (layers.get("layer_7") or {}).get("epochs") or []:
        age = _plain(row.get("period", ""))
        if age and not english and not age.endswith("лет"):
            age = f"{age} лет"
        epochs.append({
            "age": age,
            "age_style": EPOCH_STYLE,
            "name": _plain(row.get("title", "")),
            "text": _plain(row.get("focus", "")),
        })
    sections.append(_section(6, [
        {
            "kind": "sub",
            "title": "Your cycles: stage, year, month, and day" if english else "Твои циклы: этап, год, месяц, день",
            "items": [{
                "kind": "table",
                "headers": ["Cycle", "Period", "Where to put your attention"] if english else ["Цикл", "Период", "На чём сделать фокус"],
                "rows": cycle_rows,
                "col_widths": ["38mm", "32mm", "100mm"],
            }],
        },
        {
            "kind": "sub",
            "title": "Four periods of your life" if english else "Четыре периода твоей жизни",
            "items": [{"kind": "epochs", "items": epochs}],
        },
    ], english))

    body_layer = layers.get("layer_8") or {}
    body_blocks = [_card_block(card, english=english) for card in body_layer.get("cards") or []]
    note = str(body_layer.get("disclaimer") or "").strip()
    if note:
        body_blocks.append({
            "kind": "sub",
            "title": "Note" if english else "Важно",
            "items": [{"kind": "callout", "which": "note", "text": note}],
        })
    body_section = _section(7, body_blocks, english)
    body_section["color"] = "#2E7D87"
    body_section["color_bg"] = "#E7F3F5"
    sections.append(body_section)
    energies = _energy_section(passport, english)
    if energies:
        sections.append(energies)

    synthesis = passport.get("synthesis") or {}
    report_date = str(meta.get("today") or "")
    return {
        "forbidden": [],
        "levels_policy": "strict",
        "cover": {
            "kicker": "A personal reading" if english else "Персональный разбор",
            "title": "Soul Passport" if english else "Паспорт души",
            "subtitle": "A personal map: character, strengths, talents, and the rhythms of life" if english else "Личная карта: характер, сильные стороны, таланты и ритмы жизни",
            "intro": (
                "This document is a whole portrait of how you are built. "
                "It holds eight themes and ten energies: from character and strengths to feelings and thinking, "
                "what you want, where you can grow, work and relationships, the rhythms of life, and body signals."
            ) if english else (
                "Этот документ — целостный портрет того, как ты устроен. "
                "В нём собраны восемь тем и десять энергий: от характера и сильных сторон до эмоций и мышления, "
                "скрытых желаний, зон роста, реализации, ритмов жизни и телесных сигналов."
            ),
        },
        "owner": {
            "name": _name(meta.get("full_fio", "")),
            "birth_date": str(meta.get("dob") or ""),
            "report_date": report_date,
            "age": _years(meta.get("age") or 0, english),
        },
        "sections": sections,
        "final": {
            "title": "Summary" if english else "Итог — твоя формула баланса",
            "items": _callouts(synthesis),
            "closing": f"Soul Passport · assembled {report_date}" if english else f"Паспорт души · составлен {report_date}",
        },
    }


def _chrome(english: bool) -> dict:
    if english:
        return {
            "doc_title": "Soul Passport — a personal reading",
            "labels": {"how": "How it shows up", "risk": "Risks", "rec": "Recommendations", "note": "Note"},
            "note": "Note",
            "owner": "Holder",
            "birth": "Date of birth",
            "issued": "Date of issue",
            "age": "Age",
            "kicker": "Soul Passport",
            "contents": "Contents",
            "legend_title": "How the document is built",
            "legend_how": "the quality itself: what is built into your nature.",
            "legend_risk": "what to watch, and what can get in the way.",
            "legend_rec": "what helps, and which steps work.",
            "page": "Page ",
            "page_of": " of ",
        }
    return {
        "doc_title": "Паспорт души — персональный разбор",
            "labels": {"how": "Как проявляется", "risk": "Риски", "rec": "Рекомендации", "note": "Важно"},
        "note": "Важно",
        "owner": "Владелец",
        "birth": "Дата рождения",
        "issued": "Дата составления",
        "age": "Возраст",
        "kicker": "Паспорт души",
        "contents": "Содержание",
        "legend_title": "Как устроен документ",
        "legend_how": "суть качества: что встроено в твою природу.",
        "legend_risk": "на что смотреть внимательно и что может мешать.",
        "legend_rec": "что помогает и какие шаги работают.",
        "page": "Стр. ",
        "page_of": " из ",
    }


def render_html(passport: dict) -> str:
    from app_locale import is_en
    english = is_en()
    data = passport_document(passport, english=english)
    env = Environment(
        loader=FileSystemLoader(str(DESIGN)),
        autoescape=True,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    spec_build = importlib.util.spec_from_file_location("passport_design_build", DESIGN / "build.py")
    builder = importlib.util.module_from_spec(spec_build)
    spec_build.loader.exec_module(builder)
    ok, warnings = builder.check_spheres(data)
    if not ok:
        raise ValueError("Карта ресурсов не совпадает с контрактом: " + "; ".join(warnings))
    builder.expand_chips(data)
    html = env.get_template("template.html").render(**data, ui=_chrome(english))
    spec = importlib.util.spec_from_file_location("passport_validate", DESIGN / "validate.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    failed = [message for ok, message in module.validate(html, data) if not ok]
    if failed:
        raise ValueError("Персональные данные не попали в документ: " + "; ".join(failed))
    return html


def render_passport_pdf(passport: dict) -> bytes:
    from weasyprint import HTML

    html = render_html(passport)
    return HTML(string=html, base_url=str(DESIGN)).write_pdf()

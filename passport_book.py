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

WORDS = (
    ("Высшего Я", "внутренней опоры"),
    ("высшего Я", "внутренней опоры"),
    ("Высшим Я", "внутренней опорой"),
    ("высшим Я", "внутренней опорой"),
    ("Высшее Я", "внутренняя опора"),
    ("высшее Я", "внутренняя опора"),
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
)


def _plain(text: str) -> str:
    value = str(text or "")
    for old, new in PHRASES:
        value = value.replace(old, new)
    for old, new in WORDS:
        value = value.replace(old, new)
    value = re.sub(r"(?i)мастер-[а-яёa-z0-9]+", "", value)
    value = re.sub(r"(?i)планета:\s*", "", value)

    def rod(match: re.Match) -> str:
        word = match.group(0)
        replacement = ROD.get(word.lower(), "семья")
        if word[:1].isupper():
            replacement = replacement[:1].upper() + replacement[1:]
        return replacement

    value = re.sub(
        r"(?<![А-Яа-яЁё])[Рр]од(?:а|у|ом|е|овой|овая|овое|овые|овых|ового|овую|овым|овом|овыми)?(?![А-Яа-яЁё])",
        rod,
        value,
    )
    value = re.sub(r"[ \t]{2,}", " ", value)
    value = re.sub(r" +([,.;:])", r"\1", value)
    return value.strip()


def _years(age) -> str:
    number = int(age)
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


def _professions(text: str) -> dict | None:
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
        rows = [{"cat": "Сферы", "list": " ".join(raw.split())}]
    return {
        "kind": "prof",
        "title": "Подходящие профессии и сферы реализации",
        "rows": rows,
        "note": note,
    }


def _card_block(card: dict, with_professions: bool = False) -> dict:
    items = []
    callouts = _callouts(card)
    if with_professions:
        prof = _professions(card.get("professions", ""))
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


def _section(index: int, blocks: list) -> dict:
    sid, num, title, sub, toc, leads = SECTIONS[index]
    return {
        "id": sid,
        "num": num,
        "title": title,
        "sub": sub,
        "toc_desc": toc,
        "leads": leads,
        "blocks": blocks,
    }


def passport_document(passport: dict) -> dict:
    """Переводит повествовательный паспорт в данные печатного шаблона."""
    layers = {layer.get("id"): layer for layer in passport.get("layers") or []}
    meta = passport.get("meta") or {}
    sections = []

    sections.append(_section(0, [
        _card_block(card) for card in (layers.get("layer_1") or {}).get("cards") or []
    ]))

    rows = []
    resource_view = present_resource((layers.get("layer_2") or {}).get("lines") or [])
    for line in resource_view["lines"]:
        rows.append([
            {"text": line["title"], "bold": True},
            {"text": line["level"], "chip": line["chip"]},
            {"text": line["description"]},
        ])
    resource = _section(1, [{
        "kind": "table",
        "headers": ["Сфера", "Уровень", "Как это выглядит в жизни"],
        "rows": rows,
        "col_widths": ["38mm", "33mm"],
    }])
    count = len(rows)
    if count in _SPHERE_PREP:
        resource["toc_desc"] = f"сильные стороны и их уровень по {_SPHERE_PREP[count]}"
        resource["leads"] = [resource_view["lead"]]
    sections.append(resource)

    sections.append(_section(2, [
        _card_block(card) for card in (layers.get("layer_3") or {}).get("cards") or []
    ]))
    sections.append(_section(3, [
        _card_block(card) for card in (layers.get("layer_4") or {}).get("cards") or []
    ]))
    sections.append(_section(4, [
        _card_block(card) for card in (layers.get("layer_5") or {}).get("cards") or []
    ]))

    role_blocks = []
    for index, card in enumerate((layers.get("layer_6") or {}).get("cards") or []):
        role_blocks.append(_card_block(card, with_professions=index == 0))
    sections.append(_section(5, role_blocks))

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
        if age and not age.endswith("лет"):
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
            "title": "Твои циклы: этап, год, месяц, день",
            "items": [{
                "kind": "table",
                "headers": ["Цикл", "Период", "На чём сделать фокус"],
                "rows": cycle_rows,
                "col_widths": ["38mm", "32mm", "100mm"],
            }],
        },
        {
            "kind": "sub",
            "title": "Четыре периода твоей жизни",
            "items": [{"kind": "epochs", "items": epochs}],
        },
    ]))

    synthesis = passport.get("synthesis") or {}
    report_date = str(meta.get("today") or "")
    return {
        "forbidden": [],
        "levels_policy": "strict",
        "cover": {
            "kicker": "Персональный разбор",
            "title": "Паспорт души",
            "subtitle": "Личная карта: характер, сильные стороны, таланты и ритмы жизни",
            "intro": (
                "Этот документ — целостный портрет того, как ты устроен. "
                "В нём собраны семь тем: от характера и сильных сторон до эмоций и мышления, "
                "скрытых желаний, зон роста, реализации и ритмов жизни."
            ),
        },
        "owner": {
            "name": _name(meta.get("full_fio", "")),
            "birth_date": str(meta.get("dob") or ""),
            "report_date": report_date,
            "age": _years(meta.get("age") or 0),
        },
        "sections": sections,
        "final": {
            "title": "Итог — твоя формула баланса",
            "items": _callouts(synthesis),
            "closing": f"Паспорт души · составлен {report_date}",
        },
    }


def render_html(passport: dict) -> str:
    data = passport_document(passport)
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
    html = env.get_template("template.html").render(**data)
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

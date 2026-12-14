# -*- coding: utf-8 -*-
"""Личный код и личное число «Паспорт души» по трём этапам.

Формулы взяты из системы расчёта кодов: три этапа (Становление, Созидание,
Жатва), редукция после сложения пар, строгое сведение к одной цифре 1–9.
Мастер-числа 11, 22 и 33 не сохраняются.

Таблица букв и свёртка буквы Ё общие с расчётом фундамента, чтобы буква Ё
считалась как 7 в каждом расчёте проекта.
"""

from datetime import datetime

import foundation

# Этап 3 берёт месяц уже сведённым, а день — самим числом дня, как в контрольном примере.
POSITIONS = (
    {"position": 1, "stage": 1, "age": "0–8 лет", "age_note": "включая 8-й год", "source": "Отчество"},
    {"position": 2, "stage": 1, "age": "9–16 лет", "age_note": "", "source": "Фамилия"},
    {"position": 3, "stage": 1, "age": "17–24 года", "age_note": "", "source": "Имя"},
    {"position": 4, "stage": 2, "age": "25–32 года", "age_note": "", "source": "Год рождения"},
    {"position": 5, "stage": 2, "age": "33–40 лет", "age_note": "", "source": "День рождения"},
    {"position": 6, "stage": 2, "age": "41–48 лет", "age_note": "", "source": "Месяц рождения"},
    {"position": 7, "stage": 3, "age": "49–56 лет", "age_note": "", "source": "Отчество + год рождения"},
    {"position": 8, "stage": 3, "age": "57–64 года", "age_note": "", "source": "Фамилия + месяц рождения"},
    {"position": 9, "stage": 3, "age": "65–72 года", "age_note": "", "source": "Имя + день рождения"},
)

STAGES = (
    {
        "stage": 1,
        "title": "Становление",
        "ages": "0–24 года",
        "block": "Духовные задачи",
        "positions": (1, 2, 3),
        "curator": "Курируются духовным миром",
    },
    {
        "stage": 2,
        "title": "Созидание",
        "ages": "25–48 лет",
        "block": "Кармические задачи",
        "positions": (4, 5, 6),
        "curator": "Курируются владыками кармы",
    },
    {
        "stage": 3,
        "title": "Жатва",
        "ages": "49–72 года",
        "block": "Родовые задачи",
        "positions": (7, 8, 9),
        "curator": "Курируются родовыми эгрегорами",
    },
)

# Происхождение задачи по позиции личного кода.
ORIGINS = {
    1: "Задача, предложенная духами-консультантами",
    2: "Задача, выбранная самим воплощаемым духом",
    3: "Задача, предложенная сознанием Абсолюта",
    4: "Кармическая задача прошлого воплощения в тонком мире",
    5: "Кармическая задача прошлого воплощения в плотном мире вне Земли",
    6: "Кармическая задача прошлого воплощения в плотном мире на Земле",
    7: "Родовая задача по линии матери",
    8: "Родовая задача по линии отца",
    9: "Родовая задача по линии той семьи, в которой родился человек",
}

TASK_TITLES = {
    1: "Радость, творчество, созидание",
    2: "Уверенность, доверие, верность",
    3: "Смелость, справедливость, защита",
    4: "Физический труд, смирение, служение",
    5: "Познание мира, открытие, обновление",
    6: "Любовь, принятие, прощение",
    7: "Обучение других, создание организаций, ответственность",
    8: "Испытание властью и материальными ценностями, щедрость и благородство",
    9: "Проповедь о Боге, контактерство, религиозная и психологическая деятельность",
}

# Краткие описания собраны по подробным описаниям задач. Полный текст остаётся в источнике.
TASK_BRIEFS = {
    1: (
        "Задача связана с развитием творческого начала: любые виды творчества, изучение творчества "
        "народов, хобби или профессия, распространение творчества, обучение других. Творческое "
        "начинание должно дарить радость и быть созидательным, светлым, во благо и с любовью к "
        "процессу. Такое творчество повышает вибрации души и уровень духа, а творчество во вред "
        "себе и окружающим их понижает."
    ),
    2: (
        "Задача направлена на веру в себя и в духовный мир, на верность себе, своим принципам, "
        "отечеству, семье, призванию и своему слову. Нужно укреплять уверенность в себе и в выбранном "
        "деле, учиться доверять себе, близким и законам мироздания и хранить верность принципам, "
        "друзьям и семейным традициям. Эти качества повышают вибрации и уровень духа, их отсутствие "
        "или попрание снижает их."
    ),
    3: (
        "Смелость здесь — отсутствие необоснованных страхов, которые рождают блоки и мешают жизни. "
        "Обоснованный страх при реальной угрозе жизни и здоровью нужен, он включает самосохранение. "
        "Идти по жизни нужно смело, помня о справедливости и о безопасности себя и окружающих. "
        "Третья часть задачи — защита себя, близких, слабых, живой природы и планеты."
    ),
    4: (
        "Физический труд — испытание: нужно научиться не бояться любого труда и полюбить его, даже "
        "тяжёлый и неприятный, с благодарностью за возможность духовного роста. Смирение — жить с "
        "миром в душе при любых обстоятельствах, без осуждения, гордыни, обиды и уныния. Служение — "
        "воспринимать дело как служение на благо личного развития и распространения света "
        "безусловной любви."
    ),
    5: (
        "Познавать мир можно и не выходя из дома, а путешествия к святым местам и красотам природы "
        "полезны для развития. Открытие начинается с открытия себя: тела, души, духа и духовного "
        "мира. Обновление — не бояться перемен и развивать тягу к обновлению внутреннего мира и "
        "внешнего окружения. Познание светлого повышает вибрации и уровень духа, познание тёмного "
        "их снижает."
    ),
    6: (
        "Сначала нужно научиться безусловно любить себя, простить себя и принять себя таким, какой "
        "человек есть. Полюбив себя, человек учится любить всё и всех вокруг той любовью, которой "
        "любит Бог. Принимать стоит доброе и светлое, прощать — после осознания духовных причин "
        "негатива и после того, как подобное не повторяется. Отсутствие любви, принятия и прощения "
        "ведёт к деградации духа."
    ),
    7: (
        "Чтобы учить других доброму, светлому и полезному, сначала нужно овладеть этим самому. "
        "Создание организаций — более широкая задача: на пользу идут объединения, которые действуют "
        "во благо создателя, участников, общества, природы и планеты. Ответственность растёт вместе "
        "с численностью организации и глубиной её влияния на каждого участника."
    ),
    8: (
        "Любая должность даёт власть, и испытание властью — трудный и ответственный урок. Нужно "
        "оставаться честным и не поддаваться соблазну использовать власть и материальные ценности "
        "во вред. Испытание стоит использовать во благо себе и окружающим, чтобы не создавать "
        "кармические узлы. С подчинёнными стоит быть справедливо щедрым, а основой урока — благородство."
    ),
    9: (
        "Самая сложная из задач, близкая к задаче 7, но шире и ответственнее. Сначала она направлена "
        "на развитие духовности внутри себя. Распространять духовные знания можно после роста личной "
        "осознанности, не становясь фанатиком и следя за чистотой контактов. Сделанное в свете Бога "
        "повышает вибрации и уровень духа, фанатизм и тёмные цели их снижают."
    ),
}

# Правило смены фамилии, как оно записано в базе системы.
SURNAME_CHANGE_RULE = (
    "Если личные данные изменены официально, с новыми документами, меняется часть личного кода "
    "и может измениться личное число, а значит и главная задача. Личное число и личная задача "
    "могут остаться прежними. Личный код может измениться частично или остаться прежним. "
    "Неофициальная или незаконная смена данных коды не меняет.\n\n"
    "Старые задачи не отменяются. Нужно выполнить и задачи старого кода, и новые задачи нового "
    "кода. Чем больше раз меняются личные данные, тем больше задач добавляется. При каждой "
    "официальной смене расчёт делается отдельно на каждый вариант ФИО. Старые и новые задачи "
    "складываются. Новые данные не освобождают от прежних задач."
)

FATHER_NAME_RULE = "если у человека нет отчества, пишется имя отца."

# Отдельного правила для суммы, кратной девяти, в источниках нет.
# Используется общее сведение: пока сумма больше 9, её цифры складываются снова,
# пока не останется число от 1 до 9. Сумма 9 остаётся 9, сумма 18 даёт 9, сумма 27 даёт 9.
NINE_MULTIPLE_NOTE = (
    "Отдельного правила для суммы, кратной девяти, в источниках нет. "
    "Используется общее сведение: пока сумма больше 9, её цифры складываются снова, "
    "пока не останется число от 1 до 9."
)


class CodesError(ValueError):
    """Вход нельзя посчитать: нет имени, даты или имени отца при пустом отчестве."""


def reduce_digit(n: int) -> int:
    """Сводит число к одной цифре 1–9. Мастер-числа не сохраняются.

    Сумма, кратная девяти и большая 9, по общему сведению даёт 9.
    """
    value = foundation.reduce_strict(n)
    return value


def _clean(text: str) -> str:
    return " ".join(str(text or "").split())


def _missing(text: str) -> bool:
    return _clean(text) in {"", "-", "—"}


def _has_letters(text: str) -> bool:
    return any(char.isalpha() for char in foundation._fold_yo(text))


def _word_digit(text: str, field: str) -> tuple[int, int]:
    """Сумма букв и её строгое сведение. Возвращает (сумма, цифра)."""
    clean = _clean(text)
    if _missing(clean) or not _has_letters(clean):
        raise CodesError(field)
    total = foundation.word_sum(clean)
    if total <= 0:
        raise CodesError(field)
    digit = reduce_digit(total)
    if digit < 1 or digit > 9:
        raise CodesError(field)
    return total, digit


def _parse_date(day, month, year) -> tuple[int, int, int]:
    try:
        day_n, month_n, year_n = int(day), int(month), int(year)
        born = datetime(year_n, month_n, day_n)
    except (TypeError, ValueError):
        raise CodesError("date") from None
    if born.year < 1900 or born.year > 2100:
        raise CodesError("date")
    return born.day, born.month, born.year


def _date_from_text(raw: str) -> tuple[int, int, int]:
    text = _clean(raw)
    try:
        born = datetime.strptime(text, "%d.%m.%Y")
    except ValueError:
        raise CodesError("date") from None
    return _parse_date(born.day, born.month, born.year)


def _patronymic_source(middle: str, father_name: str) -> tuple[str, bool]:
    """Отчество, а если его нет — имя отца."""
    if not _missing(middle):
        return _clean(middle), False
    if _missing(father_name):
        raise CodesError("father")
    return _clean(father_name), True


def _task(digit: int) -> dict:
    return {
        "digit": digit,
        "title": TASK_TITLES[digit],
        "brief": TASK_BRIEFS[digit],
    }


def _importance(digits: list[int], personal: int) -> list[dict]:
    marks = []
    for number in range(1, 10):
        count = digits.count(number)
        repeated = count >= 2
        matches_personal = number == personal and count >= 1
        if not repeated and not matches_personal:
            continue
        marks.append({
            "digit": number,
            "count": count,
            "title": TASK_TITLES[number],
            "repeated": repeated,
            "matches_personal": matches_personal,
        })
    return marks


def calculate_codes(
    last: str,
    first: str,
    middle: str,
    day,
    month,
    year,
    father_name: str = "",
) -> dict:
    """Личный код из 9 цифр и личное число.

    Этап 1, Становление: отчество, фамилия, имя.
    Этап 2, Созидание: год, день, месяц.
    Этап 3, Жатва: отчество + год, фамилия + месяц, имя + день.
    Редукция третьего этапа выполняется после сложения пары.
    Месяц на третьем этапе берётся уже сведённым, день — самим числом дня.
    """
    day_n, month_n, year_n = _parse_date(day, month, year)
    last_clean = _clean(last)
    first_clean = _clean(first)
    if _missing(last_clean) or _missing(first_clean):
        raise CodesError("name")

    patronymic, used_father = _patronymic_source(middle, father_name)
    patronymic_sum, patronymic_digit = _word_digit(patronymic, "father" if used_father else "middle")
    last_sum, last_digit = _word_digit(last_clean, "last")
    first_sum, first_digit = _word_digit(first_clean, "first")

    year_digit = reduce_digit(year_n)
    day_digit = reduce_digit(day_n)
    month_digit = reduce_digit(month_n)
    if min(year_digit, day_digit, month_digit) < 1:
        raise CodesError("date")

    # Этап 3: сначала сложение пары, затем редукция суммы.
    pair_year = patronymic_digit + year_digit
    pair_month = last_digit + month_digit
    pair_day = first_digit + day_n
    third = (
        reduce_digit(pair_year),
        reduce_digit(pair_month),
        reduce_digit(pair_day),
    )

    digits = [
        patronymic_digit,
        last_digit,
        first_digit,
        year_digit,
        day_digit,
        month_digit,
        third[0],
        third[1],
        third[2],
    ]
    if any(digit < 1 or digit > 9 for digit in digits):
        raise CodesError("reduce")

    digit_sum = sum(digits)
    personal = reduce_digit(digit_sum)
    groups = [
        "".join(str(digit) for digit in digits[0:3]),
        "".join(str(digit) for digit in digits[3:6]),
        "".join(str(digit) for digit in digits[6:9]),
    ]
    positions = []
    for meta, digit in zip(POSITIONS, digits):
        task = _task(digit)
        positions.append({
            **meta,
            "digit": digit,
            "origin": ORIGINS[meta["position"]],
            "block": STAGES[meta["stage"] - 1]["block"],
            "task_title": task["title"],
            "task_brief": task["brief"],
            "repeated": digits.count(digit) >= 2,
            "matches_personal": digit == personal,
        })

    stages = []
    for stage in STAGES:
        rows = [positions[index - 1] for index in stage["positions"]]
        stages.append({
            **stage,
            "group": "".join(str(row["digit"]) for row in rows),
            "positions": rows,
        })

    return {
        "last": last_clean,
        "first": first_clean,
        "middle": "" if _missing(middle) else _clean(middle),
        "father_name": _clean(father_name) if used_father else "",
        "used_father_name": used_father,
        "patronymic_used": patronymic,
        "date": f"{day_n:02d}.{month_n:02d}.{year_n:04d}",
        "day": day_n,
        "month": month_n,
        "year": year_n,
        "digits": digits,
        "groups": groups,
        "code": " ".join(groups),
        "code_plain": "".join(str(digit) for digit in digits),
        "personal_number": personal,
        "personal_title": TASK_TITLES[personal],
        "personal_brief": TASK_BRIEFS[personal],
        "digit_sum": digit_sum,
        "stages": stages,
        "positions": positions,
        "importance": _importance(digits, personal),
        "steps": {
            "patronymic_sum": patronymic_sum,
            "last_sum": last_sum,
            "first_sum": first_sum,
            "patronymic": patronymic_digit,
            "last": last_digit,
            "first": first_digit,
            "year": year_digit,
            "day": day_digit,
            "month": month_digit,
            "pair_year": pair_year,
            "pair_month": pair_month,
            "pair_day": pair_day,
        },
        "father_name_rule": FATHER_NAME_RULE,
        "surname_change_rule": SURNAME_CHANGE_RULE,
        "nine_multiple_note": NINE_MULTIPLE_NOTE,
    }


def calculate_from_payload(payload: dict) -> dict:
    """Разбор полей формы: фамилия, имя, отчество, имя отца, дата."""
    if not isinstance(payload, dict):
        raise CodesError("name")
    last = payload.get("last") or ""
    first = payload.get("first") or ""
    middle = payload.get("middle") or ""
    father_name = payload.get("father_name") or payload.get("father") or ""
    if payload.get("date") or payload.get("birth_date"):
        day, month, year = _date_from_text(payload.get("date") or payload.get("birth_date"))
    else:
        day, month, year = payload.get("d"), payload.get("m"), payload.get("y")
        if day is None and payload.get("day") is not None:
            day, month, year = payload.get("day"), payload.get("month"), payload.get("year")
    result = calculate_codes(last, first, middle, day, month, year, father_name=father_name)

    previous = payload.get("previous")
    if isinstance(previous, dict) and any(_clean(previous.get(key)) for key in ("last", "first", "middle")):
        prev_middle = previous.get("middle")
        if prev_middle is None or _missing(prev_middle):
            prev_middle = middle
        prev_father = previous.get("father_name") or father_name
        result["previous"] = calculate_codes(
            previous.get("last") or last,
            previous.get("first") or first,
            prev_middle,
            day,
            month,
            year,
            father_name=prev_father,
        )
    return result

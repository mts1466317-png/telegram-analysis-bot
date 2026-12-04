# -*- coding: utf-8 -*-
"""English wording for the mini-app reading. The Russian payload stays the source."""

import re

TITLE_EN = {
    "1. Характер и жизненная задача": "1. Character and life task",
    "2. Сильные стороны": "2. Strengths",
    "3. Таланты, желания и первое впечатление": "3. Talents, wishes, and first impression",
    "4. Тело, чувства и мысли": "4. Body, feelings, and thoughts",
    "5. Где труднее и куда расти": "5. Where it is harder, and where to grow",
    "6. Работа, деньги и отношения": "6. Work, money, and relationships",
    "7. Периоды жизни": "7. Life periods",
    "8. Телесные сигналы и антистресс-карта": "8. Body signals and a stress map",
    "Итог": "Summary",
}

CARD_TITLE_EN = {
    "Твоё сознание и способ принимать решения": "How you think and make decisions",
    "Твоя жизненная задача и главный вектор": "Your life task and direction",
    "Природные таланты и инструменты реализации": "Natural talents and how to use them",
    "Истинные желания — чего на самом деле хочет душа": "What you really want",
    "Первое впечатление — как тебя считывают окружающие": "The first impression you make",
    "Сила и поддержка рода": "Support from your family",
    "Физическое тело и жизненный ресурс": "Your body and physical energy",
    "Астральное тело — мир твоих эмоций": "Feelings and emotions",
    "Ментальное тело — как работает твоё мышление": "How your thinking works",
    "Высшее Я — зрелая опора духа": "Inner steadiness",
    "Родовая программа — задача, которую ты исцеляешь": "A family pattern you can change",
    "Глубинный урок трансформации": "The lesson in how you change",
    "Навыки осознанной наработки": "Skills you can build on purpose",
    "Главный внутренний вызов": "Your main inner challenge",
    "Социальная задача — чего от тебя ждёт мир": "What other people need from you",
    "Финансовый поток — как к тебе приходят деньги": "How money comes to you",
    "Код партнёрства — как ты строишь близость": "How you build a close relationship",
}

LINE_TITLE_EN = {
    "Целеустремлённость": "Sense of direction",
    "Самооценка и воля": "Confidence and will",
    "Материальная опора и труд": "Work and material footing",
    "Отношения и семья": "Relationships and family",
    "Стабильность и гибкость": "Stability and flexibility",
}

LEVEL_EN = {
    "Очень сильная": "Very strong",
    "Сильная": "Strong",
    "Средняя": "Moderate",
    "Развивается": "Developing",
    "Зона роста": "Room to grow",
}

HORIZON_EN = {
    "Семилетний этап": "Seven-year stage",
    "Личный год": "Year",
    "Личный месяц": "Month",
    "Личный день": "Day",
}

EPOCH_EN = {
    "Первая эпоха": "First period",
    "Вторая эпоха": "Second period",
    "Третья эпоха": "Third period",
    "Четвёртая эпоха": "Fourth period",
    "Четвертая эпоха": "Fourth period",
}

MONTH_EN = {
    "Январь": "January",
    "Февраль": "February",
    "Март": "March",
    "Апрель": "April",
    "Май": "May",
    "Июнь": "June",
    "Июль": "July",
    "Август": "August",
    "Сентябрь": "September",
    "Октябрь": "October",
    "Ноябрь": "November",
    "Декабрь": "December",
}

TEXT_EN = {
    "Семилетний этап нового старта, личного авторства и смелого выхода на самостоятельный путь.": "A seven-year stage of a new start, personal authorship, and a bold step onto your own path.",
    "Эпоха яркой инициативы, становления личного имени и создания собственных проектов с нуля.": "A period of clear initiative, making your own name, and starting projects from scratch.",
    "Год новых начинаний и личной инициативы: лучшее время для запуска своих идей и смены курса.": "A year of new beginnings and personal initiative: the best time to launch your ideas and change course.",
    "Месяц первого шага: бери управление в свои руки и запускай то, что давно откладывал.": "A month for the first step: take the lead and start what you have been postponing.",
    "День личного импульса: отлично подходит для самостоятельных решений и уверенного старта.": "A day of personal impulse: good for your own decisions and a confident start.",
    "Семилетний этап выстраивания глубоких связей, дипломатии, внутреннего равновесия и надёжных партнёрств.": "A seven-year stage of deeper bonds, diplomacy, inner balance, and reliable partnerships.",
    "Эпоха союзов, тонкого чувствования людей и укрепления эмоционального и семейного тыла.": "A period of alliances, reading people well, and strengthening your emotional and family base.",
    "Год партнёрства, терпения и тонкой настройки: главные результаты приходят через союзы и доверие.": "A year of partnership, patience, and fine tuning: the main results come through alliances and trust.",
    "Месяц сотрудничества: прислушивайся к нюансам, договаривайся и не форсируй события.": "A month of cooperation: listen for the details, make agreements, and do not force events.",
    "День тихого ритма: береги внутреннее спокойствие, общайся с близкими и доверяй интуиции.": "A quiet day: protect your calm, talk with people close to you, and trust your sense of things.",
    "Семилетний этап яркого самовыражения, обучения, новых контактов и творческого расцвета.": "A seven-year stage of clear self-expression, learning, new contacts, and creative growth.",
    "Эпоха слова, коммуникации, лёгкости и реализации через идеи, творчество и широкое окружение.": "A period of words, communication, ease, and results through ideas, creativity, and a wide circle.",
    "Год общения, обучения и проявленности: делись идеями, расширяй круг связей и пробуй новые форматы.": "A year of conversation, learning, and being visible: share ideas, widen your circle, and try new formats.",
    "Месяц живых контактов: удачное время для переговоров, публикаций и свежих впечатлений.": "A month of live contact: a good time for talks, publishing, and new impressions.",
    "День лёгкости и общения: хорошо идут встречи, тексты, мозговые штурмы и короткие поездки.": "A light day for conversation: meetings, writing, brainstorms, and short trips go well.",
    "Семилетний этап создания красоты, качества, материальной ценности и гармоничных отношений.": "A seven-year stage of beauty, quality, material value, and harmonious relationships.",
    "Эпоха эстетики, зрелого вкуса, укрепления репутации и построения достойного, комфортного уклада.": "A period of taste, a stronger reputation, and building a decent, comfortable way of life.",
    "Год качества и гармонии: инвестируй в эстетику, ценность продукта, отношения и личный комфорт.": "A year of quality and harmony: invest in how things look, in the value of your work, in relationships, and in your own comfort.",
    "Месяц наведения красоты и порядка: полируй детали, укрепляй договорённости и береги ресурс.": "A month for beauty and order: polish the details, confirm agreements, and protect your energy.",
    "День вкуса и меры: порадуй себя качественными вещами, спокойной обстановкой и приятным общением.": "A day of taste and measure: enjoy good things, a calm setting, and pleasant company.",
    "Семилетний этап активного прорыва, смелых перемен, наработки личной силы и расширения границ.": "A seven-year stage of a real push, bold changes, personal strength, and wider limits.",
    "Эпоха смелого действия, динамичного роста, лидерства и воплощения амбиций в реальных победах.": "A period of bold action, fast growth, leadership, and turning ambition into real results.",
    "Год движения и прорыва: смело обновляй стратегию, действуй решительно и выходи из застоя.": "A year of movement and breakthrough: update your strategy, act decisively, and leave the stall.",
    "Месяц высокой динамики: время быстрых тестов, активных шагов и смелых решений.": "A fast month: a time for quick tests, active steps, and bold decisions.",
    "День энергии и действия: направляй напор в конкретную задачу или спорт, избегая лишних споров.": "A day of energy and action: put the drive into one task or into sport, and skip extra arguments.",
    "Семилетний этап расширения горизонтов, больших смыслов, наставничества и выхода на новый масштаб.": "A seven-year stage of a wider horizon, larger meaning, mentoring, and a new scale.",
    "Эпоха авторитета, вдохновения, обучения и создания проектов с широким влиянием на людей.": "A period of authority, inspiration, teaching, and projects that reach many people.",
    "Год расширения, смысла и масштабирования: идеальное время для роста аудитории, обучения и укрепления авторитета.": "A year of reach, meaning, and scale: a good time to grow an audience, learn, and strengthen your authority.",
    "Месяц больших перспектив: мысли шире, планируй рост и делись опытом с миром.": "A month of larger prospects: think wider, plan the growth, and share what you know.",
    "День вдохновения и щедрости: хорошо видеть общую картину, учиться и поддерживать других.": "A day of inspiration and generosity: see the whole picture, learn, and support other people.",
    "Семилетний этап созревания, выстраивания прочного фундамента, глубокой экспертизы и дисциплины.": "A seven-year stage of maturing, a solid foundation, deep skill, and discipline.",
    "Эпоха мудрости, системного мастерства и создания устойчивых структур, проверенных временем.": "A period of wisdom, systematic skill, and structures that hold up over time.",
    "Год структуры и глубины: укрепляй фундамент, оттачивай мастерство и работай на долгосрочный результат.": "A year of structure and depth: strengthen the foundation, sharpen the skill, and work for a long result.",
    "Месяц фокуса и порядка: убери лишнее, наведи системность в делах и береги режим.": "A month of focus and order: remove the extra, put the work in order, and keep your routine.",
    "День ясности и концентрации: идеально для глубокой аналитической работы и спокойного планирования.": "A day of clarity and concentration: good for deep work and calm planning.",
    "Семилетний этап обновления, внутренней свободы, нестандартных решений и технологического рывка.": "A seven-year stage of renewal, inner freedom, unusual solutions, and a technical leap.",
    "Эпоха независимости, инноваций и смелого создания новых систем, опережающих время.": "A period of independence, new ideas, and building systems that are ahead of their time.",
    "Год обновления и свободы: пересобирай устаревшие форматы и внедряй смелые, оригинальные идеи.": "A year of renewal and freedom: rebuild outdated formats and bring in bold, original ideas.",
    "Месяц прорыва и обновления: удачный период для пересборки архитектуры проектов и выхода из старых рамок.": "A month of breakthrough and renewal: a good time to rebuild how a project works and leave the old frame.",
    "День свежих инсайтов: позволяй себе нестандартный взгляд и не держись за скучные шаблоны.": "A day of fresh insight: allow an unusual view and do not cling to dull templates.",
    "Семилетний этап глубинного осмысления, творчества, тонкой интуиции и завершения старых циклов.": "A seven-year stage of deeper understanding, creativity, a fine sense of things, and closing old cycles.",
    "Эпоха глубины, мудрости, творчества и создания смысловых проектов с большим человеческим откликом.": "A period of depth, wisdom, creativity, and projects that people feel strongly.",
    "Год подведения итогов и глубины: завершай отжившее, освобождай место для нового и доверяй чутью.": "A year of summing up and depth: finish what is over, make room for the new, and trust your sense of it.",
    "Месяц мягкого завершения: закрой старые хвосты, посвяти время творчеству и внутреннему отдыху.": "A month of a soft ending: close old loose ends, and give time to creativity and rest.",
    "День тишины и смысла: хорошо наблюдать, завершать дела и прислушиваться к тонким ощущениям.": "A quiet day of meaning: good for watching, finishing things, and listening to subtle feelings.",
    "День тонких инсайтов: прислушивайся к интуиции, фиксируй идеи и не перегружай себя лишней суетой.": "A day of subtle insight: listen to your sense of things, write the ideas down, and skip extra fuss.",
    "Глубокий этап интуиции, эмпатии и создания своего «живого» дела, основанного на доверии и искренности.": "A deep stage of intuition, empathy, and building a living practice based on trust and sincerity.",
    "Эпоха тонкого вдохновения, сильного эмоционального влияния и создания проектов, которым люди доверяют.": "A period of quiet inspiration, strong emotional influence, and projects people trust.",
    "Год тонкого чутья и вдохновения: прислушивайся к внутреннему голосу и строй дела через искренний контакт.": "A year of a fine sense and inspiration: listen to your inner voice and build the work through honest contact.",
    "Месяц высокой интуиции: важные ответы приходят в тишине — береги нервную систему и доверяй отклику.": "A month of strong intuition: the important answers come in quiet. Protect your nerves and trust the response.",
    "Масштабный семилетний этап воплощения больших, красивых и устойчивых замыслов в реальность.": "A large seven-year stage of turning big, well-made, lasting plans into something real.",
    "Эпоха созидания крупных форм: ты способен построить систему или дело, которое переживёт десятилетия.": "A period of building large forms: you can make a system or a practice that lasts for decades.",
    "Год большого строительства: переводи смелые мечты в конкретную, качественную и масштабируемую форму.": "A year of large building: turn bold wishes into a concrete, well-made form that can grow.",
    "Месяц архитектурных шагов: соединяй вкус, качество и системный подход в ключевом проекте.": "A month of structural steps: join taste, quality, and a clear system in the main project.",
    "День созидательной точности: сделай один конкретный, качественный шаг к своей большой цели.": "A day of precise making: take one concrete, well-made step toward the large goal.",
    "Редкий семилетний этап зрелого наставничества, большого сердца и передачи глубоких смыслов миру.": "A rare seven-year stage of mature mentoring, a large heart, and passing on what you understand.",
    "Эпоха светлого влияния, просвещения и созидания проектов, которые меняют качество жизни людей.": "A period of a bright influence, teaching, and projects that change the quality of people's lives.",
    "Год высокого смысла и отдачи: делись накопленной мудростью, вдохновляй и масштабируй пользу.": "A year of high meaning and giving: share what you have learned, inspire, and widen the benefit.",
    "Месяц тепла и наставничества: твоё слово и поддержка сейчас особенно сильны для окружающих.": "A month of warmth and mentoring: your words and support are especially strong for the people around you.",
    "День открытого сердца: действуй из щедрости и спокойного достоинства, не забывая о себе.": "A day of an open heart: act from generosity and calm dignity, and do not forget yourself.",
    "Ты не привязываешься к жёстким долгосрочным планам и лучше всего раскрываешься в живом потоке, когда цель вдохновляет тебя здесь и сейчас.": "You do not cling to rigid long-term plans. You do best in a living flow, when the goal inspires you right now.",
    "У тебя здоровый баланс между амбицией и гибкостью: ты умеешь ставить ясные цели и спокойно доходить до них без лишнего надрыва.": "You balance ambition and flexibility: you can set a clear goal and reach it without burning out.",
    "Ты ставишь высокие цели и способен идти к ним системно и упорно. Важно не сгорать от завышенных сроков и давать себе время на восстановление.": "You set high goals and can pursue them steadily. Do not burn out on deadlines that are too tight, and leave time to recover.",
    "Ты тонко реагируешь на обратную связь и атмосферу вокруг. Твоя сила растёт, когда ты опираешься на собственные факты и достижения, а не на чужие оценки.": "You feel feedback and the mood around you sharply. Your strength grows when you rely on your own facts and results, not on other people's ratings.",
    "В тебе заложены здоровая воля и внутренняя независимость. Тебе не нужно чужое одобрение, чтобы понимать свою ценность и отстаивать решения.": "You have a healthy will and inner independence. You do not need someone else's approval to know your worth and stand by a decision.",
    "Очень яркий внутренний стержень и высокая уверенность в себе. Важно направлять эту силу в масштабные задачи, сохраняя уважение к чужой позиции.": "A very clear inner core and high confidence. Put that force into large tasks, and keep respect for another person's position.",
    "Тебя не вдохновляет однообразная рутина — твоя реализация лежит через идеи, общение, творчество и нестандартные форматы работы.": "Routine does not inspire you. You do your best work through ideas, conversation, creativity, and unusual formats.",
    "У тебя сильный потенциал мастерства — ты способен не просто придумывать идеи, а своими руками и головой доводить их до качественного, осязаемого продукта.": "You have a strong chance of real skill: you can not only invent an idea, but finish it into a solid, tangible result.",
    "Высокая работоспособность и умение создавать прочный материальный результат. Важно не уходить в трудоголизм и вовремя переключаться на отдых.": "You can work hard and make a solid material result. Do not slide into overwork, and switch to rest in time.",
    "Ты не терпишь давления, рамок и «обязаловки» в близости. Отношения строишь не по шаблону, а осознанно — рядом с человеком, которого действительно выбираешь.": "You do not tolerate pressure or a forced script in closeness. You build a relationship on purpose, with a person you actually choose.",
    "Для тебя важны тепло, верность и взаимная поддержка в близком кругу. Ты умеешь сочетать заботу о семье с личными интересами.": "Warmth, loyalty, and mutual support in a close circle matter to you. You can combine care for the family with your own interests.",
    "Семья и близкие люди — один из главных источников твоей силы. Важно сохранять личные границы, чтобы забота не превращалась в растворение.": "Family and close people are one of your main sources of strength. Keep personal boundaries so care does not turn into losing yourself.",
    "Ты легко адаптируешься к новому и не прирастаешь к старым привычкам, если видишь, что они перестали работать.": "You adapt to the new easily and do not stick to old habits once you see they have stopped working.",
    "Ты умеешь ценить надёжный уклад, но при необходимости способен спокойно обновить привычки и стратегию.": "You value a reliable way of life, and you can still update habits and strategy calmly when you need to.",
    "Ты любишь предсказуемость, проверенные правила и верность традициям. Полезно время от времени осознанно впускать в жизнь свежие перемены.": "You like predictability, tested rules, and loyalty to tradition. It helps to let a fresh change in on purpose from time to time.",
}

_AGE_RANGE = re.compile(r"(\d+)\s*[–—-]\s*(\d+)\s*лет")
_AGE_PLUS = re.compile(r"(\d+)\+\s*лет")
_AGE_ONE = re.compile(r"(\d+)\s*лет")
_YEAR_WORD = re.compile(r"(\d{4})\s*год")


CORE_EN = {
    "волевое лидерство и авторский импульс": "a strong will and the impulse to lead",
    "тонкую чуткость и дипломатию": "a fine sensitivity and diplomacy",
    "живой ум и дар коммуникации": "a lively mind and a gift for communication",
    "чувство меры, вкуса и гармонии": "a sense of measure, taste, and harmony",
    "энергию действия и смелого прорыва": "the energy of action and a bold push",
    "широту взглядов и стремление к смыслу": "a wide view and a pull toward meaning",
    "структурный фундамент и выдержку": "a solid foundation and staying power",
    "независимость и новаторский взгляд": "independence and a fresh way of seeing",
    "глубину, сострадание и образность": "depth, compassion, and imagination",
    "редкую интуитивную проводимость": "a rare intuitive sensitivity",
    "способность воплощать масштабные формы": "the ability to build large, lasting forms",
    "зрелую мудрость и дар вдохновлять": "mature wisdom and a gift for inspiring people",
    "внутренняя сила": "inner strength",
    "стремление к подлинности": "a pull toward what is genuine",
}

TALENT_EN = {
    "умение запускать новое с нуля": "the ability to start something new from nothing",
    "талант строить доверительные союзы": "a talent for building alliances people trust",
    "силу слова и свежих идей": "the force of words and fresh ideas",
    "способность создавать красоту и ценность": "the ability to make beauty and real value",
    "динамику и умение побеждать в переменах": "drive, and the ability to come through change",
    "стратегический масштаб и наставничество": "strategic scale and mentoring",
    "глубокую экспертизу и системность": "deep skill and a systematic mind",
    "оригинальность и смелые инновации": "originality and bold new ideas",
    "образную глубину и видение скрытых смыслов": "imaginative depth and a sense of hidden meaning",
    "искреннюю эмпатию и живой контакт с людьми": "honest empathy and a living contact with people",
    "архитектурный масштаб и высокий стандарт": "a builder's scale and a high standard",
    "передачу смыслов, меняющих жизнь людей": "passing on meanings that change people's lives",
    "природное мастерство": "natural skill",
}

LESSON_EN = {
    "смелое личное авторство и готовность заявлять о себе первым": "bold personal authorship and the willingness to speak first",
    "мягкая дипломатия и умение слышать тонкие нюансы в партнёрстве": "quiet diplomacy and hearing the fine points in a partnership",
    "лёгкость самовыражения, живое слово и открытая коммуникация": "ease of expression, a living word, and open communication",
    "уважение к собственной ценности, эстетике и спокойному комфорту": "respect for your own worth, for beauty, and for calm comfort",
    "решительность в действии, смелость и защита личных границ": "decisiveness, courage, and protecting personal boundaries",
    "широта взглядов, доверие к масштабу и умение мыслить перспективно": "a wide view, trust in a larger scale, and thinking ahead",
    "терпение, структурность и выдержка на длинной дистанции": "patience, structure, and staying power over a long distance",
    "смелость в резких переменах и выход за рамки привычного": "courage in sharp change and stepping outside the familiar",
    "глубокое сострадание, интуиция и умение отпускать контроль": "deep compassion, intuition, and the ability to let go of control",
}

_SYN_MAN_MARK = "когда ты не разделяешь эти грани, а позволяешь им работать вместе"
_LESSON_PREFIX = (
    "Есть зоны, которые не даются тебе «на автомате», а становятся твоим сильным козырем, "
    "когда ты развиваешь их осознанно: "
)
_SYN_REC_PREFIX = "Твоя точка максимальной силы в текущем году — опираться на ритм периода: "
_SYN_REC_SUFFIX = (
    " Соединяй свою природную глубину с простыми регулярными шагами — "
    "именно так раскрывается весь потенциал твоего «Паспорта души»."
)


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip())


def english_passage(text: str) -> str:
    """Translate one reading paragraph. Unknown text is left as it is."""
    key = _norm(text)
    if key in TEXT_EN:
        return TEXT_EN[key]
    from miniapp_en_cards import CARD_BODIES
    found = CARD_BODIES.get(key)
    if found:
        return found
    if key.startswith("В твоём портрете соединились ") and _SYN_MAN_MARK in key:
        pair, rest = key[len("В твоём портрете соединились "):].split(". В глубине души тебя ведёт ", 1)
        soul = rest.split(":", 1)[0]
        core, talent = pair, ""
        for phrase in sorted(TALENT_EN, key=len, reverse=True):
            suffix = f" и {phrase}"
            if pair.endswith(suffix):
                core, talent = pair[: -len(suffix)], phrase
                break
        return (
            f"Your portrait brings together {CORE_EN.get(core, core)} with {TALENT_EN.get(talent, talent)}. "
            f"Underneath, you are led by {CORE_EN.get(soul, soul)}: "
            "when you let these sides work together, your real wholeness and your strongest result appear."
        )
    if key.startswith("Главный внутренний конфликт возникает тогда"):
        return (
            "The main inner conflict appears when outside expectations, and the habit of controlling everything, "
            "drown out your living response. In those periods inspiration leaves and the natural flow of chances slows down."
        )
    if key.startswith(_SYN_REC_PREFIX) and "Паспорта души" in key:
        middle = key[len(_SYN_REC_PREFIX):]
        year = middle.split(" Соединяй ", 1)[0]
        year_en = TEXT_EN.get(year, year)
        return (
            f"Your strongest point this year is to follow the rhythm of the period: {year_en} "
            "Join your natural depth with simple, regular steps. That is how the whole Soul Passport opens."
        )
    if key.startswith(_LESSON_PREFIX):
        joined = key[len(_LESSON_PREFIX):].rstrip(".")
        parts = [LESSON_EN.get(part, part) for part in joined.split("; ")]
        return (
            "Some areas do not come to you automatically. They become a real strength "
            "when you develop them on purpose: " + "; ".join(parts) + "."
        )
    fixed = {
        "В твоём имени уже представлены все базовые качества — у тебя изначально сбалансированный набор инструментов для взаимодействия с миром.": "Your name already holds the basic qualities. You start with a balanced set of tools for meeting the world.",
        "Привычка полагаться на природный баланс может иногда снижать желание углубляться в одну конкретную специализацию.": "Relying on that natural balance can sometimes weaken the wish to go deep into one specialty.",
        "Осознанно выбирать главную точку приложения сил и развивать её до уровня мастерства.": "Choose the main place to put your effort, and develop it until it becomes real skill.",
        "В стрессовых ситуациях именно в этих точках чаще всего возникает внутреннее сопротивление или желание отложить важный шаг.": "Under stress, these are the points where resistance appears, or the wish to postpone an important step.",
        "Относиться к этим качествам как к точкам роста: регулярная спокойная практика быстро превращает их в твоё преимущество.": "Treat these qualities as places to grow. Calm, regular practice turns them into an advantage.",
    }
    return fixed.get(key, text)


def _cut(text: str, max_chars: int = 95) -> str:
    text = (text or "").strip()
    if len(text) <= max_chars:
        return text
    cut = text[:max_chars].rsplit(" ", 1)[0]
    return f"{cut}…"


def _phrase_fits(full: str, partial: str) -> bool:
    words = partial.strip(" …").split()
    while words:
        chunk = " ".join(words)
        if full.startswith(chunk) or chunk.startswith(full):
            return True
        words.pop()
    return False


def _english_teaser(text: str) -> str:
    raw = (text or "").strip()
    if not raw:
        return raw
    clipped = raw.endswith("…")
    prefix = raw[:-1].strip() if clipped else raw
    direct = english_passage(prefix)
    if direct != prefix:
        return _cut(direct) if clipped else direct
    from miniapp_en_cards import CARD_BODIES
    found = []
    for source, translated in list(TEXT_EN.items()) + list(CARD_BODIES.items()):
        if source.startswith(prefix):
            found.append(translated)
    if len(found) == 1:
        return _cut(found[0]) if clipped else found[0]
    if found:
        return _cut(found[0]) if clipped else found[0]
    mark = "В твоём портрете соединились "
    if prefix.startswith(mark):
        rest = prefix[len(mark):]
        core = ""
        for phrase in sorted(CORE_EN, key=len, reverse=True):
            if rest.startswith(phrase):
                core = phrase
                rest = rest[len(phrase):].lstrip()
                if rest.startswith("и "):
                    rest = rest[2:]
                break
        talent = ""
        for phrase in sorted(TALENT_EN, key=len, reverse=True):
            if _phrase_fits(phrase, rest):
                talent = phrase
                break
        if core:
            sentence = f"Your portrait brings together {CORE_EN.get(core, core)}"
            if talent:
                sentence += f" with {TALENT_EN.get(talent, talent)}"
            sentence += "."
            return _cut(sentence) if clipped else sentence
    return raw


def _lead(count: int) -> str:
    names = {
        1: "One area",
        2: "Two areas",
        3: "Three areas",
        4: "Four areas",
        5: "Five areas",
        6: "Six areas",
        7: "Seven areas",
        8: "Eight areas",
        9: "Nine areas",
    }
    opening = names.get(count, f"{count} areas")
    return f"{opening} shape how you act. The level is a starting strength, not a verdict."


def _period(value: str) -> str:
    text = value or ""
    text = _AGE_RANGE.sub(r"ages \1–\2", text)
    text = _AGE_PLUS.sub(r"age \1 and after", text)
    text = _AGE_ONE.sub(r"age \1", text)
    text = _YEAR_WORD.sub(r"\1", text)
    for ru, en in MONTH_EN.items():
        text = text.replace(ru, en)
    return text


def english_narrative(passport: dict) -> dict:
    """Translate the calculated passport before it is printed. The Russian original stays untouched."""
    import copy

    data = copy.deepcopy(passport)
    for layer in data.get("layers") or []:
        for card in layer.get("cards") or []:
            if card.get("title"):
                card["title"] = CARD_TITLE_EN.get(card["title"], card["title"])
            for field in ("manifestation", "risks", "recommendations", "professions"):
                if card.get(field):
                    card[field] = english_passage(card[field])
        for line in layer.get("lines") or []:
            if line.get("title"):
                line["title"] = LINE_TITLE_EN.get(line["title"], line["title"])
            if line.get("description"):
                line["description"] = TEXT_EN.get(line["description"], english_passage(line["description"]))
        for row in layer.get("timeline") or []:
            row["horizon"] = HORIZON_EN.get(row.get("horizon") or "", row.get("horizon") or "")
            row["focus"] = TEXT_EN.get(row.get("focus") or "", row.get("focus") or "")
            row["period"] = _period(row.get("period") or "")
        for row in layer.get("epochs") or []:
            row["title"] = EPOCH_EN.get(row.get("title") or "", row.get("title") or "")
            row["focus"] = TEXT_EN.get(row.get("focus") or "", row.get("focus") or "")
            row["period"] = _period(row.get("period") or "")
    synthesis = data.get("synthesis") or {}
    if synthesis:
        synthesis["title"] = "Summary"
        for field in ("manifestation", "risks", "recommendations"):
            if synthesis.get(field):
                synthesis[field] = english_passage(synthesis[field])
    return data


def apply_english(payload: dict) -> dict:
    """Turn the shared reading into the English app's plain language."""
    passport = (payload.get("tabs") or {}).get("passport") or {}
    for section in passport.get("sections") or []:
        section["title"] = TITLE_EN.get(section.get("title") or "", section.get("title") or "")
        if section.get("id") == "layer_2" and section.get("lines") is not None:
            section["lead"] = _lead(len(section["lines"]))
        for line in section.get("lines") or []:
            line["title"] = LINE_TITLE_EN.get(line.get("title") or "", line.get("title") or "")
            line["level"] = LEVEL_EN.get(line.get("level") or "", line.get("level") or "")
            line["description"] = TEXT_EN.get(line.get("description") or "", line.get("description") or "")
        if section.get("teaser"):
            section["teaser"] = _english_teaser(section["teaser"])
        for card in section.get("cards") or []:
            if card.get("title"):
                card["title"] = CARD_TITLE_EN.get(card["title"], card["title"])
            for field in ("manifestation", "risks", "recommendations", "professions"):
                if card.get(field):
                    card[field] = english_passage(card[field])
            if card.get("teaser"):
                card["teaser"] = _english_teaser(card["teaser"])
        for row in section.get("epochs") or []:
            row["title"] = EPOCH_EN.get(row.get("title") or "", row.get("title") or "")
            row["focus"] = TEXT_EN.get(row.get("focus") or "", row.get("focus") or "")
            row["period"] = _period(row.get("period") or "")
    synthesis = passport.get("synthesis") or {}
    if synthesis.get("title"):
        synthesis["title"] = TITLE_EN.get(synthesis["title"], "Summary")
    for field in ("manifestation", "risks", "recommendations"):
        if synthesis.get(field):
            synthesis[field] = english_passage(synthesis[field])
    if synthesis.get("teaser"):
        synthesis["teaser"] = _english_teaser(synthesis["teaser"])
    today = (payload.get("tabs") or {}).get("today") or {}
    if today:
        today["headline"] = "Your rhythm for today"
    for card in today.get("cards") or []:
        card["horizon"] = HORIZON_EN.get(card.get("horizon") or "", card.get("horizon") or "")
        card["focus"] = TEXT_EN.get(card.get("focus") or "", card.get("focus") or "")
        card["period"] = _period(card.get("period") or "")
    pdf = (payload.get("tabs") or {}).get("pdf") or {}
    if pdf:
        pdf["cta_title"] = "Download the Soul Passport PDF" if pdf.get("ready") else "Open the full Soul Passport and PDF"
        pdf["cta_subtitle"] = "All seven chapters, your strengths, money, growth points, and four life periods."
    return payload

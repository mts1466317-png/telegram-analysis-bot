"""User-facing UI strings for RU and EN bots (same structure, different copy)."""
from __future__ import annotations

from app_locale import get_locale
from payment_config import manual_card_number

UI = {
    "ru": {
        "start_welcome": "В твоих инициалах и дате рождения уже хранятся все ответы🌟",
        "btn_start": "Старт",
        "btn_get_passport": "Получить мой Паспорт Души",
        "btn_compatibility": "❤️ Проверить совместимость",
        "btn_brand": "💼 Код бренда и даты запуска",
        "brand_prompt": (
            "Введите название бренда, канала или проекта.\n"
            "Дату запуска можно добавить в конце той же строки.\n\n"
            "Пример:\nПаспорт души 01.12.2026\n"
            "Или только название:\nПаспорт души"
        ),
        "brand_failed": "Не удалось собрать код бренда. Проверьте название и дату.",
        "brand_positioning": "Позиционирование",
        "brand_monetization": "Как монетизировать",
        "brand_risks": "Риски",
        "brand_synergy": "Синергия с основателем",
        "brand_launch": "Энергия даты запуска",
        "btn_partners": "🌛Партнерам и практикам🌜",
        "btn_rhythm_on": "🔔 Ежедневный ритм: Вкл",
        "btn_rhythm_off": "🔔 Ежедневный ритм: Выкл",
        "rhythm_on": "Ежедневный ритм включён. В 9:00 по Москве придёт короткий настрой на день.",
        "rhythm_off": "Ежедневный ритм выключен. Утренние сообщения больше не придут.",
        "rhythm_save_failed": "Не получилось сохранить настройку ритма. Попробуй чуть позже.",
        "compat_self_prompt": (
            "Введи свои ФИО и дату рождения одной строкой.\n\n"
            "Пример:\nМалеев Егор Олегович 16.07.2000\n"
            "Без отчества:\nЕгор Малеев 16.07.2000"
        ),
        "compat_partner_prompt": (
            "Теперь одна строка второго человека.\n\n"
            "Пример:\nИванова Анна Сергеевна 03.11.1995"
        ),
        "compat_failed": "Не удалось собрать разбор пары. Проверь обе строки и попробуй ещё раз.",
        "compat_share_title": "Можно переслать этот текст:",
        "btn_compat_pdf": "📄 Скачать PDF-разбор пары",
        "compat_pdf_locked": "PDF-разбор пары открывается вместе с полным Паспортом Души.",
        "compat_pdf_missing": "Сначала собери разбор пары, затем PDF можно будет скачать.",
        "compat_pdf_failed": "Не удалось собрать PDF пары. Попробуй ещё раз.",
        "btn_passport_self": "💌 Паспорт для себя",
        "btn_i_paid": "✅ Я оплатил",
        "btn_copy_card": "📋 Скопировать номер карты",
        "birth_prompt": (
            "Введите данные одной строкой из актуального паспорта:\n"
            "Фамилия Имя Отчество ДД.ММ.ГГГГ\n\n"
            "Пример (русский алфавит):\nИванов Иван Иванович 12.05.1991\n\n"
            "Пример (английский алфавит):\nSmith John Michael 12.05.1991\n\n"
            "Алфавит определяется автоматически по буквам в ФИО."
        ),
        "input_format_error": (
            "❌ Неверный формат.\n\n"
            "Введи одной строкой:\n"
            "Фамилия Имя Отчество ДД.ММ.ГГГГ\n\n"
            "Пример:\nИванов Иван Иванович 12.05.1991\n"
            "Или:\nSmith John Michael 12.05.1991"
        ),
        "paywall": (
            "К оплате 3333 рублей - за лучший инструмент для самопознания на всю жизнь\n"
            "Реквизиты:\n"
            "💳 Сбербанк: <code>{manual_card}</code>\n"
            "Получатель: Егор Малеев\n\n"
            "После перевода нажми «Я оплатил». В ближайшее время платёж будет проверен и доступ будет подтверждён."
        ),
        "label_manifestation": "🔹 Как проявляется:",
        "label_risks": "⚠️ Риски:",
        "label_recommendations": "✅ Рекомендации:",
        "label_focus": "🎯 Фокус периода:",
        "label_social_impl": "🔹 Как задача реализуется в социуме:",
        "label_professions": "💼 Профессии и сферы реализации:",
        "master_boost": "\n\n✨ Мастер-вибрация усиливает влияние.",
        "master_cycle": "\n\n✨ Мастер-цикл — судьбоносный период.",
        "section_physical": "Физическое тело",
        "section_astral": "Астральное тело",
        "section_mental": "Ментальное тело",
        "section_life": "Жизненная задача",
        "section_egregor": "Родовой эгрегор",
        "section_higher": "Высшее Я",
        "section_program": "Родовая программа",
        "section_social": "Социальная задача",
        "section_combo": "Сочетание задач",
        "section_cycle": "Текущий 7-летний цикл",
        "planet_prefix": "Планета:",
        "pdf_title": "Паспорт Души",
        "alphabet_mixed_error": (
            "❌ Смешанный алфавит в ФИО.\n"
            "Используйте только русский или только английский алфавит."
        ),
        "alphabet_cyrillic_required_hint": "",
        "date_format_error": (
            "Дата должна быть в формате ДД.ММ.ГГГГ\n\n"
            "Пример:\nИванов Иван Иванович 12.05.1991"
        ),
        "pdf_description_heading": "ОПИСАНИЕ",
        "pdf_title": "Паспорт Души",
        "pdf_subtitle": "Персональный нумерологический отчёт",
        "pdf_birth": "Дата рождения: {birth_date}",
        "pdf_intro": (
            "Документ сформирован на основе ФИО и дате рождения. "
            "Ниже — сводная матрица сфер и развёрнутый текстовый разбор."
        ),
        "pdf_matrix": "Персональная матрица",
        "pdf_col_sphere": "СФЕРА",
        "pdf_col_vibration": "ВИБРАЦИЯ",
        "pdf_col_planet": "ПЛАНЕТА",
        "pdf_profile": "Итоговый профиль",
        "pdf_profile_intro": "Краткая карта вашего профиля по ключевым сферам и числовым акцентам:",
        "pdf_profile_line": "• {title} — вибрация {v} ({planet})",
        "pdf_profile_line_plain": "• {title} ({planet})",
        "pdf_age_line": (
            "Текущий расчётный возраст: {age} полных лет. "
            "Номер 7-летнего цикла: {cycle_number} "
            "(полоса {cycle_start_age}–{cycle_end_age} лет); "
            "энергия цикла — {cycle_energy} ({planet_cycle})."
        ),
        "pdf_share": (
            "Если разбор откликается, вы можете поделиться им с тем, кому сейчас важно "
            "лучше понять себя.\n\n"
            "Контакт: @GodStatistics_bot\n"
            "Статистика Души"
        ),
        "pdf_footer": "Статистика Души",
        "pdf_page": "Стр. {page}",
        "pdf_generating": "⏳ Генерирую PDF...",
        "pdf_ready_status": "✅ PDF готов",
        "pdf_failed": "❌ Не удалось создать PDF",
        "pdf_not_found": "❌ PDF не найден после генерации",
        "pdf_empty": "❌ PDF пустой",
        "pdf_too_big": "❌ PDF слишком большой",
        "pdf_caption": "Ваш персональный PDF-разбор готов.",
        "pdf_filename_suffix": "Паспорт Души.pdf",
        "payment_checking": "⏳ Проверяем оплату, это займёт до 1–2 минут",
        "payment_confirmed": "✅ Оплата подтверждена! Отправляю ваш Паспорт Души.",
        "payment_rejected": "❌ Платёж не подтверждён. Проверь перевод и попробуй снова.",
        "calc_not_found": "❌ Данные расчёта не найдены. Пожалуйста, сделай расчёт заново.",
        "pdf_create_failed": "❌ Не удалось создать PDF. Обратитесь в поддержку.",
        "pdf_error": "❌ Ошибка при генерации PDF. Обратитесь в поддержку.",
        "pdf_opened_in_app": (
            "Паспорт уже открыт в приложении — кнопка в сообщении выше. "
            "PDF-файл сейчас не прикрепился. Напишите в поддержку, и мы отправим его отдельно."
        ),
        "after_pdf": (
            "Запомни этот момент и воспользуйся полученной информацией со всей любовью и мудростью. "
            "Сейчас ты прикоснулся к более глубокому пониманию себя. "
            "Я рядом как проводник и понимаю, насколько ценно не потерять импульс 🤍\n\n"
            "Если почувствуешь отклик — продолжим путь в удобном для тебя формате 🙏"
        ),
        "after_pdf_follow": "Хочешь разобрать ещё или пойти глубже?",
        "btn_new_reading": "🔮 Новый разбор",
        "btn_support_project": "💝 Поддержать проект",
        "btn_back": "⬅️ Назад",
        "support_text": (
            "💝 Поддержать проект\n\n"
            "Если статистика была для вас полезна,\n"
            "вы можете поддержать развитие проекта.\n\n"
            "Реквизиты для доната:\n\n"
            "Банк: Сбербанк\n"
            "Карта: <code>{manual_card}</code>\n"
            "Нажми на номер карты, чтобы скопировать 👆\n"
            "Получатель: Егор Малеев\n\n"
            "После перевода нажмите кнопку «Я оплатил»."
        ),
        "btn_i_donated": "💝 Я оплатил",
        "btn_new_calc": "🔮 Новый расчет Паспорта Души",
        "btn_share": "📢 Поделиться с другом",
        "btn_feedback": "💬 Оставить отзыв",
        "btn_consult": "🕊 Записаться на личный разбор",
        "btn_write_master": "Написать мастеру",
        "consult_url": "https://t.me/AngeleonOfficial",
        "section_cycle_n": "Текущий 7-летний цикл ({n}-й)",
        "latin_only_error": "",
        "btn_open_passport": "✨ Открыть Паспорт Души",
        "miniapp_offer": (
            "Интерактивный Паспорт Души готов — откройте мини-приложение, "
            "чтобы пройти по сферам, циклу и персональной матрице."
        ),
    },
    "en": {
        "start_welcome": "Your initials and date of birth already hold all the answers🌟",
        "btn_start": "Start",
        "btn_get_passport": "Get my Soul Passport",
        "btn_compatibility": "❤️ Check compatibility",
        "btn_brand": "💼 Brand code and launch date",
        "brand_prompt": (
            "Enter the brand, channel, or project name.\n"
            "A launch date can go at the end of the same line.\n\n"
            "Example:\nSoul Passport 01.12.2026\n"
            "Or the name only:\nSoul Passport"
        ),
        "brand_failed": "The brand code could not be assembled. Check the name and the date.",
        "brand_positioning": "Positioning",
        "brand_monetization": "How to monetize",
        "brand_risks": "Risks",
        "brand_synergy": "Synergy with the founder",
        "brand_launch": "Launch-date energy",
        "btn_partners": "🌛 Partners & practitioners 🌜",
        "btn_rhythm_on": "🔔 Daily rhythm: On",
        "btn_rhythm_off": "🔔 Daily rhythm: Off",
        "rhythm_on": "Daily rhythm is on. A short note for the day arrives at 9:00 Moscow time.",
        "rhythm_off": "Daily rhythm is off. Morning notes will stop.",
        "rhythm_save_failed": "Couldn't save your rhythm setting. Please try again later.",
        "compat_self_prompt": (
            "Enter your name and date of birth in one line.\n\n"
            "Example:\nSmith John Michael 12.05.1991\n"
            "Without a middle name:\nSmith John 12.05.1991"
        ),
        "compat_partner_prompt": (
            "Now one line for the second person.\n\n"
            "Example:\nBrown Anna Marie 03.11.1995"
        ),
        "compat_failed": "The pair reading could not be assembled. Check both lines and try again.",
        "compat_share_title": "You can forward this text:",
        "btn_compat_pdf": "📄 Download the pair PDF",
        "compat_pdf_locked": "The pair PDF opens together with the full Soul Passport.",
        "compat_pdf_missing": "Assemble the pair reading first, then the PDF can be downloaded.",
        "compat_pdf_failed": "The pair PDF could not be assembled. Try again.",
        "btn_passport_self": "💌 Passport for myself",
        "btn_i_paid": "✅ I paid",
        "btn_copy_card": "📋 Copy card number",
        "birth_prompt": (
            "Enter your details in one line from your current legal ID / passport:\n"
            "Last First [Middle] DD.MM.YYYY\n\n"
            "Middle name is optional.\n\n"
            "Example:\nSmith John Michael 12.05.1991\n"
            "Example without middle name:\nSmith John 12.05.1991\n\n"
            "Use the Latin alphabet only."
        ),
        "input_format_error": (
            "❌ Invalid format.\n\n"
            "Enter one line:\n"
            "Last First [Middle] DD.MM.YYYY\n\n"
            "Example:\nSmith John Michael 12.05.1991\n"
            "Or:\nSmith John 12.05.1991"
        ),
        "paywall": (
            "Payment due: $49 — the best lifelong tool for self-knowledge\n"
            "Payment details:\n"
            "💳 Sberbank: <code>{manual_card}</code>\n"
            "Recipient: Egor Maleev\n\n"
            "After transfer tap «I paid» — and we will send your Passport right away."
        ),
        "label_manifestation": "🔹 How it shows up:",
        "label_risks": "⚠️ Risks:",
        "label_recommendations": "✅ Recommendations:",
        "label_focus": "🎯 Focus of the period:",
        "label_social_impl": "🔹 How the task plays out in society:",
        "label_professions": "💼 Professions and fields of expression:",
        "master_boost": "\n\n✨ A master vibration amplifies the influence.",
        "master_cycle": "\n\n✨ A master cycle is a destiny-level period.",
        "section_physical": "Physical body",
        "section_astral": "Astral body",
        "section_mental": "Mental body",
        "section_life": "Life task",
        "section_egregor": "Ancestral egregore",
        "section_higher": "Higher Self",
        "section_program": "Ancestral program",
        "section_social": "Social task",
        "section_combo": "Task combination",
        "section_cycle": "Current 7-year cycle",
        "planet_prefix": "Planet:",
        "pdf_title": "Soul Passport",
        "alphabet_mixed_error": (
            "❌ Mixed alphabets in the name.\n"
            "Please use Latin letters only for this bot."
        ),
        "alphabet_cyrillic_required_hint": (
            "❌ Please use Latin letters only (English spelling of the name)."
        ),
        "date_format_error": (
            "The date must be DD.MM.YYYY\n\n"
            "Example:\nSmith John 12.05.1991"
        ),
        "pdf_description_heading": "DESCRIPTION",
        "pdf_title": "Soul Passport",
        "pdf_subtitle": "Personal numerological report",
        "pdf_birth": "Date of birth: {birth_date}",
        "pdf_intro": (
            "This document is built from your legal name and date of birth. "
            "Below is the sphere matrix and the full written reading."
        ),
        "pdf_matrix": "Personal matrix",
        "pdf_col_sphere": "SPHERE",
        "pdf_col_vibration": "VIBRATION",
        "pdf_col_planet": "PLANET",
        "pdf_profile": "Final profile",
        "pdf_profile_intro": "A short map of your profile across the key spheres and number accents:",
        "pdf_profile_line": "• {title} — vibration {v} ({planet})",
        "pdf_profile_line_plain": "• {title} ({planet})",
        "pdf_age_line": (
            "Current calculated age: {age} full years. "
            "7-year cycle number: {cycle_number} "
            "(ages {cycle_start_age}–{cycle_end_age}); "
            "cycle energy — {cycle_energy} ({planet_cycle})."
        ),
        "pdf_share": (
            "If this reading resonates, you can share it with someone who needs "
            "a clearer view of themselves right now.\n\n"
            "Contact: @SoulPassportBot\n"
            "Soul Passport"
        ),
        "pdf_footer": "Soul Passport",
        "pdf_page": "Page {page}",
        "pdf_generating": "⏳ Creating your PDF...",
        "pdf_ready_status": "✅ PDF is ready",
        "pdf_failed": "❌ Could not create the PDF",
        "pdf_not_found": "❌ PDF was not found after generation",
        "pdf_empty": "❌ The PDF is empty",
        "pdf_too_big": "❌ The PDF is too large",
        "pdf_caption": "Your personal Soul Passport PDF is ready.",
        "pdf_filename_suffix": "Soul Passport.pdf",
        "payment_checking": "⏳ We are checking the payment. This takes up to 1–2 minutes.",
        "payment_confirmed": "✅ Payment confirmed. Sending your Soul Passport.",
        "payment_rejected": "❌ Payment was not confirmed. Check the transfer and try again.",
        "calc_not_found": "❌ The calculation was not found. Please enter your details again.",
        "pdf_create_failed": "❌ Could not create the PDF. Please contact support.",
        "pdf_error": "❌ PDF generation failed. Please contact support.",
        "pdf_opened_in_app": (
            "Your passport is already open in the app — the button is in the message above. "
            "The PDF did not attach this time. Message support and we will send the file."
        ),
        "after_pdf": (
            "Keep this moment and use what you received with care and clarity. "
            "You just touched a deeper reading of yourself. "
            "I am here as a guide, and the next step can wait until you are ready.\n\n"
            "If it resonates, we can continue in a form that suits you."
        ),
        "after_pdf_follow": "Want another reading, or to go a little deeper?",
        "btn_new_reading": "🔮 New reading",
        "btn_support_project": "💝 Support the project",
        "btn_consult_contact": "💬 Contact for a consultation",
        "btn_write_master": "Write to the master",
        "consult_url": "https://t.me/AngeleonOfficial",
        "btn_back": "⬅️ Back",
        "support_text": (
            "💝 Support the project\n\n"
            "If this reading was useful,\n"
            "you can support the project.\n\n"
            "Donation details:\n\n"
            "Bank: Sberbank\n"
            "Card: <code>{manual_card}</code>\n"
            "Tap the card number to copy it.\n"
            "Recipient: Egor Maleev\n\n"
            "After the transfer, tap «I paid»."
        ),
        "btn_i_donated": "💝 I paid",
        "btn_new_calc": "🔮 New Soul Passport",
        "btn_share": "📢 Share with a friend",
        "btn_feedback": "💬 Leave feedback",
        "btn_consult": "🕊 Book a personal reading",
        "section_cycle_n": "Current 7-year cycle ({n})",
        "latin_only_error": "❌ Please use Latin letters only (English spelling of the name).",
        "btn_open_passport": "✨ Open Soul Passport",
        "miniapp_offer": (
            "Your interactive Soul Passport is ready. Open the mini app "
            "to move through the spheres, the cycle, and your personal matrix."
        ),
        "stars_paywall": "Your Soul Passport is ready.\nPay {stars} Telegram Stars to receive the PDF and open the app.",
        "stars_invoice_description": "Personal Soul Passport: full reading, PDF, and mini app.",
        "stars_no_calc": "The calculation was not found. Enter your name and date again, then pay.",
        "owner_free_pass": "Owner access: sending your Soul Passport without a Stars payment.",
    },
}


def t(key: str) -> str:
    locale = get_locale()
    pack = UI.get(locale) or UI["ru"]
    value = pack.get(key, UI["ru"].get(key, key))
    if key not in {"paywall", "support_text"}:
        return value
    card = manual_card_number()
    if not card:
        if key == "support_text":
            return "Thank you for supporting the project 💛" if locale == "en" else "Спасибо, что поддерживаете проект 💛"
        return "Manual transfer is unavailable." if locale == "en" else "Оплата переводом недоступна."
    return value.format(manual_card=card)

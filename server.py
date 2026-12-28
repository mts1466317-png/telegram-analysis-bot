import asyncio
import json
import os
import re
import threading
import traceback
from datetime import datetime
from typing import Optional
from urllib.parse import quote

import diary_reminders
import brand_v2
import compatibility_v2
import numerology_v2
import soul_codes
import soul_closeness
import psychosomatics_atlas
import miniapp_api_v2
import pdf_compatibility_v2
import pdf_v2
import soul_passport_pdf

from flask import Flask, Response, request, send_from_directory, jsonify
from telegram import BotCommand, InlineKeyboardButton, InlineKeyboardMarkup, MenuButtonWebApp, Update, WebAppInfo
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    PreCheckoutQueryHandler,
    TypeHandler,
    filters,
)

from env_token import resolve_bot_token
from request_guard import allow, client_key, handoff_limit, webhook_authorized
from telegram_webapp import signed_user_id
from snapshot_store import claim_passport_issue, init_snapshot_store, list_snapshot_user_ids, save_last_snapshot
from practitioner_store import init_practitioner_store
from telemetry import init_telemetry_store, track_event
from site_pass import init_site_pass

# По этому маркеру в логах видно, что задеплоена актуальная версия (не старый server.py:27)
from app_locale import free_ru_passport_enabled, get_locale, is_en
from payment_config import manual_card_number

print("📌 boot server.py (env_token resolver v2026-04-19)")
print(f"📌 APP_LOCALE={get_locale()}")
print(
    f"📌 env check: PORT={'yes' if os.getenv('PORT') else 'no'}, "
    f"RAILWAY_ENVIRONMENT={os.getenv('RAILWAY_ENVIRONMENT', '')!r}"
)

TOKEN = resolve_bot_token()
init_snapshot_store()
init_practitioner_store()
init_telemetry_store()
init_site_pass()

if not TOKEN:
    raise RuntimeError(
        "Токен бота не найден в окружении процесса.\n"
        "1) Railway → сервис **web** → Variables → создай BOT_TOKEN = токен от @BotFather.\n"
        "2) Убедись, что переменная не только в «Project», а доступна именно сервису web (Redeploy).\n"
        "3) Опционально: файл BOT_TOKEN_FILE=/path или секрет в .bot_token рядом с приложением.\n"
    )

os.environ["BOT_TOKEN"] = TOKEN

from bot import (
    start,
    handle_text,
    main_menu_callback,
    admin_payment_callback,
    portal_callback_router,
    get_cached_webapp_payload,
    set_notifications_enabled,
    has_practitioner_access,
    grant_passport_promo,
    owns_full_passport,
    appss_verify_cmd,
    practitioner_grant_cmd,
    practitioner_revoke_cmd,
    practitioner_status_cmd,
    practitioner_list_cmd,
    stars_precheckout,
    stars_successful_payment,
    register_retention_jobs,
    grant_named_practitioner_update,
    MINI_APP_URL,
    ADMIN_ID,
    passport_star_price,
    build_user_narrative,
    visible_narrative,
    create_site_handoff,
    redeem_site_promo,
    site_pass_status,
)

# Один event loop в отдельном потоке (Flask воркеры в разных потоках).
_app_loop: Optional[asyncio.AbstractEventLoop] = None
_loop_ready = threading.Event()


def _run_event_loop():
    global _app_loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    _app_loop = loop
    _loop_ready.set()
    loop.run_forever()


threading.Thread(target=_run_event_loop, name="ptb-async-loop", daemon=True).start()
_loop_ready.wait()

if _app_loop is None:
    raise RuntimeError("Asyncio event loop failed to start")

async def ceremony_cmd(update: Update, context):
    """Private owner preview, deliberately omitted from the public command menu."""
    if (not update.message or not update.effective_user or update.effective_user.id != ADMIN_ID
            or update.effective_chat.type != "private" or is_en()):
        return
    button = InlineKeyboardButton(
        "Посмотреть церемонию",
        web_app=WebAppInfo(url=f"{MINI_APP_URL}?view=folio&ceremony=preview"),
    )
    await update.message.reply_text(
        "Церемония выдачи твоего паспорта. Можно смотреть сколько угодно раз. Данные останутся прежними.",
        reply_markup=InlineKeyboardMarkup([[button]]),
    )


tg_app = ApplicationBuilder().token(TOKEN).build()
register_retention_jobs(tg_app)
if not is_en():
    diary_reminders.register(tg_app, MINI_APP_URL)
from rhythm_correction import register_rhythm_correction
register_rhythm_correction(tg_app)
tg_app.add_handler(TypeHandler(Update, grant_named_practitioner_update), group=-1)
tg_app.add_handler(CommandHandler("start", start))
tg_app.add_handler(CommandHandler("ceremony", ceremony_cmd))
tg_app.add_handler(CommandHandler("appss_verify", appss_verify_cmd))
tg_app.add_handler(CommandHandler("practitioner_grant", practitioner_grant_cmd))
tg_app.add_handler(CommandHandler("practitioner_revoke", practitioner_revoke_cmd))
tg_app.add_handler(CommandHandler("practitioner_status", practitioner_status_cmd))
tg_app.add_handler(CommandHandler("practitioner_list", practitioner_list_cmd))
tg_app.add_handler(CallbackQueryHandler(admin_payment_callback, pattern=r"^(approve|reject)_\d+$"))
tg_app.add_handler(CallbackQueryHandler(portal_callback_router, pattern=r"^(portal_|launcher_|map_|library_|path_|community_|circle_|practice_|support_|daily_|guide_|channel_|continue_)"))
tg_app.add_handler(CallbackQueryHandler(main_menu_callback))
tg_app.add_handler(PreCheckoutQueryHandler(stars_precheckout))
tg_app.add_handler(MessageHandler(filters.SUCCESSFUL_PAYMENT, stars_successful_payment))
tg_app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_text))


def _run_on_loop(coro, timeout: float = 180.0):
    fut = asyncio.run_coroutine_threadsafe(coro, _app_loop)
    return fut.result(timeout=timeout)


_run_on_loop(tg_app.initialize())
_run_on_loop(tg_app.start())


def _resolve_public_webhook_url() -> str:
    """Final URL Telegram should POST updates to. Empty -> skip auto-setup."""
    explicit = os.getenv("PUBLIC_WEBHOOK_URL", "").strip()
    if explicit:
        return explicit.rstrip("/")
    domain = (
        os.getenv("RAILWAY_PUBLIC_DOMAIN")
        or os.getenv("RAILWAY_STATIC_URL")
        or ""
    ).strip().rstrip("/")
    if not domain:
        return ""
    if "://" not in domain:
        domain = f"https://{domain}"
    return domain


_webhook_url = _resolve_public_webhook_url()
_webhook_secret = os.getenv("WEBHOOK_SECRET", "").strip()
if _webhook_url and _webhook_secret:
    _target = _webhook_url.rstrip("/") + "/"
    try:
        _run_on_loop(
            tg_app.bot.set_webhook(
                url=_target,
                allowed_updates=Update.ALL_TYPES,
                secret_token=_webhook_secret,
            ),
            timeout=15.0,
        )
        print("✅ webhook configured")
    except Exception as _wh_exc:
        print(f"⚠️ webhook auto-setup failed ({type(_wh_exc).__name__}); set it manually via setWebhook")
elif _webhook_url:
    print("ℹ️ WEBHOOK_SECRET не задан, автоустановка вебхука пропущена")
else:
    print(
        "ℹ️ webhook URL not configured (PUBLIC_WEBHOOK_URL / RAILWAY_PUBLIC_DOMAIN); "
        "Telegram setWebhook must be done manually"
    )

try:
    _run_on_loop(
        tg_app.bot.set_my_commands([
            BotCommand("start", "Start" if is_en() else "Старт"),
        ]),
        timeout=15.0,
    )
    async def _pin_mini_app_menu():
        # «Открыть» в списке чатов — главное мини-приложение.
        # Кнопка команд, сохранённая в отдельном чате, гасит это нажатие.
        button = MenuButtonWebApp(
            text="Passport" if is_en() else "Паспорт",
            web_app=WebAppInfo(url=MINI_APP_URL),
        )
        await tg_app.bot.set_chat_menu_button(menu_button=button)
        print("✅ меню: мини-приложение для всех чатов", flush=True)

        async def _each_chat():
            chat_ids = set(list_snapshot_user_ids())
            if ADMIN_ID:
                chat_ids.add(int(ADMIN_ID))
            updated = 0
            for user_id in chat_ids:
                try:
                    await tg_app.bot.set_chat_menu_button(chat_id=user_id, menu_button=button)
                    updated += 1
                except Exception as exc:
                    print(f"⚠️ меню: {type(exc).__name__}", flush=True)
                await asyncio.sleep(0.04)
            print(f"✅ меню: мини-приложение записано в {updated} чатов", flush=True)

        asyncio.create_task(_each_chat())

    _run_on_loop(_pin_mini_app_menu(), timeout=20.0)
except Exception as _menu_exc:
    print(f"⚠️ меню команд не настроено ({type(_menu_exc).__name__})")

app = Flask(__name__)
app.config["JSON_AS_ASCII"] = False
WEBAPP_DIR = os.path.join(os.path.dirname(__file__), "webapp")
SITE_DIR = os.path.join(os.path.dirname(__file__), "site")
BOT_USERNAME = tg_app.bot.username or ""
DEFAULT_BOT_URL = os.getenv(
    "DEFAULT_SITE_BOT_URL",
    f"https://t.me/{BOT_USERNAME}" if BOT_USERNAME else "https://t.me/GodStatistics_bot",
).strip()
PUBLIC_BOT_URL = os.getenv("PUBLIC_BOT_URL", DEFAULT_BOT_URL).strip() or DEFAULT_BOT_URL
PUBLIC_CHANNEL_URL = os.getenv("PUBLIC_CHANNEL_URL", "https://t.me/higherself_connection").strip()


@app.route("/", methods=["POST"])
def webhook():
    if not webhook_authorized(request.headers.get("X-Telegram-Bot-Api-Secret-Token"), _webhook_secret):
        return "unauthorized", 401
    try:
        data = request.get_json(force=True)
        print("🔥 UPDATE RECEIVED")

        update = Update.de_json(data, tg_app.bot)

        _run_on_loop(tg_app.process_update(update))

        return "ok", 200

    except Exception:
        print("ERROR: webhook")
        return "error", 500


@app.route("/", methods=["GET"])
def health():
    return "Bot is running 🚀", 200


def _compatibility_person(payload: dict) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("person")
    last = " ".join(str(payload.get("last") or "").split())
    first = " ".join(str(payload.get("first") or "").split())
    middle = " ".join(str(payload.get("middle") or "").split())
    if middle == "-":
        middle = ""
    if not last or not first:
        parts = str(payload.get("fio") or "").split()
        if len(parts) < 2:
            raise ValueError("name")
        if is_en() and len(parts) == 2 and not payload.get("last"):
            last, first = parts
        elif not last and not first and not is_en() and len(parts) == 2:
            # Сохранённая строка уже «Фамилия Имя», не «Имя Фамилия».
            last, first = parts
        else:
            last = last or parts[0]
            first = first or parts[1]
            middle = middle or " ".join(parts[2:])
    if is_en() and any("\u0400" <= ch <= "\u04FF" for ch in f"{last} {first} {middle}"):
        raise ValueError("latin")
    if payload.get("d") and payload.get("m") and payload.get("y"):
        day, month, year = int(payload["d"]), int(payload["m"]), int(payload["y"])
    else:
        date = str(payload.get("date") or payload.get("birth_date") or "").strip()
        if not re.match(r"^\d{2}\.\d{2}\.\d{4}$", date):
            raise ValueError("date")
        birth = datetime.strptime(date, "%d.%m.%Y")
        day, month, year = birth.day, birth.month, birth.year
    birth = datetime(year, month, day)
    if birth.year < 1900 or birth.year > 2100:
        raise ValueError("date")
    return {"last": last, "first": first, "middle": middle, "day": day, "month": month, "year": year}


def _parse_launch_date(raw: str):
    text = str(raw or "").strip()
    if not text:
        return None
    if not re.match(r"^\d{2}\.\d{2}\.\d{4}$", text):
        raise ValueError("date")
    parsed = datetime.strptime(text, "%d.%m.%Y")
    if parsed.year < 1900 or parsed.year > 2100:
        raise ValueError("date")
    return parsed.date()


@app.route("/api/brand", methods=["POST"])
def api_brand():
    payload = request.get_json(silent=True) or {}
    brand_name = " ".join(str(payload.get("brand_name") or "").split())
    if not brand_name or not any(ch.isalpha() for ch in brand_name):
        message = "Enter the brand name" if is_en() else "Введите название бренда"
        return jsonify({"error": message}), 400
    try:
        launch_date = _parse_launch_date(payload.get("launch_date"))
        founder_calc = None
        founder = payload.get("founder")
        if isinstance(founder, dict) and any(str(founder.get(key) or "").strip() for key in ("fio", "last", "first")):
            person = _compatibility_person(founder)
            founder_calc = numerology_v2.calculate_passport(
                person["last"], person["first"], person["middle"],
                person["day"], person["month"], person["year"],
            )
        report = brand_v2.analyze_brand(brand_name, launch_date=launch_date, founder_calc=founder_calc)
    except (TypeError, ValueError, KeyError):
        message = "Check the name and the launch date" if is_en() else "Проверьте название и дату запуска"
        return jsonify({"error": message}), 400
    return jsonify(report)


@app.route("/api/atlas/categories", methods=["GET"])
def api_atlas_categories():
    return jsonify(psychosomatics_atlas.list_categories())


@app.route("/api/atlas/groups", methods=["GET"])
def api_atlas_groups():
    return Response(
        json.dumps(psychosomatics_atlas.list_groups(), ensure_ascii=False),
        mimetype="application/json; charset=utf-8",
    )


@app.route("/api/atlas/search", methods=["GET"])
def api_atlas_search():
    results = psychosomatics_atlas.search_atlas(
        request.args.get("q", ""),
        request.args.get("category", ""),
        request.args.get("group_id", ""),
    )
    return Response(
        json.dumps(results, ensure_ascii=False),
        mimetype="application/json; charset=utf-8",
    )


@app.route("/api/atlas/personal-focus", methods=["POST"])
def api_atlas_focus():
    # Personal recommendations are deliberately paused. Keep cached clients compatible.
    return jsonify([])


@app.route("/api/atlas/symptom/<symptom_id>", methods=["GET", "POST"])
def api_atlas_symptom(symptom_id):
    # Only library content is enabled. Never calculate a profile from a legacy POST.
    detail = psychosomatics_atlas.get_symptom_detail(symptom_id)
    if not detail:
        message = "This card was not found" if is_en() else "Такой карточки нет"
        return jsonify({"error": message}), 404
    return jsonify(detail)


_CODES_ERRORS = {
    "name": "Введите фамилию и имя",
    "last": "Введите фамилию",
    "first": "Введите имя",
    "middle": "Проверьте отчество",
    "father": "Если отчества нет, пишется имя отца.",
    "date": "Проверьте дату рождения",
    "reduce": "Расчёт сейчас не собрался",
}


@app.route("/api/codes", methods=["POST"])
def api_codes():
    """Личный код по трём этапам. Выдачу паспорта этот маршрут не меняет."""
    payload = request.get_json(silent=True) or {}
    try:
        result = soul_codes.calculate_from_payload(payload)
    except soul_codes.CodesError as err:
        message = _CODES_ERRORS.get(str(err), "Проверьте имя и дату")
        if is_en() and str(err) != "father":
            message = "Check the name and the date"
        return jsonify({"error": message}), 400
    except (TypeError, ValueError, KeyError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400
    return jsonify(result)


@app.route("/api/pair-closeness", methods=["POST"])
def api_pair_closeness():
    """Духовная близость по личному числу и цифрам кода."""
    payload = request.get_json(silent=True) or {}
    try:
        result = soul_closeness.compare_from_payload(payload)
    except soul_closeness.ClosenessError as err:
        message = _CODES_ERRORS.get(str(err), "Проверьте оба имени и обе даты")
        if str(err) == "code":
            message = "Проверьте оба кода"
        return jsonify({"error": message}), 400
    except (TypeError, ValueError, KeyError):
        message = "Check both names and dates" if is_en() else "Проверьте оба имени и обе даты"
        return jsonify({"error": message}), 400
    return jsonify(result)


@app.route("/api/compatibility", methods=["POST"])
def api_compatibility():
    payload = request.get_json(silent=True) or {}
    try:
        person_a = _compatibility_person(payload.get("person_1") or payload.get("a") or {})
        person_b = _compatibility_person(payload.get("person_2") or payload.get("b") or {})
        first = numerology_v2.calculate_passport(
            person_a["last"], person_a["first"], person_a["middle"],
            person_a["day"], person_a["month"], person_a["year"],
        )
        second = numerology_v2.calculate_passport(
            person_b["last"], person_b["first"], person_b["middle"],
            person_b["day"], person_b["month"], person_b["year"],
        )
        report = compatibility_v2.build_compatibility_report(first, second)
    except (TypeError, ValueError, KeyError):
        message = "Check both names and dates" if is_en() else "Проверьте оба имени и обе даты"
        return jsonify({"error": message}), 400
    bot_url = PUBLIC_BOT_URL.split("?")[0].rstrip("/")
    share = str(report.get("share_summary") or "").strip()
    report["bot_url"] = bot_url
    report["share_text"] = f"{share}\n{bot_url}".strip()
    return jsonify(report)


def _pair_pdf_allowed(payload: dict) -> bool:
    code = str(payload.get("code") or "").strip()
    if code:
        status = site_pass_status(code)
        if status and status.get("paid"):
            return True
    try:
        user_id = int(payload.get("user_id") or 0)
    except (TypeError, ValueError):
        user_id = 0
    if not user_id:
        return False
    if has_practitioner_access(user_id) or owns_full_passport(user_id):
        return True
    cached = get_cached_webapp_payload(user_id) or {}
    return cached.get("passport_access") == "full"


def _incoming_payload() -> dict:
    if request.method == "GET":
        return request.args.to_dict(flat=True)
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def _pair_from_payload(payload: dict):
    nested_a = payload.get("person_1") or payload.get("a")
    nested_b = payload.get("person_2") or payload.get("b")
    if isinstance(nested_a, dict) or isinstance(nested_b, dict):
        return _compatibility_person(nested_a or {}), _compatibility_person(nested_b or {})

    def side(prefix: str) -> dict:
        person = {
            "last": payload.get(f"{prefix}_last") or "",
            "first": payload.get(f"{prefix}_first") or "",
            "middle": payload.get(f"{prefix}_middle") or "",
            "fio": payload.get(f"{prefix}_fio") or "",
        }
        if payload.get(f"{prefix}_date"):
            person["date"] = payload.get(f"{prefix}_date")
        if payload.get(f"{prefix}_d") and payload.get(f"{prefix}_m") and payload.get(f"{prefix}_y"):
            person["d"] = payload.get(f"{prefix}_d")
            person["m"] = payload.get(f"{prefix}_m")
            person["y"] = payload.get(f"{prefix}_y")
        return _compatibility_person(person)

    return side("p1"), side("p2")


def _miniapp_pdf_allowed(payload: dict) -> bool:
    if _miniapp_paid(payload):
        return True
    return (not is_en()) and free_ru_passport_enabled()


def _passport_pdf_bytes(person: dict, payload: dict | None = None, *, expanded_tasks=True) -> bytes:
    if is_en():
        _, passport = build_user_narrative(
            person["last"], person["first"], person["middle"], person["day"], person["month"], person["year"]
        )
        return pdf_v2.build_pdf_bytes(passport, fonts_dir=os.path.join(os.path.dirname(__file__), "fonts"))
    extra = dict(person)
    extra["father_name"] = str((payload or {}).get("father_name") or person.get("father_name") or "")
    return soul_passport_pdf.build_soul_passport_pdf_from_person(extra, expanded_tasks=expanded_tasks)


def _pdf_response(pdf_bytes: bytes, filename: str, ascii_name: str = "passport.pdf") -> Response:
    response = Response(pdf_bytes, mimetype="application/pdf")
    response.headers["Content-Disposition"] = (
        f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{quote(filename)}"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.route("/api/compatibility/pdf", methods=["GET", "POST"])
def api_compatibility_pdf():
    payload = _incoming_payload()
    if not _pair_pdf_allowed(payload):
        message = "The pair PDF opens with the full Soul Passport" if is_en() else "PDF-разбор пары открывается вместе с полным Паспортом Души"
        return jsonify({"error": message}), 403
    try:
        person_a, person_b = _pair_from_payload(payload)
        first = numerology_v2.calculate_passport(
            person_a["last"], person_a["first"], person_a["middle"],
            person_a["day"], person_a["month"], person_a["year"],
        )
        second = numerology_v2.calculate_passport(
            person_b["last"], person_b["first"], person_b["middle"],
            person_b["day"], person_b["month"], person_b["year"],
        )
        report = compatibility_v2.build_compatibility_report(first, second)
        pdf_bytes = pdf_compatibility_v2.build_compatibility_pdf_bytes(
            report, fonts_dir=os.path.join(os.path.dirname(__file__), "fonts")
        )
    except (TypeError, ValueError, KeyError, OSError):
        message = "Check both names and dates" if is_en() else "Проверьте оба имени и обе даты"
        return jsonify({"error": message}), 400
    pair_name = "Pair_compatibility.pdf" if is_en() else "Совместимость_пары.pdf"
    return _pdf_response(pdf_bytes, pair_name, "Pair_compatibility.pdf" if is_en() else "pair.pdf")


def _miniapp_paid(payload: dict) -> bool:
    try:
        user_id = int(payload.get("user_id") or 0)
    except (TypeError, ValueError):
        user_id = 0
    if user_id:
        return owns_full_passport(user_id)
    return bool(payload.get("is_paid"))


def _public_pay() -> dict:
    bot_url = PUBLIC_BOT_URL.split("?")[0].rstrip("/")
    if is_en():
        return {
            "method": "stars",
            "price": f"{passport_star_price()} Stars",
            "bot_url": bot_url,
        }
    card = manual_card_number()
    if not card:
        return {"method": "bot", "bot_url": bot_url}
    return {
        "method": "card",
        "price": "3 333 ₽",
        "bank": "Сбербанк",
        "card": card,
        "recipient": "Егор Малеев",
        "bot_url": bot_url,
    }


def _reading_payload(passport: dict, paid: bool, calc: dict | None = None, *, free_reading: bool = False) -> dict:
    result = miniapp_api_v2.build_miniapp_payload(passport, is_paid=paid, free_reading=free_reading)
    if is_en():
        from miniapp_en import apply_english
        result = apply_english(result)
    if calc:
        result["tabs"]["passport"]["energies"] = miniapp_api_v2.build_energy_slice(calc)
        if not is_en():
            from portrait_narrative import portrait_from_calc
            portrait = portrait_from_calc(calc)
            if portrait and portrait.get("text"):
                result["tabs"]["passport"]["portrait"] = portrait
    if not free_reading:
        result["pay"] = _public_pay()
    return result


def _miniapp_passport(payload: dict) -> dict:
    person = _compatibility_person(payload.get("person") or payload)
    calc, passport = build_user_narrative(
        person["last"], person["first"], person["middle"], person["day"], person["month"], person["year"]
    )
    result = _reading_payload(passport, _miniapp_paid(payload), calc, free_reading=free_ru_passport_enabled())
    if is_en():
        return result
    miniapp_api_v2.apply_miniapp_life_task(result, calc.get("life_task"))
    miniapp_api_v2.apply_miniapp_egregor(result, calc.get("egregor"))
    miniapp_api_v2.apply_miniapp_spiritual_task(result, calc.get("spiritual_task"))
    if result.get("foundation_only") and calc.get("ancestral_program") is None:
        result["meta"] = {**result["meta"], "patronymic_missing": True}
    # Use the same calculation as the Codes tab; an incomplete code must not block opening the passport.
    try:
        code = soul_codes.calculate_codes(
            person["last"], person["first"], person["middle"],
            person["day"], person["month"], person["year"],
        )
    except soul_codes.CodesError:
        code = None
    if code:
        result["meta"] = {**result["meta"], "personal_code": code["code"]}
    born = datetime(person["year"], person["month"], person["day"]).date()
    active = soul_codes.current_life_stage(born, code)
    if active:
        result["tabs"]["today"] = {**result["tabs"]["today"], "life_stage": active}
    return result


@app.route("/api/miniapp/promo", methods=["POST"])
def api_miniapp_promo():
    payload = request.get_json(silent=True) or {}
    promo = str(payload.get("promo") or "").strip().lower()
    expected = "egor" if is_en() else "егор"
    if promo != expected:
        message = "That code does not open the passport." if is_en() else "Этот код не открывает паспорт."
        return jsonify({"error": message}), 400
    try:
        user_id = int(payload.get("user_id") or 0)
    except (TypeError, ValueError):
        user_id = 0
    if not grant_passport_promo(user_id):
        message = "Open the app from the bot chat first." if is_en() else "Откройте приложение из чата с ботом."
        return jsonify({"error": message}), 400
    try:
        return jsonify(_miniapp_passport(payload))
    except (TypeError, ValueError, KeyError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400


@app.route("/api/miniapp/passport", methods=["POST"])
def api_miniapp_passport():
    payload = request.get_json(silent=True) or {}
    try:
        return jsonify(_miniapp_passport(payload))
    except (TypeError, ValueError, KeyError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400


@app.route("/api/miniapp/pdf", methods=["GET", "POST"])
def api_miniapp_pdf():
    payload = _incoming_payload()
    if not _miniapp_pdf_allowed(payload):
        message = "The PDF opens with the full Soul Passport" if is_en() else "PDF открывается вместе с полным Паспортом Души"
        return jsonify({"error": message}), 403
    try:
        person = _compatibility_person(payload.get("person") or payload)
        pdf_bytes = _passport_pdf_bytes(person, payload)
    except (TypeError, ValueError, KeyError, OSError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400
    filename = "Soul_Passport.pdf" if is_en() else "Паспорт_души.pdf"
    return _pdf_response(pdf_bytes, filename, "Soul_Passport.pdf" if is_en() else "passport.pdf")


@app.route("/webapp", methods=["GET"])
@app.route("/webapp/", methods=["GET"])
def webapp_index():
    return send_from_directory(WEBAPP_DIR, "index.html")


@app.route("/webapp/<path:filename>", methods=["GET"])
def webapp_assets(filename: str):
    return send_from_directory(WEBAPP_DIR, filename)


def _owner_or_deny(user_id: int):
    signed = signed_user_id(request.headers.get("X-Telegram-Init-Data") or "", TOKEN)
    if signed == int(user_id):
        return None
    return jsonify({"error": "unauthorized"}), 401


@app.route("/webapp/data/<int:user_id>", methods=["GET"])
def webapp_payload(user_id: int):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    track_event("miniapp_open", user_id, source_layer="server", props={"endpoint": "/webapp/data"})
    return jsonify(payload), 200


@app.route("/webapp/data/<int:user_id>/diary-reminder", methods=["GET", "POST"])
@app.route("/app/data/<int:user_id>/diary-reminder", methods=["GET", "POST"])
def diary_reminder(user_id):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    if is_en():
        return jsonify({"error": "unavailable"}), 404
    enabled = None
    if request.method == "POST":
        data = request.get_json(silent=True)
        if not isinstance(data, dict) or type(data.get("enabled")) is not bool:
            return jsonify({"error": "invalid_enabled"}), 400
        enabled = data["enabled"]
    try:
        return jsonify({"enabled": diary_reminders.preference(user_id, enabled)})
    except Exception:
        return jsonify({"error": "unavailable"}), 503


@app.post("/webapp/data/<int:user_id>/diary-return")
@app.post("/app/data/<int:user_id>/diary-return")
def diary_return(user_id):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    if is_en():
        return jsonify({"error": "unavailable"}), 404
    data = request.get_json(silent=True)
    if (not isinstance(data, dict) or set(data) != {"ticket", "delay"}
            or not isinstance(data["ticket"], str) or not re.fullmatch(r"[a-f0-9]{32}", data["ticket"])
            or data["delay"] not in ("hour", "three", "tomorrow", "cancel")):
        return jsonify({"error": "invalid_reminder"}), 400
    try:
        return jsonify({"due": diary_reminders.schedule_return(user_id, data["ticket"], data["delay"])})
    except Exception:
        return jsonify({"error": "unavailable"}), 503


@app.post("/webapp/data/<int:user_id>/issue")
@app.post("/app/data/<int:user_id>/issue")
def webapp_issue(user_id: int):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    if "preview" in request.args:
        if user_id != ADMIN_ID or is_en():
            return jsonify({"error": "forbidden"}), 403
        return jsonify({"preview": True})
    return jsonify({"first": claim_passport_issue(user_id)})


@app.route("/webapp/data/<int:user_id>/notifications", methods=["POST"])
def webapp_notifications(user_id: int):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    data = request.get_json(silent=True) or {}
    enabled = data.get("enabled") if isinstance(data, dict) else None
    if type(enabled) is not bool:
        return jsonify({"error": "invalid_enabled"}), 400
    if not set_notifications_enabled(user_id, enabled):
        return jsonify({"error": "notification_preference_not_saved"}), 503
    return jsonify({"ok": True, "enabled": enabled}), 200


@app.route("/webapp/data/<int:user_id>/profile", methods=["POST"])
def webapp_profile_update(user_id: int):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    data = request.get_json(silent=True) or {}
    profile = payload.get("passport_profile") or {}
    profile["birth_place"] = str(data.get("birth_place", profile.get("birth_place", ""))).strip()
    profile["spiritual_name"] = str(data.get("spiritual_name", profile.get("spiritual_name", ""))).strip()
    profile["spiritual_level"] = str(data.get("spiritual_level", profile.get("spiritual_level", ""))).strip()
    payload["passport_profile"] = profile
    save_last_snapshot(user_id, payload)
    return jsonify({"ok": True}), 200


@app.route("/app", methods=["GET"])
@app.route("/app/", methods=["GET"])
def app_index_alias():
    return send_from_directory(WEBAPP_DIR, "index.html")


@app.route("/app/<path:filename>", methods=["GET"])
def app_assets_alias(filename: str):
    return send_from_directory(WEBAPP_DIR, filename)


@app.route("/app/data/<int:user_id>", methods=["GET"])
def app_payload_alias(user_id: int):
    denied = _owner_or_deny(user_id)
    if denied:
        return denied
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    track_event("miniapp_open", user_id, source_layer="server", props={"endpoint": "/app/data"})
    return jsonify(payload), 200


@app.route("/app/data/<int:user_id>/notifications", methods=["POST"])
def app_notifications_alias(user_id: int):
    return webapp_notifications(user_id)


@app.route("/app/data/<int:user_id>/profile", methods=["POST"])
def app_profile_update_alias(user_id: int):
    return webapp_profile_update(user_id)


@app.route("/site", methods=["GET"])
@app.route("/site/", methods=["GET"])
def site_index():
    return send_from_directory(SITE_DIR, "index.html")


@app.route("/site/config", methods=["GET"])
def site_config():
    return jsonify(
        {
            "bot_url": PUBLIC_BOT_URL,
            "channel_url": PUBLIC_CHANNEL_URL,
        }
    ), 200


@app.route("/site/<path:filename>", methods=["GET"])
def site_assets(filename: str):
    if filename == "office/content.json":
        return public_office_content()
    return send_from_directory(SITE_DIR, filename)


OFFICE_DIR = os.path.join(SITE_DIR, "office")
BASIC_SPHERES = ("physical", "life", "higher", "social")
_OFFICE_BODY_SOURCES = (
    ("physical", "PHYSICAL_BODY"),
    ("astral", "ASTRAL_BODY"),
    ("mental", "MENTAL_BODY"),
    ("life", "LIFE_TASK_BODY"),
    ("egregor", "ANCESTRAL_EGREGOR_BODY"),
    ("higher", "HIGHER_SELF_BODY"),
    ("program", "ANCESTRAL_PROGRAM_BODY"),
    ("social", "SOCIAL_TASK_BODY"),
    ("combo", "TASK_COMBO_BODY"),
)


def office_boot_payload() -> dict:
    if is_en():
        stars = passport_star_price()
        price = f"{stars:,}".replace(",", "\u00a0") + " Stars"
        return {"locale": "en", "pay": "stars", "price": price, "botUrl": PUBLIC_BOT_URL}
    return {"locale": "ru", "pay": "card", "price": "3 333 ₽", "botUrl": PUBLIC_BOT_URL}


def _trim_office_bodies(source: dict, full: bool) -> dict:
    bodies = {}
    allowed = None if full else set(BASIC_SPHERES)
    for key, block in source.items():
        if allowed is not None and key not in allowed:
            continue
        if not isinstance(block, dict):
            continue
        if full:
            bodies[key] = block
            continue
        bodies[key] = {
            name: {"manifestation": entry.get("manifestation", "")}
            for name, entry in block.items()
            if isinstance(entry, dict)
        }
    return bodies


def english_office_document(full: bool) -> dict:
    from app_locale import PLANET_LABELS_EN, PLANET_LABELS_RU
    from locales import content_en

    planets = {str(num): label for num, label in PLANET_LABELS_EN.items() if num <= 9}
    keys = {str(num): label for num, label in PLANET_LABELS_RU.items() if num <= 9}
    source = {}
    for sphere_id, attr in _OFFICE_BODY_SOURCES:
        source[sphere_id] = getattr(content_en, attr)
    document = {
        "planets": planets,
        "keys": keys,
        "bodies": _trim_office_bodies(source, full),
    }
    if full:
        document["cycle"] = content_en.CYCLE_BODY
    return document


def load_office_document(full: bool) -> dict:
    if is_en():
        return english_office_document(full)
    with open(os.path.join(OFFICE_DIR, "content.json"), encoding="utf-8") as handle:
        data = json.load(handle)
    if full:
        return data
    return {
        "planets": data.get("planets") or {},
        "bodies": _trim_office_bodies(data.get("bodies") or {}, False),
    }


def public_office_content():
    """Базовый паспорт: только момент проявленности четырёх сфер."""
    return jsonify(load_office_document(False))


@app.route("/mysoulpassport/handoff", methods=["POST"])
def office_handoff():
    real_ip = request.headers.get("X-Real-IP")
    key = client_key(request.remote_addr, real_ip)
    if not allow(f"handoff:{key}", limit=handoff_limit(real_ip)):
        message = "Too many requests" if is_en() else "Слишком много запросов"
        return jsonify({"error": message}), 429
    payload = request.get_json(silent=True) or {}
    try:
        code = create_site_handoff(
            payload.get("last", ""),
            payload.get("first", ""),
            payload.get("middle", ""),
            payload.get("d"),
            payload.get("m"),
            payload.get("y"),
        )
    except ValueError:
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400
    base = PUBLIC_BOT_URL.split("?")[0].rstrip("/")
    return jsonify({"url": f"{base}?start=s{code}", "code": code})


def _access_profile(profile: dict) -> dict:
    day, month, year = str(profile.get("date") or "").split(".")
    return {
        "last": profile.get("last") or "",
        "first": profile.get("first") or "",
        "middle": profile.get("middle") or "",
        "d": int(day),
        "m": int(month),
        "y": int(year),
    }


def full_office_content():
    return jsonify(load_office_document(True))


def _no_store(response):
    response.headers["Cache-Control"] = "no-store"
    return response


@app.route("/mysoulpassport/access/<code>", methods=["GET"])
def office_access(code: str):
    status = site_pass_status(code)
    if not status:
        return _no_store(jsonify({"paid": False}))
    try:
        profile = _access_profile(status["profile"])
    except (TypeError, ValueError):
        return _no_store(jsonify({"paid": False}))
    paid = bool(status["paid"])
    passport = None
    try:
        calc, full = build_user_narrative(
            profile["last"], profile["first"], profile["middle"], profile["d"], profile["m"], profile["y"],
            expanded_tasks=False,
        )
        passport = visible_narrative(full, paid)
        reading = _reading_payload(full, paid, calc)
    except (TypeError, ValueError, KeyError):
        passport = None
        reading = None
    body = {"paid": paid, "profile": profile, "passport_access": "full" if paid else "basic"}
    if passport:
        body["passport"] = passport
    if reading:
        body["reading"] = reading
    return _no_store(jsonify(body))


@app.route("/mysoulpassport/narrative", methods=["POST"])
def office_narrative():
    payload = request.get_json(silent=True) or {}
    try:
        calc, full = build_user_narrative(
            payload.get("last", ""),
            payload.get("first", ""),
            payload.get("middle", ""),
            payload.get("d"),
            payload.get("m"),
            payload.get("y"),
            expanded_tasks=False,
        )
    except (TypeError, ValueError, KeyError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return jsonify({"error": message}), 400
    paid = False
    code = str(payload.get("code") or "").strip()
    if code:
        status = site_pass_status(code)
        paid = bool(status and status.get("paid"))
    return _no_store(jsonify({
        "paid": paid,
        "passport_access": "full" if paid else "basic",
        "passport": visible_narrative(full, paid),
        "reading": _reading_payload(full, paid, calc),
    }))


@app.route("/mysoulpassport/pdf/<code>", methods=["GET"])
def office_pdf(code: str):
    status = site_pass_status(code)
    if not status or not status.get("paid"):
        message = "The PDF opens with the full Soul Passport" if is_en() else "PDF открывается вместе с полным Паспортом Души"
        return _no_store(jsonify({"error": message})), 403
    try:
        profile = _access_profile(status["profile"])
        person = {
            "last": profile["last"],
            "first": profile["first"],
            "middle": profile["middle"],
            "day": profile["d"],
            "month": profile["m"],
            "year": profile["y"],
            "father_name": profile.get("father_name") or "",
        }
        pdf_bytes = _passport_pdf_bytes(person, expanded_tasks=False)
    except (TypeError, ValueError, KeyError, OSError):
        message = "Check the name and the date" if is_en() else "Проверьте имя и дату"
        return _no_store(jsonify({"error": message})), 400
    filename = "Soul_Passport.pdf" if is_en() else "Паспорт_души.pdf"
    return _pdf_response(pdf_bytes, filename, "Soul_Passport.pdf" if is_en() else "passport.pdf")


@app.route("/mysoulpassport/promo", methods=["POST"])
def office_promo():
    payload = request.get_json(silent=True) or {}
    promo = str(payload.get("promo") or "").strip().lower()
    code = str(payload.get("code") or "").strip()
    expected = "egor" if is_en() else "егор"
    if promo != expected:
        message = "That code does not open the passport." if is_en() else "Этот код не открывает паспорт."
        return _no_store(jsonify({"error": message})), 400
    if not redeem_site_promo(code):
        message = "File a petition first." if is_en() else "Сначала подайте прошение."
        return _no_store(jsonify({"error": message})), 400
    return _no_store(jsonify({"paid": True}))


@app.route("/mysoulpassport/full/<code>", methods=["GET"])
def office_full(code: str):
    status = site_pass_status(code)
    if not status or not status.get("paid"):
        return _no_store(jsonify({"error": "locked"})), 403
    return _no_store(full_office_content())


@app.route("/mysoulpassport/boot.js", methods=["GET"])
def office_boot():
    body = "window.OFFICE=" + json.dumps(office_boot_payload(), ensure_ascii=False) + ";"
    response = Response(body, mimetype="application/javascript")
    response.headers["Cache-Control"] = "no-store"
    return response


@app.route("/mysoulpassport", methods=["GET"])
@app.route("/mysoulpassport/", methods=["GET"])
def office_index():
    response = send_from_directory(OFFICE_DIR, "index.html")
    response.headers["Cache-Control"] = "no-cache"
    return response


@app.route("/mysoulpassport/<path:filename>", methods=["GET"])
def office_assets(filename: str):
    if filename == "content.json":
        return public_office_content()
    if filename == "energies.js" and is_en():
        response = send_from_directory(OFFICE_DIR, "energies.en.js")
        response.headers["Cache-Control"] = "no-cache"
        return response
    return send_from_directory(OFFICE_DIR, filename)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port)

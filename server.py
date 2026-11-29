import asyncio
import json
import os
import threading
import traceback
from typing import Optional

from flask import Flask, Response, request, send_from_directory, jsonify
from telegram import MenuButtonWebApp, Update, WebAppInfo
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    PreCheckoutQueryHandler,
    filters,
)

from env_token import env_token_hint, resolve_bot_token
from snapshot_store import init_snapshot_store
from snapshot_store import save_last_snapshot
from practitioner_store import init_practitioner_store
from telemetry import init_telemetry_store, track_event
from site_pass import init_site_pass

# По этому маркеру в логах видно, что задеплоена актуальная версия (не старый server.py:27)
from app_locale import get_locale, is_en

print("📌 boot server.py (env_token resolver v2026-04-19)")
print(f"📌 APP_LOCALE={get_locale()}")
print(
    f"📌 env check: PORT={'yes' if os.getenv('PORT') else 'no'}, "
    f"RAILWAY_ENVIRONMENT={os.getenv('RAILWAY_ENVIRONMENT', '')!r}"
)

TOKEN = resolve_bot_token()
print(f"🔑 TOKEN: {'установлен' if TOKEN else 'ОТСУТСТВУЕТ'}")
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
        f"Диагностика: {env_token_hint()}"
    )

os.environ["BOT_TOKEN"] = TOKEN

from bot import (
    start,
    handle_text,
    main_menu_callback,
    admin_payment_callback,
    portal_callback_router,
    get_cached_webapp_payload,
    appss_verify_cmd,
    practitioner_grant_cmd,
    practitioner_revoke_cmd,
    practitioner_status_cmd,
    practitioner_list_cmd,
    stars_precheckout,
    stars_successful_payment,
    passport_star_price,
    MINI_APP_URL,
    create_site_handoff,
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

tg_app = ApplicationBuilder().token(TOKEN).build()
tg_app.add_handler(CommandHandler("start", start))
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
if _webhook_url:
    _target = _webhook_url.rstrip("/") + "/"
    try:
        _run_on_loop(
            tg_app.bot.set_webhook(url=_target, allowed_updates=Update.ALL_TYPES),
            timeout=15.0,
        )
        print(f"✅ webhook auto-set to {_target}")
    except Exception as _wh_exc:
        print(f"⚠️ webhook auto-setup failed ({_wh_exc}); set it manually via setWebhook")
else:
    print(
        "ℹ️ webhook URL not configured (PUBLIC_WEBHOOK_URL / RAILWAY_PUBLIC_DOMAIN); "
        "Telegram setWebhook must be done manually"
    )

if is_en():
    try:
        _run_on_loop(
            tg_app.bot.set_chat_menu_button(
                menu_button=MenuButtonWebApp(
                    text="Open",
                    web_app=WebAppInfo(url=MINI_APP_URL),
                )
            ),
            timeout=15.0,
        )
        print(f"✅ chat menu button set to {MINI_APP_URL}")
    except Exception as _menu_exc:
        print(f"⚠️ chat menu button setup failed ({_menu_exc})")

app = Flask(__name__)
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
    try:
        data = request.get_json(force=True)
        print("🔥 UPDATE RECEIVED:", data)

        update = Update.de_json(data, tg_app.bot)

        _run_on_loop(tg_app.process_update(update))

        return "ok", 200

    except Exception as e:
        print("ERROR:", e)
        traceback.print_exc()
        return "error", 500


@app.route("/", methods=["GET"])
def health():
    return "Bot is running 🚀", 200


@app.route("/webapp", methods=["GET"])
@app.route("/webapp/", methods=["GET"])
def webapp_index():
    return send_from_directory(WEBAPP_DIR, "index.html")


@app.route("/webapp/<path:filename>", methods=["GET"])
def webapp_assets(filename: str):
    return send_from_directory(WEBAPP_DIR, filename)


@app.route("/webapp/data/<int:user_id>", methods=["GET"])
def webapp_payload(user_id: int):
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    track_event("miniapp_open", user_id, source_layer="server", props={"endpoint": "/webapp/data"})
    return jsonify(payload), 200


@app.route("/webapp/data/<int:user_id>/profile", methods=["POST"])
def webapp_profile_update(user_id: int):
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
    payload = get_cached_webapp_payload(user_id)
    if not payload:
        return jsonify({"error": "payload_not_found"}), 404
    track_event("miniapp_open", user_id, source_layer="server", props={"endpoint": "/app/data"})
    return jsonify(payload), 200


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
    return _no_store(jsonify({"paid": bool(status["paid"]), "profile": profile}))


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

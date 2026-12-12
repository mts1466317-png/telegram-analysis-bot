"""Проверка подписи Telegram Mini App. Без расчёта паспорта и без сети."""

import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl

INIT_DATA_MAX_AGE = 24 * 60 * 60
INIT_DATA_MAX_LENGTH = 8192
_HEX = set("0123456789abcdef")


def signed_user_id(
    init_data: str,
    bot_token: str,
    now: float | None = None,
    max_age: int = INIT_DATA_MAX_AGE,
) -> int | None:
    """Возвращает user.id из подписанной строки initData либо None.

    Ключ подписи — HMAC-SHA256 токена бота с ключом WebAppData, как в документации Telegram.
    """
    raw = str(init_data or "").strip()
    token = str(bot_token or "").strip()
    if not raw or not token or len(raw) > INIT_DATA_MAX_LENGTH:
        return None
    pairs = parse_qsl(raw, keep_blank_values=True)
    if len(pairs) != len({key for key, _value in pairs}):
        return None
    parsed = dict(pairs)
    received = str(parsed.pop("hash", "") or "")
    if len(received) != 64 or any(char not in _HEX for char in received):
        return None
    check = "\n".join(f"{key}={value}" for key, value in sorted(parsed.items()))
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
    calculated = hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()
    try:
        if not hmac.compare_digest(calculated, received):
            return None
    except (TypeError, ValueError):
        return None
    try:
        auth_date = int(parsed.get("auth_date") or "0")
    except (TypeError, ValueError):
        return None
    moment = time.time() if now is None else now
    if auth_date <= 0 or auth_date > moment + 60 or moment - auth_date > max_age:
        return None
    try:
        user = json.loads(parsed.get("user") or "{}")
        if not isinstance(user, dict):
            return None
        return int(user.get("id"))
    except (TypeError, ValueError, json.JSONDecodeError):
        return None

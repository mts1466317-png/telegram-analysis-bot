"""Секрет вебхука и частота запросов. Без расчёта паспорта и без сети."""

import hmac
import ipaddress
import time
from collections import defaultdict

HANDOFF_LIMIT = 8
SHARED_PEER_LIMIT = 120
HANDOFF_WINDOW = 60.0
MAX_KEYS = 1024

_hits: dict[str, list[float]] = defaultdict(list)


def webhook_authorized(header: str | None, secret: str | None) -> bool:
    expected = str(secret or "").strip()
    received = str(header or "").strip()
    if not expected or not received:
        return False
    return hmac.compare_digest(expected, received)


def _single_ip(value: str | None) -> str | None:
    raw = str(value or "").strip()
    if not raw or len(raw) > 64 or any(char in raw for char in " ,;\n\r\t"):
        return None
    try:
        return str(ipaddress.ip_address(raw))
    except ValueError:
        return None


def client_key(remote_addr: str | None, real_ip: str | None = None) -> str:
    """Адрес человека, если край прислал один X-Real-IP. Иначе адрес соединения.

    X-Forwarded-For не читается: его можно подставить. На публичном крае Railway
    заголовок X-Real-IP перезаписывается адресом посетителя.
    """
    found = _single_ip(real_ip)
    if found:
        return found
    return str(remote_addr or "").strip() or "unknown"


def handoff_limit(real_ip: str | None) -> int:
    """Отдельный предел на человека. Общий адрес прокси получает широкий предел."""
    if _single_ip(real_ip):
        return HANDOFF_LIMIT
    return SHARED_PEER_LIMIT


def allow(
    key: str,
    *,
    limit: int = HANDOFF_LIMIT,
    window: float = HANDOFF_WINDOW,
    now: float | None = None,
) -> bool:
    moment = time.time() if now is None else now
    bucket = [stamp for stamp in _hits.get(key, []) if moment - stamp < window]
    if len(bucket) >= limit:
        _hits[key] = bucket
        return False
    if key not in _hits and len(_hits) >= MAX_KEYS:
        oldest = min(_hits, key=lambda item: _hits[item][-1] if _hits[item] else 0)
        _hits.pop(oldest, None)
    bucket.append(moment)
    _hits[key] = bucket
    return True


def reset_limits() -> None:
    _hits.clear()

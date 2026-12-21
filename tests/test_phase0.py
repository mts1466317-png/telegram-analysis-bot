"""Фаза 0: секрет, частота, админ, и три золотых профиля со страницы задания."""

import datetime
import os
import sys

os.environ.pop("DATABASE_URL", None)
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from request_guard import (  # noqa: E402
    HANDOFF_LIMIT,
    MAX_KEYS,
    SHARED_PEER_LIMIT,
    allow,
    client_key,
    handoff_limit,
    reset_limits,
    webhook_authorized,
)
import numerology_v2  # noqa: E402
from telegram_webapp import signed_user_id  # noqa: E402

TODAY = datetime.date(2026, 12, 12)


def test_webhook_secret():
    assert webhook_authorized("same-secret", "same-secret") is True
    assert webhook_authorized("other", "same-secret") is False
    assert webhook_authorized("", "same-secret") is False
    assert webhook_authorized("same-secret", "") is False


def test_handoff_rate_limit():
    reset_limits()
    for _ in range(8):
        assert allow("handoff:10.0.0.1", now=1_000.0) is True
    assert allow("handoff:10.0.0.1", now=1_000.0) is False
    assert allow("handoff:10.0.0.2", now=1_000.0) is True
    assert allow("handoff:10.0.0.1", now=1_061.0) is True


def test_rate_limit_ignores_forwarded_header_and_caps_keys():
    assert client_key("10.0.0.8") == "10.0.0.8"
    assert client_key("10.0.0.8", "203.0.113.8") == "203.0.113.8"
    assert client_key("10.0.0.8", "203.0.113.8, 198.51.100.1") == "10.0.0.8"
    assert client_key("10.0.0.8", "not-an-ip") == "10.0.0.8"
    assert client_key("") == "unknown"
    assert handoff_limit("203.0.113.8") == HANDOFF_LIMIT
    assert handoff_limit(None) == SHARED_PEER_LIMIT
    assert handoff_limit("203.0.113.8, 198.51.100.1") == SHARED_PEER_LIMIT
    reset_limits()
    for index in range(MAX_KEYS + 5):
        assert allow(f"handoff:{index}", now=2_000.0, limit=1) is True
    from request_guard import _hits
    assert len(_hits) <= MAX_KEYS


def _signed(fields, token="123456:TESTTOKEN"):
    import hashlib
    import hmac
    from urllib.parse import urlencode
    check = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()))
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
    digest = hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()
    return urlencode({**fields, "hash": digest})


def test_init_data_rejects_bad_input_without_raising():
    now = 1_700_000_000
    good = _signed({"auth_date": str(now), "query_id": "AAE", "user": '{"id":42}'})
    assert signed_user_id(good, "123456:TESTTOKEN", now=now) == 42
    assert signed_user_id(good + "&auth_date=1", "123456:TESTTOKEN", now=now) is None
    assert signed_user_id("я" * 64, "123456:TESTTOKEN", now=now) is None
    assert signed_user_id("a" * 9000, "123456:TESTTOKEN", now=now) is None
    broken = _signed({"auth_date": str(now), "user": "{", "query_id": "AAE"})
    assert signed_user_id(broken, "123456:TESTTOKEN", now=now) is None
    listed = _signed({"auth_date": str(now), "user": "[]", "query_id": "AAE"})
    assert signed_user_id(listed, "123456:TESTTOKEN", now=now) is None
    bad_hash = good.replace("hash=", "hash=я", 1)
    assert signed_user_id(bad_hash, "123456:TESTTOKEN", now=now) is None


def test_golden_profiles(monkeypatch):
    # Проверки старой методики с мастер-числами. У Древа свой набор полей и эталоны.
    monkeypatch.setattr(numerology_v2, "FOUNDATION_ONLY", False)
    ivan = numerology_v2.calculate_passport("Тестов", "Иван", "Петрович", 11, 2, 2000, today=TODAY)
    assert ivan["consciousness"] == 11
    assert ivan["life_task"] == 6
    assert ivan["main_challenge"] == 0
    assert ivan["karmic_lessons"] == [4, 5]

    ann = numerology_v2.calculate_passport("Sample", "Ann", "", 5, 5, 1995, today=TODAY)
    assert ann["life_task"] == 7
    assert ann["soul_urge"] == 7
    assert ann["personal_year"] == 11
    assert ann["karmic_lessons"] == [2, 6, 8, 9]

    short = numerology_v2.calculate_passport("Брг", "Крт", "", 5, 5, 1995, today=TODAY)
    assert short["soul_urge"] == 0
    assert short["expression"] == 11
    assert short["karmic_lessons"] == [1, 5, 6, 7, 8]

"""Integration test uses a disposable local PostgreSQL (pip install pgserver)."""
import os
import pytest
import psycopg2
import web_transfer


def test_config(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "unused")
    monkeypatch.setenv("WEB_TRANSFER_DETAILS", "Test bank")
    monkeypatch.delenv("WEB_TRANSFER_RUB", raising=False)
    monkeypatch.delenv("WEB_TRANSFER_ENABLED", raising=False)
    assert not web_transfer.settings()
    monkeypatch.setenv("WEB_TRANSFER_ENABLED", "1")
    assert web_transfer.settings() == (3333, "Test bank")
    monkeypatch.setenv("WEB_TRANSFER_RUB", "-1")
    assert not web_transfer.settings()


def test_transfer(tmp_path, monkeypatch):
    pg = pytest.importorskip("pgserver").get_server(tmp_path / "db")
    monkeypatch.setenv("DATABASE_URL", pg.get_uri())
    import site_pass
    monkeypatch.setattr(site_pass, "_STORE_READY", False)
    monkeypatch.setattr(site_pass, "_STORE_ENABLED", False)
    a, b = "0123456789ab", "0123456789cd"
    for code in (a, b):
        site_pass.save_site_pass(code, {"first": "Test"})
    assert not web_transfer.order("111111111111", 3333)
    ref, rub = web_transfer.order(a, 3333)
    assert (ref, rub) == web_transfer.order(a, 4000)
    assert ref != a and rub == 3333
    other, _ = web_transfer.order(b, 3333)
    with pytest.raises(ValueError):
        web_transfer.confirm(ref, 1, "tx1")
    assert not site_pass.load_site_pass(a)["paid"]
    web_transfer.confirm(ref, 3333, "tx1")
    assert site_pass.load_site_pass(a)["paid"]
    assert not web_transfer.order(a, 3333)
    with pytest.raises(ValueError):
        web_transfer.confirm(ref, 3333, "tx2")
    with pytest.raises(psycopg2.IntegrityError):
        web_transfer.confirm(other, 3333, "tx1")
    assert not site_pass.load_site_pass(b)["paid"]


def test_sber(monkeypatch):
    for key, value in dict(DATABASE_URL="unused", WEB_TRANSFER_ENABLED="1",
                           WEB_TRANSFER_BANK="sber", WEB_TRANSFER_DETAILS="Support",
                           WEB_TRANSFER_RECIPIENT="Test", WEB_TRANSFER_CARD="invalid").items():
        monkeypatch.setenv(key, value)
    monkeypatch.delenv("WEB_TRANSFER_RUB", raising=False)
    assert web_transfer.settings() is None
    monkeypatch.setenv("WEB_TRANSFER_CARD", "0000 0000 0000 0000")
    assert web_transfer.settings() == (3333, "Сбербанк\nПолучатель: Test\nКарта: 0000 0000 0000 0000\nSupport")
    monkeypatch.delenv("WEB_TRANSFER_RECIPIENT")
    assert web_transfer.settings() is None

"""Integration test uses a disposable local PostgreSQL (pip install pgserver)."""
import os
import pytest
import psycopg2
import web_transfer


def test_config(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "unused")
    monkeypatch.setenv("WEB_TRANSFER_DETAILS", "Test bank")
    monkeypatch.setenv("WEB_TRANSFER_RUB", "1990")
    monkeypatch.delenv("WEB_TRANSFER_ENABLED", raising=False)
    assert not web_transfer.settings()
    monkeypatch.setenv("WEB_TRANSFER_ENABLED", "1")
    assert web_transfer.settings() == (1990, "Test bank")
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
    assert not web_transfer.order("111111111111", 1990)
    ref, rub = web_transfer.order(a, 1990)
    assert (ref, rub) == web_transfer.order(a, 3333)
    assert ref != a and rub == 1990
    other, _ = web_transfer.order(b, 1990)
    with pytest.raises(ValueError):
        web_transfer.confirm(ref, 1, "tx1")
    assert not site_pass.load_site_pass(a)["paid"]
    web_transfer.confirm(ref, 1990, "tx1")
    assert site_pass.load_site_pass(a)["paid"]
    assert not web_transfer.order(a, 1990)
    with pytest.raises(ValueError):
        web_transfer.confirm(ref, 1990, "tx2")
    with pytest.raises(psycopg2.IntegrityError):
        web_transfer.confirm(other, 1990, "tx1")
    assert not site_pass.load_site_pass(b)["paid"]

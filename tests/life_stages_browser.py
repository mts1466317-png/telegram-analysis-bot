"""Optional local browser regression for Telegram's Life stages label.

Run with python tests/life_stages_browser.py; requires Playwright and Chromium.
Uses synthetic profiles and offline, intercepted APIs only.
"""
from copy import deepcopy
from datetime import date
import json
import os
from urllib.parse import quote, urlparse

from portrait_reader_browser import ROOT, build_case
import soul_codes
from playwright.sync_api import sync_playwright, expect

PROFILE = {"last": "Тестовый", "first": "Алексей", "middle": "Иванович", "date": "15.04.1991", "father_name": ""}


def check(browser, width, language, missing=False):
    identity, payload = build_case("Тестовый", "Алексей", "Иванович", 15, 4, 1991)
    if missing:
        identity["profile"]["fio"] = "Тестовый Алексей"
    identity["locale"] = language
    result = soul_codes.calculate_from_payload(PROFILE)
    stage = soul_codes.current_life_stage(date(1991, 4, 15), result, as_of=date(2026, 12, 26))
    assert stage
    # Exercise the Today card's fallback guidance as well as its new title.
    payload["tabs"]["today"]["life_stage"] = {**stage, "positions": []}
    page = browser.new_page(viewport={"width": width, "height": 844}, reduced_motion="reduce")
    errors = []
    requests = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def route(route):
        req = route.request
        path = urlparse(req.url).path
        if path == "/api/miniapp/passport":
            route.fulfill(json=deepcopy(payload))
        elif path == "/api/codes":
            body = req.post_data_json
            requests.append(body)
            route.fulfill(json=soul_codes.calculate_from_payload(body))
        elif path.startswith("/webapp/") and req.url.startswith("http://local-test/"):
            file = ROOT / "webapp" / (path.removeprefix("/webapp/") or "index.html")
            route.fulfill(path=str(file)) if file.is_file() else route.fulfill(status=404)
        elif "telegram-web-app.js" in path:
            route.fulfill(content_type="application/javascript", body="")
        else:
            route.fulfill(status=204)

    page.route("**/*", route)
    page.goto("http://local-test/webapp/?data=" + quote(json.dumps(identity, ensure_ascii=False), safe=""))
    label = "Жизненные этапы" if language == "ru" else "Life stages"
    expect(page.locator("#screen-cover")).to_be_visible()
    expect(page.locator('[data-open="codes"] b')).to_have_text(label)
    expect(page.locator('[data-open="codes"] small')).to_have_count(0)
    page.locator('[data-open="codes"]').click()
    expect(page.locator(".app-header-title")).to_have_text(label)
    tab = page.locator('#tab-bar [data-tab="codes"]')
    expect(tab.locator(".tab-label")).to_have_text(label)
    expect(page.locator("#codes-form")).to_be_visible()
    assert tab.evaluate("""el => {
        const a=el.getBoundingClientRect(), b=el.querySelector('.tab-label').getBoundingClientRect();
        return b.left >= a.left - 1 && b.right <= a.right + 1
            && b.bottom <= a.bottom + 1 && b.height > 0
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if missing:
        expect(page.locator("#codes-father")).to_be_visible()
        assert not requests
        page.locator("#codes-father").fill("Иван")
        result = soul_codes.calculate_from_payload(dict(PROFILE, middle="", father_name="Иван"))
    if missing or language != "ru":
        page.locator("#codes-form button[type=submit]").click()
    if language == "ru":
        expect(page.locator(".life-now")).to_be_visible()
        expect(page.locator(".data-fold[open]")).to_have_count(0)
        expect(page.locator(".life-line .code-period")).to_have_count(9)
        assert len(requests) == 1
        page.locator(".life-meaning > summary").click()
    expect(page.locator(".codes-summary .codes-code")).to_have_text(result["code"])
    expect(page.locator(".code-stage-details")).to_have_count(len(result["stages"]))
    assert requests and requests[0]["last"] == PROFILE["last"] and requests[0]["date"] == PROFILE["date"]
    page.locator('#tab-bar [data-tab="today"]').click()
    expect(page.locator(".code-stage-summary .pair-k")).to_have_text(
        "Текущий жизненный этап" if language == "ru" else "Current life stage"
    )
    page.locator(".code-stage-summary").click()
    expect(page.locator(".code-stage-body")).to_contain_text(label)
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"),
                                    args=["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"])
        for language in ("ru", "en"):
            for width in (320, 390, 540):
                check(browser, width, language)
        check(browser, 390, "ru", missing=True)
        browser.close()
    print("7 Life stages browser cases passed (RU/EN, 320–540 px, unchanged /api/codes contract)")

"""Opt-in browser regression: python tests/portrait_reader_browser.py.
Requires playwright + Chromium (CHROMIUM_PATH overrides default executable).
The real mini-app page runs against local synthetic responses; no live bot calls.
"""
from copy import deepcopy
import json
import os
from pathlib import Path
import sys
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import content_v2
import miniapp_api_v2
import numerology_v2
from portrait_narrative import portrait_from_calc
from playwright.sync_api import sync_playwright, expect


def build_case(last, first, middle, day, month, year):
    calc = numerology_v2.calculate_passport(last, first, middle, day, month, year)
    source = content_v2.build_narrative_passport(calc)
    payload = miniapp_api_v2.build_miniapp_payload(source, free_reading=True)
    payload["tabs"]["passport"]["portrait"] = portrait_from_calc(calc)
    identity = {"profile": {"fio": calc["full_fio"], "birth_date": calc["dob"]}, "locale": "ru"}
    return identity, payload


def visit(browser, identity, payload, width):
    page = browser.new_page(viewport={"width": width, "height": 844}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    def route(req):
        path = urlparse(req.request.url).path
        if path == "/api/miniapp/passport":
            req.fulfill(json=payload)
        elif path.startswith("/webapp/") and req.request.url.startswith("http://portrait.test/"):
            name = path.removeprefix("/webapp/") or "index.html"
            file = ROOT / "webapp" / name
            if file.is_file():
                req.fulfill(path=str(file))
            else:
                req.fulfill(status=404)
        elif "telegram-web-app.js" in path:
            req.fulfill(content_type="application/javascript", body="")
        else:
            req.fulfill(status=204)
    page.route("**/*", route)
    data = quote(json.dumps(identity, ensure_ascii=False), safe="")
    page.goto(f"http://portrait.test/webapp/?data={data}&tab=passport")
    expect(page.locator("#screen-app")).to_be_visible()
    expect(page.locator(".toc-legend")).to_have_count(0)
    expect(page.locator("nav.toc")).to_be_visible()
    return page, errors


def check(browser, identity, payload, width, *, screenshot=None):
    portrait = payload["tabs"]["passport"].get("portrait")
    page, errors = visit(browser, identity, payload, width)
    if not portrait or not portrait["text"].strip():
        expect(page.locator("#portrait-quick")).to_have_count(0)
        expect(page.locator("#passport-portrait")).to_have_count(0)
        assert not errors, errors
        page.close()
        return
    quick = page.locator("#portrait-quick")
    expect(quick).to_be_visible()
    assert page.evaluate("document.querySelector('#tab-panel .id-card').nextElementSibling.id") == "portrait-quick"
    quick.click()
    expect(page.locator("#portrait-heading")).to_be_in_viewport()
    expect(page.locator(".hero img")).to_be_in_viewport()
    if screenshot:
        page.evaluate("document.fonts.ready")
        # Capture the entire card without clipping by fixed navigation.
        page.add_style_tag(content=".bottom-nav, .app-header {visibility:hidden}")
        page.locator("#passport-portrait").screenshot(path=screenshot)
        page.evaluate("document.querySelector('#portrait-quick').scrollIntoView({block: 'center'})")
        page.locator("#portrait-quick").screenshot(path=screenshot.replace(".png", "-entry.png"))
        quick.click()
    section = page.locator("#passport-portrait")
    assert "\n\n".join(section.locator(".portrait-text").all_text_contents()) == portrait["text"]
    topics = section.locator(".portrait-topic")
    if "sections" in portrait:
        ids = [block["id"] for block in portrait["sections"] if block["id"] != "intro"]
        assert topics.evaluate_all("rows => rows.map(x=>x.dataset.portraitTopic)") == ids
        assert topics.evaluate_all("rows=>rows.every(x=>!x.open)")
        if ids:
            topics.first.locator("summary").click()
            expect(topics.first.locator(".portrait-text")).to_be_visible()
            section.get_by_role("button", name="Целиком").click()
            assert topics.evaluate_all("rows=>rows.every(x=>x.open)")
            expect(section.locator("[data-portrait-mode=full]")).to_have_attribute("aria-pressed", "true")
            assert all(topics.nth(i).locator(".portrait-text").is_visible() for i in range(len(ids)))
            assert "\n\n".join(section.locator(".portrait-text").all_text_contents()) == portrait["text"]
            section.get_by_role("button", name="По темам").click()
            assert topics.evaluate_all("rows=>rows[0].open && rows.slice(1).every(x=>!x.open)")
    else:
        expect(section.locator(".portrait-fallback")).to_be_visible()
        expect(section.locator(".portrait-fallback")).to_have_text(portrait["text"])
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    a, one = build_case("Тестовый", "Алексей", "Иванович", 15, 4, 1991)
    b, two = build_case("Тестовая", "Анна", "Сергеевна", 1, 1, 1990)
    partial = deepcopy(two)
    pp = partial["tabs"]["passport"]["portrait"]
    pp["sections"] = [block for block in pp["sections"] if block["id"] not in ("money", "balance")]
    pp["text"] = "\n\n".join(block["text"] for block in pp["sections"])
    legacy = deepcopy(one)
    legacy["tabs"]["passport"]["portrait"].pop("sections")
    inconsistent = deepcopy(one)
    inconsistent["tabs"]["passport"]["portrait"]["sections"][1]["text"] = "Неверный текст"
    absent = deepcopy(one)
    absent["tabs"]["passport"].pop("portrait")
    with sync_playwright() as playwright:
        opts = {"headless": True, "args": ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"]}
        if os.getenv("CHROMIUM_PATH"):
            opts["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = playwright.chromium.launch(**opts)
        for width in (320, 390, 540):
            check(browser, a, one, width, screenshot=os.getenv("PORTRAIT_SCREENSHOT") if width == 390 else None)
        check(browser, b, two, 390)
        check(browser, b, partial, 390)
        check(browser, a, legacy, 390)
        check(browser, a, absent, 390)
        # A contract mismatch must fall back to the canonical full text.
        page, errors = visit(browser, a, inconsistent, 390)
        expect(page.locator(".portrait-fallback")).to_have_text(one["tabs"]["passport"]["portrait"]["text"])
        assert not errors, errors
        page.close()
        browser.close()
    print("8 portrait browser cases passed (actual mini-app page, mocked API, 320–540 px)")

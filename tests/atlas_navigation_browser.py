"""Browser regression for the Atlas label and navigation using synthetic data.

Run with CHROMIUM_PATH=/path/to/browser python tests/atlas_navigation_browser.py.
"""
import os
import json
from urllib.parse import quote, urlparse
from portrait_reader_browser import ROOT, build_case
from playwright.sync_api import sync_playwright, expect

LABEL = "Атлас психосоматики"


def check(browser, width):
    identity, payload = build_case("Тестовый", "Алексей", "Иванович", 15, 4, 1991)
    page = browser.new_page(viewport={"width": width, "height": 844}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def mock(route):
        req = route.request
        path = urlparse(req.url).path
        if path == "/api/miniapp/passport":
            route.fulfill(json=payload)
        elif path == "/api/atlas/groups":
            route.fulfill(json=[{"id": "test", "title": "Пример категории", "total": 1,
                                 "categories": [{"category": "Тестовая категория", "count": 1}]}])
        elif path == "/api/atlas/search":
            route.fulfill(json=[{"id": "test-card", "title": "Пример карточки", "matched_hint": "Пример"}])
        elif path == "/api/atlas/symptom/test-card":
            route.fulfill(json={"title": "Пример карточки", "category": "Тестовая категория",
                                "disclaimer": "Тестовая карточка; не диагноз."})
        elif path.startswith("/webapp/") and req.url.startswith("http://local-test/"):
            file = ROOT / "webapp" / (path.removeprefix("/webapp/") or "index.html")
            route.fulfill(path=str(file)) if file.is_file() else route.fulfill(status=404)
        elif "telegram-web-app.js" in path:
            route.fulfill(content_type="application/javascript", body="")
        else:
            route.fulfill(status=204)

    page.route("**/*", mock)
    page.goto("http://local-test/webapp/?data=" + quote(json.dumps(identity, ensure_ascii=False), safe=""))
    expect(page.locator("#screen-cover")).to_be_visible()
    card = page.locator('[data-open="atlas"]')
    expect(card.locator("b")).to_have_text(LABEL)
    expect(card.locator("small")).to_have_count(0)
    assert card.evaluate("""el => {
      const a=el.getBoundingClientRect(), b=el.querySelector('b').getBoundingClientRect();
      return b.right <= a.right && b.left >= a.left;
    }""")
    card.click()
    expect(page.locator("#screen-app")).to_be_visible()
    tab = page.locator('#tab-bar [data-tab="atlas"]')
    expect(tab.locator(".tab-label")).to_have_text(LABEL)
    assert tab.evaluate("""el => {
      const a=el.getBoundingClientRect(), b=el.querySelector('.tab-label').getBoundingClientRect();
      return b.right <= a.right + 1 && b.left >= a.left - 1 && b.bottom <= a.bottom + 1;
    }""")
    expect(page.locator(".atlas-note")).to_contain_text("не инструмент диагностики")
    expect(page.locator('[data-group="test"]')).to_be_visible()
    page.locator("#atlas-q").fill("Пример")
    expect(page.locator('[data-symptom="test-card"]')).to_be_visible()
    page.locator('[data-symptom="test-card"]').click()
    expect(page.locator(".atlas-card-title")).to_have_text("Пример карточки")
    expect(page.locator(".atlas-note").first).to_contain_text("не диагноз")
    page.locator("#back-cover-btn").click()
    expect(page.locator("#atlas-q")).to_have_value("Пример")
    expect(page.locator('[data-symptom="test-card"]')).to_be_visible()
    # A primary-tab switch must not add a cross-tab history entry.
    page.locator('#tab-bar [data-tab="codes"]').click()
    expect(page.locator(".app-header-title")).to_have_text("Жизненные этапы")
    page.locator('#tab-bar [data-tab="today"]').click()
    page.locator('#tab-bar [data-tab="passport"]').click()
    expect(page.locator(".app-header-copy")).to_be_hidden()
    expect(page.locator("#back-cover-btn")).to_be_visible()
    expect(page.locator(".toc-h")).to_have_text("Содержание")
    expect(page.locator("#tab-panel .id-card")).to_be_visible()
    page.locator(".family-group .toc-line").first.click()
    expect(page.locator(".family-switch [aria-current]")).to_have_text("Опора рода")
    page.locator(".family-switch button").click()
    expect(page.locator(".family-switch [aria-current]")).to_have_text("Задача для рода")
    page.locator("#back-cover-btn").click()
    expect(page.locator(".toc-h")).to_have_text("Содержание")
    expect(page.locator(".app-header-copy")).to_be_hidden()
    page.locator("#back-cover-btn").click()
    expect(page.locator("#screen-cover")).to_be_visible()

    # Returning from an ordinary tab always opens the cover directly.
    page.locator('[data-open="atlas"]').click()
    expect(page.locator(".app-header-title")).to_have_text(LABEL)
    expect(page.locator(".app-header-copy")).to_be_visible()
    page.locator('#tab-bar [data-tab="codes"]').click()
    page.locator('#tab-bar [data-tab="today"]').click()
    page.locator("#back-cover-btn").click()
    expect(page.locator("#screen-cover")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"),
                                     args=["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"])
        for width in (320, 390, 540):
            check(browser, width)
        browser.close()
    print("3 Atlas and navigation browser cases passed (320–540 px, search, detail, disclaimer, hierarchical back)")

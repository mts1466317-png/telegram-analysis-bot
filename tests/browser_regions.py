"""Run from the project root with Playwright and Chromium. No live API calls."""
import json
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


def check(browser, locale):
    page = browser.new_page(locale=locale)
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route):
        name = route.request.url.split("?")[0].split("/")[-1] or "index.html"
        if name == "boot.js":
            config = {"locale": "en", "price": "2,500 Stars", "pay": "stars"}
            return route.fulfill(content_type="application/javascript",
                                 body="window.OFFICE=" + json.dumps(config))
        path = Path("site/office") / name
        if path.is_file():
            return route.fulfill(path=path)
        route.fulfill(json={})

    page.route("**/*", serve)
    page.goto("https://local.test/mysoulpassport/#registry")
    page.wait_for_function("document.querySelector('#iDay').options.length >= 28")
    assert not any("А" <= ch <= "я" for ch in page.locator("body").inner_text())
    first = page.locator(".dob select").first.get_attribute("id")
    assert first == ("iMonth" if locale == "en-US" else "iDay")
    for field, value in [("iDay", "3"), ("iMonth", "4"), ("iYear", "1990")]:
        page.select_option("#" + field, value)
    page.fill("#iFirst", "Ann", force=True)
    page.fill("#iLast", "Smith", force=True)
    form, nums, lang = page.evaluate("[readForm(), compute(readForm()).nums, document.documentElement.lang]")
    assert form["d"] == 3 and form["m"] == 4 and nums and lang == locale
    assert not errors, errors
    page.close()
    return nums


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        us, uk, au = [check(browser, loc) for loc in ("en-US", "en-GB", "en-AU")]
        assert us == uk == au
        browser.close()

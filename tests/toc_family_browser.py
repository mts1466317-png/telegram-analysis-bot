"""Optional browser regression for the centered Contents and badge-free family rows.

Synthetic local fixtures only. Set CHROMIUM_PATH to a browser executable.
"""
import os
from portrait_reader_browser import build_case, visit
from playwright.sync_api import sync_playwright, expect


def check(browser, width):
    identity, payload = build_case("Тестовый", "Алексей", "Иванович", 15, 4, 1991)
    page, errors = visit(browser, identity, payload, width)
    expect(page.locator(".toc-head .toc-h")).to_have_text("Содержание")
    expect(page.locator(".toc-kicker")).to_have_count(0)
    assert page.locator(".toc-h").evaluate("el => getComputedStyle(el).textAlign") == "center"
    expect(page.locator("#family-heading")).to_have_text("Род")
    expect(page.locator("#family-heading svg")).to_have_count(1)
    group = page.locator(".family-group")
    expect(group.locator(".toc-badge")).to_have_count(0)
    rows = group.locator(".toc-line")
    expect(rows).to_have_count(2)
    sections = payload["tabs"]["passport"]["sections"]
    main_rows = page.locator(".toc > .toc-line")
    main_ids = main_rows.evaluate_all("els => els.map(el => Number(el.dataset.chapter))")
    assert [sections[i]["id"] for i in main_ids if i < len(sections)] == [
        "drevo_1", "drevo_2", "drevo_3", "drevo_6", "drevo_4", "drevo_8", "drevo_9"
    ]
    for key in ("drevo_6", "drevo_4"):
        index = next(i for i, s in enumerate(sections) if s["id"] == key)
        button = page.locator(f'.toc > [data-chapter="{index}"]')
        expect(button.locator(".toc-title")).to_have_text(sections[index]["title"])
        button.click()
        expect(page.locator("#passport-reader-heading")).to_have_text(sections[index]["title"])
        page.locator("#toc-back").click()
        expect(page.locator(".toc-h")).to_have_text("Содержание")
    target_ids = ["drevo_5", "drevo_7"]
    indices = [next(i for i, s in enumerate(sections) if s["id"] == key) for key in target_ids]
    assert rows.evaluate_all("els => els.map(el => Number(el.dataset.chapter))") == indices
    expect(page.locator(".toc > .toc-line .toc-badge")).not_to_have_count(0)
    for row in rows.all():
        assert row.evaluate("""el => {
            const a=el.getBoundingClientRect(), b=el.querySelector('.toc-title').getBoundingClientRect(),
              c=el.querySelector('.toc-desc').getBoundingClientRect();
            return Math.abs(b.left-a.left) < 1 && Math.abs(c.left-a.left) < 1
              && b.right <= a.right && c.right <= a.right
        }""")
    rows.first.click()
    expect(page.locator("#passport-reader-heading")).to_have_count(1)
    expect(page.locator(".family-switch [aria-current]")).to_have_text("Опора рода")
    page.locator(".family-switch button").click()
    expect(page.locator(".family-switch [aria-current]")).to_have_text("Задача для рода")
    expect(page.locator("#passport-reader-heading")).to_have_count(1)
    page.locator("#toc-back").click()
    expect(page.locator(".toc-h")).to_have_text("Содержание")
    expect(page.locator(".family-group .toc-badge")).to_have_count(0)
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
    print("3 Contents and family browser cases passed (320–540 px; both chapters and original indices preserved)")

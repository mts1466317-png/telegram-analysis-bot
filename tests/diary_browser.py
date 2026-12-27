"""Offline, synthetic Telegram session. No live messages or personal data."""
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from portrait_reader_browser import ROOT, build_case

identity, reading = build_case('Тестовый','Иван','Иванович',1,2,1993)


def check(browser, width):
    p = browser.new_page(viewport={'width':width,'height':844 if width>320 else 648}, reduced_motion='reduce')
    p.set_default_timeout(3500)
    errors, updates = [], []
    p.on('pageerror',lambda e:errors.append(str(e)))

    def route(r):
        req = r.request
        path = urlparse(req.url).path
        assert 'секрет' not in (req.post_data or '')
        if path == '/webapp/data/123':
            r.fulfill(json=identity)
        elif path == '/webapp/data/123/diary-reminder':
            if req.method == 'POST':
                assert req.post_data_json == {'enabled':True}
                updates.append(True)
            r.fulfill(json={'enabled':bool(updates)})
        elif path == '/api/miniapp/passport':
            r.fulfill(json=reading)
        elif 'telegram-web-app.js' in path:
            r.fulfill(content_type='application/javascript',body='window.Telegram={WebApp:{ready(){},expand(){},initData:"test",initDataUnsafe:{user:{id:123}},BackButton:{onClick(){},hide(){},show(){}}}}')
        elif path.startswith('/webapp'):
            file = ROOT/'webapp'/(path[8:] or 'index.html')
            r.fulfill(path=str(file)) if file.is_file() else r.fulfill(status=404)
        else:
            r.fulfill(status=204)
    p.route('**/*', route)
    def click(a):
        p.click(f'#journal [data-do="{a}"]')
        assert p.evaluate('!document.querySelector("#journal") || document.querySelector("#journal").scrollWidth<=innerWidth')
    def fill(k,v):
        p.fill(f'#journal [data-field="{k}"]',v)
    p.goto('https://mini.test/webapp?tab=today')
    p.click('#tab-panel .dj-invite')
    click('reminder')
    p.wait_for_function('document.querySelector("[data-do=reminder]").textContent.endsWith("вкл")')
    p.click('.dj-name summary')
    p.fill('.dj-name input','Спутник')
    click('name')
    assert 'Спутник' in p.inner_text('.dj-name summary')
    click('daily')
    click('pick:3')
    click('tone:1')
    click('rate:power:7')
    assert 'Уважение' in p.inner_text('#journal')
    click('pick:1')
    click('rate:power:8')
    fill('note','секрет <b>тест</b>')
    click('next')
    fill('wish','секрет')
    click('sphere:4')
    click('rate:desire:9')
    click('rate:fulfilled:5')
    click('next')
    fill('plan','Прогуляться')
    fill('action','Вышел')
    click('rate:extent:6')
    click('next')
    click('again')
    click('pick:0')
    click('pick:6')
    click('rate:power:4')
    click('next')
    click('skip')
    click('skip')
    click('sky')
    assert p.locator('.dj-map button').count()==1
    assert '9/10' in p.inner_text('#journal')
    click('close')
    p.reload()
    p.click('[data-tab=chronicle]')
    p.click('.dj-sky-link')
    p.click('.dj-map button')
    assert p.locator('#journal article').count()==2
    assert '<b>тест</b>' in p.inner_text('#journal')
    assert 'Гнев' not in p.inner_text('#journal')
    if width == 390:
        with p.expect_download() as image:
            click('share')
        assert image.value.suggested_filename=='star.png'
        assert image.value.path().read_bytes().startswith(b'\x89PNG')
    p.on('dialog',lambda d:d.accept())
    p.locator('#journal [data-do^="delete"]').first.click()
    assert p.locator('#journal article').count()==1
    click('close')
    p.goto('https://mini.test/webapp?view=folio&tab=today&diary=1')
    p.wait_for_selector('#journal[open]')
    assert 'Спутник' in p.inner_text('.dj-name summary')
    assert updates==[True] and not errors, errors
    p.close()
    print('PASS diary',width)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for width in (390,320,640):
        check(browser,width)
    browser.close()

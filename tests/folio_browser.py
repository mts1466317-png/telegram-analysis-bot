"""Offline browser test of the Russian reader and classic view using real calculations."""
import sys, os, json
from pathlib import Path
from urllib.parse import urlparse
from datetime import date
sys.path[:0] = [str(Path(__file__).resolve().parents[1])]
import soul_codes as sc, miniapp_api_v2 as m, numerology_v2 as n
from portrait_reader_browser import build_case, ROOT
from playwright.sync_api import sync_playwright
a = ('Иванов', 'Иван', 'Иванович', 16, 7, 2000)
person, payload = build_case(*a)
calc = n.calculate_passport(*a)
for key, apply in [('life_task', m.apply_miniapp_life_task), ('egregor', m.apply_miniapp_egregor), ('spiritual_task', m.apply_miniapp_spiritual_task)]:
    apply(payload, calc[key])
payload['tabs']['passport']['energies'] = m.build_energy_slice(calc)
code = sc.calculate_codes(*a)
payload['meta']['personal_code'] = code['code']
payload['tabs']['today']['life_stage'] = sc.current_life_stage(date(2000, 7, 16), code)
print('Payload', len(json.dumps(payload, ensure_ascii=False)), len(payload['tabs']['passport']['sections']))

def route(r, user=None):
    req = r.request
    path = urlparse(req.url).path
    if path == '/api/miniapp/passport':
        r.fulfill(json=payload)
    elif path == '/api/codes':
        r.fulfill(json=sc.calculate_from_payload(req.post_data_json))
    elif path == '/webapp/data/123':
        r.fulfill(json=person)
    elif path == '/webapp/data/123/notifications':
        assert req.method == 'POST'
        enabled = req.post_data_json['enabled']
        assert isinstance(enabled, bool)
        person['notifications_enabled'] = enabled
        r.fulfill(json={'ok': True, 'enabled': enabled})
    elif path.startswith('/webapp'):
        file = ROOT / 'webapp' / (path[8:] or 'index.html')
        if file.is_file():
            r.fulfill(path=str(file))
        else:
            r.fulfill(status=404)
    elif 'telegram-web-app.js' in path:
        r.fulfill(body='window.Telegram={WebApp:{ready(){},expand(){},initData:"example",BackButton:{onClick(f){window.back=f},hide(){},show(){}}}};Telegram.WebApp.initDataUnsafe=' + json.dumps({'user':user}), content_type='application/javascript')
    else:
        r.fulfill(status=204)

def qa(b, w, h):
    p = b.new_page(viewport=dict(width=w, height=h), has_touch=True, reduced_motion='no-preference' if w == 390 else 'reduce')
    p.set_default_timeout(3300)
    errors = []
    p.on('pageerror', lambda error: errors.append(error))
    avatar = 'https://t.me/i/userpic/320/test.jpg'
    user = {'id': 123}
    if w != 1024:
        user['photo_url'] = avatar
    p.route('**/*', lambda r: route(r, user))
    p.route(avatar, lambda r: r.fulfill(path=str(ROOT / 'webapp/portrait-hero.svg')) if w == 390 else r.abort())
    p.goto('https://mini.test/webapp?uid=123')
    p.wait_for_selector('#screen-cover:not(.hidden)')
    p.evaluate('document.fonts.ready')

    def snap(name):
        p.wait_for_timeout(340 if w == 390 else 75)
        assert p.evaluate('document.querySelector(".screen:not(.hidden)").scrollWidth <= document.querySelector(".screen:not(.hidden)").clientWidth')
        print(name, p.evaluate('()=>{const a=document.querySelector(".screen:not(.hidden)");return [a.scrollWidth-a.clientWidth,a.scrollTop,a.scrollHeight]}'))
    snap('cover')
    initial = person.get('notifications_enabled') is True
    def check_bells(on):
        expected = str(on).lower()
        assert p.locator('.morning-bell').count()
        assert p.locator('.morning-bell:not([data-on="' + expected + '"])').count() == 0
    check_bells(initial)
    p.tap('.authority .morning-bell')
    assert '09:00' in p.inner_text('#morning-insert')
    p.tap('#morning-insert .notify-switch')
    p.wait_for_selector('#morning-insert .notify-switch:enabled')
    p.tap('.insert-done')
    p.reload()
    p.wait_for_selector('.authority .morning-bell')
    check_bells(not initial)
    p.tap('.authority .morning-bell')
    p.evaluate('window.back()')
    assert not p.locator('#morning-insert').is_visible()
    assert p.locator('#screen-cover').is_visible()
    p.tap('#open-passport-btn')
    p.wait_for_selector('#tab-panel .id-card')
    if w == 390:
        p.wait_for_selector('.soul-seal.with-photo img')
        rect = p.locator('.soul-seal').bounding_box()
        assert abs(rect['width'] / rect['height'] - 35/45) < .01
    else:
        assert p.locator('.soul-seal:not(.with-photo) svg').count() == 1
    snap('doc')
    def check_bookmarks(current):
        assert p.locator('#tab-bar .active[aria-selected=true]').get_attribute('data-tab') == current
        assert p.evaluate('''() => {
            const buttons = [...document.querySelectorAll('#tab-bar button')];
            return buttons.length === 4 && buttons.every(button => {
                const r = button.getBoundingClientRect();
                const label = button.querySelector('.tab-label').getBoundingClientRect();
                return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth &&
                    label.left >= r.left && label.right <= r.right && label.bottom <= r.bottom;
            });
        }''')
    check_bookmarks('passport')
    def check_leaf(number):
        assert p.locator('#tab-panel .engraving span').all_text_contents() == [f'{number:02d}']
    check_leaf(1)
    # Navigate again before the first animation finishes, including Telegram Back.
    result = p.evaluate('''() => {
        const hits = [];
        Telegram.WebApp.isVersionAtLeast = v => v === '6.1';
        Telegram.WebApp.HapticFeedback = {impactOccurred: style => hits.push(style)};
        const box = document.querySelector('#screen-app');
        const chapter = document.querySelector('[data-chapter="3"]');
        chapter.scrollIntoView({block:'center'});
        const before = box.scrollTop;
        chapter.click();
        const forward = document.querySelectorAll('.leaf-turn').length;
        window.back();
        const restored = Math.abs(box.scrollTop-before)<2;
        const count = document.querySelectorAll('.leaf-turn').length;
        for(const name of ['today','codes','passport','passport']){
            document.querySelector('[data-tab="'+name+'"]').click();
        }
        return [hits,forward,count,restored,document.querySelectorAll('.leaf-turn').length];
    }''')
    turns = int(w == 390)
    assert result == [['light'] * (5 * turns), turns, turns, True, 0], result
    check_leaf(1)
    assert p.locator('.engraving svg.dna').count() == 2
    order = p.locator('[data-chapter]').evaluate_all('(rows) => rows.map(row => Number(row.dataset.chapter))')
    p.tap('#folio-size')
    assert p.locator('#folio-size').get_attribute('aria-label').find('19') >= 0
    p.tap('#portrait-quick')
    p.wait_for_timeout(700)
    snap('portrait')
    p.tap('[data-portrait-mode=full]')
    for i in [0, 3, 4, 5, 6, 1, 2, 7, 8]:
        p.tap('[data-chapter="' + str(i) + '"]')
        check_leaf(order.index(i) + 2)
        if i in [0, 3, 4, 6]:
            snap('ch' + str(i))
        assert p.locator('.passport-reader-chapter').count()
        p.tap('#back-cover-btn')
    p.tap('[data-tab=today]')
    snap('today')
    for card in payload['tabs']['today']['cards']:
        assert card['focus'] in p.inner_text('#tab-panel')
    assert p.locator('#tab-panel time').get_attribute('aria-label') == payload['tabs']['today']['date']
    assert p.locator('.notify-row').count() == 0
    check_bells(not initial)
    note = 'Моё наблюдение <утро> & вечер'
    p.tap('#tab-panel .day-note summary')
    p.fill('#tab-panel .day-form textarea', note)
    p.tap('[data-tab=passport]')
    p.tap('[data-tab=today]')
    assert p.input_value('#tab-panel .day-form textarea') == note
    p.tap('#tab-panel .day-form button')
    p.tap('#tab-panel .day-receipt button')
    assert note in p.inner_text('#entry-list')
    assert payload['tabs']['today']['date'] in p.inner_text('#entry-list')
    p.tap('[data-tab=today]')
    check_bookmarks('today')
    check_leaf(len(order) + 2)
    p.tap('#tab-panel .morning-bell')
    p.route('**/data/123/notifications', lambda r: r.fulfill(status=503), times=1)
    p.tap('#morning-insert .notify-switch')
    p.wait_for_selector('.insert-feedback:has-text("Не сохранилось")')
    check_bells(not initial)
    p.tap('#morning-insert .notify-switch')
    p.wait_for_selector('#morning-insert .notify-switch:enabled')
    check_bells(initial)
    p.tap('.insert-close')
    assert p.locator('#tab-panel .almanac').is_visible()
    p.tap('#tab-panel .code-stage-summary')
    snap('stage')
    p.tap('[data-tab=codes]')
    snap('codes')
    check_bookmarks('codes')
    check_leaf(len(order) + 3)
    p.wait_for_selector('#tab-panel .life-now')
    expected = payload['tabs']['today']['life_stage']
    assert p.inner_text('#tab-panel .life-age strong') == str(expected['completed_years'])
    assert p.locator('#tab-panel .data-fold[open], #tab-panel .code-period[open]').count() == 0
    assert p.locator('#tab-panel .code-period.is-past').count() == expected['active_position'] - 1
    assert p.locator('#tab-panel .code-period.is-future').count() == 9 - expected['active_position']
    p.tap('#tab-panel .life-jump')
    p.wait_for_timeout(600)
    p.wait_for_selector('#tab-panel .code-period[aria-current=step][open] .codes-task')
    p.tap('#tab-panel .life-meaning > summary')
    p.wait_for_selector('.codes-summary')
    p.wait_for_timeout(500)
    snap('result')
    assert p.locator('.code-period').count() == 9
    p.tap('[data-tab=chronicle]')
    snap('chron')
    check_bookmarks('chronicle')
    check_leaf(len(order) + 4)
    p.fill('#entry-text', 'Первая запись в паспорте')
    p.tap('#chronicle-form [type=submit]')
    p.tap('#back-cover-btn')
    p.tap('#version-switch')
    p.tap('[data-open=chronicle]')
    assert 'Первая запись' in p.inner_text('#entry-list')
    p.tap('#back-cover-btn')
    p.tap('#version-switch')
    p.tap('[data-open=chronicle]')
    assert 'Первая запись' in p.inner_text('#entry-list')
    assert not errors, errors
    print('PASS', w)
    p.close()
def check_issue(browser, width, mode):
    page = browser.new_page(viewport={"width":width, "height": 640 if width==320 else 844},
                            reduced_motion='reduce' if mode=='reduced' else 'no-preference')
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    user = {'id':123}
    preview = mode == 'preview'
    if mode in ('full', 'preview'):
        user['photo_url']='https://t.me/i/userpic/320/test.jpg'

    claims=[]
    def mock(r):
        path=urlparse(r.request.url).path
        if r.request.url == user.get('photo_url'):
            r.fulfill(path=str(ROOT/'webapp/portrait-hero.svg'))
        elif path=='/webapp/data/123/issue':
            assert r.request.method=='POST' and r.request.headers.get('x-telegram-init-data')=='example'
            if preview:
                assert urlparse(r.request.url).query == 'preview=1'
                claims.append('preview')
                r.fulfill(json={'preview':True})
                return
            claims.append(1)
            r.fulfill(json={'first':len(claims)==1})
        elif path=='/webapp/data/123':
            r.fulfill(json={**person, 'issue_pending':not preview})
        elif 'telegram-web-app.js' in path:
            r.fulfill(content_type='application/javascript',body='window.hits=[];window.Telegram={WebApp:{ready(){},expand(){},initData:"example",isVersionAtLeast:()=>true,HapticFeedback:{impactOccurred:k=>hits.push(k)},BackButton:{onClick(){},hide(){},show(){}},initDataUnsafe:{user:'+json.dumps(user)+'}}}')
        else:
            route(r,user)
    page.route('**/*',mock)
    page.goto('https://mini.test/webapp?view=folio&ceremony=preview' if preview else 'https://mini.test/webapp?uid=123')
    page.wait_for_selector('#issuance[open]')
    assert page.text_content('.issue-code')==code['code']
    assert payload['meta']['full_fio'] in page.text_content('.issue-fields')
    if mode in ('skip', 'preview'):
        page.click('.issue-skip')
    page.wait_for_selector('.issue-open')
    assert page.inner_text('.issue-end [role=status]')=='Ваш паспорт души оформлен'
    assert page.evaluate('hits')==(['light'] if mode=='full' else [])
    assert page.locator('#issuance img').count()==int(mode in ('full', 'preview'))
    assert page.evaluate('document.querySelector("#issuance").scrollWidth<=innerWidth')
    page.click('.issue-open')
    page.wait_for_selector('#screen-app:not(.hidden)')
    page.reload()
    page.wait_for_selector('#screen-cover:not(.hidden)')
    assert page.locator('#issuance').count()==0
    assert claims == (['preview'] if preview else [1, 1])
    assert not errors,errors
    page.close()
    print('PASS issue',mode)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox'])
    for mode in ("preview","full","skip","reduced"):
        check_issue(b, 390 if mode=="full" else 320, mode)
    for w, h in [(390, 844), (320, 650), (1024, 850)]:
        qa(b, w, h)

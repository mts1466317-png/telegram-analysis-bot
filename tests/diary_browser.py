"""Offline, synthetic Telegram session. No live messages or personal data."""
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from portrait_reader_browser import ROOT, build_case

identity, reading = build_case('Тестовый','Иван','Иванович',1,2,1993)


def check_speed(p,errors):
    # Optional diagnostic. Do not gate CI on wall-clock timings of shared runners.
    client=p.context.new_cdp_session(p)
    client.send('Emulation.setCPUThrottlingRate',{'rate':float(os.environ['FOLIO_CPU'])})
    p.goto('https://mini.test/webapp?uid=123')
    p.wait_for_selector('#open-passport-btn')
    # Inject a controlled frame clock into the quality sampler only. No
    # dependence on actual device speed or the browser's refresh rate.
    profile=p.evaluate("""()=>{
        const original=window.requestAnimationFrame;
        let callback,now=performance.now(),result=[];
        const capture=fn=>{callback=fn;return 1;};
        try {
          window.requestAnimationFrame=capture;
          document.dispatchEvent(new Event('visibilitychange'));
          const step=ms=>{now+=ms;callback(now);};
          step(16);
          for(let i=0;i<2;i++){
            for(let j=0;j<24;j++)step(32);
            result.push(folio.effects.tier);
          }
          for(let i=0;i<2;i++){
            for(let j=0;j<6;j++){
              now=performance.now();
              document.dispatchEvent(new Event('visibilitychange'));
              step(16);
              for(let k=0;k<24;k++)step(16);
            }
            result.push(folio.effects.tier);
          }
        } finally {
          window.requestAnimationFrame=original;
          document.dispatchEvent(new Event('visibilitychange'));
        }
        return result;
    }""")
    assert profile in ([1,2,1,0],[2,2,1,1]),profile
    print('PASS adaptive effects',profile,flush=True)
    p.evaluate("""()=>localStorage.setItem('soul-journal:v1:123',JSON.stringify(
        Array.from({length:1095},(_,i)=>({id:i+1,day:new Date(Date.now()-i*86400000).toISOString().slice(0,10),
        mode:'moment',emotions:[{id:i%7,power:i%10+1,tones:[0]}]}))))""")
    for name,selector in [('open','#open-passport-btn'),('today','[data-tab=today]'),
                          ('codes','[data-tab=codes]'),('chronicle','[data-tab=chronicle]'),
                          ('passport','[data-tab=passport]'),('return','[data-tab=today]'),
                          ('wheel','#tab-panel .dj-invite'),('sky','[data-do="cxNav:1"]'),
                          ('year','[data-do="time:year"]'),('history','[data-do="time:history"]'),('month','[data-do="time:month"]'),
                          ('day','.dj-map button'),('back','[data-do="back"]'),
                          ('guide','[data-do="guideStart"]'),('next star','[data-do="guideNext"]')]:
        p.wait_for_selector(selector)
        result=p.evaluate("""s=>new Promise(resolve=>{
            const times=[],el=document.querySelector(s);
            requestAnimationFrame(()=>{
              let prev=performance.now(),start=prev;
              el.click();
              const sync=Math.round(performance.now()-start);
              function frame(){
                const now=performance.now();
                times.push(now-prev);prev=now;
                if(now-start<1400)return requestAnimationFrame(frame);
                const first=Math.round(times[0]);
                times.sort((a,b)=>a-b);
                resolve({sync,first,p95:Math.round(times[Math.floor(times.length*.95)]),
                  over50:times.filter(t=>t>50).length,animations:document.getAnimations().length,
                  quality:document.documentElement.dataset.effects||'full'});
              }
              requestAnimationFrame(frame);
            });
        })""",selector)
        print(name,result,flush=True)
        assert not errors,errors
        assert not p.locator('.leaf-turn').count()
    p.click('[data-do=back]')
    assert p.locator('#journal .dj-map').evaluate('m=>m.clientHeight===m.parentNode.clientHeight&&m.clientHeight>0')


def check(browser, width, draft_test=False):
    p = browser.new_page(has_touch=width<1000,viewport={'width':width,'height':844 if width>320 else 648}, reduced_motion='no-preference' if width in (390,1280) else 'reduce')
    p.set_default_timeout(3500)
    errors, updates = [], []
    returns=[]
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
        elif path == '/webapp/data/123/diary-return':
            data=req.post_data_json
            assert set(data)=={'ticket','delay'} and len(data['ticket'])==32
            returns.append(data)
            r.fulfill(json={'due':None if data['delay']=='cancel' else 1798484400000})
        elif path=='/api/codes' and draft_test=='bridge':
            import soul_codes
            r.fulfill(json=soul_codes.calculate_from_payload(req.post_data_json))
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
    if draft_test=='speed':
        check_speed(p,errors)
        p.close()
        return
    def click(a):
        p.click(f'#journal [data-do="{a}"]')
        assert p.evaluate("""()=>{
            const box=document.querySelector('#journal');
            if(!box)return true;
            return box.scrollWidth<=innerWidth && [...box.querySelectorAll('main,.cx-library,.dj-savebar,.cx-leaf')]
                .every(el=>!getComputedStyle(el).backgroundImage.includes('stock.webp'));
        }""")
    def fill(k,v):
        p.fill(f'#journal [data-field="{k}"]',v)
    p.goto('https://mini.test/webapp?tab=today')
    p.click('#tab-panel .dj-invite')
    if draft_test=='archive':
        check_archive(p,click,width)
        assert not errors,errors
        print('PASS archive',width)
        p.close()
        return
    if draft_test=='bridge':
        check_bridge(p,click,fill,width)
        assert not errors,errors
        print('PASS bridge',width)
        p.close()
        return
    if draft_test=='letter':
        check_letter(p,click,width)
        assert not errors,errors
        print('PASS letter',width)
        p.close()
        return
    if draft_test=='library':
        check_library(p,click,fill,width)
        assert not errors,errors
        print('PASS library',width)
        p.close()
        return
    if draft_test=='depth':
        check_depth(p,click,fill,width)
        assert not errors,errors
        print('PASS depth',width)
        p.close()
        return
    if draft_test=='focus':
        check_focus(p,click,width)
        assert not errors,errors
        print('PASS focus',width)
        p.close()
        return
    if draft_test=='birth':
        check_birth(p,click,fill,errors)
        print('PASS birth',width)
        p.close()
        return
    if draft_test=='cosmos':
        check_cosmos(p,click,errors)
        print('PASS cosmos',width)
        p.close()
        return
    if draft_test=='seals':
        check_seals(p,click,errors)
        print('PASS seals',width)
        p.close()
        return
    if draft_test=='journey':
        check_journey(p,click,errors)
        print('PASS journey',width)
        p.close()
        return
    if draft_test=='gratitude':
        check_gratitude(p,click,errors)
        print('PASS gratitude',width)
        p.close()
        return
    if draft_test=='insights':
        check_insights(p,click,errors)
        print('PASS insights',width)
        p.close()
        return
    if draft_test=='stories':
        check_stories(p,click,errors)
        print('PASS stories',width)
        p.close()
        return
    if draft_test:
        check_draft(p,click,fill,errors,returns)
        p.close()
        print('PASS drafts',width)
        return
    assert p.locator('#journal .ow-node').count()==6
    assert p.locator('.dj-week').is_visible()
    assert p.locator('[data-do=daily]').bounding_box()['y'] < p.viewport_size['height']
    click('pick:6')
    assert 'Один момент' in p.inner_text('#journal header')
    click('back')
    assert p.locator('[data-do=resume]').count()==0
    click('view:list')
    assert p.locator('.dj-week').is_visible()
    click('pick:1')
    click('rate:power:6')
    assert p.locator('.cx-stage').evaluate("e=>e.style.getPropertyValue('--aura')")=='rgb(255,211,106)'
    fill('note','секрет')
    click('back')
    click('view:orbit')
    p.once('dialog',lambda d:d.dismiss())
    click('pick:0')
    click('resume')
    assert p.input_value('[data-field=note]')=='секрет'
    assert p.inner_text('.ow-num')=='6'
    click('back')
    p.once('dialog',lambda d:d.accept())
    click('pick:0')
    assert p.locator('.ow-node').count()==5
    click('back')
    click('reminder')
    p.wait_for_function('document.querySelector("[data-do=reminder]").textContent.endsWith("вкл")')
    wing=p.locator('#journal .sp-wing').first
    assert wing.evaluate('w=>w.getAnimations().length') == int(width==390)
    click('pet')
    assert p.locator('.dj-name input').is_visible()
    p.fill('.dj-name input','Спутник')
    click('name')
    assert 'Спутник' in p.inner_text('.dj-name summary')
    click('pet')
    assert 'Спутник · Я с тобой' in p.inner_text('.sp-pet')
    click('learn')
    assert p.locator('.es-row').count()==7
    assert p.locator('.es-meter').evaluate('m=>m.value')==0
    click('lesson:6')
    click('play')
    click('hint')
    assert p.inner_text('.es-feedback')
    p.locator('[data-do^="answer"]:not([data-do="answer:6-0"])').first.click()
    assert p.locator('.es-feedback').is_visible()
    click('answer:6-0')
    assert p.locator('.es-reward .sp-reward').is_visible()
    click('learn')
    click('lesson:6')
    click('play')
    click('answer:6-0')
    click('sky')
    assert p.locator('.es-orbit progress').evaluate('m=>m.value')==1
    assert p.locator('.earned').count()==2
    assert p.locator('.dj-map button').count()==0
    click('close')
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('learn')
    assert p.locator('.es-meter').evaluate('m=>m.value')==1
    if width==390:
        p.evaluate("""() => {
            for(let i=0;i<6;i++){
                document.querySelector('[data-do="lesson:'+i+'"]').click();
                let n=document.querySelectorAll('.es-word').length;
                while(n--){
                    document.querySelector('[data-do="play"]').click();
                    for(const b of document.querySelectorAll('[data-do^="answer"]')){
                        b.click();
                        if(document.querySelector('.es-reward'))break;
                    }
                    if(!document.querySelector('.es-reward'))throw Error("Missing solution");
                }
                document.querySelector('[data-do="learn"]').click();
            }
        }""")
        click('sky')
        assert p.locator('.earned').count()==4
        assert p.locator('.es-orbit progress').evaluate('m=>m.value')==28
        click('close')
        p.evaluate("""() => {
            const k='soul-journal:v1:123:school-v1';
            const data=JSON.parse(localStorage.getItem(k));
            let d=new Date();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-1);
            data['0-0']=d.toISOString().slice(0,10);
            localStorage.setItem(k,JSON.stringify(data));
        }""")
        p.click('#tab-panel .dj-invite')
        p.click('[data-do^="month:"]')
        assert 'Новых звёзд за выбранный месяц · 1' in p.inner_text('#journal')
    click('home' if width==390 else 'back')
    click('daily')
    assert p.locator('.ow-node').count()==6
    assert p.locator('.ow-peace svg').is_visible()
    click('pick:0')
    assert p.locator('.ow-node').count()==5
    click('tone:1')
    assert 'снова' in p.inner_text('.ow-meaning')
    ring=p.locator('.ow-dial')
    ring.scroll_into_view_if_needed()
    if width==390:
        import math
        rect=ring.bounding_box()
        client=p.context.new_cdp_session(p)
        for index in range(19):
            angle=math.radians(-140+280*index/18)
            x=rect['x']+rect['width']*(.5+.42*math.sin(angle))
            y=rect['y']+rect['height']*(.5-.42*math.cos(angle))
            client.send('Input.dispatchTouchEvent',{'type':'touchMove' if index else 'touchStart','touchPoints':[dict(x=x,y=y)]})
        client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        assert ring.get_attribute('aria-valuenow')=='10'
    ring.press('Home')
    assert p.inner_text('.ow-num')=='1'
    def strength():
        return float(p.locator('.cx-stage').evaluate("e=>e.style.getPropertyValue('--strength')"))
    def warmth():
        return float(p.locator('.ow-zoom .dj-friend').evaluate("e=>e.style.getPropertyValue('--warmth')"))
    glow=warmth()
    dim=strength()
    click('adjust:1')
    assert strength()>dim and warmth()>glow
    click('tone:3')
    ring.press('End')
    click('view:list')
    assert '10 / 10' in p.inner_text('.sp-focus')
    click('view:orbit')
    assert p.inner_text('.ow-num')=='10'
    click('tone:1')
    assert p.inner_text('.ow-num')=='2'
    click('drop')
    click('view:list')
    click('pick:3')
    p.click('.es-help>summary')
    assert p.locator('.es-word').count()==5
    click('tone:1')
    click('rate:power:7')
    assert p.locator('.sp-focus .sp-listen').is_visible()
    assert '7 / 10' in p.inner_text('.sp-focus')
    assert 'Уважение' in p.inner_text('#journal')
    click('pick:1')
    click('rate:power:8')
    assert p.locator('.sp-focus .sp-bright').is_visible()
    assert p.locator('.sp-focus .sp-spark').count()>=10
    fill('note','секрет <b>тест</b>')
    click('next')
    assert p.locator('#journal').get_attribute('data-sky')=='desire'
    fill('wish','секрет')
    companion=p.locator('.dj-trail .dj-friend').element_handle()
    click('sphere:4')
    assert p.locator('.dj-pearl.chosen').count()==1
    assert p.locator('[data-do="sphere:4"]').get_attribute('aria-pressed')=='true'
    click('rate:desire:9')
    click('rate:fulfilled:5')
    assert companion.evaluate('e=>e.isConnected')
    assert p.locator('[data-meter=desire] .lit').count()==9
    assert p.locator('[data-meter=fulfilled] .lit').count()==5
    click('rate:fulfilled:5')
    assert p.locator('[data-meter=fulfilled] .lit').count()==0
    click('rate:fulfilled:5')
    click('next')
    assert p.locator('#journal').get_attribute('data-sky')=='action'
    fill('plan','Прогуляться')
    fill('action','Вышел')
    click('rate:extent:6')
    assert p.locator('[data-meter=extent] .lit').count()==6
    assert p.input_value('[data-field=action]')=='Вышел'
    click('next')
    if width==390:
        assert p.locator('.dj-nova').is_visible()
        click('skipBirth')
    else:
        assert not p.locator('.dj-nova').count()
    assert p.locator('.dj-birth .sp-reward').is_visible()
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
    assert 'Уважение (7/10)' in p.inner_text('#journal')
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
    assert '1 из 7 дней' in p.inner_text('.dj-week')
    assert p.locator('.dj-home .dj-palette').is_visible()
    click('view:orbit')
    click('pick:6')
    click('adjust:1')
    click('next')
    click('skip')
    click('skip')
    click('today')
    assert 'Один момент' in p.inner_text('#journal article:last-of-type') or 'Один момент' in p.inner_text('#journal article:first-of-type')
    assert 'Покой' in p.inner_text('#journal')
    click('back')
    click('body')
    assert p.locator('.bs-zone').count()==8
    p.locator('.bs-dot[data-do="bzone:3"]').click()
    click('bmark:0')
    click('bmark:2')
    click('bnext')
    click('bimpulse:0')
    click('back')
    click('bimpulse:0')
    click('bchoose:0')
    assert p.locator('.ow-node').count()==5
    click('adjust:1')
    click('next')
    click('skip')
    click('skip')
    click('today')
    assert 'Грудь · Сжатие · Жар' in p.inner_text('#journal')
    assert 'Защитить свои границы' in p.inner_text('#journal')
    click('back')
    click('body')
    click('bzone:8')
    click('bmark:10')
    click('bnext')
    click('bsave')
    click('today')
    assert 'Эмоция пока без названия' in p.inner_text('#journal')
    click('sky')
    assert p.locator('.dj-map button').count()==1
    assert updates==[True] and not errors, errors
    p.close()
    print('PASS diary',width)


def check_draft(p,click,fill,errors,returns):
    def reopen():
        p.reload()
        p.click('#tab-panel .dj-invite')
    def rows():
        return p.evaluate("JSON.parse(localStorage.getItem('soul-journal:v1:123')||'[]')")
    click('ground')
    click('prNext')
    assert p.locator('.pr-earth').is_visible()
    click('back')
    click('prNext')
    click('prNext')
    click('prExit')
    click('heart')
    p.fill('#pr-answer','секрет временно')
    click('prNext')
    click('prNext')
    assert 'секрет временно' in p.inner_text('.pr-summary')
    click('prExit')
    assert 'секрет временно' not in p.evaluate("JSON.stringify(localStorage)")
    click('heart')
    assert not p.input_value('#pr-answer')
    click('back')
    assert not rows()
    click('light')
    click('ltNext')
    click('ltNext')
    click('back')
    click('ltExit')
    assert not p.locator('[data-do=resume]').count()
    click('pick:1')
    click('quick')
    assert not rows() and 'Укажи силу' in p.inner_text('.dj-savebar')
    click('tone:2')
    click('adjust:1')
    fill('note','секрет')
    click('heart')
    click('prNext')
    click('prNext')
    assert p.locator('[data-do=prSave]').is_disabled()
    p.fill('#pr-answer','Пауза')
    click('prSave')
    assert '✓' in p.inner_text('[data-do=heart]')
    click('light')
    click('back')
    assert p.input_value('[data-field=note]')=='секрет'
    click('observe')
    click('pause')
    assert p.inner_text('[data-do=pause]')=='Продолжить'
    click('back')
    assert p.input_value('[data-field=note]')=='секрет'
    assert p.inner_text('.ow-num')=='1'
    click('observe')
    click('reflect')
    click('change:1')
    p.fill('#ob-note','секрет <b>пауза</b>')
    click('light')
    click('ltNext')
    click('ltZone:2')
    click('ltNext')
    click('ltNext')
    click('ltNext')
    assert not p.locator('[data-do=ltNext]').is_visible()
    for _ in range(3):
        click('ltCycle')
    click('ltNext')
    click('ltMark:6')
    click('ltDeep')
    assert 'прошлого' in p.inner_text('#journal')
    click('ltNext')
    assert not p.locator('[data-do=ltNext]').is_visible()
    for _ in range(5):
        click('ltCycle')
    assert not p.locator('[data-do=ltCycle]').is_visible()
    click('ltNext')
    click('ltMark:6')
    click('ltMark:1')
    assert not p.locator('[data-do=ltDeep]').is_visible()
    click('ltSave')
    click('heart')
    p.fill('#pr-answer','секрет <b>мысль</b>')
    click('prNext')
    p.fill('#pr-answer','Плечи напряжены')
    click('back')
    assert p.input_value('#pr-answer')=='секрет <b>мысль</b>'
    click('prNext')
    assert p.input_value('#pr-answer')=='Плечи напряжены'
    click('prNext')
    assert 'секрет <b>мысль</b>' in p.inner_text('.pr-summary')
    p.fill('#pr-answer','Хочется отдыха')
    click('prSave')
    click('heart')
    p.fill('#pr-answer','отмена')
    click('prExit')
    assert 'отмена' not in p.inner_text('.pr-summary')
    assert p.input_value('#ob-note')=='секрет <b>пауза</b>'
    click('back')
    reopen()
    click('resume')
    assert p.inner_text('.ow-num')=='1'
    assert p.input_value('[data-field=note]')=='секрет'
    click('quick')
    first=rows()[0]
    assert first['emotions'][0]['observation']['change']=='Без изменений'
    assert first['emotions'][0]['observation']['heart']['heart']=='Хочется отдыха'
    assert first['emotions'][0]['observation']['light']==dict(area='Плечи',rounds=5,signs=['Расслабление'])
    assert first['emotions'][0]['tones']==[2]
    uid=str(first['id'])
    assert not returns
    click('later:'+uid)
    click('when:'+uid+':hour')
    p.wait_for_selector('[data-do$=":cancel"]')
    assert returns[-1]['delay']=='hour'
    click('when:'+uid+':cancel')
    p.wait_for_selector('.dj-week')
    assert returns[-1]['delay']=='cancel'
    click('today')
    click('later:'+uid)
    click('when:'+uid+':tomorrow')
    p.wait_for_selector('[data-do$=":cancel"]')
    p.goto('https://mini.test/webapp?view=folio&tab=today&diary=1&revisit='+returns[-1]['ticket'])
    click('rate:nowPower:3')
    p.fill('[data-answer=now]','секрет <b>сейчас</b>')
    p.reload()
    assert p.get_attribute('[data-do="rate:nowPower:3"]','aria-pressed')=='true'
    assert p.input_value('[data-answer=now]')=='секрет <b>сейчас</b>'
    p.fill('[data-answer=cause]','секрет 4')
    click('reviewSave')
    p.wait_for_selector('#journal article')
    assert 'секрет <b>сейчас</b>' in p.inner_text('#journal article')
    assert len(rows())==1 and rows()[0]['review']['cause']=='секрет 4'
    assert rows()[0]['review']['nowPower']==3 and rows()[0]['emotions'][0]['power']==1
    click('inquire:'+uid)
    assert p.input_value('[data-iq=cause]')=='секрет 4'
    p.fill('[data-iq=cause]','секрет другая причина')
    click('iqNext')
    p.fill('[data-iq=expectation]','секрет <i>пример</i>')
    click('iqNext')
    p.fill('[data-iq=belief]','секрет <b>мысль</b>')
    click('iqLater')
    p.goto('https://mini.test/webapp?tab=today')
    p.click('#tab-panel .dj-invite')
    click('inquire:'+uid)
    assert p.input_value('[data-iq=belief]')=='секрет <b>мысль</b>'
    click('back')
    assert p.input_value('[data-iq=expectation]')=='секрет <i>пример</i>'
    click('iqStep:3')
    click('iqEffect:2')
    click('iqSave')
    assert 'секрет <b>мысль</b>' in p.inner_text('#journal article')
    assert len(rows())==1 and rows()[0]['inquiry']['effect']=='Зависит от ситуации'
    assert rows()[0]['review']['cause']=='секрет 4'
    first=rows()[0]
    p.goto('https://mini.test/webapp?tab=today')
    p.click('#tab-panel .dj-invite')
    click('today')
    assert 'Хочется отдыха' in p.inner_text('#journal article .pr-summary')
    assert '5 циклов' in p.inner_text('#journal article')
    assert 'секрет <b>пауза</b>' in p.inner_text('#journal article')
    edit='edit:'+str(first['id'])
    click(edit)
    fill('note','секрет 2')
    click('next')
    fill('wish','секрет 3')
    p.click('.nd-picker summary')
    click('need:0:1')
    click('need:1:0')
    click('need:2:1')
    click('need:2:1')
    fill('personalNeed','секрет <b>потребность</b>')
    reopen()
    assert rows()==[first]
    click('resume')
    assert p.input_value('[data-field=wish]')=='секрет 3'
    assert p.locator('.nd-picker .on').count()==2
    assert p.input_value('[data-field=personalNeed]')=='секрет <b>потребность</b>'
    click('next')
    fill('action','Взял паузу')
    fill('motive','секрет мотив')
    click('rate:extent:7')
    fill('result','секрет результат')
    click('outcome:1')
    reopen()
    click('resume')
    assert p.input_value('[data-field=motive]')=='секрет мотив'
    assert p.get_attribute('[data-do="outcome:1"]','aria-pressed')=='true'
    click('next')
    assert len(rows())==1
    changed=rows()[0]
    assert changed['review']==first['review']
    assert changed['inquiry']==first['inquiry']
    assert changed['needs']==['Отдых','Поддержка']
    assert changed['outcome']=='Отчасти' and changed['result']=='секрет результат'
    assert 'секрет <b>потребность</b>' in p.inner_text('article .nd-path')
    assert changed['id']==first['id'] and changed['day']==first['day']
    assert changed['note']=='секрет 2' and changed['wish']=='секрет 3'
    click(edit)
    fill('note','отмена')
    p.once('dialog',lambda d:d.accept())
    click('cancelEdit')
    assert rows()==[changed]
    click('review:'+uid)
    p.fill('[data-answer=laterResult]','секрет позже')
    click('outcome:0')
    click('reviewSave')
    assert 'секрет позже' in p.inner_text('#journal article')
    assert rows()[0]['review']['outcome']=='Да'
    assert rows()[0]['outcome']=='Отчасти'
    assert rows()[0]['review']['cause']=='секрет 4'
    reopen()
    assert p.locator('[data-do=resume]').count()==0
    click('body')
    p.click('.bs-zone[data-do="bzone:0"]')
    click('bmark:9')
    p.fill('#bs-other','секрет')
    reopen()
    click('body')
    assert p.input_value('#bs-other')=='секрет'
    click('bnext')
    click('bsave')
    click('today')
    click('edit:'+str(rows()[-1]['id']))
    fill('note','тест')
    click('quick')
    assert len(rows())==2 and not rows()[-1]['emotions']
    assert rows()[-1]['note']=='тест'
    click('back')
    click('daily')
    click('pick:0')
    click('adjust:1')
    click('orbit')
    click('pick:1')
    click('adjust:1')
    reopen()
    click('resume')
    click('quick')
    assert len(rows()[-1]['emotions'])==2
    last=str(rows()[-1]['id'])
    click('inquire:'+last)
    click('iqNext')
    click('iqStep:3')
    assert 'Что тебе удалось заметить?' in p.inner_text('#journal h2')
    assert not p.locator('[data-do^=iqEffect]').count()
    p.click('.iq-history summary')
    assert 'секрет <b>мысль</b>' in p.inner_text('.iq-history')
    p.fill('[data-iq=reflection]','секрет 5')
    click('iqSave')
    p.once('dialog',lambda d:d.accept())
    click('iqDelete:'+last)
    assert len(rows())==3 and 'inquiry' not in rows()[-1]
    assert not errors,errors


def check_birth(p,click,fill,errors):
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate("""()=>{window.pulses=[];Telegram.WebApp.HapticFeedback={
        impactOccurred:k=>pulses.push(k)}}""")
    def record(i):
        click('pick:'+str(i))
        click('adjust:1')
        click('next')
        fill('wish','Сделать перерыв')
        click('rate:desire:8')
        click('next')
        fill('action','Прогулка')
        click('rate:extent:6')
        click('next')
    def rows():
        return p.evaluate("JSON.parse(localStorage.getItem('soul-journal:v1:123'))")
    def drawing(scope):
        return p.locator(scope+' .dj-star svg').evaluate('el=>el.outerHTML')
    record(0)
    assert len(rows())==1
    assert p.locator('.nv-arcs > g').count()==3
    first=drawing('.dj-nova')
    p.wait_for_timeout(600)
    assert p.locator('.dj-sheet').evaluate('s=>s.inert && getComputedStyle(s).opacity==="0"')
    assert p.locator('.nv-skip').inner_text()=='Пропустить'
    proceed=p.get_by_role('button',name='Продолжить',exact=True)
    proceed.wait_for(timeout=5000)
    # The old 3.65 second deadline must no longer dismiss the message.
    p.wait_for_timeout(2000)
    message=p.locator('.nv-words')
    assert message.evaluate('e=>getComputedStyle(e).opacity==="1"')
    assert 'Сегодня ты стал немного ближе к себе' in message.inner_text()
    assert message.bounding_box()['y']+message.bounding_box()['height']<proceed.bounding_box()['y']
    assert len(rows())==1
    proceed.click()
    p.wait_for_selector('.dj-birth')
    assert p.evaluate('pulses')==['light']
    assert first==drawing('.dj-birth')
    click('sky')
    assert first==drawing('.dj-map')
    click('home')
    record(3)
    assert len(rows())==2
    second=drawing('.dj-nova')
    assert second!=first
    p.keyboard.press('Escape')
    p.wait_for_selector('.dj-birth')
    assert not p.locator('.dj-nova').count()
    assert second==drawing('.dj-birth')
    click('sky')
    assert second==drawing('.dj-map')
    assert len(rows())==2 and p.evaluate('pulses')==['light']
    assert not errors,errors


def check_chart_gestures(p,client,click):
    viewport=p.locator('.cx-window')
    viewport.evaluate("el=>el.scrollIntoView({block:'center'})")
    bounds=viewport.bounding_box()
    def position():
        return viewport.evaluate("""el=>[el.scrollLeft,el.scrollTop,
            document.querySelector('#journal').scrollTop,window.visualViewport.scale]""")
    def touch(kind,*points):
        client.send('Input.dispatchTouchEvent',dict(type='touch'+kind,
            touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    def pinch(start,end):
        for j in range(9):
            d=start+(end-start)*j/8
            touch('Move' if j else 'Start',(x-d,y),(x+d,y))
        touch('End')
        p.wait_for_timeout(80)
    # Pinch away from the centre of the viewport, without scaling the page.
    x=bounds['x']+bounds['width']*.35
    y=bounds['y']+bounds['height']*.41
    original=position()
    pinch(32,64)
    left,top,scroll,page_scale=position()
    assert abs(left-(x-bounds['x']))<2 and abs(top-(y-bounds['y']))<2
    assert [scroll,page_scale]==original[2:]
    assert p.inner_text('.cx-tools button:nth-child(2)')=='200%'
    # Drag from a day, then confirm the same star still responds to a tap.
    star=p.locator('[data-do="date:2026-05-13"]')
    rect=star.bounding_box()
    sx,sy=rect['x']+rect['width']/2,rect['y']+20
    for j in range(9):
        touch('Move' if j else 'Start',(sx-4*j,sy-5*j))
    p.wait_for_timeout(180)
    touch('End')
    p.wait_for_timeout(180)
    assert position()[0]>left+10 and position()[1]>top+10
    assert not p.locator('article[data-row]').count()
    before=position()
    original=star.locator('svg').evaluate('s=>s.innerHTML')
    star.tap()
    assert p.locator('article[data-row="13"]').is_visible()
    animated=not p.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches')
    assert p.locator('.cx-passage').count()==int(animated)
    if animated:
        assert p.locator('.cx-traveller svg').evaluate('s=>s.innerHTML')==original
        assert p.locator('.cx-passage .cx-galaxy').evaluate('g=>g.inert')
    p.wait_for_selector('.cx-passage',state='detached')
    assert p.locator('.dj-heaven .dj-star svg').is_visible()
    click('back')
    assert p.locator('.cx-passage').count()==int(animated)
    p.wait_for_selector('.cx-passage',state='detached')
    assert position()==before, (position(),before)
    assert star.locator('svg').is_visible()
    assert star.evaluate('b=>document.activeElement===b')
    viewport.evaluate("el=>el.scrollIntoView({block:'center'})")
    pinch(30,78)
    assert p.inner_text('.cx-tools button:nth-child(2)')=='300%'
    pinch(75,20)
    assert p.inner_text('.cx-tools button:nth-child(2)')=='100%'
    click('cxZoom:1')
    click('cxZoom:0')
    assert position()[:2]==[0,0]
    viewport.evaluate("el=>el.scrollIntoView({block:'center'})")
    pinch(62,28)
    assert p.locator('.cx-epochs button').count()==12
    bounds=p.locator('.cx-epochs').bounding_box()
    x=bounds['x']+bounds['width']/2
    y=bounds['y']+65
    pinch(62,28)
    assert p.locator('.cx-years').is_visible()
    click('time:month')


def check_cosmos(p,click,errors):
    assert p.locator('.ow-node canvas').count() == 6
    assert p.locator('.ow-peace .dj-friend').get_attribute('data-stage')=='0'
    stage=p.locator('.cx-stage').element_handle()
    empty_light=stage.evaluate("e=>e.style.getPropertyValue('--aura')")
    assert stage.get_attribute('aria-hidden')=='true'
    # The touch profile should never start a real-time shader, even after warm-up.
    p.wait_for_function("""()=>document.querySelector('.ow-node canvas')
        .getContext('2d').getImageData(56,56,1,1).data[3]>0""")
    assert p.locator('.cx-stage.cx-light').count()==1
    globe=p.locator('.or-system [data-do="pick:0"] canvas')
    first=globe.evaluate('el=>el.toDataURL()')
    p.wait_for_timeout(310)
    assert (first==globe.evaluate('el=>el.toDataURL()'))==(p.viewport_size['width']!=390)
    rect=globe.bounding_box()
    width=p.locator('.or-system').bounding_box()['width']
    client=p.context.new_cdp_session(p)
    for i in range(9):
        point=dict(x=rect['x']+rect['width']/2+i*width/24,y=rect['y']+rect['height']/2)
        client.send('Input.dispatchTouchEvent',{'type':'touchMove' if i else 'touchStart','touchPoints':[point]})
    client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.wait_for_timeout(300)
    assert globe.bounding_box()['x']>rect['x']+width*.25
    p.get_by_label('Повернуть планеты влево').click()
    p.wait_for_timeout(300)
    assert abs(globe.bounding_box()['x']-rect['x'])<2
    # Compare actual facial geometry, ignoring gradients, palette, wings and animation.
    def geometry(friend, mood):
        assert friend.is_visible() and friend.get_attribute('data-mood')==str(mood)
        return friend.locator('.sp-face').evaluate("""face=>JSON.stringify(
            [...face.querySelectorAll('path,ellipse,circle')].map(el=>
                ['d','cx','cy','rx','ry','r'].map(k=>el.getAttribute(k))))""")

    faces=set()
    for mood, tones in enumerate((5,5,5,5,4,3,1)):
        click('pick:'+str(mood))
        assert p.locator('.ow-zoom .ow-node').count()==tones
        assert p.locator('.ow-dial canvas').count()==1
        friend=p.locator('.ow-zoom .dj-friend')
        if mood==0:
            p.wait_for_timeout(600)
            assert friend.evaluate("""el=>[...el.parentNode.querySelectorAll('.ow-label')].every(
                label=>label.getBoundingClientRect().bottom<el.getBoundingClientRect().top)""")
        shape=geometry(friend,mood)
        assert shape not in faces, ('Repeated face',mood)
        faces.add(shape)
        click('view:list')
        assert geometry(p.locator('.sp-focus .dj-friend'),mood)==shape
        click('view:orbit')
        assert geometry(friend,mood)==shape
        click('back')
    click('ground')
    assert p.locator('#journal').get_attribute('data-sky')=='ground'
    click('prExit')
    assert stage.evaluate('el=>el.isConnected')
    for i in (2,3,0):
        click('cxNav:'+str(i))
        p.wait_for_timeout(620)
        assert p.locator('.cx-active').get_attribute('data-do')=='cxNav:'+str(i)
    assert p.locator('.cx-dust').count()==0
    click('cxNav:1')
    assert p.locator('.cx-empty').is_visible()
    p.wait_for_selector('.cx-empty .cx-disk canvas.cx-lit')
    assert p.locator('.cx-near canvas').count()==1
    click('close')
    p.evaluate("""()=>localStorage.setItem('soul-journal:v1:123',JSON.stringify(
        Array.from({length:31},(_,i)=>({id:i+1,day:'2026-05-'+String(i+1).padStart(2,'0'),
        mode:'moment',emotions:[{id:i%7,power:i%10+1,tones:[0]}]}))))""")
    p.reload()
    p.evaluate("""()=>{
        window.draftReads=0;
        const get=Storage.prototype.getItem;
        Storage.prototype.getItem=function(k){
            if(/:(answers|inquiry):/.test(k))window.draftReads++;
            return get.call(this,k);
        };
    }""")
    p.click('#tab-panel .dj-invite')
    assert p.evaluate('window.draftReads')==0
    assert p.locator('.cx-stage').evaluate("e=>e.style.getPropertyValue('--aura')")!=empty_light
    assert p.locator('.ow-peace .dj-friend').get_attribute('data-stage')=='2'
    click('cxNav:1')
    click('month:2026-05')
    assert p.locator('.dj-map button').count()==31
    assert p.locator('.dj-map').evaluate('m=>m.clientHeight===m.parentNode.clientHeight&&m.clientHeight>0')
    disk=p.wait_for_selector('.cx-disk canvas.cx-lit')
    assert disk.evaluate('c=>c.getContext("2d").getImageData(c.width/2,c.height/2,1,1).data[0]')>200
    animated=not p.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches')
    assert disk.evaluate('c=>getComputedStyle(c).animationName')==('cx-turn' if animated else 'none')
    assert p.locator('.cx-depth').evaluate('e=>getComputedStyle(e).pointerEvents')=='none'
    # Even the last day must remain reachable beneath the bottom navigation.
    p.locator('[data-do="date:2026-05-31"]').evaluate('b=>b.scrollIntoView({block:"center"})')
    click('date:2026-05-31')
    assert p.locator('article[data-row="31"]').is_visible()
    click('back')
    assert disk.evaluate('c=>c.isConnected')
    check_chart_gestures(p,client,click)
    click('cxZoom:1')
    assert p.locator('.cx-window').evaluate('el=>el.scrollWidth>el.clientWidth')
    click('cxZoom:0')
    p.select_option('.cx-filters select','0')
    assert p.locator('.dj-map button').count()==5
    click('date:2026-05-01')
    assert p.locator('article[data-row="1"]').is_visible()
    click('back')
    assert p.locator('.cx-filters select').input_value()=='0'
    click('cxView')
    assert p.locator('.cx-list button').count()==5
    assert not p.locator('.cx-galaxy').count()
    p.select_option('.cx-filters select','-1')
    assert p.locator('.cx-list button').count()==31
    assert not errors,errors
    # Multiple observations on one day count once. Fear and action must
    # occur in the same record. A gratitude-only day is also navigable.
    p.evaluate("""()=>{
      const key='soul-journal:v1:123';
      const rows=JSON.parse(localStorage.getItem(key));
      rows[3].action='позвонил';
      rows[4].insight='заметил';
      rows[6].fulfilled=10;
      rows.push({...rows[1],id:52},{...rows[1],id:53,day:rows[10].day,action:'шаг'});
      localStorage.setItem(key,JSON.stringify(rows));
      localStorage.setItem(key+':gratitude-v1',JSON.stringify({'2026-05-03':{id:1,note:'тепло'},'2026-04-10':{id:0,note:'свет'}}));
    }""")
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('cxNav:1')
    click('month:2026-05')
    for theme,n in enumerate([6,1,1,1,1]):
        click('cxThemes')
        click('cxTheme:'+str(theme))
        assert p.locator('.dj-map button').count()==n,(theme,n)
        assert p.locator('.dj-map line').count()==n-1
        if theme==1:
            assert "Выбор и страх" in p.inner_text(".cx-patterns")
        if theme==0:
            click('cxView')
            assert p.locator('.cx-list button').count()==n
            click('cxView')
            click('date:2026-05-02')
            assert 'Радость' in p.inner_text('.cx-reflection')
            click('back')
            assert p.locator('.dj-map button').count()==n
    click('date:2026-05-03')
    assert 'тепло' in p.inner_text('.gt-day')
    click('back')
    click('month:2026-04')
    click('date:2026-04-10')
    assert 'свет' in p.inner_text('.gt-day')
    click('back')
    click('cxThemes')
    click('cxTheme:0')
    click('cxClear')
    assert p.locator('.dj-map button').count()==1
    assert not errors,errors
    click('cxZoom:-1')
    assert p.locator('.cx-epochs button').count()==12
    assert 'Дней · 1' in p.inner_text('[data-do="month:2026-04"]')
    click('time:history')
    assert 'Дней · 32' in p.inner_text('.cx-years [data-do="year:2026"]')
    click('year:2026')
    click('month:2026-05')
    click('cxThemes')
    click('cxTheme:0')
    click('cxZoom:1')
    click('time:year')
    assert 'Дней · 6' in p.inner_text('[data-do="month:2026-05"]')
    click('time:history')
    click('back')
    click('back')
    assert p.locator('.dj-map button').count()==6
    assert p.inner_text('.cx-tools button:nth-child(2)')=='150%'
    assert not errors,errors
    p.evaluate("localStorage.setItem('soul-journal:v1:123:name','Люцик <b>')")
    click('time:history')
    assert 'Люцик <b>' in p.inner_text('.cx-invite')
    click('guideStart')
    assert '1 из 6' in p.inner_text('.cx-witness')
    first=p.inner_text('#journal h2')
    q=p.inner_text('.cx-witness p')
    click('guideAsk')
    assert q!=p.inner_text('.cx-witness p')
    click('guideNext')
    assert first!=p.inner_text('#journal h2')
    click('guidePrev')
    assert first==p.inner_text('#journal h2')
    click('back')
    assert p.locator('.cx-years').is_visible()
    click('time:month')
    assert p.inner_text('.cx-tools button:nth-child(2)')=='150%'
    click('guideStart')
    click('back')
    assert p.locator('.dj-map button').count()==6
    click('cxClear')
    click('month:2026-04')
    click('guideStart')
    assert 'свет' in p.inner_text('.gt-day')
    assert not p.locator('[data-do="guideNext"]').count()
    click('guideExit')
    assert p.locator('.cx-invite').is_visible()
    assert not errors,errors
    click('month:2026-05')
    click('time:year')
    click('guideStart')
    click('back')
    assert p.locator('.cx-epochs button').count()==12
    click('month:2026-05')
    prompts=set()
    for mood in range(7):
        click('date:2026-05-%02d'%(mood+1))
        assert p.locator('.cx-witness .dj-friend').get_attribute('data-mood')==str(mood)
        prompts.add(p.inner_text('.cx-witness p'))
        click('back')
    assert len(prompts)==7
    assert not errors,errors


def check_seals(p,click,errors):
    click('seals')
    assert p.locator('.ps-grid .ps-wait').count()==6
    assert p.locator('.ps-stamp textPath').count()==0
    assert p.inner_text('#journal h2')=='Мои достижения'
    click('psItem:1')
    assert 'Пока не открыто' in p.inner_text('#journal')
    click('back')
    click('back')
    click('pick:1')
    click('adjust:1')
    click('quick')
    assert 'Первая строка' in p.inner_text('.ps-issued')
    click('again')
    click('pick:1')
    click('adjust:1')
    click('quick')
    assert not p.locator('.ps-issued').count()
    click('sky')
    click('seals')
    assert p.locator('.ps-grid .ps-given').count()==1
    click('psTab:0')
    click('psItem:1')
    assert '1 из 7' in p.inner_text('#journal')
    click('back')
    click('back')
    assert p.locator('.es-awards').is_visible()
    click('learn')
    click('lesson:6')
    click('play')
    click('answer:6-0')
    assert p.locator('.ps-issued').count()==2
    click('learn')
    click('lesson:6')
    click('play')
    click('answer:6-0')
    assert not p.locator('.ps-issued').count()
    click('close')
    p.evaluate("""() => {
        const key='soul-journal:v1:123',day=n=>new Date(Date.UTC(2025,0,n)).toISOString().slice(0,10);
        const dates=Array.from({length:365},(_,i)=>day(i+1));
        const save=(suffix,data)=>localStorage.setItem(key+suffix,JSON.stringify(data));
        save('',dates.map((day,i)=>({day,id:i+1,emotions:[],body:'секрет'})));
        save(':journey-v1',dates.slice(0,21).map(day=>({day,note:'секрет'})));
        save(':gratitude-v1',Object.fromEntries(dates.slice(0,7).map(day=>[day,{id:0,note:'секрет'}])));
        const school={};
        [5,5,5,5,4,3,1].forEach((n,i)=>{
            for(let j=0;j<n;j++)school[i+'-'+j]=day(1+i+j)
        });
        for(let i=0;i<6;i++)school['story-'+Math.floor(i/2)+'-'+i%2]=day(i+1);
        save(':school-v1',school);
    }""")
    p.reload()
    p.click('.dj-invite')
    click('seals')
    assert '16 из 16' in p.inner_text('.ps-count')
    assert 'секрет' not in p.inner_text('#journal')
    assert '31.12.2025' in p.inner_text('[data-do="psItem:5"]')
    for tab,item,stamp in [(0,1,'07.01.2025'),(1,7,'05.01.2025'),(1,8,'07.01.2025'),(2,12,'07.01.2025'),(3,15,'21.01.2025')]:
        click('psTab:'+str(tab))
        click('psItem:'+str(item))
        assert 'Открыто '+stamp in p.inner_text('#journal')
        click('back')
        assert p.get_attribute('[data-do="psTab:'+str(tab)+'"]','aria-pressed')=='true'
    assert not errors,errors


def check_journey(p,click,errors):
    from datetime import date,timedelta
    key='soul-journal:v1:123:journey-v1'
    def rows():
        return p.evaluate("k=>JSON.parse(localStorage.getItem(k)||'[]')",key)
    def star(i):
        p.locator('.jr-track [data-do="jrStar:'+str(i)+'"]').click()
    click('close')
    p.clock.set_fixed_time('2026-12-28T20:59:00Z')
    p.evaluate("""() => {
      localStorage.setItem('soul-journal:v1:123:gratitude-v1',JSON.stringify({'2026-12-28':{id:0,note:'секрет <b>тепло</b>'}}));
      localStorage.setItem('soul-journal:v1:123',JSON.stringify([{id:1,day:'2026-12-28',emotions:[{id:0,tones:[],power:5}],note:'секрет момент'}]));
    }""")
    p.click('#tab-panel .jr-link')
    assert p.locator('.jr-track button').count()==21
    star(4)
    assert not p.locator('#jr-note').count()
    click('back')
    star(0)
    p.click('#journal .es-word summary')
    assert 'секрет <b>тепло</b>' in p.inner_text('#journal') and 'секрет момент' in p.inner_text('#journal')
    p.fill('#jr-note','секрет <b>шаг</b>')
    click('close')
    p.reload()
    p.click('#tab-panel .jr-link')
    star(0)
    assert p.input_value('#jr-note')=='секрет <b>шаг</b>' and not rows()
    click('jrSave')
    assert not p.evaluate("k=>localStorage.getItem(k+':pending')",key)
    click('jrMap')
    assert len(rows())==1 and not p.locator('.jr-track .current').count()
    star(1)
    assert not p.locator('#jr-note').count()
    click('close')
    p.clock.set_fixed_time('2026-12-28T21:01:00Z')
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('journey21')
    star(0)
    assert p.input_value('#jr-note')=='секрет <b>шаг</b>'
    p.fill('#jr-note','секрет изменён')
    click('jrSave')
    assert len(rows())==1 and rows()[0]['day']=='2026-12-28'
    star(1)
    click('jrSave')
    assert rows()[1]['day']=='2026-12-29'
    click('jrMap')
    # Skip three dates and finish across the year boundary.
    for i in range(2,21):
        d=(date(2026,12,28)+timedelta(days=i+3)).isoformat()
        p.clock.set_fixed_time(d+'T09:00:00Z')
        if i==2:
            click('back')
            click('sky')
            click('journey21')
        star(i)
        assert p.locator('#jr-note').is_visible()
        if i in (6,13,20):
            p.fill('#jr-note','Глава '+str(i))
        click('jrSave')
        if i<20:
            click('jrMap')
        assert p.evaluate('document.querySelector("#journal").scrollWidth<=innerWidth')
    assert len(rows())==21 and p.locator('.jr-entry').count()==21
    assert 'Глава 20' in p.inner_text('#journal')
    click('jrMap')
    assert p.locator('.jr-track .lit').count()==21
    click('jrTotal')
    click('back')
    click('back')
    assert p.locator('.es-awards').is_visible()
    assert not errors,errors


def check_gratitude(p,click,errors):
    key='soul-journal:v1:123:gratitude-v1'
    def read():
        return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    click('close')
    p.click('#tab-panel .gt-link')
    today=p.inner_text('#journal h2')
    click('gtSwap')
    alt=p.inner_text('#journal h2')
    assert alt!=today
    click('gtWrite')
    p.fill('#gtNote','секрет <b>утро</b>')
    click('gtSave')
    assert p.inner_text('.gt-note')=='секрет <b>утро</b>'
    assert not p.locator('.gt-note b').count()
    assert len(read())==1 and not p.evaluate("localStorage.getItem('soul-journal:v1:123')")
    click('close')
    p.goto('https://mini.test/webapp?view=folio&tab=today&diary=1&gratitude=1')
    p.wait_for_selector('#journal .gt-note')
    assert p.inner_text('#journal h2')==alt
    click('gtWrite')
    p.fill('#gtNote','секрет 2')
    click('gtSave')
    assert len(read())==1
    click('home')
    click('sky')
    p.locator('[data-do^="gtMonth:"]').click()
    p.locator('.gt-entry').click()
    assert p.inner_text('.gt-note')=='секрет 2'
    click('back')
    assert p.locator('.gt-entry').count()==1
    p.locator('.gt-entry').click()
    p.once('dialog',lambda d:d.accept())
    click('gtDelete')
    assert not read()
    click('gratitude')
    assert p.inner_text('#journal h2')==today
    click('gtWrite')
    click('gtSave')
    assert len(read())==1 and not p.locator('.gt-note').count()
    click('close')
    saved_day=next(iter(read()))
    p.clock.set_fixed_time(saved_day+'T21:01:00Z')
    p.reload()
    p.wait_for_selector('#journal [data-do=gtWrite]')
    assert p.inner_text('#journal h2')!=today
    click('gtWrite')
    click('gtSave')
    assert len(read())==2
    p.clock.set_fixed_time(saved_day+'T12:00:00Z')
    p.evaluate("k=>localStorage.removeItem(k)",key)
    p.reload()
    p.wait_for_selector('#journal [data-do=gtWrite]')
    assert p.inner_text('#journal h2')==today
    assert not errors,errors


def check_insights(p,click,errors):
    click('insights')
    assert 'пока нет записей' in p.inner_text('.mi-panel')
    click('close')
    p.evaluate("""() => {
        const m=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}).slice(0,7);
        const anger={id:0,power:5,tones:[1]},joy={id:1,power:4,tones:[]};
        const row={day:m+'-01',mode:'moment',emotions:[anger],needs:['Отдых'],action:'Взял паузу'};
        localStorage.setItem('soul-journal:v1:123',JSON.stringify([
          {...row,id:1,day:'2020-11-02',outcome:'Нет'},
          {...row,id:2,personalNeed:' отдых ',outcome:'Отчасти',review:{outcome:'Да'},motive:'секрет <b>дом</b>'},
          {...row,id:3,action:'  взял   ПАУЗУ ',outcome:'Пока не знаю'},
          {...row,id:4,day:m+'-02',mode:'daily',needs:['Поддержка'],emotions:[anger,joy],action:''},
          {...row,id:5,day:m+'-03',emotions:[],needs:[],body:'Плечи',action:'Взял паузу',personalNeed:'секрет <b>тихо</b>'}
        ]))
    }""")
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('sky')
    click('insights')
    def first():
        p.locator('.mi-card summary').first.click()
        return p.locator('.mi-card[open]').first.inner_text()
    t=first()
    assert '3 из 4' in t and 'Отдых · 2' in t and 'Поддержка' not in t and 'Дней с отметкой · 2' in t,t
    click('lens:1')
    assert 'секрет <b>тихо</b>' in p.inner_text('.mi-panel')
    assert '2 из 4' in first()
    click('lens:2')
    t=first()
    assert 'Сразу · 2 из 3' in t and 'Позже · 1 из 3' in t and 'Пока не знаю · 1' in t and 'секрет <b>дом</b>' in t,t
    assert 'Оценка изменилась · 1 из 1' in t
    click('source:2')
    assert p.evaluate("document.activeElement.dataset.row")=='2'
    click('back')
    assert 'Сразу · 2 из 3' in p.inner_text('.mi-card[open]')
    click('period:2020-11')
    assert 'Нет · 1' in first()
    p.once('dialog',lambda d:d.accept())
    click('source:1')
    click('delete:1')
    assert 'пока нет записей' in p.inner_text('.mi-panel')
    click('back')
    assert p.locator('.es-awards').is_visible()
    assert not errors,errors


def check_stories(p,click,errors):
    click('learn')
    click('journey')
    click('story:0')
    click('tryStory:1')
    assert 'Попробуй' in p.inner_text('.es-feedback')
    click('tryStory:0')
    click('back')
    assert p.locator('.es-meter').evaluate('m=>m.value')==1
    click('close')
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('learn')
    click('journey')
    click('story:0')
    assert '2 из 2' in p.inner_text('#journal header')
    click('tryStory:0')
    for i in (1,2):
        click('story:'+str(i))
        click('tryStory:0')
        click('continueStory')
        click('tryStory:0')
    click('sky')
    assert 'Ясный взгляд' in p.inner_text('.earned')
    assert p.locator('.es-awards .earned').count()==1
    assert 'Вопросов в историях за месяц · 6' in p.inner_text('#journal')
    assert p.locator('.es-orbit progress').evaluate('m=>m.value')==0
    click('learn')
    click('journey')
    click('story:1')
    click('tryStory:0')
    click('back')
    assert p.locator('.es-meter').evaluate('m=>m.value')==6
    click('back')
    click('back')
    assert p.locator('.es-awards').is_visible()
    click('home')
    assert p.locator('.es-entry progress').evaluate('m=>m.value')==6
    assert not errors,errors


def check_focus(p,click,width):
    p.evaluate("""()=>localStorage.setItem('soul-journal:v1:123',JSON.stringify(
        Array.from({length:31},(_,i)=>({id:i+1,day:'2026-05-'+String(i+1).padStart(2,'0'),
        mode:'moment',emotions:[{id:i%7,power:i%10+1,tones:[0]}]}))))""")
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('cxNav:1')
    click('month:2026-05')
    click('cxFocus')
    assert p.locator('#journal.cx-full').evaluate('b=>b.clientWidth===innerWidth')
    p.wait_for_timeout(480)
    if os.environ.get('FOCUS_SHOTS'):
        p.screenshot(path='/tmp/focus'+str(width)+'.png')
    print(width,p.locator('.cx-window').bounding_box())
    click('time:history')
    click('year:2026')
    click('month:2026-05')
    assert p.locator('.cx-full .dj-map button').count()==31
    click('cxZoom:1')
    click('date:2026-05-16')
    if width==320: assert not p.locator('.cx-passage').count()
    click('back')
    assert p.locator('.cx-full .cx-zoomed').count()==1
    click('guideStart')
    assert 'Отмечено' in p.inner_text('.cx-witness p')
    click('guideQuiet')
    click('guideNext')
    assert not p.locator('.cx-witness p').is_visible()
    click('guideQuiet')
    assert p.locator('.cx-witness p').is_visible()
    click('guideExit')
    click('cxZoom:0')
    p.click('.cx-options summary')
    click('back')
    assert p.locator('.cx-full .cx-options[open]').count()==0
    click('back')
    assert p.locator('.cx-full').count()==0
    click('cxFocus')
    p.click('.cx-options summary')
    p.select_option('.cx-filters select','3')
    assert p.locator('.cx-full .dj-map button').count()==4
    p.click('.cx-options summary')
    click('cxView')
    assert p.locator('.cx-list button').count()==4
    click('cxView')
    p.select_option('.cx-filters select','-1')

    raw=p.evaluate("localStorage.getItem('soul-journal:v1:123')")
    p.locator('.cx-patterns .cx-edit').click()
    click('skySave')
    assert 'Укажи' in p.inner_text('.cx-tally')
    p.fill('#skyName','Море <b>')
    for d in ('01','11','28'):
        p.locator('.cx-days input[value="2026-05-'+d+'"]').evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        p.check('.cx-days input[value="2026-05-'+d+'"]')
    click('skySave')
    assert 'Море <b>' in p.inner_text('.cx-patterns')
    assert p.locator('.dj-map button').count()==3
    assert p.locator('.dj-map line').count()==2
    click('time:year')
    assert 'Дней · 3' in p.inner_text('[data-do="month:2026-05"]')
    click('time:month')
    click('skyEdit:0')
    p.fill('#skyName','Мой берег')
    p.locator('.cx-days input[value="2026-05-11"]').evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
    p.uncheck('.cx-days input[value="2026-05-11"]')
    click('skySave')
    assert p.locator('.dj-map button').count()==2
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('cxNav:1')
    click('month:2026-05')
    click('cxThemes')
    click('cxTheme:5')
    assert 'Мой берег' in p.inner_text('.cx-patterns')
    assert p.locator('.dj-map button').count()==2
    click('skyEdit:0')
    p.once('dialog',lambda dlg:dlg.accept())
    click('skyRemove')
    assert p.locator('.dj-map button').count()==31
    assert raw==p.evaluate("localStorage.getItem('soul-journal:v1:123')")

def check_archive(p,click,width):
    key='soul-journal:v1:123'
    row=dict(id=10,mode='moment',day='2024-02-29',note='секрет',
             context=dict(kind='today',title='Сегодня',prompt='Вопрос'),
             inquiry=dict(at=10,belief='Мысль'),review=dict(at=11,nowPower=0,now='Спокойно'),
             emotions=[dict(id=1,power=4,tones=[1],ratings={'1':4},
                        observation=dict(light=dict(area='Грудь',rounds=1,signs=['Тепло'])))])
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,[row]])
    click('archive')
    p.check('#da-mask')
    p.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}""")
    p.click('.da-cover button')
    pw='fictional sample passphrase'
    p.fill('#da-pass',pw)
    click('daExport')
    with p.expect_download(timeout=12000) as down:
        p.click('#da-download a',timeout=12000)
    raw=down.value.path().read_bytes()
    assert raw.startswith(b'SOUL-JOURNAL/1') and 'секрет'.encode() not in raw
    other={**row,'id':11,'note':'current'}
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,[other]])
    p.set_input_files('#da-file',down.value.path())
    def inspect(password,expected):
        p.fill('#da-pass',password)
        click('daInspect')
        p.wait_for_function("s=>document.querySelector('#da-status').textContent.includes(s)",arg=expected,timeout=12000)
    inspect('wrong test password','Проверь файл')
    assert not p.is_visible('[data-do=daMerge]')
    p.set_input_files('#da-file',dict(name='broken.soul',mimeType='application/octet-stream',buffer=raw[:-8]))
    inspect(pw,'Проверь файл')
    assert not p.is_visible('[data-do=daMerge]')
    p.set_input_files('#da-file',down.value.path())
    inspect(pw,'Новых записей · 1')
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)==[other]
    click('daMerge')
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)==[row,other]
    inspect(pw,'Новых записей · 0')
    assert not p.is_visible('[data-do=daMerge]')
    click('home')
    click('letter')
    assert '2 записи' in p.inner_text('.dl-card')


def check_bridge(p,click,fill,width):
    click('close')
    for tab in ('today','passport','codes'):
        p.click('[data-tab='+tab+']')
        if tab=='passport':
            p.locator('.toc-line:not(.is-locked)').first.click()
        p.click('#tab-panel .dj-bridge')
        title=p.inner_text('.dj-context p:first-of-type')
        assert title
        click('bridgeStart')
        click('view:list')
        click('pick:1')
        click('rate:power:4')
        fill('note','секрет '+tab)
        click('quick')
        click('close')
        assert 'секрет' not in p.inner_text('#tab-panel')
        p.click('#tab-panel .dj-bridge')
        p.locator('[data-do^="bridgeDay:"]').click()
        assert 'секрет '+tab in p.inner_text('#journal')
        click('back')
        click('back')
    rows=p.evaluate("JSON.parse(localStorage.getItem('soul-journal:v1:123'))")
    assert [r['context']['kind'] for r in rows]==['today','passport','codes']


def check_letter(p,click,width):
    click('letter')
    assert 'пока тихо' in p.inner_text('.dl-card')
    click('letterExit')
    key='soul-journal:v1:123'
    values=[dict(id=100+j,day=d,mode='moment',emotions=[dict(id=1,power=4,tones=[])],ownChoice='секрет <b>тест</b>') for j,d in enumerate(['2023-12-31','2024-02-29','2024-02-29','2024-03-01'])]
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,values])
    p.reload()
    p.click('#tab-panel .dj-invite')
    click('letter')
    click('letterPeriod:2024-02')
    assert '2 записи' in p.inner_text('.dl-card')
    assert p.inner_text('.dl-stat b')=='1'
    assert p.locator('.dl-card blockquote b').count()==0
    click('letterYear')
    assert p.locator('.dl-year button').count()==2
    assert p.inner_text('.dl-stat b')=='2'
    click('letterPeriod:2023')
    assert p.locator('.dl-year button').count()==1
    click('letterPeriod:2024')
    click('letterPeriod:2024-02')
    click('letterDay:2024-02-29')
    assert p.locator('[data-row]').count()==2
    click('back')
    click('back')
    assert p.locator('.dl-year').count()==1
    click('letterExit')
    assert p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)==values


def check_library(p,click,fill,width):
    def reopen():
        p.reload()
        p.click('#tab-panel .dj-invite')
    click('dwOpen')
    for i in range(4):
        click('walk:'+str(i))
        click('walkNext')
        click('back')
        assert p.locator('.dw-journey .lit').count()==1
        click('walkNext')
        click('walkNext')
        assert p.locator('.dw-journey .lit').count()==3
        if i<3:click('walkList')
    click('walkNote')
    assert 'Услышать себя' in p.input_value('[data-field=note]')
    click('view:list')
    click('pick:0')
    click('rate:power:5')
    fill('note','секрет <b>пример</b>')
    click('next')
    fill('wish','Тишина')
    click('next')
    p.click('.dw-observe summary')
    assert not p.locator('.dw-observe b').count()
    assert 'Тишина' in p.inner_text('.dw-observe')
    for k in ('firstThought','innerFeeling','ownChoice'):
        fill(k,'секрет '+k)
    reopen()
    click('dwOpen')
    click('walk:0')
    click('walkNext')
    click('walkNext')
    assert not p.locator('[data-do=walkNote]').count()
    click('resume')
    assert p.input_value('[data-field=ownChoice]')=='секрет ownChoice'
    click('next')
    if width!=320:click('skipBirth')
    click('today')
    for k in ('firstThought','innerFeeling','ownChoice'):
        assert 'секрет '+k in p.inner_text('#journal')
    reopen()
    click('dwOpen')
    click('walk:1')
    click('walkNext')
    click('walkNext')
    click('walkFinish')
    assert not p.locator('[data-do=resume]').count()


def check_depth(p,click,fill,width):
    def rows():
        return p.evaluate("JSON.parse(localStorage.getItem('soul-journal:v1:123')||'[]')")
    def reopen():
        p.reload()
        p.click('#tab-panel .dj-invite')
    p.wait_for_timeout(500)
    p.screenshot(path=f'/tmp/home{width}.png')
    daily=p.locator('[data-do=daily]').bounding_box()
    assert daily['y']+daily['height']<=p.locator('.cx-dock').bounding_box()['y'],daily
    click('depth:flash')
    click('pick:0')
    assert not p.locator('[data-field=note],.ow-node,[data-do=next]').count()
    click('adjust:1')
    click('quick')
    row=rows()[0]
    assert row['depth']=='flash' and row['emotions'][0]['power']==1
    click('edit:'+str(row['id']))
    click('view:list')
    fill('note','секрет')
    click('depth:flash')
    click('depth:full')
    assert p.input_value('[data-field=note]')=='секрет'
    click('quick')
    assert len(rows())==1 and rows()[0]['note']=='секрет'
    reopen()
    click('depth:flow')
    click('daily')
    click('pick:3')
    click('rate:power:6')
    click('pick:5')
    click('rate:power:7')
    click('next')
    fill('wish','Отдохнуть')
    click('rate:desire:8')
    reopen()
    click('resume')
    assert p.input_value('[data-field=wish]')=='Отдохнуть'
    assert not p.locator('[data-field=influence]').count()
    click('next')
    fill('action','Гулял')
    click('rate:extent:9')
    click('next')
    row=rows()[-1]
    assert row['wish']=='Отдохнуть' and row['action']=='Гулял' and row['extent']==9 and row['desire']==8
    assert [e['id'] for e in row['emotions']]==[3,5]
    reopen()
    click('depth:flash')
    click('pick:6')
    click('rate:power:4')
    click('quick')
    assert len(rows())==3 and rows()[-1]['emotions'][0]['power']==4


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    suites=('archive','bridge','letter','library','depth','focus')
    selected=[suite for suite in suites if os.environ.get(suite.upper()+'_ONLY')]
    if selected or os.environ.get('DIARY_RELEASE'):
        for suite in selected or suites:
            for width in (320,390,1280):
                check(browser,width,suite)
        if selected:
            browser.close()
            raise SystemExit
    if os.environ.get('FOLIO_CPU'):
        check(browser,390,'speed')
    for width in (() if os.environ.get('FOLIO_CPU') else (390,320,640)):
        check(browser,width,'birth')
        check(browser,width,'cosmos')
        check(browser,width,'seals')
        check(browser,width,'journey')
        check(browser,width,'gratitude')
        check(browser,width,'insights')
        check(browser,width)
        check(browser,width,True)
        check(browser,width,'stories')
    browser.close()

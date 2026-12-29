// Presentation only. The Mini App owns identity, permissions, calculations and entries.
window.folio = (() => {
  const tabs = ['passport','today','codes','chronicle'];
  const el = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Sample short windows around interactions only. A single expensive
  // frame (loading a screen) must not decide the quality of a whole session.
  const effects=(()=>{
    const root=document.documentElement;
    const constrained=navigator.connection?.saveData||navigator.deviceMemory<=2;
    const floor=constrained?1:0;
    let tier=floor,until=0,raf=0,prev=0,n=0,late=0,steady=0;
    const apply=()=>{root.dataset.effects=['full','balanced','light'][tier];};
    function reset(){prev=n=late=0;}
    function tick(t){
      raf=0;
      if(document.hidden||reduced.matches||t>until){reset();return;}
      if(prev){
        if(t-prev>26)late++;
        if(++n===24){
          const old=tier;
          if(late>=5){tier=Math.min(2,tier+1);steady=0;}
          else if(late<=1){
            if(++steady>=6){tier=Math.max(floor,tier-1);steady=0;}
          }else steady=0;
          if(old!==tier)apply();
          reset();
        }
      }
      prev=t;
      raf=requestAnimationFrame(tick);
    }
    function sample(){
      if(!active||document.hidden||reduced.matches)return;
      until=performance.now()+2200;
      if(!raf)raf=requestAnimationFrame(tick);
    }
    function resume(){
      cancelAnimationFrame(raf);raf=0;reset();
      root.classList.toggle('folio-hidden',document.hidden);
      sample();
    }
    apply();
    document.addEventListener('visibilitychange',resume);
    reduced.addEventListener('change',resume);
    document.addEventListener('pointerdown',sample,{passive:true,capture:true});
    document.addEventListener('scroll',sample,{passive:true,capture:true});
    return {sample,get tier(){return tier;}};
  })();
  const header = document.querySelector('.app-header');
  const storage = {
    get(key) { try { return localStorage.getItem('folio:'+key); } catch { return null; } },
    set(key,value) { try { localStorage.setItem('folio:'+key,value); } catch {} }
  };
  let active = false, opening = false, chapters = [];
  const star = '<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true" fill="currentColor"><path d="M24 0L27 20L48 24L27 27L24 48L21 27L0 24L21 20Z"/><circle cx="24" cy="24" r="15" fill="none" stroke="currentColor"/></svg>';
  const seal = '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true">'+
    Array.from({length:32},(_,i)=>'<ellipse transform="rotate('+i*11.25+' 60 60)" cx="60" cy="60" rx="54" ry="39" stroke-width=".5"/>').join('')+
    '<circle cx="60" cy="60" r="35"/><circle cx="60" cy="60" r="32" stroke-dasharray="1 3"/><path d="M29 60Q60 31 91 60Q60 89 29 60Z" stroke-width="2"/><circle cx="60" cy="60" r="13"/><path d="M60 48L63 57L71 60L63 63L60 72L57 63L49 60L57 57Z" fill="currentColor"/></svg>';
  const bellArt=`<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="16" cy="5" r="2"/><path class="bell-body" d="M8 15a8 8 0 0 1 16 0c0 5 1.4 6 3 7.4.9.9.3 2.1-1 2.1H6c-1.3 0-1.9-1.2-1-2.1C6.6 21 8 20 8 15Z"/>
    <path d="M13.5 27q2.5 4 5 0"/><path class="bell-rays" d="M3.5 12Q4 8 7 6M28.5 12Q28 8 25 6"/>
  </svg>`;
  let insert;
  function createInsert(){
    if(!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal)return;
    insert=document.createElement('dialog');
    insert.id='morning-insert';
    insert.setAttribute('aria-labelledby','morning-title');
    insert.innerHTML=`<button class="insert-close" type="button" aria-label="Закрыть">×</button>
      <div class="insert-mark">${bellArt}</div>
      <div class="insert-office">Небесная канцелярия</div>
      <h2 id="morning-title">Утреннее послание</h2>
      <p>Каждое утро получай в Telegram свой персональный ритм дня.</p>
      <div class="insert-setting">
        <div><b>Уведомления</b><small>Ежедневно в 09:00 по Москве</small></div>
        <button type="button" class="notify-switch" role="switch" aria-label="Утренние уведомления" aria-checked="false"><span class="notify-knob"></span></button>
      </div>
      <div class="insert-feedback" role="status"></div>
      <button type="button" class="insert-done">Готово</button>`;
    document.body.append(insert);
    bindMorningNotes(insert);
    insert.querySelector('.insert-close').onclick=insert.querySelector('.insert-done').onclick=()=>insert.close();
    insert.addEventListener('click',event=>{
      if(event.target!==insert)return;
      const r=insert.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)insert.close();
    });
    insert.addEventListener('close',syncTelegramBack);
  }
  function updateBells(on,error){
    if(!insert)return;
    document.querySelectorAll('.morning-bell').forEach(button=>{
      button.dataset.on=String(on);
      button.setAttribute('aria-label','Утренние уведомления '+(on?'включены':'выключены')+'. Настроить');
    });
    insert.querySelector('.notify-switch').disabled=savingMorningNotes;
    insert.querySelector('.insert-feedback').textContent=error || (savingMorningNotes?'Сохраняем…':on?'Уведомления включены':'Уведомления выключены');
  }
  function mountBell(parent){
    if(!insert || !parent)return;
    const button=document.createElement('button');
    button.type='button';
    button.className='morning-bell';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls',insert.id);
    button.innerHTML=bellArt;
    parent.append(button);
    updateBells(morningNotesOn());
    button.onclick=()=>{
      if(opening || insert.open)return;
      clearTurn();
      insert.querySelector('.notify-switch').setAttribute('aria-checked',String(morningNotesOn()));
      insert.showModal();
      syncTelegramBack();
      try {
        if(!reduced.matches && tg?.isVersionAtLeast?.('6.1'))tg.HapticFeedback?.impactOccurred?.('light');
      } catch { /* Older Telegram clients */ }
    };
  }
  function setSize(n) {
    document.body.style.setProperty('--reading', n+'px');
    el('folio-size').textContent='Аа';
    el('folio-size').setAttribute('aria-label','Размер текста '+n+'. Изменить');
    storage.set('size',n);
  }
  function setup(){
    if(L.lang!=='ru')return;
    createInsert();
    window.addEventListener('resize',clearTurn);
    reduced.addEventListener?.('change',clearTurn);
    const button=document.createElement('button');
    button.type='button'; button.id='version-switch';
    button.style.cssText='display:block;background:none;color:#efd9b3;border:0;min-height:44px;margin:auto;font-size:14px;font-family:inherit;text-decoration:underline;text-underline-offset:4px;cursor:pointer';
    document.querySelector('.cover-inner').append(button);
    button.onclick=()=>switchMode(!active);
    header.insertAdjacentHTML('beforeend','<button type="button" id="folio-size" hidden>Аа</button><div id="folio-progress" hidden></div>');
    el('folio-size').onclick=()=>{
      const sizes=[17,19,21];
      setSize(sizes[(sizes.indexOf(Number(storage.get('size')))+1)%sizes.length]);
    };
    setSize([17,19,21].includes(Number(storage.get('size')))?Number(storage.get('size')):17);
    const start=params.get('tab');
    const supported=!start||tabs.includes(start);
    const preference=params.get('view')||storage.get('view');
    apply(supported && preference!=='classic');
    let progressFrame;
    const progress=()=>{
      if(!active||progressFrame)return;
      progressFrame=requestAnimationFrame(updateProgress);
    };
    function updateProgress(){
      progressFrame=0;
      const box=SCREENS.app;
      el('folio-progress').style.transform='scaleX('+Math.max(0,Math.min(1,box.scrollTop/Math.max(1,box.scrollHeight-box.clientHeight)))+')';
    };
    SCREENS.app.addEventListener('scroll',progress,{passive:true});
    if(window.ResizeObserver)new ResizeObserver(progress).observe(tabPanel);
  }
  function apply(on){
    active=on;
    el('folio-css').media=on?'all':'not all';
    document.body.classList.toggle('folio',on);
    el('folio-size').hidden=el('folio-progress').hidden=!on;
    el('version-switch').textContent=on?'Классическая версия':'Новая версия паспорта';
    backCoverBtn.textContent=on?'‹':'←';
  }
  function switchMode(on, remember=true){
    if(opening)return;
    if(remember)storage.set('view',on?'folio':'classic');
    apply(on);
    renderCover();
    SCREENS.cover.scrollTop=0;
  }
  function cover(){
    effects.sample();
    if(!active)return;
    const card=el('cover-document');
    card.insertAdjacentHTML('afterbegin',`<div class="authority">${star} Небесная канцелярия</div>
      <button type="button" class="volume" aria-label="Открыть обложку паспорта">
       <span class="orbit-ring"></span><span class="binding">
        <span class="leaves">${seal}</span><span class="face"><span class="foil"></span></span>
       </span>
      </button>`);
    mountBell(card.querySelector('.authority'));
    const volume=card.querySelector('.volume');
    volume.onclick=()=>playBookOpen('passport');
    volume.onpointermove=e=>{
      if(e.pointerType!=='mouse'||reduced.matches)return;
      const b=volume.getBoundingClientRect();
      volume.style.setProperty('--turn',((e.clientX-b.left)/b.width-.5)*24+'deg');
    };
    volume.onpointerleave=()=>volume.style.removeProperty('--turn');
  }
  function open(id){
    if(opening)return;
    const volume=document.querySelector('.volume');
    if(!volume||reduced.matches)return enterSection(id);
    opening=true;
    volume.classList.add('unfold');
    setTimeout(()=>{
      enterSection(id);
      volume.classList.remove('unfold');
      opening=false;
    },710);
  }
  function issue(){
    const dialog=document.createElement('dialog');
    dialog.id='issuance';
    dialog.setAttribute('aria-label','Выдача паспорта души');
    const code=reading.meta?.personal_code || '';
    const digits=/^[1-9]{3} [1-9]{3} [1-9]{3}$/.test(code)
      ? [...code].map((d,i)=>`<span style="--i:${i}">${d}</span>`).join('') : '';
    dialog.innerHTML=`
      <div class="issue-stage">
        <div class="issue-title">${star} Небесная канцелярия</div>
        <div class="volume">
          <span class="orbit-ring"></span>
          <div class="binding">
            <div class="leaves">
              <div class="issue-paper">
                <div class="issue-heading">Паспорт души</div>
                ${digits?'<div class="issue-code">'+digits+'</div>':''}
                <div class="issue-owner">
                  <div class="issue-fields">
                    <span>Владелец</span><strong>${escapeHtml(coverName.textContent)}</strong>
                    <span>Дата рождения</span>${escapeHtml(coverDate.textContent)}
                  </div>
                </div>
                <div class="issue-print">${seal}<span>Небесная<br>канцелярия</span></div>
              </div>
            </div>
            <span class="face"><span class="foil"></span></span>
          </div>
        </div>
        <div class="issue-end">
          <div role="status"></div>
          <button type="button" class="issue-open" hidden>Открыть мой паспорт</button>
        </div>
        <button type="button" autofocus class="issue-skip">Пропустить</button>
      </div>`;
    const find=s=>dialog.querySelector(s);
    const skip=find('.issue-skip'), button=find('.issue-open');
    const volume=find('.volume');
    let finished=false, timer;
    function finish(){
      if(finished)return;
      finished=true;
      clearTimeout(timer);
      dialog.classList.add('issued');
      skip.hidden=true;
      button.hidden=false;
      find('[role=status]').textContent='Ваш паспорт души оформлен';
      button.focus({preventScroll:true});
    }
    function read(){
      if(!finished || opening)return;
      opening=true;
      volume.classList.add('unfold');
      setTimeout(()=>{
        dialog.close();
        opening=false;
        enterSection('passport');
      },reduced.matches?0:710);
    }
    skip.onclick=finish;
    volume.onclick=button.onclick=read;
    dialog.oncancel=e=>{if(!finished){e.preventDefault();finish();}};
    dialog.onclose=()=>{clearTimeout(timer);dialog.remove();};
    dialog.onanimationend=e=>{
      if(finished || !dialog.open)return;
      if(e.animationName==='issue-impress' && !reduced.matches && !document.hidden){
        try {
          if(tg?.isVersionAtLeast?.('6.1'))tg.HapticFeedback?.impactOccurred?.('light');
        } catch {}
      }
      if(e.animationName==='issue-close')finish();
    };
    document.body.append(dialog);
    try {
      mountPortrait(find('.issue-owner'));
      find('.soul-seal').innerHTML=star;
      if(coverName.textContent.length>36)find('.issue-fields strong').style.fontSize='4cqw';
      dialog.showModal();
      if(reduced.matches)finish();
      else timer=setTimeout(finish,6500);
    } catch { dialog.remove(); }
  }

  function mountPortrait(fields){
    const slot=document.createElement('div');
    slot.className='soul-seal';
    slot.innerHTML=seal;
    fields.prepend(slot);

    // Only for the owner's server-loaded passport, never an inline preview.
    if(dataParam || !tgUserId || tgUserId!==effectiveUid || !tg?.initData)return;
    const src=tg.initDataUnsafe?.user?.photo_url;
    if(!src)return;
    let url;
    try { url=new URL(src); } catch { return; }
    if(url.protocol!=='https:' || !/(^|\.)(t\.me|telegram\.org|telegram-cdn\.org|telesco\.pe)$/.test(url.hostname))return;
    const photo=new Image();
    photo.alt='Фото профиля Telegram';
    photo.referrerPolicy='no-referrer';
    photo.draggable=false;
    photo.onload=()=>{
      if(!slot.isConnected || !photo.naturalWidth)return;
      slot.classList.add('with-photo');
      slot.prepend(photo);
      const returning=turning?.querySelector('.leaf-return .soul-seal');
      if(returning && !returning.querySelector('img')){
        returning.classList.add('with-photo');
        returning.prepend(photo.cloneNode());
      }
    };
    photo.src=url.href;
  }
  // The two rails alternate in depth at each crossing. Draw the far
  // rail first, then the paired rungs, then the continuous near rail.
  const helix=(()=>{
    let rear='',front='',pairs='',joints='';
    for(let i=0;i<4;i++){
      const x=2+35*i;
      const height=[8,11,11,8][i];
      const left=side=>'M'+x+' 16q8.75 '+(side*height)+' 17.5 '+(side*height);
      const right=side=>'M'+(x+17.5)+' '+(16+side*height)+'q8.75 0 17.5 '+(-side*height);
      rear+=left(1)+right(-1);
      front+=left(-1)+right(1);
      for(let j=1;j<=5;j++){
        const t=j/6;
        const px=(x+35*t).toFixed(2);
        const dy=4*height*t*(1-t);
        pairs+='M'+px+' '+(16-dy).toFixed(2)+'V'+(16+dy).toFixed(2);
        joints+='M'+px+' 15.4v1.2';
      }
    }
    return `<svg class="dna" viewBox="0 0 154 32" preserveAspectRatio="none" fill="none"
        stroke="currentColor" stroke-linecap="round" aria-hidden="true">
      <path d="${rear}" stroke-width="2.2" opacity=".52"/>
      <path d="${pairs}" stroke-width="1.4" opacity=".7"/>
      <path d="${joints}" stroke="#b68142" stroke-width="1.6"/>
      <path d="${front}" stroke="#f6e9d6" stroke-width="4.1"/>
      <path d="${front}" stroke-width="2.5"/>
      <path d="M0 16h4m136 0h7M145 16l4-4 4 4-4 4z" fill="currentColor"/>
    </svg>`;
  })();
  function printLeaf(chapter){
    const passport=reading?.tabs?.passport||{};
    const end=passport.synthesis||{};
    const extra=String(end.manifestation||end.recommendations||end.teaser||'').trim()?1:0;
    const count=(passport.sections||[]).length+extra;
    const number=chapter?chapters.findIndex(c=>c.index===passportChapter)+2:
      activeTab==='passport'?1:count+1+tabs.indexOf(activeTab);
    const digits=String(number).padStart(2,'0');
    tabPanel.insertAdjacentHTML('afterbegin','<div class="engraving">'+helix+
      '<span aria-label="Лист '+number+'">'+digits+'</span>'+helix+'</div>');
  }
  // Capture the visible part of the leaf at its actual reading position.
  // The live panel keeps handling taps, focus and scroll during the turn.
  function snapshot(top){
    const rect=tabPanel.getBoundingClientRect();
    const sheet=document.createElement('div');
    sheet.className='leaf-sheet';
    const paper=tabPanel.cloneNode(true);
    paper.removeAttribute('id');
    paper.removeAttribute('role');
    paper.classList.add('leaf-copy');
    paper.style.cssText=`top:${rect.top-top}px;height:${rect.height}px;min-height:0;--print:${getComputedStyle(tabPanel).getPropertyValue('--print')}`;
    for(const node of paper.querySelectorAll('[id],[data-chapter],[data-family-link],[name]')){
      if(node.id)node.dataset.printId=node.id;
      for(const attr of ['id','data-chapter','data-family-link','name'])node.removeAttribute(attr);
    }
    sheet.append(paper);
    return sheet;
  }

  const {frames,shadows,edges}=(()=>{
    const frames=[],shadows=[],edges=[];
    // Space the keyframes by projected edge position. With linear angular
    // speed a rotating sheet barely moves at first, then snaps away.
    for(let i=0;i<=32;i++){
      const t=i/32;
      const travel=t*t*(3-2*t);
      const lift=Math.sin(Math.PI*travel);
      const angle=Math.acos(1-travel);
      const projection=1-Math.sin(angle)/5;
      frames.push({transform:`rotateZ(${-1.3*lift}deg) scaleX(${projection}) rotateY(${-angle}rad) skewX(${1.8*lift}deg)`});
      shadows.push({opacity:.36*lift,transform:`scaleX(${1-travel*.88})`});
      edges.push({opacity:Math.min(1,3*lift),transform:`scaleX(${.03+lift})`});
    }
    return {frames,shadows,edges};
  })();
  function animateLeaf(stage,sheet,back,duration){
    const shade=document.createElement('div');
    shade.className='leaf-shade';
    const rim=document.createElement('div');
    rim.className='leaf-rim';
    if(back)sheet.classList.add('leaf-return');
    sheet.append(rim);
    stage.append(shade,sheet);
    const timing={duration,fill:'both',direction:back?'reverse':'normal'};
    shade.animate(shadows,timing);
    rim.animate(edges,timing);
    const animation=sheet.animate(frames,timing);
    animation.onfinish=animation.oncancel=()=>{if(turning===stage)clearTurn()};
  }
  let turning=null;
  function clearTurn(){
    turning?.remove();
    turning=null;
  }
  function turn(next,chapter){
    clearTurn();
    if(!active || reduced.matches || !tabPanel.animate || !CSS.supports("perspective","1000px") || !tabPanel.firstElementChild)return;
    if(activeTab===next && passportChapter===chapter)return;
    const order=index=>index===null?-1:chapters.findIndex(c=>c.index===index);
    const back=activeTab===next ? order(chapter)<order(passportChapter) : tabs.indexOf(next)<tabs.indexOf(activeTab);
    try {
      if(tg?.isVersionAtLeast?.('6.1'))tg.HapticFeedback?.impactOccurred?.('light');
    } catch { /* Unsupported host */ }

    const rect=tabPanel.getBoundingClientRect();
    const top=header.getBoundingClientRect().bottom;
    const height=tabBar.getBoundingClientRect().top-top;
    if(height<80 || !rect.width)return;
    const stage=document.createElement('div');
    stage.className='leaf-turn';
    stage.setAttribute('inert','');
    stage.setAttribute('aria-hidden','true');
    stage.style.cssText=`top:${top}px;left:${rect.left}px;width:${rect.width}px;height:${height}px`;
    stage.style.perspective=rect.width*5+'px';
    const old=snapshot(top);
    stage.append(old);
    SCREENS.app.append(stage);
    turning=stage;
    const duration=activeTab===next?510:550;
    // On return, the outgoing page stays flat while the destination
    // swings back over it. Wait for goBack to restore its scroll offset.
    queueMicrotask(()=>{
      if(turning!==stage)return;
      animateLeaf(stage,back?snapshot(top):old,back,duration);
    });
  }
  // The API assigns the active position from completed years in Moscow.
  // Do not derive age bands from the formatted labels or invent a fourth stage.
  function lifeHeading(result){
    const current=result?.current_stage;
    const stage=result?.stages.find(s=>s.stage===current?.stage);
    const period=stage?.positions.find(p=>p.position===current.active_position);
    if(!period)return result?'<p class="muted">В хронологии описаны периоды от рождения до 72 лет.</p>':'';
    const years=current.completed_years;
    const unit={one:'год',few:'года',many:'лет'}[new Intl.PluralRules('ru').select(years)] || 'лет';
    return `<section class="life-now">
      <div class="life-age"><strong>${years}</strong><span>${unit}</span></div>
      <div class="life-caption"><small>Жизненный этап</small>
        <h2>${escapeHtml(stage.title)}</h2>
        <span>${escapeHtml(stage.ages)}</span>
      </div>
      <button type="button" class="life-jump">Текущий период <b>${escapeHtml(period.age)}</b><span aria-hidden="true">↓</span></button>
    </section>`;
  }

  function lifeLine(result){
    // Outside the 0–72 age range, all periods are either ahead or behind.
    const current=result.current_stage?.active_position ??
      (new Date(result.year,result.month-1,result.day)>new Date()?0:Infinity);
    const groups=result.stages.map(stage=>renderCodeStage(stage,{timeline:true,activePosition:current})).join('');
    return `<div class="life-line">${groups}</div>`;
  }
  function page(){
    effects.sample();
    if(!active)return;
    const chapter=activeTab==='passport'&&passportChapter!==null;
    header.querySelector('.app-header-copy').hidden=false;
    header.querySelector('.app-header-title').textContent=chapter?'Содержание':L.tabs[activeTab];
    backCoverBtn.setAttribute('aria-label',chapter?'Назад к содержанию':'На обложку');
    tabBar.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===activeTab?'true':'false'));
    const identity=tabPanel.querySelector('.id-card');
    if(identity){
      mountPortrait(identity.querySelector('.id-fields'));
      chapters=[...tabPanel.querySelectorAll('[data-chapter]')].map(b=>({index:+b.dataset.chapter,title:b.querySelector('.toc-title').textContent}));
    }
    printLeaf(chapter);
    if(activeTab==='today')mountBell(tabPanel.querySelector('.almanac-title'));
    if(chapter){
      const i=chapters.findIndex(row=>row.index===passportChapter);
      const next=chapters[i+1];
      if(i>=0){
        const foot=document.createElement('button');
        foot.className='turn-next';
        foot.textContent=next?'Далее · '+next.title+'  →':'Вернуться к содержанию';
        foot.onclick=()=>{
          if(!next)return goBack();
          showTab('passport',{chapter:next.index});
          SCREENS.app.scrollTop=0;
          el('passport-reader-heading')?.focus({preventScroll:true});
        };
        tabPanel.append(foot);
      }
    }
    if(activeTab==='chronicle'){
      const field=el('entry-text');
      if(field){
        const counter=document.createElement('small');
        counter.className='ink-count';field.after(counter);
        const count=()=>counter.textContent=field.value.length+' / '+field.maxLength;
        count();field.addEventListener('input',count);
      }
    }
  }
  return {effects,get active(){return active},get hasBells(){return active && !!insert},updateBells,lifeHeading,lifeLine,tabs,setup,switchMode,cover,issue,open,page,turn,clearTurn};
})();

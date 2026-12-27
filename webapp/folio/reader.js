// Presentation only. The Mini App owns identity, permissions, calculations and entries.
window.folio = (() => {
  const tabs = ['passport','today','codes','chronicle'];
  const el = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
  function setSize(n) {
    document.body.style.setProperty('--reading', n+'px');
    el('folio-size').textContent='Аа';
    el('folio-size').setAttribute('aria-label','Размер текста '+n+'. Изменить');
    storage.set('size',n);
  }
  function setup(){
    if(L.lang!=='ru')return;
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
    const progress=()=>{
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
    if(!active)return;
    const card=el('cover-document');
    card.insertAdjacentHTML('afterbegin',`<div class="authority">${star} Небесная канцелярия</div>
      <button type="button" class="volume" aria-label="Открыть обложку паспорта">
       <span class="orbit-ring"></span><span class="binding">
        <span class="leaves">${seal}</span><span class="face"><span class="foil"></span></span>
       </span>
      </button>`);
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
    };
    photo.src=url.href;
  }
  // Engraved borders are generated once per section. The page number follows
  // the visible contents order, independent of viewport and type size.
  const borders = new Map();
  function border(section){
    if(borders.has(section))return borders.get(section);
    const waves={passport:3,today:2,codes:4,chronicle:2.5}[section];
    const paths=Array.from({length:14},(_,i)=>{
      const phase=i*Math.PI/13;
      let d='';
      for(let j=0;j<=80;j++){
        const t=j/80;
        const y=16+Math.sin(Math.PI*t)**.6*(7*Math.sin(t*waves*Math.PI*2+phase)+4*Math.cos(phase));
        d+=(j?'L':'M')+(t*146).toFixed(1)+' '+y.toFixed(1);
      }
      return '<path d="'+d+'"/>';
    }).join('');
    const art='<svg viewBox="0 0 154 32" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".55" aria-hidden="true"><g opacity=".62">'+paths+'</g><path d="M145 16l4-4 4 4-4 4z" fill="currentColor"/></svg>';
    borders.set(section,art);
    return art;
  }
  function printLeaf(chapter){
    const passport=reading?.tabs?.passport||{};
    const end=passport.synthesis||{};
    const extra=String(end.manifestation||end.recommendations||end.teaser||'').trim()?1:0;
    const count=(passport.sections||[]).length+extra;
    const number=chapter?chapters.findIndex(c=>c.index===passportChapter)+2:
      activeTab==='passport'?1:count+1+tabs.indexOf(activeTab);
    const digits=String(number).padStart(2,'0');
    const art=border(activeTab);
    tabPanel.insertAdjacentHTML('afterbegin','<div class="engraving">'+art+
      '<span aria-label="Лист '+number+'">'+digits+'</span>'+art+'</div>');
  }
  function page(){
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
    if(activeTab==='codes'){
      const form=el('codes-form');
      if(form){
        const fold=document.createElement('details');
        fold.className='data-fold';
        fold.innerHTML='<summary>Данные для расчёта</summary>';
        form.querySelector('.muted').after(fold);
        const submit=form.querySelector('button[type=submit]');
        while(fold.nextElementSibling&&fold.nextElementSibling!==submit)fold.append(fold.nextElementSibling);
        fold.open=!codesResult;
        form.addEventListener('input',readCodesForm);
        new MutationObserver(()=>{
          if(!el('codes-result')?.querySelector('.codes-summary'))return;
          fold.open=false;
          el('codes-result').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
        }).observe(el('codes-result'),{childList:true});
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
    if(!reduced.matches&&tabPanel.animate)tabPanel.animate([{opacity:.42,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
  }
  return {get active(){return active},tabs,setup,switchMode,cover,open,page};
})();

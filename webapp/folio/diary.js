// Only reminder settings and opaque delivery tickets leave the device. Keep journal data separate from the chronicle.
window.diary = (() => {
  const palette = [
    ['Гнев','#fc786c','Недовольство','Раздражение','Злость','Возмущение','Ярость'],
    ['Радость','#ffd36a','Удовольствие','Веселье','Воодушевление','Восторг','Эйфория'],
    ['Печаль','#81abff','Огорчение','Грусть','Уныние','Тоска','Горе'],
    ['Страх','#ce9aff','Опасность','Уважение','Испуг','Тревога','Ужас'],
    ['Удивление','#76e3ed','Недоумение','Замешательство','Изумление','Потрясение'],
    ['Отвращение','#ce966d','Брезгливость','Неприятие','Омерзение'],
    ['Покой','#fff9ec','Нейтральное состояние']
  ];
  const spheres=['Тело и здоровье','Удовольствие','Работа и финансы','Отношения','Творчество','Познание','Духовность'];
  const awards=[[7,'Первое созвездие'],[30,'Наблюдатель'],[90,'Исследователь'],[180,'Хранитель опыта'],[365,'Год знакомства с собой']];
  const esc=s=>escapeHtml(String(s??''));
  const moscowDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
  const moscowHour=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Moscow'});
  const dateKey=()=>moscowDate.format(new Date());
  const formats=new Map();
  function dateText(d,opts={day:'numeric',month:'long',year:'numeric'}){
    const k=JSON.stringify(opts);
    if(!formats.has(k))formats.set(k,new Intl.DateTimeFormat('ru',opts));
    return formats.get(k).format(new Date(d+'T12:00:00'));
  }
  const key=()=> 'soul-journal:v1:'+(dataParam?'demo':effectiveUid);
  const read=()=>{
    const rows=JSON.parse(localStorage.getItem(key())||'[]');
    if(!Array.isArray(rows))throw Error();
    return rows;
  };
  const write=rows=>localStorage.setItem(key(),JSON.stringify(rows));
  // Each read/save replaces the array. Index a snapshot once and let it
  // expire with the array, including when the dialog is closed.
  const snapshots=new WeakMap();
  function indexOfDays(rows){
    if(snapshots.has(rows))return snapshots.get(rows);
    const groups=new Map();
    for(const row of rows){
      if(!groups.has(row.day))groups.set(row.day,[]);
      groups.get(row.day).push(row);
    }
    const days=[...groups.keys()].sort();
    const snapshot={groups,days,months:[...new Set(days.map(d=>d.slice(0,7)))],stats:new Map(),stars:new Map()};
    snapshots.set(rows,snapshot);
    return snapshot;
  }
  const dates=rows=>indexOfDays(rows).days;
  const byDay=d=>indexOfDays(entries).groups.get(d)||[];
  const button=(action,text,cls='')=>`<button type="button" data-do="${action}" class="${cls}">${text}</button>`;
  // Namespaced paint servers keep the cover, open diary and turning page independent.
  let spiritId=0;
  const companionName=()=>{
    try{return localStorage.getItem(key()+':name')||'';}catch{return '';}
  };
  function companion(state,tone='#ffbf55',level=4,days=0,mood=null){
    const id='spirit'+(++spiritId);
    const paint=k=>'url(#'+id+k+')';
    const happy=['bright','reward','return'].includes(state);
    const resting=state==='still';
    const strength=Math.min(10,Math.max(1,Number(level)||4));
    if(box?.open&&entries)days=dates(entries).length;
    const stage=days>=90?3:days>=30?2:days>=7?1:0;
    const pace=resting?5.6:mood===0?2.6:mood===3?2.1:mood===2?4.8:happy?2.2:3.9-strength*.12;
    // Each plume has a curved shaft, a translucent vane and a warm leading edge.
    const feathers=[
      ['M81 81C44 79 12 57 4 18C32 43 65 23 81 81Z','M9 26Q35 55 73 68'],
      ['M79 84Q27 91 8 46C35 58 60 42 79 84Z','M15 52Q39 70 71 74'],
      ['M79 88Q41 105 18 69C38 74 68 57 79 88Z','M26 74Q43 85 70 82'],
      ['M82 91Q57 115 33 87Q65 76 82 91Z','M42 89Q55 97 74 89'],
      ['M79 76Q55 81 41 48Q76 47 79 76Z','M49 54L71 70'],
      ['M82 87Q60 96 44 69Q72 66 82 87Z','M53 74L72 82']
    ];
    const wing=`<g transform="rotate(${happy?13:mood===2?-12:mood===3?9:mood===5?-8:resting?-7:0} 76 75)">
      <g class="sp-wing" stroke-linecap="round" stroke-linejoin="round">
      ${feathers.map(([d,vein],i)=>`<path d="${d}" fill="${paint('plume')}" fill-opacity="${.84+i*.03}" stroke="#fff1bf" stroke-width="1.1"/>
        <path d="${vein}" fill="none" stroke="#fff" stroke-width="1.35" opacity=".88"/>`).join('')}
      ${stage>=2?'<path d="M5 19Q24 36 46 35M10 47Q20 51 42 52M19 69L45 69" stroke="#acffff" stroke-width="2.6" fill="none"/>':''}
      </g></g>`;
    const eye=`<g class="sp-eye" stroke="none">
      <ellipse rx="7.3" ry="10" fill="${paint('iris')}" stroke="#74383c" stroke-width=".85"/>
      <g class="sp-pupil"><ellipse rx="5.3" ry="7.2" cy="-1.2" fill="#140f30"/>
      <circle cx="-2" cy="-4.6" r="3.1" fill="white"/><circle cx="3" cy="2" r="1.4" fill="#ecffff"/></g>
    </g>`;
    const spark=(x,y,s,i)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="sp-spark" style="animation-delay:-${i*.57}s" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10" fill="${i%3?'#fff6c5':'#ccffff'}"/></g>`;
    const points=[[31,21],[180,103],[62,29],[151,34],[41,110],[136,9],[13,85],[185,21],[74,116],[157,108],[75,9],[197,76]];
    const eyes=`<g transform="translate(88 72)">${eye}</g><g transform="translate(122 72)">${eye}</g>`;
    function expression(){
      if(happy)return '<path d="M80 75Q88 61 96 75M114 75Q122 61 130 75"/><path d="M95 85Q105 104 115 85Q105 87 95 85Z" fill="#913655" stroke-width="2.8"/>';
      if(resting)return '<path d="M80 72Q88 81 96 72M114 72Q122 81 130 72M98 87Q105 94 112 87"/>';
      switch(mood){
        case 0: // Гнев
          return `<g fill="#291a37" stroke="none">
            <path d="M79 63L97 70C97 87 77 84 79 63M131 63L113 70C113 87 133 84 131 63"/>
            <circle cx="85" cy="70" r="2.3" fill="white"/><circle cx="120" cy="70" r="2.3" fill="white"/>
          </g>
          <path d="M76 56Q86 64 99 67M134 56Q124 64 111 67" stroke-width="6"/>
          <path d="M93 96Q105 83 117 96" stroke-width="4.5"/>`;
        case 2: // Печаль
          return eyes+`<path d="M78 60Q89 60 95 52M115 52Q121 60 132 60M95 95Q105 84 115 95"/>
            <path d="M86 81C84 85 75 92 81 97C89 102 94 92 86 81Z" fill="#78d7ff" stroke="#4477b8" stroke-width="1.4"/>
            <path d="M82 93L83 90" stroke="white" stroke-width="2"/>`;
        case 3: // Страх
          return `<path d="M76 59Q81 47 95 52M115 52Q129 47 134 59" stroke-width="4"/>
            <g fill="#fff" stroke-width="2.8">
              <ellipse cx="88" cy="70" rx="11" ry="12"/><ellipse cx="122" cy="70" rx="11" ry="12"/>
            </g>
            <g class="sp-pupil" stroke="none" fill="#211636">
              <circle cx="90" cy="70" r="5.5"/><circle cx="120" cy="70" r="5.5"/>
            </g>
            <path d="M94 97C96 80 114 80 116 97Q116 102 109 99Q105 97 101 99Q94 102 94 97Z" fill="#401833"/>`;
        case 4: // Удивление
          return eyes+'<ellipse cx="105" cy="91" rx="5" ry="6" fill="#913655" stroke-width="2.8"/>';
        case 5: // Отвращение
          return `<g transform="rotate(-9 105 72)" stroke-linejoin="round">
            <path d="M78 57Q87 51 96 59M114 62L130 57" stroke-width="3.5"/>
            <path d="M81 65L95 72L81 76M129 65L115 72L129 76" stroke-width="5"/>
            <path d="M100 79Q105 75 110 79" stroke-width="2.5"/>
            <path d="M93 93Q98 81 108 86L119 90Q110 98 93 93Z" fill="#452035"/>
            <path d="M102 92Q109 89 116 92L116 98C115 107 100 105 102 92Z" fill="#fb788a" stroke-width="2.7"/>
          </g>`;
        default:return eyes+'<path d="M98 87Q105 94 112 87" stroke-width="2.8"/>';
      }
    }
    return `<svg viewBox="0 0 210 132" class="dj-friend sp-${state}" data-stage="${stage}" data-mood="${mood??''}" aria-hidden="true" style="--tint:${tone};--beat:${pace}s;--warmth:${.45+strength*.05}">
      <defs>
        <radialGradient id="${id}sun" cx=".42" cy=".29" r=".75">
          <stop stop-color="#fff"/><stop offset=".32" stop-color="#fffbd9"/>
          <stop offset=".64" stop-color="#ffd779"/><stop offset=".83" stop-color="#ff9746"/>
          <stop offset=".94" stop-color="#b55551"/><stop offset="1" stop-color="#fff0a4"/>
        </radialGradient>
        <radialGradient id="${id}aura"><stop stop-color="${tone}"/><stop offset=".52" stop-color="${tone}" stop-opacity=".74"/><stop offset="1" stop-color="${tone}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}plume" x1=".18" y1="0" x2=".58" y2="1">
          <stop stop-color="#fffcdd"/><stop offset=".24" stop-color="#fffdf6"/><stop offset=".46" stop-color="#ffe5a6"/>
          <stop offset=".72" stop-color="${tone}" stop-opacity=".78"/><stop offset="1" stop-color="#ae7ddb" stop-opacity=".45"/>
        </linearGradient>
        <linearGradient id="${id}iris" x2="0" y2="1"><stop stop-color="#090824"/><stop offset=".56" stop-color="#34204f"/><stop offset=".9" stop-color="#5188b4"/><stop offset="1" stop-color="#bdfbff"/></linearGradient>
        <radialGradient id="${id}blush"><stop stop-color="#ff6666"/><stop offset="1" stop-color="#ff7370" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="sp-light"><ellipse class="sp-breathe" cx="105" cy="72" rx="104" ry="68" fill="${paint('aura')}"/></g>
      ${stage===3?`<g class="sp-horizon" transform="rotate(-16 105 70)"><ellipse cx="105" cy="70" rx="99" ry="45" fill="none" stroke="#fff7bd" opacity=".8" stroke-dasharray="2 6"/>${spark(7,70,1,0)+spark(203,70,1,1)}</g>`:''}
      ${wing}<g transform="translate(210 0) scale(-1 1)">${wing}</g>
      <circle cx="105" cy="72" r="44" stroke="${tone}" stroke-width="3" fill="none" opacity=".63"/>
      <circle cx="105" cy="72" r="42" fill="${paint('sun')}" stroke="#fff7ce" stroke-width="1.8"/>
      <path d="M74 57Q90 28 126 43Q96 36 74 57" fill="white" opacity=".95"/>
      <g class="sp-face">
        <g fill="${paint('blush')}" opacity=".66"><ellipse cx="78" cy="83" rx="12" ry="7"/><ellipse cx="132" cy="83" rx="12" ry="7"/></g>
        <g stroke="#482541" stroke-width="3.6" stroke-linecap="round" fill="none">${expression()}</g>
      </g>
      <g class="sp-crown">
        ${stage===3?'<path d="M53 24Q105 -7 157 24" stroke="#bffaff" stroke-width="1.3" fill="none"/>'+spark(53,24,.85,0)+spark(157,24,.85,3):''}
        <ellipse cx="105" cy="24" rx="29" ry="6.7" stroke="#ffe18b" stroke-width="2.3" fill="none"/>
        ${stage?'<ellipse cx="105" cy="24" rx="38" ry="10" stroke="#bffaff" stroke-width="1.4" fill="none"/>':''}
        ${stage>=2?spark(67,23,.8,1)+spark(143,23,.8,2):''}
        <path fill="#ffce58" stroke="#fff8d7" d="M105 3L109 18 122 23 109 27 105 43 101 27 88 23 101 18Z"/>
        <path fill="white" d="M105 10L107 21 115 23 107 25 105 36 103 25 95 23 103 21Z"/>
      </g>
      ${state==='night'?'<path d="M132 8A12 12 0 1 0 146 22Q131 24 132 8" fill="#d2eaff"/>':''}
      ${points.slice(0,happy?12:4+stage).map(([x,y],i)=>spark(x,y,i%2?.52:.86,i)).join('')}
    </svg>`;
  }
  function forEmotion(e){
    return companion(e.id===6?'still':e.id===1?'bright':'listen',emotion(e)[1],rating(e),dates(entries).length,e.id);
  }
  function greeting(rows){
    const days=dates(rows);
    const hour=Number(moscowHour.format(new Date()));
    const today=dateKey();
    const state=days.includes(today)?'bright':days.length&&Date.parse(today)-Date.parse(days.at(-1))>=3*86400000?'return':
      hour>=18||hour<5?'night':hour<12?'morning':'day';
    return {state,image:companion(state,state==='night'?'#acbaff':'#ffbf55',4,days.length)};
  }
  function pet(){
    let spirit=box.querySelector('.ow-peace svg, .sp-pet svg');
    if(!spirit)return;
    const panel=box.querySelector('.dj-name');
    if(!companionName()){
      panel.open=true;
      panel.querySelector('input').focus();
      panel.scrollIntoView({block:'center'});
      return;
    }
    const label=box.querySelector('.sp-pet span');
    const before=label.dataset.greeting||label.textContent;
    label.dataset.greeting=before;
    label.textContent=companionName()+' · Я с тобой ✦';
    spirit.outerHTML=companion('bright','#ffcd71',9,dates(entries).length);
    spirit=box.querySelector('.ow-peace svg, .sp-pet svg');
    setTimeout(()=>{
      if(!spirit.isConnected)return;
      spirit.outerHTML=greeting(entries).image;
      label.textContent=before;
    },1800);
    if(spirit.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      spirit.animate([{transform:'none'},{transform:'translateY(-6px) rotate(-7deg) scale(1.08)'},{transform:'rotate(5deg)'},{transform:'none'}],{duration:650});
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let glanceTimer;
  function look(event){
    if(reduced.matches||event.target.closest('.ow-dial')||
      (event.pointerType==='touch'&&event.type==='pointermove'))return;
    cosmos.parallax(event);
    const face=box?.querySelector('.sp-face');
    if(!face)return;
    const rect=face.ownerSVGElement.getBoundingClientRect();
    if(rect.bottom<0||rect.top>innerHeight)return;
    const shift=(value,center)=>Math.max(-3,Math.min(3,(value-center)/35));
    const x=shift(event.clientX,rect.left+rect.width/2),y=shift(event.clientY,rect.top+rect.height/2);
    face.style.transform='translate('+x+'px,'+y+'px)';
    face.style.setProperty('--glance', 'translate('+(x*.5)+'px,'+(y*.5)+'px)');
    if(event.pointerType==='touch'){
      clearTimeout(glanceTimer);
      glanceTimer=setTimeout(()=>{
        if(!face.isConnected)return;
        face.style.transform='';face.style.removeProperty('--glance');
      },950);
    }
  }
  let box, entries, draft, quickPick=false, page, month, day, selected, previous, reminder=null;
  const own=()=>!dataParam && tg?.initData && tgUserId===effectiveUid;
  const gratitude=window.gratitudeGuide({key,dateKey,dateText,frame,button,esc,companion,home,sky,status:s=>status(s)});
  const journey=window.journeyGuide({key,dateKey,dateText,frame,button,esc,companion,home,sky,status:s=>status(s),
    context(d){
      const thanks=gratitude.noteFor(d);
      const lines=byDay(d).map(r=>[
        r.emotions.map(e=>emotion(e)[0]).join(', '),r.note,r.wish,needText(r),r.action,r.result
      ].filter(Boolean).map(esc).join(' · ')).filter(Boolean);
      if(thanks)lines.push('Благодарность · '+esc(thanks));
      return lines.length?'<details class="es-word"><summary>Из дневника за этот день</summary>'+
        lines.map(line=>'<p>'+line+'</p>').join('')+'</details>':'';
    }
  });
  let dailyArrival=new URLSearchParams(location.search).get('gratitude')==='1';
  const visibility=new IntersectionObserver(list=>{
    for(const {target,isIntersecting} of list){
      if(target.isConnected)target.classList.toggle('dj-sleep',!isIntersecting);
    }
  });
  function watchMotion(){
    visibility.disconnect();
    for(const el of (box||tabPanel).querySelectorAll('.dj-friend,.ow-space,.ob-scene,.cx-window')){
      visibility.observe(el);
    }
  }
  let bridge=null;
  function mountBridge(tab){
    tabPanel.querySelector('.dj-bridge')?.remove();
    let target,title,prompt;
    if(tab==='passport'){
      target=tabPanel.querySelector('.passport-reader-chapter');
      title=target?.querySelector('h2')?.textContent;
      prompt='В какой ситуации ты узнаёшь себя в этой главе? Что было иначе?';
    }else if(tab==='codes'){
      target=tabPanel.querySelector('.life-heading');
      const stage=target?.querySelector('.life-caption h2')?.textContent;
      const period=target?.querySelector('.life-jump b')?.textContent;
      if(!stage||!period)return;
      title=stage+' · '+period;
      prompt='Какой выбор в этом периоде особенно важен для тебя сейчас?';
    }else if(tab==='today'){
      target=tabPanel.querySelector('.day-reading');
      title=target?.querySelector('.day-focus p')?.textContent||target?.querySelector('h2')?.textContent;
      prompt='Вспомни один момент дня. Что в нём совпало с этим описанием, а что удивило?';
    }
    if(!title?.trim())return;
    const context={kind:tab,title:title.trim().slice(0,600),prompt};
    const link=document.createElement('button');
    link.type='button';link.className='dj-bridge';
    link.textContent=tab==='today'?'✧  Сопоставить с моим днём':tab==='codes'?'✧  Мои наблюдения об этом периоде':'✧  Мой опыт по этой главе';
    link.onclick=()=>open(context);
    target.append(link);
  }
  function bridgeHint(c){
    if(!c)return '';
    return '<div class="iq-history dj-context"><small>'+({today:'Сегодня',passport:'Глава паспорта',codes:'Жизненный этап'}[c.kind]||'Мой опыт')+'</small><p>'+esc(c.title)+'</p><p>'+esc(c.prompt)+'</p></div>';
  }
  function bridgePage(){
    const related=entries.filter(r=>r.context?.kind===bridge.kind&&
      (bridge.kind==='today'?r.day===dateKey():r.context.title===bridge.title));
    frame('bridge','Мой опыт',bridgeHint(bridge)+
      (draft?'<p class="dj-hint">Сначала заверши текущую запись. Она сохранена отдельно.</p>'+button('resume','Продолжить запись','dj-gold'):
        button('bridgeStart','Оставить наблюдение','dj-gold'))+
      (related.length?'<h3>Связанные дни</h3>'+dates(related).slice().reverse().map(d=>button('bridgeDay:'+d,dateText(d),'dj-outline')).join(''):'')+
      button('home','В дневник','dj-quiet'));
  }
  function mount(tab){
    mountBridge(tab);
    visibility.disconnect();
    const target=tabPanel.querySelector(tab==='today'?'.almanac':'#chronicle-form');
    if(!target || !['today','chronicle'].includes(tab))return;
    tabPanel.querySelector('.dj-launch')?.remove();
    if(window.requestIdleCallback&&!navigator.connection?.saveData){
      requestIdleCallback(()=>{
        if(!target.isConnected||document.hidden)return;
        window.emotionOrbits.prepare();
        cosmos.prepare();
      });
    }
    const div=document.createElement('div');
    div.className='dj-launch';
    let rows=[];
    try{rows=read();}catch{}
    const {state,image}=greeting(rows);
    const done=state==='bright';
    const evening=msUntilAppDay()<21600000;
    div.innerHTML=button('home',image+`<span><small>Дневник осознанности</small>${done?'Звезда дня зажглась':state==='return'?'Рад снова тебя видеть':evening?'Как прошёл твой день?':'Что ты сейчас ощущаешь?'}</span><b>›</b>`,'dj-invite')+
      (tab==='today'?gratitude.link()+journey.link():'')+
      (tab==='chronicle'?button('sky','✧　Моя Вселенная　→','dj-sky-link')+'<h3>События</h3>':'');
    div.onclick=e=>{const a=e.target.closest('button');if(a)open(a.dataset.do);};
    target.insertAdjacentElement(tab==='today'?'afterend':'beforebegin',div);
    watchMotion();
  }
  function open(start='home'){
    if(box?.open || document.querySelector('#issuance[open]'))return;
    box=document.createElement('dialog');
    box.id='journal';
    box.setAttribute('aria-label','Дневник осознанности');
    document.body.append(box);
    box.oncancel=e=>{e.preventDefault();back();};
    box.onclose=()=>{trail=null;offered=[];finishBirth?.(false);clearTimeout(glanceTimer);cosmos.dispose();gratitude.clear();practice=null;insightOpen=[];light=null;stopObservation?.();box.remove();box=null;entries=[];mount(activeTab);};
    box.onclick=click;
    box.onpointermove=look;
    box.onpointerdown=look;
    box.onpointerleave=()=>{
      const face=box?.querySelector('.sp-face');
      if(face){face.style.transform='';face.style.removeProperty('--glance');}
    };
    box.oninput=e=>{
      if(e.target.dataset.answer)return keepAnswers(e.target);
      if(e.target.dataset.field){draft[e.target.dataset.field]=e.target.value;checkpoint();}
      if(e.target.id==='bs-other')guide.input(e.target.value);
    };
    box.showModal();archive.protect(box);
    month=dateKey().slice(0,7);
    try{useList=localStorage.getItem(viewKey())==='list';}catch{}
    try{entries=read();}catch{frame('error','Записи недоступны','Проверь доступ к памяти устройства.');return;}
    restore();
    seals.reset();cosmos.reset();quietGuide=false;landingDepth='full';readSky();cosmos.setGroups(savedSky,-1);
    bridge=typeof start==='object'?start:null;
    if(bridge)bridgePage();
    else if(arrival)openArrival();
    else if(start==='gratitude'||dailyArrival){dailyArrival=false;gratitude.open('home');}
    else if(start==='journey21')journey.open('home');
    else if(start==='sky')sky();else home();
    if(own())preference();
  }
  function frame(id,title,body,step=''){
    const arrive=cosmos.depart(page,id,day);
    page=id;
    let sheet=box.querySelector('.dj-sheet');
    if(!sheet){sheet=document.createElement('div');sheet.className='dj-sheet';box.append(sheet);}
    sheet.innerHTML=`<header>${button('back','‹','dj-back')}<span>${step||'Дневник осознанности'}</span>${button('close','×','dj-close')}</header>
      <main><h2 tabindex="-1">${title}</h2>${body}<div role="status"></div></main>`;
    if(id==='reward'){
      const reward=box.querySelector('.es-reward');
      reward.insertAdjacentHTML('afterbegin',companion('reward',reward.style.getPropertyValue('--tone'),8,dates(entries).length));
    }
    if(id==='gtArchive')seals.reset();
    if(['done','reward','jrReward','jrTotal','gtDetail'].includes(id)){
      const newStamps=seals.announce();
      if(newStamps)box.querySelector('main > h2').insertAdjacentHTML('afterend',newStamps);
    }
    box.querySelectorAll('.dj-palette button,.dj-chips button,.dj-scale button').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.classList.contains('on')||b.classList.contains('chosen')));
    });
    box.querySelector('.dj-close').ariaLabel='Закрыть';
    box.querySelector('.dj-back').ariaLabel='Назад';
    if(id==='home')sheet.querySelector('main').classList.add('dj-home');
    cosmos.decorate(id,id==='step'?draft.step:practice?.kind);
    if((id==='step'&&draft.step===0)||id==='observe'){
      const current=draft?.emotions.find(e=>e.id===selected);
      if(current)cosmos.illuminate(current.id,rating(current));
    }
    box.scrollTop=0;
    box.querySelector(box.classList.contains('cx-full')?'.cx-focus':'h2').focus({preventScroll:true});
    arrive?.();
    watchMotion();
  }
  const status=s=>{
    const target=box.querySelector('.dj-savebar [role=status],main > [role=status]');
    if(target)target.textContent=s;
  };
  const cosmos=window.diaryCosmos({invitation,travel,gratitude,byDay,dates,palette,button,dateText,star,home,sky,entries:()=>entries,month:()=>month,dialog:()=>box});
  const archive=window.journalArchive({key,read,write,frame,button,home,palette,refresh:rows=>{entries=rows;seals.reset();}});
  const school=window.emotionSchool?.({palette,key,dateKey,frame,button,home,sky,status});
  const seals=window.passportSeals({frame,button,home,sky,
    scroll:y=>y===undefined?box.scrollTop:(box.scrollTop=y),
    sources:()=>({diary:dates(entries),school:school.sealDates(),gratitude:gratitude.sealDates(),journey:journey.sealDates()})
  });
  // Keep work in progress out of the history, monthly totals and star map.
  const draftKey=()=>key()+':draft-v1';
  let memoryKey,storageWarning=false;
  function checkpoint(){
    const hint=box.querySelector('.dj-sync');
    try{
      if(draft)localStorage.setItem(draftKey(),JSON.stringify({draft,selected,focusTone,quickPick}));
      else localStorage.removeItem(draftKey());
      storageWarning=false;
    }catch{storageWarning=true;}
    if(hint){
      const text=storageWarning?'Не удалось сохранить черновик на устройстве':'✓ Черновик на устройстве';
      if(hint.textContent!==text)hint.textContent=text;
    }
    else if(storageWarning)status('Не удалось обновить черновик на устройстве.');
  }
  function restore(){
    if(memoryKey===draftKey()&&storageWarning)return;
    memoryKey=draftKey();storageWarning=false;
    draft=null;selected=null;focusTone=null;quickPick=false;
    try{
      const data=JSON.parse(localStorage.getItem(memoryKey)||'null');
      const row=data?.draft;
      if(!row||!['daily','moment'].includes(row.mode)||![0,1,2].includes(row.step)||
        !Array.isArray(row.emotions)||!row.emotions.every(e=>palette[e.id]&&Array.isArray(e.tones)))return;
      if(row.id!=null&&!entries.some(r=>r.id===row.id)){localStorage.removeItem(memoryKey);return;}
      draft=row;selected=data.selected;focusTone=data.focusTone;quickPick=data.quickPick;
    }catch{storageWarning=true;}
  }
  function discard(){
    draft=null;selected=null;focusTone=null;quickPick=false;checkpoint();
  }
  const guide=window.bodyGuide({key,status,frame,button,home,palette,companion,esc,finish(observation,id){
    if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
    begin('moment',true,'full');
    Object.assign(draft,observation);
    guide.clear();
    if(id===null)return save();
    selected=id;
    draft.emotions.push({id,tones:[]});
    step(0);
  }});
  function priorMonth(m){
    const d=new Date(m+'-01T12:00:00Z');
    d.setUTCMonth(d.getUTCMonth()-1);
    return d.toISOString().slice(0,7);
  }
  // Revisit a saved observation. Only an opaque ticket and preset go to the bot.
  const returnKey=()=>key()+':return';
  const answerKey=id=>key()+':answers:'+id;
  const localJSON=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
  const dueText=ms=>new Date(ms).toLocaleString('ru',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' МСК';
  let arrival=new URLSearchParams(location.search).get('revisit'),reviewRow,answers,returnBusy=false;
  function pendingReturn(){
    const task=localJSON(returnKey());
    return entries.some(r=>r.id===task?.id)?task:null;
  }
  function returnCard(keys){
    const task=pendingReturn();
    if(!task&&keys&&![...keys].some(k=>k.startsWith(answerKey(''))))return '';
    const row=task?entries.find(r=>r.id===task.id):entries.find(r=>(!keys||keys.has(answerKey(r.id)))&&localJSON(answerKey(r.id)));
    if(!row)return '';
    const label=task&&task.due>Date.now()?'Напоминание · '+dueText(task.due):'Когда будешь готов, вернись к записи';
    return button('review:'+row.id,'✧　Вернуться к моменту<small>'+label+'</small>','dj-choice rv-card');
  }
  function openArrival(){
    const ticket=arrival;arrival=null;
    const task=pendingReturn();
    if(task?.ticket===ticket)return review(task.id);
    frame('missing','Запись недоступна',`<p>Открой дневник на устройстве, где была сделана запись. Возможно, напоминание уже отменено или заменено.</p>${button('home','В дневник','dj-gold')}`);
  }
  function reminderLink(row){
    const task=pendingReturn();
    return own()?button('later:'+row.id,task?.id===row.id?'✧　Напоминание · '+dueText(task.due):'✧　Напомнить мне позже','dj-outline'):'';
  }
  function returnTime(id){
    const row=entries.find(r=>r.id===id);
    const task=pendingReturn();
    const current=task?.id===id;
    frame('schedule',current?'Напоминание назначено':'Когда напомнить?',`
      <div class="dj-heaven rv-hero">${companion('night','#e6ba73',4,dates(entries).length)}
        ${current?dueText(task.due):'Вернуться к моменту'}<small>Запись · ${dateText(row.day)}${entryTime(row)}</small></div>
      <p>В Telegram придёт одно сообщение без текста записи и названий эмоций.</p>
      ${task?'<small>Новое время заменит текущее напоминание.</small>':''}
      ${button('when:'+id+':hour','Через час','dj-outline')}
      ${button('when:'+id+':three','Через три часа','dj-outline')}
      ${button('when:'+id+':tomorrow','Завтра в 10:00 МСК','dj-outline')}
      ${current?button('when:'+id+':cancel','Отменить напоминание','dj-quiet'):''}
      ${button('review:'+id,'Вернуться к записи сейчас','dj-gold')}
      ${button('home','В дневник','dj-quiet')}`,'Возвращение');
  }
  async function requestReturn(ticket,delay){
    const res=await fetch('data/'+effectiveUid+'/diary-return',{method:'POST',
      headers:telegramHeaders({'Content-Type':'application/json'}),body:JSON.stringify({ticket,delay})});
    if(!res.ok)throw Error();
    return (await res.json()).due;
  }
  async function scheduleReturn(id,delay){
    if(returnBusy||!own())return;
    const origin=box.querySelector('main'),k=returnKey();
    const cancel=delay==='cancel',old=pendingReturn();
    if(cancel&&old?.id!==id)return;
    returnBusy=true;
    origin.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      const ticket=cancel?old.ticket:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
      const due=await requestReturn(ticket,delay);
      if(cancel)localStorage.removeItem(k);
      else{
        try{localStorage.setItem(k,JSON.stringify({id,ticket,due}));}
        catch(err){await requestReturn(ticket,'cancel');throw err;}
      }
      if(!origin.isConnected)return;
      if(cancel){home();status('Напоминание отменено.');}
      else returnTime(id);
    }catch{
      if(origin.isConnected){
        origin.querySelectorAll('button').forEach(b=>b.disabled=false);
        status('Не удалось подтвердить напоминание. Проверь подключение и попробуй ещё раз.');
      }
    }finally{returnBusy=false;}
  }
  function clearReturn(id){
    const task=localJSON(returnKey());
    localStorage.removeItem(answerKey(id));
    if(task?.id!==id)return;
    localStorage.removeItem(returnKey());
    if(own())requestReturn(task.ticket,'cancel').catch(()=>{
      if(box?.open)status('Не удалось отменить напоминание. Сообщение может ещё прийти.');
    });
  }
  const prompts=[['now','Что ты ощущаешь сейчас?'],['cause','Как ты сейчас понимаешь причину своей реакции?'],['intent','Чего тебе хотелось добиться этой реакцией?'],['laterResult','Какие последствия ты замечаешь теперь?']];
  function review(id){
    reviewRow=entries.find(r=>r.id===id);
    if(!reviewRow)return home();
    const r=reviewRow;
    answers=localJSON(answerKey(id))||{...r.review};
    if(answers.subject&&(r.emotions.length!==1||emotion(r.emotions[0])[0]!==answers.subject))delete answers.nowPower;
    const then=r.emotions.map(e=>{
      const tones=e.tones.map(t=>emotion(e)[t+2]).join(', ');
      return emotion(e)[0]+' · '+e.power+'/10'+(tones?'<small>'+tones+'</small>':'');
    }).join('<br>')||'Эмоция без названия';
    frame('review','Как ты видишь это сейчас?',`
      <section class="dj-heaven rv-hero">${companion('listen','#ffda91',4,dates(entries).length)}
        <small>Тогда · ${dateText(r.day)}${entryTime(r)}</small>${then}
        ${r.note||r.body?'<p>'+esc(r.note||r.body)+'</p>':''}</section>
      <p class="dj-hint">Если сейчас подходящий момент, ответь на любой вопрос. Остальные можно пропустить.</p>
      ${r.emotions.length===1?scale('nowPower','Какова сила этой эмоции сейчас?',answers)+button('faded','Уже не ощущаю','dj-quiet'):''}
      ${pathSummary(r)}
      ${prompts.map(([k,label])=>`<label>${label}<textarea data-answer="${k}" maxlength="600" rows="2">${esc(answers[k])}</textarea></label>`).join('')}
      ${outcomePicker(answers.outcome)}
      <div class="dj-savebar"><small class="dj-sync"></small><div role="status"></div><div>${button('reviewSave','Сохранить наблюдение','dj-gold')}</div></div>
      ${reminderLink(r)}${button('home','В дневник','dj-quiet')}`,'Возвращение');
    markReturnPower();
  }
  function markReturnPower(){
    box.querySelectorAll('[data-do^="rate:nowPower:"],[data-do="faded"]').forEach(b=>{
      const on=(b.dataset.do==='faded'?0:Number(b.dataset.do.split(':')[2]))===answers.nowPower;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
    });
  }
  function keepAnswers(el){
    if(el)answers[el.dataset.answer]=el.value;
    try{
      localStorage.setItem(answerKey(reviewRow.id),JSON.stringify(answers));
      box.querySelector('.dj-sync').textContent='✓ Черновик на устройстве';
    }catch{status('Не удалось сохранить черновик.');}
  }
  function saveReview(){
    if(answers.nowPower==null&&!answers.outcome&&!prompts.some(([k])=>answers[k]?.trim()))return status('Ответь хотя бы на один вопрос или вернись позже.');
    try{
      const all=read(),row=all.find(r=>r.id===reviewRow.id);
      if(!row||row.review?.at!==reviewRow.review?.at)return status('Запись изменилась. Открой дневник заново.');
      row.review={...answers,at:Date.now()};
      write(all);entries=all;day=row.day;month=day.slice(0,7);previous='home';
      clearReturn(row.id);
      showDay(row.id);
    }catch{status('Не удалось сохранить наблюдение. Проверь свободное место.');}
  }
  function reviewSummary(r){
    if(!r.review)return '';
    const {nowPower,subject}=r.review;
    const power=nowPower==null?'':'<p>'+esc(subject)+' · '+(nowPower?Number(nowPower)+'/10':'Уже не ощущаю')+'</p>';
    return `<div class="ob-record"><b>✧ Возвращение · ${dueText(r.review.at)}</b>${power}${prompts.map(([k,label])=>r.review[k]?'<p><small>'+label+'</small><br>'+esc(r.review[k])+'</p>':'').join('')}${r.review.outcome?'<p>Получилось ли · '+esc(r.review.outcome)+'</p>':''}</div>`;
  }
  const inquiry=window.diaryInquiry({key,read,write,frame,button,companion,esc,dateText,entryTime,emotion,localJSON,status,home,
    commit(all,id,changed){
      entries=all;
      const item=all.find(r=>r.id===id);
      if(!item)return home();
      day=item.day;month=day.slice(0,7);previous='home';
      showDay(changed?id:undefined);
      box.querySelector('[data-row="'+id+'"] .iq-history')?.setAttribute('open','');
    }
  });
  let landingDepth='full';
  const depths=[
    ['flash','Мгновение','15–30 с','Эмоция и её сила'],
    ['flow','Осознание','2–3 мин','Эмоция, желание и действие'],
    ['full','Глубоко','5–15 мин','Ощущения, потребности, мотивы и выбор']
  ];
  function depthPicker(current='full'){
    return `<div class="dj-depth" role="group" aria-label="Глубина записи">
      ${depths.map(([id,name,time])=>`<button data-do="depth:${id}" aria-pressed="${current===id}">${name}<small>${time}</small></button>`).join('')}
      <small aria-live="polite">${depths.find(d=>d[0]===current)?.[3]||depths[2][3]}</small></div>`;
  }
  function home(){
    trail=null;offered=[];
    // Enumerate existing keys once instead of probing two drafts per entry.
    let keys;
    try{keys=new Set(Object.keys(localStorage));}catch{}
    const today=dateKey(), count=byDay(today).length;
    const prior=priorMonth(today.slice(0,7));
    const recap=indexOfDays(entries).months.includes(prior)||school?.months().includes(prior);
    const {state,image}=greeting(entries);
    const name=companionName();
    const hello=state==='return'?'Рад снова тебя видеть!':state==='bright'?'Твоя звезда уже сияет':state==='morning'?'Доброе утро!':state==='night'?'Как прошёл день?':'Я рядом';
    const recorded=indexOfDays(entries).groups;
    const week=Array.from({length:7},(_,i)=>new Date(Date.parse(today)-(6-i)*86400000).toISOString().slice(0,10));
    const stars=week.map(d=>`<i class="${recorded.has(d)?'lit':''}">${recorded.has(d)?'✦':'✧'}</i>`).join('');
    const total=week.filter(d=>recorded.has(d)).length;
    const help=button('body',guide.pending()?'✧ Продолжить · Через тело ›':'✧ Не знаю, что чувствую · Через тело ›','bs-help');
    const petLink=button('pet',(useList?image:'')+'<span>'+(name?esc(name)+' · '+hello:'✧ Дать имя спутнику')+'</span>','sp-pet');
    frame('home','Что ты чувствуешь?',`
      <div class="dj-week">${dateText(today,{day:'numeric',month:'long'})}
        ${button('sky',`<span aria-hidden="true">${stars}</span> ${total} из 7 дней с записью ›`)}
      </div>
      ${draft?`<div class="dj-resume">${button('resume',(draft.id?'Продолжить правки':'Продолжить запись')+'<small>'+dateText(draft.day,{day:'numeric',month:'long'})+' · '+questions[draft.step]+'</small>')}${button('discard','Удалить черновик')}</div>`:''}
      ${returnCard(keys)}
      ${inquiry.resume(entries,keys)}
      ${depthPicker(landingDepth)}
      ${picker(true,{petLink,image,help})}
      <div class="dj-modes">
        ${button('moment','Один момент <small>Одна эмоция</small>','dj-choice')}
        ${button('daily','День целиком <small>Несколько эмоций</small>','dj-choice')}
      </div>
      ${useList?'':'<div class="ow-foot">'+help+petLink+'</div>'}
      ${count?button('today','Записи за сегодня · '+count,'dj-outline'):''}
      <section class="cx-library">
      <h3>Мой путь</h3>
      ${journey.link()}
      ${gratitude.link()}
      ${seals.link()}
      <h3>Исследовать себя</h3>
      ${practiceMenu()}
      ${school?.link()||''}
      ${insightLink()}
      ${letterLink()}
      ${recap?button('month:'+prior,'Итоги · '+dateText(prior+'-01',{month:'long',year:'numeric'}),'dj-outline'):''}
      ${button('sky','✧　Моя Вселенная　→','dj-outline')}
      ${own()?button('reminder','Вечернее напоминание…','dj-outline'):''}
      ${button('archive','Приватность и резервная копия','dj-outline')}
      <details class="dj-name"><summary>${esc(companionName())||'Дать имя спутнику'}</summary>
        <input maxlength="24" aria-label="Имя спутника" placeholder="Имя спутника" value="${esc(companionName())}">
        ${button('name','Сохранить','dj-quiet')}</details>
      <p class="dj-hint">Записи хранятся только на этом устройстве. При очистке данных приложения они могут исчезнуть.</p></section>`);
    if(storageWarning)status('Автосохранение на устройстве недоступно.');
    updateSwitch();
  }
  function updateSwitch(){
    const b=box?.querySelector('[data-do=reminder]');
    if(!b)return;
    b.disabled=reminder===null;
    b.textContent='Напоминание в 21:00 МСК · '+(reminder===null?'…':reminder==='error'?'повторить':reminder?'вкл':'выкл');
  }
  async function preference(change=false){
    const enabled=!reminder;
    reminder=null; updateSwitch();
    try{
      const r=await fetch('data/'+effectiveUid+'/diary-reminder',change?
        {method:'POST',headers:telegramHeaders({'Content-Type':'application/json'}),body:JSON.stringify({enabled})}:
        {headers:telegramHeaders(),cache:'no-store'});
      if(!r.ok)throw Error();
      reminder=(await r.json()).enabled===true;
    }catch{reminder='error';}
    updateSwitch();
  }
  function begin(mode,quick=false,depth=landingDepth){
    quickPick=quick;
    draft={mode,depth,startedAt:Date.now(),day:dateKey(),emotions:[],step:0};
    selected=null;focusTone=null;
  }
  function start(mode){
    begin(mode);step(0);
  }
  const questions=['Эмоция','Желание','Действие'];
  function scale(field,label,source=draft){
    return `<fieldset><legend>${label}</legend><div class="dj-scale">${Array.from({length:10},(_,i)=>button('rate:'+field+':'+(i+1),i+1,source[field]===i+1?'on':'')).join('')}</div></fieldset>`;
  }
  const field=(name,label,placeholder='')=>`<label>${label}<textarea data-field="${name}" maxlength="600" rows="2" placeholder="${placeholder}">${esc(draft[name])}</textarea></label>`;
  function emotion(e){return palette[e.id];}
  let useList=false, focusTone=null;
  const viewKey=()=>key()+':emotion-view';
  function rating(e){
    return focusTone===null?e.power:e.ratings?.[focusTone];
  }
  function setPower(e,n){
    if(focusTone===null){
      e.base=n;
    }else{
      e.ratings ||= {};
      if(n)e.ratings[focusTone]=n;
      else delete e.ratings[focusTone];
    }
    e.power=e.base||Math.max(0,...Object.values(e.ratings||{}))||undefined;
  }
  const ratingName=e=>emotion(e)[focusTone===null?0:focusTone+2];
  const point=(angle,r=37)=>[50+r*Math.sin(angle*Math.PI/180),50-r*Math.cos(angle*Math.PI/180)];
  const marks=Array.from({length:120},(_,i)=>{
    const [x,y]=point(3*i,31),[u,v]=point(3*i,i%10?32:33.5);
    return `<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${u.toFixed(2)} ${v.toFixed(2)}"/>`;
  }).join('');
  const skyDial=`<svg class="ow-lines" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#f8d598" stroke-width=".18">
    <g opacity=".52"><circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="36"/>
    <circle cx="50" cy="50" r="30" stroke-dasharray=".3 1.2"/>${marks}</g>
    <g opacity=".26">${[0,60,120].map(a=>`<ellipse cx="50" cy="50" rx="20" ry="37" transform="rotate(${a} 50 50)"/>`).join('')}</g></svg>`;
  const sparks=Array.from({length:14},(_,i)=>`<i style="--angle:${i*137}deg;--wait:-${i*.53}s;--reach:${5+i%5*2.4}%"></i>`).join('');
  function orbitalNode(label,color,i,action,value,on,angle){
    const [x,y]=point(angle,37.5);
    return `<button type="button" class="ow-node" aria-current="${action==='tone:'+focusTone}" data-do="${action}" aria-pressed="${on}" style="left:${x}%;top:${y}%;--orb:${color};--delay:${i*.045}s">
      <span class="ow-globe">${on?'<b>'+(value||'✓')+'</b>':''}</span><span class="ow-label">${label}</span></button>`;
  }
  function dial(e){
    const level=rating(e);
    return `<div class="ow-dial" role="slider" tabindex="0" aria-label="Сила · ${ratingName(e)}" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${level||1}" aria-valuetext="${level?level+' из 10':'Не выбрано'}">
      <svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(130 50 50)" fill="none" stroke-linecap="round">
        <circle cx="50" cy="50" r="42" pathLength="360" stroke="#fff3cf66" stroke-width="1.1" stroke-dasharray="280 360"/>
        <circle class="ow-arc" cx="50" cy="50" r="42" pathLength="360" stroke="#ffdc88" stroke-width="2"/></g>
        ${Array.from({length:10},(_,i)=>{const [x,y]=point(-140+i*280/9,42);return `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff1cd"/>`;}).join('')}</svg>
      <div class="ow-dust">${sparks}</div><span class="ow-globe"></span>
      <span class="ow-num"></span><span class="ow-hand"></span><small>1　10</small></div>`;
  }
  function picker(deep,landing){
    const flash=!landing&&draft.depth==='flash';
    const rows=landing?[]:draft.emotions;
    const e=rows.find(x=>x.id===selected);
    const controls=`<div class="ow-switch">${button('view:orbit','Колесо',useList?'':'active')}${button('view:list','Список',useList?'active':'')}</div>`;
    if(useList)return controls+(landing?'<div class="dj-heaven sp-home">'+landing.petLink+landing.help+'</div>':'')+wheel(rows)+(landing?'':detail());
    let content,footer='';
    if(!e){
      content=palette.slice(0,6).map(([name,color],i)=>{
        const row=rows.find(x=>x.id===i);
        return orbitalNode(name,color,i,'pick:'+i,row?.power,!!row,i*60);
      }).join('');
      const calm=rows.find(x=>x.id===6);
      content+=button('pick:6',(landing?.image||companion('still','#fff9ec',6,dates(entries).length))+'<span>Покой'+(calm?' · '+(calm.power||'✓'):'')+'</span>','ow-peace');
      footer=landing?'':deep?'Выбери одну эмоцию или покой':'Можно отметить несколько эмоций';
    }else{
      const [name,color,...tones]=emotion(e);
      const angles={1:[0],3:[0,77,-77],4:[-42,42,132,-132],5:[0,68,130,-130,-68]}[tones.length];
      content=(flash?[]:tones).map((t,i)=>orbitalNode(t,color,i,'tone:'+i,e.ratings?.[i],e.tones.includes(i),angles[i])).join('')+dial(e)+forEmotion(e);
      footer=`<div class="ow-level">${button('adjust:-1','−')}${button('base',ratingName(e)+'<small>'+(focusTone===null?'Общая сила':'К общей силе · '+name)+'</small>')}${button('adjust:1','+')}</div>
        <div>Веди ручку по дуге или нажми на деление</div>${flash?'':observerLink(e)}`;
    }
    const definition=e&&focusTone!==null?school?.meaning?.(e.id,focusTone):'';
    return controls+`<section class="ow-panel${e?' ow-zoom':''}" style="--orb:${e?emotion(e)[1]:'#ffda84'}">
      <div class="ow-space">${skyDial}${content}</div>${landing?'':'<div class="ow-foot">'+footer+'</div>'}</section>`+
      (e?`<div class="ow-actions">${button('orbit',deep?'Все эмоции':'К выбору эмоций')}${button('drop','Убрать · '+emotion(e)[0])}</div>
      ${e.tones.length?'<small class="ow-total">Общая сила · '+(e.power||'–')+'/10'+(e.base?' · задана вручную':' · по самому сильному оттенку')+'</small>':''}
      ${definition?'<p class="ow-meaning">'+definition+'</p>':''}
      ${!flash&&school?'<details class="es-help"><summary>Как различить оттенки?</summary>'+school.glossary(e.id)+'</details>':''}`:'');
  }
  function drawDial(e){
    const ring=box.querySelector('.ow-dial');
    if(!ring)return;
    const n=rating(e),arc=((n||1)-1)*280/9;
    cosmos.illuminate(e.id,n);
    const friend=ring.parentElement.querySelector('.dj-friend');
    if(friend){
      friend.style.setProperty('--warmth',.45+(n||4)*.05);
      friend.style.setProperty('--lift',(-2-(n||4)*.45)+'px');
    }
    ring.style.setProperty('--turn',(arc-140)+'deg');
    ring.style.setProperty('--scale',(42+(n||0)*2.15)/64);
    ring.style.setProperty('--speed',(9-(n||0)*.6)+'s');
    ring.querySelector('.ow-arc').setAttribute('stroke-dasharray',arc+' 360');
    ring.querySelector('.ow-num').textContent=n||'–';
    ring.setAttribute('aria-valuenow',n||1);
    ring.setAttribute('aria-valuetext',n?n+' из 10':'Не выбрано');
    const total=box.querySelector('.ow-total');
    if(total)total.textContent='Общая сила · '+(e.power||'–')+'/10'+(e.base?' · задана вручную':' · по самому сильному оттенку');
    if(focusTone!==null)box.querySelector('[data-do="tone:'+focusTone+'"] b').textContent=n||'✓';
  }
  function adjust(e,n){
    if(n===rating(e))return;
    setPower(e,n);drawDial(e);status('');checkpoint();
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&tg?.isVersionAtLeast?.('6.1')){
      try{tg.HapticFeedback?.selectionChanged?.();}catch{}
    }
  }
  function bindOrbit(){
    box.querySelectorAll('.ow-switch button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')));
    const ring=box.querySelector('.ow-dial');
    if(!ring)return;
    const e=draft.emotions.find(x=>x.id===selected);
    drawDial(e);
    const title=ratingName(e);
    for(const [key,label] of [['adjust:-1','Уменьшить'],['adjust:1','Увеличить']]){
      box.querySelector('[data-do="'+key+'"]').ariaLabel=label+' · '+title;
    }
    let drag=null,r;
    function seek(ev){
      const dx=ev.clientX-r.left-r.width/2,dy=ev.clientY-r.top-r.height/2;
      if(Math.hypot(dx,dy)<r.width*.23)return;
      const angle=Math.atan2(dx,-dy)*180/Math.PI;
      if(Math.abs(angle)>154)return;
      const n=Math.min(10,Math.max(1,1+Math.round((angle+140)*9/280)));
      if(drag!==null && Math.abs((rating(e)||n)-n)>6 && ev.type==='pointermove')return;
      adjust(e,n);
    }
    ring.onpointerdown=ev=>{
      if(drag!==null||ev.button!==0)return;
      drag=ev.pointerId;r=ring.getBoundingClientRect();ring.setPointerCapture(drag);seek(ev);
    };
    ring.onpointermove=ev=>{if(ev.pointerId===drag)seek(ev);};
    ring.onlostpointercapture=()=>{drag=null;};
    ring.onkeydown=ev=>{
      const n=rating(e)||0;
      const next={ArrowRight:n+1,ArrowUp:n+1,ArrowLeft:n-1,ArrowDown:n-1,Home:1,End:10}[ev.key];
      if(next===undefined)return;
      ev.preventDefault();adjust(e,Math.min(10,Math.max(1,next)));
    };
  }
  function wheel(rows){
    return '<div class="dj-palette">'+palette.map(([name,color],i)=>{
      const e=rows.find(x=>x.id===i);
      return button('pick:'+i,`<i style="--tone:${color}"></i>${name}${e?' · '+(e.power||'✓'):''}`,selected===i?'on':e?'chosen':'');
    }).join('')+'</div>';
  }
  function detail(){
    const e=draft.emotions.find(x=>x.id===selected);
    if(!e)return '';
    const [name,color,...tones]=emotion(e);
    if(draft.depth==='flash')return `<section class="dj-card" style="--tone:${color}">${scale('power',name+' · сила',e)}${button('drop','Убрать эмоцию','dj-quiet')}</section>`;
    return `<section class="dj-card" style="--tone:${color}"><div class="sp-focus">${forEmotion(e)}<h3>${name}<small>${rating(e)?rating(e)+' / 10':'Выбери силу'}</small></h3></div><div class="dj-chips">${tones.map((t,i)=>button('tone:'+i,t+(e.ratings?.[i]?' · '+e.ratings[i]:''),e.tones.includes(i)?'on':'')).join('')}</div>
      ${school?'<details class="es-help"><summary>Как различить оттенки?</summary>'+school.glossary(e.id)+'</details>':''}
      ${focusTone===null?'':button('base','К общей силе · '+name,'dj-quiet')}${scale('power',ratingName(e)+' · сила',{power:rating(e)})}${observerLink(e)}${button('drop','Убрать эмоцию','dj-quiet')}</section>`;
  }
  // Atlas §4.3.2, §5.1.1–2. The pause length is a UI choice.
  // Atlas §5.1. The session stays transient until an explicit save from an entry.
  // Atlas §§4.4.3 and 5.7. The standalone session is never written to storage.
  let practice;
  const heartFields=[
    ['thought','Мысль','Как ты объясняешь себе эту ситуацию?','Например, «Мне легко согласиться»'],
    ['body','Ощущение','Что ты замечаешь в теле, когда произносишь эти слова?','Например, «Сжимаются плечи»'],
    ['heart','Отклик','Если бы это ощущение могло говорить, о каком чувстве или потребности оно бы рассказало?','Можно пока не знать']
  ];
  const grounding=[
    ['Почувствуй опору','Устройся удобно. Заметь, где стопы касаются пола или тело опирается на сиденье.'],
    ['Представь тепло Земли','Представь, как от основания позвоночника вверх по костям поднимается тёплый свет Земли. Побудь с этим образом столько, сколько хочется.'],
    ['Вернись в комнату','Оглянись. Заметь один цвет, один звук и снова почувствуй опору под собой. Что изменилось?']
  ];
  // Atlas §4.3.2, §4.4.1, §4.4.3 and §10.15. No automatic interpretation.
  const facets=[
    ['firstThought','Первая мысль','Как ты объяснил себе происходящее?','В тот момент мне показалось…'],
    ['innerFeeling','Чувство','Если немного подождать, какое чувство остаётся?','Можно пока не знать'],
    ['ownChoice','Мой выбор','С учётом того, что тебе важно, как хочется поступить теперь?','Можно оставить всё как есть']
  ];
  function observation(){
    const facts=[['Событие',draft.note],['Тело',draft.body],['Первый порыв',draft.impulse],['Желание',draft.wish],['Мне важно',needText(draft)]];
    const known=facts.filter(([,v])=>v?.trim());
    return `<details class="iq-history dw-observe" ${facets.some(([key])=>draft[key])?'open':''}>
      <summary>Взгляд Наблюдателя</summary>
      <p>Вспомни один эпизод. Что ты заметил бы со стороны, без оценки?</p>
      ${known.length?'<div class="nd-path">'+known.map(([label,value])=>'<div><small>'+label+'</small>'+esc(value)+'</div>').join('')+'</div>':''}
      ${field(facets[0][0],facets[0][2],facets[0][3])}
      <p>Если прислушаться к телу, что в нём сейчас? Совпадает ли это с первой мыслью?</p>
      ${facets.slice(1).map(([k,,q,h])=>field(k,q,h)).join('')}
    </details>`;
  }
  const experiments=[
    ['Пауза перед ответом','Когда хочется сразу отреагировать','#ffb790',
     'Вспомни недавний разговор. Какие слова прозвучали? Попробуй повторить их без своих объяснений.',
     'Заметь первый порыв. Если тебе удобно, сделай паузу и почувствуй, где в теле отзываются эти слова.',
     'Как бы ты ответил сейчас? Можно выбрать молчание или вернуться к разговору позже.'],
    ['Два мотива','Когда трудно понять своё желание','#acbcff',
     'Выбери одно сегодняшнее действие. Например, ты согласился помочь знакомому.',
     'Представь два возможных мотива. Может быть, хотелось поддержать человека или было трудно отказать. Какие мотивы были у тебя?',
     'Что бы ты выбрал, если бы никто не оценивал твой поступок? Обрати внимание, изменился ли ответ.'],
    ['Обыкновенная радость','Когда хочется заметить хорошее','#ffdb82',
     'Выбери что-то привычное, что тебе сейчас доступно. Например, тепло чашки, знакомый звук или свет в окне.',
     'Побудь с этим ощущением. Что в нём ты обычно пропускаешь?',
     'Как тебе сейчас? Если появилась благодарность, попробуй назвать, за что именно. Любой отклик подходит.'],
    ['Услышать себя','Когда мысли и ощущения расходятся','#88e1d2',
     'Вспомни небольшое решение, которое ты обдумываешь. Скажи про себя, почему этот вариант кажется подходящим.',
     'Прислушайся к ощущениям. Что меняется, когда ты представляешь, что решение уже принято?',
     'Что в этом решении для тебя важно? Чему ещё хочется дать место перед выбором?']
  ];
  let walkIndex=0,walkStep=0,walkY=0;
  function library(){
    frame('dwLibrary','Что сейчас ближе?',`<section class="pr-menu dw-library">
      ${experiments.map(([name,when,color],j)=>button('walk:'+j,`<i class="es-gem" style="--tone:${color}"></i><span>${name}<small>${when}</small></span>›`)).join('')}
    </section><p class="dj-hint">В каждой практике три шага. Можно остановиться в любой момент.</p>`,'Практики на каждый день');
  }
  function walk(n){
    walkStep=n;
    const [name,,color,...steps]=experiments[walkIndex];
    frame('dwWalk',name,`<section class="dw-journey" style="--light:${color}">
      <div aria-hidden="true">${steps.map((_,i)=>'<i class="'+(i<=n?'lit':'')+'"></i>').join('')}</div>
      <h3>${['Заметь','Прислушайся','Выбери'][n]}</h3><p>${steps[n]}</p></section>
      ${n<2?button('walkNext','Дальше','dj-gold'):button('walkFinish','Завершить','dj-gold')+
        (draft?'<p class="dj-hint">Твоя незавершённая запись на месте.</p>'+button('resume','Продолжить запись','dj-outline'):button('walkNote','Записать отклик','dj-outline'))}
      ${button('walkList','К списку практик','dj-quiet')}`,'Практика · '+(n+1)+' / 3');
  }
  function finishWalk(){home();box.scrollTop=walkY;}
  function practiceMenu(){
    return `<section class="dj-heaven pr-menu"><h3>Практики осознанности</h3>
      ${[['light','Эмоция → Свет','Практика Наблюдателя · 5 шагов','#ffd587'],
         ['heart','К Духовному сердцу','Сопоставить мысль и ощущение','#ff9da3'],
         ['ground','Заземление','Почувствовать опору','#83dfc4']].map(([id,title,hint,color])=>
         button(id,`<i class="es-gem" style="--tone:${color}"></i><span>${title}<small>${hint}</small></span>›`)).join('')}
      ${button('dwOpen','<i class="es-gem" style="--tone:#beafff"></i><span>Практики на каждый день<small>Четыре ситуации · по три шага</small></span>›')}
    </section>`;
  }
  function heartSummary(data){
    if(!data)return '';
    return '<div class="pr-summary"><b>К Духовному сердцу</b>'+heartFields.map(([k,label])=>
      data[k]?.trim()?'<p><small>'+label+'</small><br>'+esc(data[k])+'</p>':'').join('')+'</div>';
  }
  function earth(step){
    return `<svg class="pr-earth" viewBox="0 0 300 192" aria-hidden="true">
      <defs>
        <radialGradient id="pr-land" cx=".5" cy="0" r=".55"><stop stop-color="#a6f5d9"/><stop offset=".24" stop-color="#297c76"/><stop offset="1" stop-color="#091a33"/></radialGradient>
        <radialGradient id="pr-halo"><stop stop-color="#ffefa2"/><stop offset="1" stop-color="#e7a65c" stop-opacity="0"/></radialGradient>
      </defs>
      <g fill="none" stroke="#ffdfa4" stroke-opacity=".4"><circle cx="150" cy="122" r="104"/><circle cx="150" cy="122" r="97" stroke-dasharray="1 5"/>
      <ellipse cx="150" cy="122" rx="135" ry="26" transform="rotate(-19 150 122)"/></g>
      <circle cx="150" cy="481" r="350" fill="url(#pr-land)" stroke="#acffe4"/>
      <ellipse cx="150" cy="132" rx="94" ry="9" fill="url(#pr-halo)"/>
      <g class="pr-rise" style="--lift:${[0,-70,-25][step]}px">
        <circle cx="150" cy="120" r="46" fill="url(#pr-halo)"/>
        <circle cx="150" cy="120" r="9" fill="#fff9cc"/>
        ${Array.from({length:18},(_,i)=>`<circle cx="${150+Math.sin(i*2.4)*i*2}" cy="${126+i*3}" r="${2-i/12}" fill="#fff0ac"/>`).join('')}
      </g></svg>`;
  }
  function practiceStep(n){
    const s=practice;
    s.n=n;
    const exit=button('prExit',s.entry?'Вернуться без сохранения':'В дневник','dj-quiet');
    if(s.kind==='ground'){
      const [title,hint]=grounding[n];
      return frame('practice',title,`<div class="dj-heaven pr-scene">${earth(n)}<p>${hint}</p></div>
        ${button(n===2?'prExit':'prNext',['К визуализации','Вернуться к ощущениям','Завершить'][n],'dj-gold')}
        ${n===2?'':exit}`,'Заземление · '+(n+1)+' / 3');
    }
    const [k,label,question,example]=heartFields[n];
    const hasText=()=>heartFields.some(([key])=>s.data[key]?.trim());
    const inputs=n===2?heartSummary({...s.data,heart:null}):'';
    frame('practice',['Мои мысли','Отклик тела','Вопрос к сердцу'][n],`
      <div class="dj-heaven pr-scene">${companion('still','#ffac92',4,dates(entries).length)}<p>${question}</p></div>
      ${n===2&&(s.data.thought?.trim()||s.data.body?.trim())?inputs:''}
      ${n===1&&s.data.thought?.trim()?'<blockquote>'+esc(s.data.thought)+'</blockquote>':''}
      <label>${label} · по желанию<textarea id="pr-answer" maxlength="500" placeholder="${example}">${esc(s.data[k])}</textarea></label>
      <p class="dj-hint">${s.entry?'В конце можно добавить ответы к записи.':'Ответы исчезнут при выходе. Чтобы сохранить ответы, сначала выбери эмоцию в дневнике и открой практику под ней.'}</p>
      ${n<2?button('prNext',n?'К вопросу сердца':'Прислушаться к телу','dj-gold'):
        s.entry?button('prSave',s.entry.observation?.heart?'Обновить ответы':'Добавить к записи','dj-gold'):button('prExit','Завершить','dj-gold')}
      ${n===2&&!s.entry?'':exit}`,'К сердцу · '+(n+1)+' / 3');
    const save=box.querySelector('[data-do=prSave]');
    if(save)save.disabled=!hasText();
    box.querySelector('#pr-answer').oninput=ev=>{
      s.data[k]=ev.target.value;
      if(save)save.disabled=!hasText();
    };
  }
  function leavePractice(){
    const {entry,scroll,kind,origin}=practice;
    practice=null;
    if(origin==='step')step(0);else if(entry)reflect(entry);else home();
    box.scrollTop=scroll;
    box.querySelector('[data-do="'+kind+'"]')?.focus({preventScroll:true});
  }
  let light;
  const signs=['Тепло','Расслабление','Дыхание ровнее','Ясность','Лёгкость','Тихая радость','Без изменений','Ощущается иначе'];
  function lightSummary(r){
    return '<p>Эмоция → Свет · '+esc([r.area,r.rounds+(r.rounds===5?' циклов':' цикла'),...r.signs].filter(Boolean).join(' · '))+'</p>';
  }
  function leaveLight(){
    const {origin,entry,scroll}=light;
    light=null;
    if(origin==='home')home();
    else if(origin==='reflect')reflect(entry);
    else step(0);
    box.scrollTop=scroll;
    box.querySelector('[data-do="light"]')?.focus({preventScroll:true});
  }
  function lightBack(){
    if(light.part===0)return leaveLight();
    showLight(light.part-1);
  }
  function showLight(n){
    const s=light;
    s.part=n;
    const area=guide.zoneName(s.zone);
    const next=label=>button('ltNext',label,'dj-gold');
    const end=button('ltExit',s.entry?'Вернуться к записи':'Вернуться в дневник','dj-quiet');
    function draw(title,content){
      frame('light',title,content+(n===5&&!s.entry?'':end),n?'Эмоция → Свет · '+n+' / 5':'Практика Наблюдателя');
    }
    const glow=words=>`<div class="dj-heaven lt-sun">${companion('still','#ffdc91',4,dates(entries).length)}<p>${words}</p></div>`;
    if(!n)return draw('Эмоция → Свет',glow('Дай себе время. Можно просто побыть здесь.')+
      '<p>Начни, когда первая волна эмоции уже стихла и ты можешь спокойно наблюдать за собой.</p><p>Дыши как удобно. Если станет некомфортно, остановись.</p>'+
      next('Мне спокойно · начать')+(s.entry?'':'<p class="dj-hint">Практика без записи. Чтобы сохранить итог, открой её при выборе эмоции.</p>'));
    if(n===1)return draw('Где это ощущается?','<p>Заметь сжатие, тепло, тяжесть или другое ощущение. Коснись этой области на карте.</p>'+
      guide.chart(s.zone,'ltZone')+next(area?area+' · продолжить':'Продолжить без отметки'));
    if(n===2)return draw('Я наблюдаю',glow('«Я есть Дух. Я замечаю эту реакцию. Я могу выбирать, как поступить».')+
      '<p>Понаблюдай за ощущением'+(area?' в отмеченной области («'+area+'»)':'')+'. Позволь ему быть таким, какое оно есть.</p>'+next('К вопросу сердца'));
    if(n===3)return draw('Духовное сердце',glow(s.deeper?'«Знакомо ли мне это ощущение? Что из моего прошлого сейчас отзывается?»':'«Какое чувство или какую мою потребность пытается защитить эта реакция?»')+
      '<p>Задай вопрос про себя. Ответ может прийти без слов. Можно продолжить и без ответа.</p>'+next('К визуализации'));
    if(n===4){draw('Дыхание и Свет',`<div class="lt-map">${guide.chart(s.zone,'',true)}</div>
      <div class="lt-steps"><p><b>Вдох.</b> Представь белый Свет, входящий через макушку. В центре груди он становится тёплым Солнцем.</p>
      <p><b>Выдох.</b> Представь, как луч Солнца проходит через точку между бровями и направляется ${area?'в отмеченную область («'+area+'»)':'к ощущению в теле'}.</p></div>
      <div class="lt-count" aria-live="polite"></div>
      ${button('ltCycle','Отметить цикл','dj-gold')}${button('ltNext','Что изменилось?','dj-outline')}`);
      return cycleState();}
    draw('Что ты замечаешь?',glow('Снова обрати внимание на тело. Любой результат подходит.')+
      '<div class="dj-chips">'+signs.map((x,i)=>button('ltMark:'+i,x,s.marks.includes(i)?'on':'')).join('')+'</div>'+
      '<div class="lt-deeper">'+button('ltDeep','Вернуться к вопросу сердца','dj-outline')+'</div>'+
      (s.entry?button('ltSave',s.entry.observation?.light?'Заменить итог в черновике':'Добавить итог к записи','dj-gold'):button('ltExit','Завершить практику','dj-gold')));
    updateMarks();
  }
  function updateMarks(){
    box.querySelector('.lt-deeper').hidden=!light.marks.includes(6);
    box.querySelectorAll('[data-do^="ltMark:"]').forEach((b,i)=>{
      const on=light.marks.includes(i);
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',String(on));
    });
  }
  function cycleState(){
    const n=light.rounds;
    box.querySelector('.lt-count').textContent='Циклы · '+n+' из 5　'+(n<3?'В своём темпе · 3–5':'Можно завершить');
    const cycle=box.querySelector('[data-do="ltCycle"]');
    const next=box.querySelector('[data-do="ltNext"]');
    cycle.hidden=n===5;
    next.hidden=n<3;
    if(n===5)next.focus();
    else if(n===3)next.scrollIntoView({block:'nearest'});
  }
  function lightAction(a,i){
    const s=light;
    if(a==='ltExit')return leaveLight();
    if(a==='ltNext')return showLight(s.part+1);
    if(a==='ltZone'){
      s.zone=s.zone===i?null:i;
      s.rounds=0;s.marks=[];s.deeper=false;
      const scroll=box.scrollTop;
      showLight(1);box.scrollTop=scroll;
      box.querySelector('[data-do="ltZone:'+i+'"]').focus({preventScroll:true});
    }
    if(a==='ltCycle'&&s.rounds<5){s.marks=[];s.rounds++;cycleState();}
    if(a==='ltMark'){
      if(s.marks.includes(i))s.marks=s.marks.filter(j=>j!==i);
      else s.marks=i===6?[6]:[...s.marks.filter(j=>j!==6),i];
      updateMarks();
    }
    if(a==='ltDeep'){s.deeper=true;s.rounds=0;s.marks=[];showLight(3);}
    if(a==='ltSave'){
      const o=s.entry.observation||={subject:emotion(s.entry)[0]};
      o.light={area:guide.zoneName(s.zone),rounds:s.rounds,signs:s.marks.map(j=>signs[j])};
      checkpoint();leaveLight();
    }
  }
  const changes=['Стало тише','Без изменений','Стало сильнее','Ощущается иначе','Пока не знаю'];
  let stopObservation,returnScroll=0;
  function observerLink(e){
    if(!e)return '';
    return '<div class="ob-tools">'+button('observe','✧　Понаблюдать · 20 с','ob-link')+
      button('light','Эмоция → Свет · 5 шагов','ob-link')+
      button('heart',(e.observation?.heart?'✓ ':'')+'К Духовному сердцу','ob-link')+
      (e.observation?button('reflect','Моё наблюдение ›','dj-quiet'):'')+'</div>';
  }
  function returnToEntry(){
    stopObservation?.();
    step(0);
    box.scrollTop=returnScroll;
    box.querySelector('[data-do="observe"]')?.focus({preventScroll:true});
  }
  function observe(e){
    returnScroll=box.scrollTop;
    const prompts=[
      'Где в теле ты замечаешь эту реакцию?',
      'Я есть Дух. Я наблюдаю эту эмоцию. Я могу выбирать, как поступить.',
      'Просто побудь рядом с этим ощущением. Можно ничего не менять.'
    ];
    frame('observe',ratingName(e),`
      <section class="ow-panel ob-night" style="--orb:${emotion(e)[1]}">
        <div class="ob-scene" aria-hidden="true">
          <svg viewBox="0 0 300 300" fill="none" stroke="#efcc8b">
            <circle cx="150" cy="150" r="134" opacity=".24"/>
            <circle cx="150" cy="150" r="126" stroke-dasharray="1 5" opacity=".68"/>
            <g class="ob-orbits">${[0,60,120].map(a=>`<ellipse transform="rotate(${a} 150 150)" cx="150" cy="150" rx="110" ry="51" opacity=".34"/>`).join('')}
            <circle cx="260" cy="150" r="3" fill="#fff4c6"/><circle cx="95" cy="55" r="2" fill="#fff4c6"/></g>
            <circle class="ob-time" transform="rotate(-90 150 150)" cx="150" cy="150" r="134" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="ow-globe"></span>${companion('still',emotion(e)[1],4,dates(entries).length)}
        </div>
        <p aria-live="polite">${prompts[0]}</p>
        <div class="ob-clock"><span role="timer">20 с</span>${button('pause','Пауза')}</div>
      </section>
      ${button('reflect','Завершить наблюдение','dj-gold')}
      ${button('back','Вернуться к записи','dj-quiet')}`,'Наблюдатель');
    const scene=box.querySelector('.ob-night');
    const timer=scene.querySelector('[role=timer]'), arc=scene.querySelector('.ob-time');
    const pause=scene.querySelector('button');
    let elapsed=0,last=performance.now(),paused=false,phase=0;
    function tick(){
      const now=performance.now();
      if(!paused&&!document.hidden)elapsed+=now-last;
      last=now;
      if(elapsed>=20000)return reflect(e,true);
      const next=elapsed<6000?0:elapsed<14000?1:2;
      if(next!==phase){
        phase=next;
        scene.querySelector('p').textContent=prompts[phase];
      }
      const seconds=Math.ceil((20000-elapsed)/1000)+' с';
      if(timer.textContent!==seconds)timer.textContent=seconds;
      arc.setAttribute('stroke-dashoffset',100-elapsed/200);
    }
    pause.onclick=()=>{
      paused=!paused;last=performance.now();
      pause.textContent=paused?'Продолжить':'Пауза';
      scene.classList.toggle('ob-paused',paused);
    };
    function visibility(){last=performance.now();}
    document.addEventListener('visibilitychange',visibility);
    const interval=setInterval(tick,100);
    stopObservation=()=>{
      clearInterval(interval);
      document.removeEventListener('visibilitychange',visibility);
      stopObservation=null;
    };
  }
  function reflect(e,complete=false){
    if(page==='step')returnScroll=box.scrollTop;
    stopObservation?.();
    if(complete){
      e.observation ||= {subject:emotion(e)[0]};
      e.observation.completed=true;
    }
    const o=e.observation;
    frame('reflect','Что ты замечаешь сейчас?',`
      <div class="bs-intro">${companion('still',emotion(e)[1],4,dates(entries).length)}<span>${esc(emotion(e)[0])}<br><small>Любой ответ подходит</small></span></div>
      <div class="dj-chips">${changes.map((c,i)=>button('change:'+i,c,o?.change===c?'on':'')).join('')}</div>
      <label>Моё наблюдение<textarea id="ob-note" maxlength="600" placeholder="Можно оставить пустым">${esc(o?.note)}</textarea></label>
      <small class="dj-sync"></small>
      ${heartSummary(o?.heart)}
      ${button('heart','К Духовному сердцу · 3 шага','dj-outline')}
      ${o?.light?lightSummary(o.light):''}
      ${button('light','Практика Наблюдателя · 5 шагов','dj-outline')}
      ${button('back','Вернуться к записи','dj-gold')}`,'Наблюдатель');
    box.querySelector('#ob-note').oninput=ev=>{
      e.observation ||= {subject:emotion(e)[0]};
      e.observation.note=ev.target.value;
      checkpoint();
    };
    checkpoint();
  }
  // Atlas §4.5 and §10.15. Examples are prompts, chosen only by the writer.
  const needs=[
    ['Физические','Безопасность','Отдых','Близость','Удовольствие'],
    ['Социальные','Поддержка','Самовыражение','Обмен опытом','Признание'],
    ['Духовные','Безусловная любовь','Служение','Жизнь по совести','Связь с Высшим Я']
  ];
  const outcomes=['Да','Отчасти','Нет','Пока не знаю'];
  const needText=r=>[...(r.needs||[]),r.personalNeed?.trim()].filter(Boolean).join(' · ');
  function needPicker(){
    const chosen=draft.needs||[];
    return `<details class="nd-picker"${needText(draft)?' open':''}>
      <summary><span>Что стоит за желанием?</span><small>Мои потребности · по желанию</small></summary>
      <p class="dj-hint">Можно отметить несколько потребностей из разных групп или написать свой ответ.</p>
      ${needs.map(([name,...items],g)=>`<fieldset><legend>${name}</legend><div class="dj-chips">
        ${items.map((text,i)=>button('need:'+g+':'+i,text,chosen.includes(text)?'on':'')).join('')}
      </div></fieldset>`).join('')}
      ${field('personalNeed','Своими словами','Мне важно…')}
    </details>`;
  }
  function outcomePicker(value){
    return `<fieldset class="nd-outcome"><legend>Удалось получить то, что было важно?</legend>
      <div class="dj-chips">${outcomes.map((s,i)=>button('outcome:'+i,s,value===s?'on':'')).join('')}</div></fieldset>`;
  }
  function pathSummary(r){
    const lines=[['Желание',r.wish],['Потребности',needText(r)],['Мотив',r.motive],
      ['Действие',r.action],['Результат',r.result],['Получилось ли',r.outcome]];
    const visible=lines.filter(([,value])=>value?.trim());
    if(!visible.length)return '';
    return `<div class="nd-path">${visible.map(([name,value])=>`<div><small>${name}</small>${esc(value)}</div>`).join('')}</div>`;
  }
  const hasPath=r=>!!(needText(r)||r.motive||r.result||r.outcome);
  const gems=['#78e7bb','#ffad86','#ffda70','#ff99b7','#86ddff','#90aaff','#d4a3ff'];
  function journeyScene(action){
    const colors=draft.emotions.map(e=>emotion(e)[1]);
    const wish=action&&draft.wish?.trim();
    const recall=!wish?'':wish.length<=46?
      `<div class="dj-intent">${esc(wish)}</div>`:
      `<details class="dj-recall"><summary>Моё желание<span> · ${esc(wish)}</span></summary><p>${esc(wish)}</p></details>`;
    const context=draft.emotions.map(e=>emotion(e)[0]).join(' · ');
    const route=action?'M12 67 Q86 -1 180 46 T348 18':'M12 56 Q80 19 180 45 T348 37';
    return `<div class="dj-trail" aria-hidden="true">
      <svg viewBox="0 0 360 92" fill="none">
        <defs>
          <linearGradient id="trailLight">
            <stop stop-color="${colors[0]||'#b6eeff'}"/><stop offset=".52" stop-color="#fff6d5"/>
            <stop offset="1" stop-color="${action?'#ffa79b':'#ffe499'}"/>
          </linearGradient>
          <radialGradient id="trailPearl" cx=".32" cy=".22" r=".8">
            <stop stop-color="white"/><stop offset=".55" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#0d113f" stop-opacity=".85"/>
          </radialGradient>
          <path id="trailCurve" d="${route}"/>
        </defs>
        <g stroke="url(#trailLight)">
          <use href="#trailCurve" opacity=".85"/>
          <use href="#trailCurve" transform="translate(0 5)" opacity=".48" stroke-dasharray="1 4"/>
          <ellipse cx="180" cy="46" rx="149" ry="29" transform="rotate(${action?-10:5} 180 46)" opacity=".38"/>
          <ellipse cx="180" cy="46" rx="116" ry="38" opacity=".27"/>
        </g>
        ${(action?[[46,44],[94,29],[267,60],[315,43]]:[[45,42],[78,35],[111,34],[180,84],[248,56],[281,55],[314,47]]).map(([x,y],j)=>
          `<g transform="translate(${x} ${y})" style="color:${action?colors[j]||'#ffcf92':gems[j]}">
            <g class="dj-pearl"><circle r="6" fill="currentColor"/><circle r="6" fill="url(#trailPearl)" stroke="currentColor" stroke-width=".7"/></g>
          </g>`).join('')}
        <path transform="translate(${action?'337 28':'26 49'})" fill="#fffad2" style="filter:drop-shadow(0 0 5px #ffe291)" d="M0 -17L2 -2L12 0L2 2L0 17L-2 2L-12 0L-2 -2Z"/>
      </svg>
      ${companion(action?'day':'listen',action?'#ffa98a':'#ffdf92')}
    </div>
    ${context?`<div class="dj-context">${esc(context)}</div>`:''}
    ${recall}`;
  }
  function starScale(name,label){
    return `<fieldset class="dj-meter" data-meter="${name}"><legend>${label}</legend>
      <div>${Array.from({length:10},(_,j)=>button('rate:'+name+':'+(j+1),'<i aria-hidden="true"></i>'+(j+1))).join('')}</div>
    </fieldset>`;
  }
  // Keep the focused control, scroll position and companion animation alive.
  function refreshJourney(){
    box.querySelectorAll('.dj-meter').forEach(meter=>{
      const value=draft[meter.dataset.meter];
      meter.querySelectorAll('button').forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(value===j+1));
        b.classList.toggle('lit',j<value);
      });
    });
    box.querySelectorAll('.dj-spheres button').forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(j===draft.sphere));
    });
    const scene=box.querySelector('.dj-trail');
    if(!scene)return;
    const intensity=draft.step===1?draft.desire:draft.extent;
    scene.style.setProperty('--glow',.35+(intensity||0)*.06);
    if(draft.step===1){
      scene.style.setProperty('--light',gems[draft.sphere]||'#ffcf72');
      scene.querySelectorAll('.dj-pearl').forEach((p,j)=>p.classList.toggle('chosen',draft.sphere===j));
    }
  }
  function step(n){
    draft.step=n;
    const deep=draft.mode==='moment';
    if(!n&&!draft.emotions.some(e=>e.id===selected))focusTone=null;
    const flash=draft.depth==='flash',flow=draft.depth==='flow';
    const [title,body]=n===0?[deep?'Какая эмоция запомнилась?':'Какие эмоции были сегодня?',
      flash?picker(deep):`${!flow?'<details class="es-help"><summary>Ощущения и первый порыв</summary>'+field('body','Ощущения')+field('impulse','Первый порыв')+'</details>':''}${picker(deep)}
       ${field('note',deep?'Что произошло?':'Что особенно запомнилось?','По желанию')}`]:
      n===1?[deep?'Чего хотелось в тот момент?':'Чего тебе хотелось сегодня?',
        flow?field('wish','Моё желание','Чего мне хотелось?')+starScale('desire','Насколько сильно хотелось?')+starScale('fulfilled','Насколько желание осуществилось?'):
        `${field('wish','Моё желание','Например, побыть в тишине')}
        ${needPicker()}
        <fieldset><legend>К какой сфере относится желание?</legend><div class="dj-chips dj-spheres">${spheres.map((s,i)=>button('sphere:'+i,'<i aria-hidden="true" style="color:'+gems[i]+'"></i>'+s)).join('')}</div></fieldset>
        ${starScale('desire','Насколько сильно хотелось?')}${starScale('fulfilled','Насколько желание осуществилось?')}
        ${field('influence','Что на это повлияло?','По желанию')}`]:
      [deep?'Что ты сделал в ответ?':'Что ты сегодня сделал?',
       flow?field('action','Как ты поступил?','Можно описать и решение не действовать')+starScale('extent','Насколько удалось сделать задуманное?'):
       `${needText(draft)?'<div class="nd-note"><small>Мне важно</small>'+esc(needText(draft))+'</div>':''}
       ${field('plan','Что хотелось сделать?','Мне хотелось…')}
       <div class="nd-motive">${field('motive','Что тобой двигало?','В тот момент я хотел…')}</div>
       ${field('action','Как ты поступил?','Можно описать и решение не действовать')}
       ${starScale('extent','Насколько удалось сделать задуманное?')}
       ${field('result','Что изменилось после этого?','Можно вернуться к этому позже')}
       ${outcomePicker(draft.outcome)}
       ${observation()}
       ${field('insight','Что ты заметил в себе?','По желанию')}`];
    frame('step',title,`${n===0?depthPicker(draft.depth):flow?button('depth:full','Перейти к глубокому исследованию','dj-quiet'):''}
      <div class="dj-progress" ${flash?'style="display:none"':''}>${questions.map((q,i)=>'<span class="'+(i<=n?'on':'')+'">'+q+'</span>').join('')}</div>
      ${!n&&!flash?bridgeHint(draft.context):''}
      ${n?journeyScene(n===2):''}
      ${n?'<div class="dj-journey">'+body+'</div>':body}
      <div class="dj-savebar">
        <small class="dj-sync"></small><div role="status"></div>
        <div>${button(n===2?'next':'quick',draft.id?'Сохранить изменения':n===2?'Зажечь звезду':'Сохранить сейчас','dj-gold')}
        ${!flash&&n<2?button('next',questions[n+1]+' →','dj-outline'):''}</div>
      </div>
      ${n&&!flow&&!draft.id?button('skip',n===1?'Пропустить желание':'Сохранить без действия','dj-quiet'):''}
      ${draft.id?button('cancelEdit','Отменить правки','dj-quiet'):''}`,
      (draft.day!==dateKey()?dateText(draft.day,{day:'numeric',month:'long'}):deep?'Один момент':'День целиком')+(flash?' · Мгновение':' · '+(n+1)+' / 3'));
    if(n===0)bindOrbit();else refreshJourney();
    checkpoint();
  }
  let finishBirth=null;
  function birth(row,complete){
    const sheet=box.querySelector('.dj-sheet');
    const scene=document.createElement('section');
    scene.className='dj-nova';
    scene.setAttribute('aria-label','Запись сохранена. Рождение звезды');
    const colors=row.emotions.map(e=>emotion(e)[1]);
    if(!colors.length)colors.push('#ffdfa8');
    const streams=[...colors];
    if(row.wish||row.desire)streams.push('#ffd77c');
    if(row.action||row.extent)streams.push('#ffa99e');
    const ribbons=streams.map((color,i)=>{
      const angle=360*i/streams.length-28;
      return `<g transform="rotate(${angle} 180 180)" stroke="${color}" style="--lag:${.42+.38*i/streams.length}s">
        <path stroke-width="11" stroke-opacity=".17" pathLength="1" d="M-35 115C95 -42 284 102 180 180"/>
        <path stroke-width="2.4" pathLength="1" d="M-35 115C95 -42 284 102 180 180"/>
        <path stroke-width="1" pathLength="1" d="M-24 80C91 -32 311 125 180 180"/>
        <path stroke-width="1.3" pathLength="1" d="M-30 155C64 -20 269 86 180 180"/>
      </g>`;
    }).join('');
    const sky=Array.from({length:66},(_,j)=>
      `<circle cx="${(j*137)%359}" cy="${(j*j*19+47*j)%359}" r="${j%5?.7:1.5}" fill="${colors[j%colors.length]}"/>`).join('');
    scene.innerHTML=`<div class="nv-space" aria-hidden="true" style="--a:${colors[0]};--b:${colors.at(-1)}">
      <svg class="nv-sky" viewBox="0 0 360 360" fill="none">
        ${sky}
        <g class="nv-map" stroke="#ffe2af" stroke-width=".8">
          <path opacity=".55" d="M15 98L66 64 118 81 180 52 213 81 286 42 338 69M213 81L259 113 286 42"/>
          ${[[66,64],[118,81],[213,81],[286,42],[259,113]].map(([x,y])=>`<path transform="translate(${x} ${y})" fill="#fff4da" d="M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z"/>`).join('')}
        </g>
        <g class="nv-arcs" stroke-linecap="round">${ribbons}</g>
      </svg>
      <div class="nv-guide">${companion('reward',colors[0],9)}</div>
      <div class="nv-burst"></div>
      ${star(day)}
    </div>
    <div class="nv-words"><small>${dateText(day)}</small><p>Сегодня ты стал немного ближе к себе</p></div>
    ${button('skipBirth','Пропустить','nv-skip')}`;
    box.append(scene);
    sheet.inert=true;
    box.classList.add('dj-creating');
    const control=scene.querySelector('button');
    control.focus({preventScroll:true});
    const pulse=setTimeout(()=>{
      if(box.open&&!document.hidden&&!reduced.matches){
        try{tg?.HapticFeedback?.impactOccurred?.('light');}catch{}
      }
    },1580);
    // Leave the final frame up until the reader chooses to move on.
    scene.querySelector('.nv-words').addEventListener('animationend',()=>{
      control.textContent='Продолжить';
      control.classList.add('nv-ready');
    },{once:true});
    finishBirth=(show=true)=>{
      clearTimeout(pulse);
      finishBirth=null;
      scene.remove();
      sheet.inert=false;
      box.classList.remove('dj-creating');
      if(show&&box.open)complete();
    };
  }

  function save(celebrate=false){
    const editing=draft.id!=null;
    const row={...draft,id:draft.id??Date.now()};
    try{
      const all=read();
      if(editing){
        const index=all.findIndex(r=>r.id===row.id);
        if(index<0)return status('Запись уже удалена. Обнови дневник.');
        if((all[index].editedAt||0)!==(row.editedAt||0))return status('Запись уже изменена. Отмени правки и открой её заново.');
        row.editedAt=Date.now();
        row.inquiry=all[index].inquiry;
        row.review=all[index].review;
        all[index]=row;
      }else all.push(row);
      write(all);entries=all;
    }catch{checkpoint();return status('Не удалось сохранить. Проверь свободное место. Черновик пока здесь.');}
    discard();
    day=row.day;month=day.slice(0,7);
    if(editing){showDay(row.id);return;}
    if(celebrate&&!reduced.matches)return birth(row,()=>saved(row,true));
    saved(row);
    if(!reduced.matches){
      try{tg?.HapticFeedback?.impactOccurred?.('light');}catch{}
    }
  }
  function saved(row,celebrated=false){
    const total=dates(entries).length;
    const award=awards.find(([n])=>total===n && byDay(day).length===1);
    frame('done','Звезда дня зажглась',`<div class="dj-heaven dj-birth${celebrated?' nv-landed':''}">${star(day)}${companion('reward','#ffcc70',9,total)}${dateText(day)}<small>Сегодня ты стал немного ближе к себе</small></div>
      ${award?'<h3>Новое созвездие · '+award[1]+'</h3>':''}
      ${hasPath(row)?'<details open class="iq-history"><summary>От желания к результату</summary>'+pathSummary(row)+'</details>':''}
      ${row.depth==='flash'?button('edit:'+row.id,'Дополнить эту запись','dj-outline'):''}
      ${inquiry.link(row)}
      ${reminderLink(row)}
      ${gratitude.link()}
      ${button('again',day===dateKey()?'Разобрать ещё один момент':'Новый момент за сегодня','dj-outline')}${button('sky','Моя Вселенная','dj-gold')}${button('today','Мои записи','dj-quiet')}`);
  }

  // The day's palette, desires and actions give the star its rays and inner light.
  function drawing(d){
    const cache=indexOfDays(entries).stars;
    if(cache.has(d))return cache.get(d);
    const svg=drawStar(d);
    if(cache.size>=62)cache.clear();
    cache.set(d,svg);
    return svg;
  }
  function drawStar(d){
    const rows=byDay(d);
    const colors=[...new Set(rows.flatMap(r=>r.emotions.map(e=>emotion(e)[1])))];
    if(!colors.length)colors.push('#e5cc95');
    const desire=Math.max(0,...rows.map(r=>r.desire||0));
    const action=Math.max(0,...rows.map(r=>r.extent||(r.action?1:0)));
    const powers=rows.flatMap(r=>r.emotions.map(e=>e.power||0));
    const power=powers.reduce((a,b)=>a+b,0)/(powers.length||1);
    const rays=7+Math.floor(action/2);
    // Merge the facets of each colour into one path instead of mounting
    // three DOM elements per ray on a full month's chart.
    const facets=colors.map(()=>[]);
    let highlights='';
    for(let i=0;i<rays;i++){
      const angle=i*2*Math.PI/rays,cos=Math.cos(angle),sin=Math.sin(angle);
      const point=(x,y)=>[(60+x*cos-y*sin).toFixed(2),(60+x*sin+y*cos).toFixed(2)].join(' ');
      const tip=point(0,-56+((Date.parse(d)/86400000+i*7)%15));
      facets[i%colors.length].push(`M${tip}Q${point(2,-12)} ${point(12,0)}L${point(-12,0)}Q${point(-2,-12)} ${tip}Z`);
      highlights+=`M${tip}L60 60L${point(-6,0)}Z`;
    }
    const paths=facets.map((items,i)=>`<path fill="${colors[i]}" d="${items.join('')}"/>`).join('')+
      `<path fill="white" opacity=".53" d="${highlights}"/>`;
    const halo=[54,44,34,25].map(r=>`<circle cx="60" cy="60" r="${r}" fill="${colors[0]}" opacity="${.035+power*.017}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
      ${halo}<circle cx="60" cy="60" r="46" stroke="#f4ca80" stroke-opacity=".6" fill="none" stroke-dasharray="1 5"/>
      <g transform="translate(60 60) scale(${.74+desire*.026}) rotate(${action*3}) translate(-60 -60)">${paths}</g>
      <circle cx="60" cy="60" r="${8+desire*.6}" fill="#fff6c9"/><circle cx="60" cy="60" r="6" fill="white"/></svg>`;
  }
  function star(d){return '<div class="dj-star">'+drawing(d)+'</div>';}
  // Atlas §§4.3.2, 4.5, 10.15. Counts describe entries, never inferred causes.
  const insightLink=()=>button('insights','Мои наблюдения<small>Эмоции, потребности и действия за месяц</small>','dj-choice');
  let insightOrigin,insightTab,insightScroll,insightOpen;
  const insightLabels=['Эмоции','Потребности','Действия'];
  function categories(row,tab){
    if(tab===0)return row.emotions.map(e=>emotion(e)[0]);
    if(tab===1)return [...(row.needs||[]),row.personalNeed];
    return [row.action];
  }
  function groupRows(rows,tab){
    const groups=new Map();
    for(const r of rows){
      const seen=new Set();
      for(const value of categories(r,tab)){
        const label=value?.trim().replace(/\s+/g,' ');
        if(!label)continue;
        const k=label.toLocaleLowerCase('ru');
        if(seen.has(k))continue;
        seen.add(k);
        if(!groups.has(k))groups.set(k,{label,items:[]});
        groups.get(k).items.push(r);
      }
    }
    return [...groups.values()].sort((a,b)=>b.items.length-a.items.length);
  }
  function actionCounts(items,later){
    const answers=items.map(r=>later?r.review?.outcome:r.outcome);
    const counts=outcomes.map(x=>[x,answers.filter(a=>x===a).length]).filter(([,n])=>n);
    const n=counts.reduce((sum,[,count])=>sum+count,0);
    return '<p><b>'+(later?'Позже':'Сразу')+' · '+n+' из '+items.length+'</b><br>'+
      (counts.map(([x,count])=>x+' · '+count).join('　')||'Нет оценок')+'</p>';
  }
  function insightCard({label,items},total){
    const days=dates(items).length;
    const color=insightTab===0?palette.find(p=>p[0]===label)[1]:insightTab===1?'#f6ca72':'#83e3cb';
    let detail='';
    if(insightTab===2){
      const paired=items.filter(r=>outcomes.includes(r.outcome)&&outcomes.includes(r.review?.outcome));
      const changed=paired.filter(r=>r.outcome!==r.review.outcome).length;
      detail='<b>Удалось получить то, что было важно?</b>'+actionCounts(items,false)+actionCounts(items,true);
      if(paired.length)detail+=`<p>Записей с обеими оценками · ${paired.length}<br>Оценка изменилась · ${changed} из ${paired.length}</p>`;
      else detail+='<p>Чтобы сравнить оценки, открой запись и выбери «Вернуться к моменту».</p>';
    }else{
      const moments=items.filter(r=>r.mode==='moment'&&r.emotions.length===1);
      const related=groupRows(moments,1-insightTab);
      detail=related.length?`<b>${insightTab?'Эмоции':'Потребности'} в тех же моментах</b>
        <p>${related.map(g=>esc(g.label)+' · '+g.items.length).join('<br>')}</p>`:
        '<p>Здесь появятся сочетания, когда в «Одном моменте» будут отмечены и эмоция, и потребность.</p>';
    }
    return `<details class="mi-card" style="--ink:${color}">
      <summary><span>${esc(label)}</span><small>${items.length} из ${total}</small>
        <i aria-hidden="true"><b style="width:${100*items.length/total}%"></b></i></summary>
      <section><small>Дней с отметкой · ${days}</small><hr>${detail}
        <b>Записи за месяц</b>
        ${items.map(r=>{
          const when=dateText(r.day,{day:'numeric',month:'short'})+entryTime(r);
          const mode=r.mode==='moment'?'Один момент':'День целиком';
          const marks=[r.outcome&&'Сразу · '+r.outcome,r.review?.outcome&&'Позже · '+r.review.outcome].filter(Boolean);
          const line=insightTab===2?r.motive:r.mode==='moment'?(insightTab?categories(r,0).join(', '):needText(r)):null;
          return button('source:'+Number(r.id),`<b>${when} · ${mode} ›</b>
            ${line?'<span>'+esc((insightTab===2?'Мотив · ':'')+line)+'</span>':''}
            ${r.action&&insightTab!==2?'<span>'+esc(r.action)+'</span>':''}
            ${marks.length?'<small>'+esc(marks.join('　'))+'</small>':''}`,'mi-source');
        }).join('')}</section></details>`;
  }
  // Summaries are recomputed locally from existing entries, never sent as messages.
  let letterOrigin,letterPeriod,letterReturn;
  function letterLink(){
    return button('letter','✧　Письмо месяца<small>Мои записи и год в целом</small>','dj-choice rv-card');
  }
  function letter(period){
    letterPeriod=period;
    const annual=period.length===4;
    const periods=[...new Set([...indexOfDays(entries).months,dateKey().slice(0,7),period].map(d=>d.slice(0,period.length)))].sort();
    const position=periods.indexOf(period);
    const days=dates(entries).filter(d=>d.startsWith(period));
    const rows=days.flatMap(byDay);
    const nav=(n,label)=>periods[position+n]?button('letterPeriod:'+periods[position+n],label):'<span></span>';
    const totals=palette.map(()=>new Set());
    let wishes=0,actions=0;
    for(const r of rows){
      for(const e of r.emotions)totals[e.id]?.add(r.day);
      if(r.wish?.trim())wishes++;
      if(r.action?.trim())actions++;
    }
    const names=palette.map(([name,color],i)=>({name,color,count:totals[i].size})).filter(x=>x.count).sort((x,y)=>y.count-x.count);
    const theme=names.filter(x=>x.count===names[0].count).map(x=>x.name).join(' · ');
    const chart=names.map(({name,count,color})=>`<div class="dl-stat">
      <span>${name}</span><i style="--fill:${100*count/days.length}%;--tone:${color}"></i><b>${count}</b></div>`).join('');
    const months=new Map();
    if(annual)for(const d of days){
      const m=d.slice(0,7);
      months.set(m,(months.get(m)||0)+1);
    }
    const yearGrid=annual?'<div class="dl-year">'+Array.from({length:12},(_,i)=>{
      const m=period+'-'+String(i+1).padStart(2,'0'),count=months.get(m)||0;
      const label=dateText(m+'-01',{month:'short'})+'<small>'+(count||'—')+'</small>';
      return count?button('letterPeriod:'+m,label):'<span>'+label+'</span>';
    }).join('')+'</div>':'';
    const moment=rows.slice().reverse().find(r=>r.ownChoice?.trim()||r.insight?.trim()||r.innerFeeling?.trim());
    const excerpt=moment&&[moment.ownChoice,moment.insight,moment.innerFeeling].find(v=>v?.trim());
    const title=annual?period:dateText(period+'-01',{month:'long',year:'numeric'});
    frame('letter',annual?'Год в целом':'Письмо месяца',`
      <div class="dj-month">${nav(-1,'‹')}${title}${nav(1,'›')}</div>
      <section class="dl-card">
      ${annual?'<p>Дни с записями по месяцам</p>'+yearGrid:''}
      ${!rows.length?'<p>Здесь пока тихо. Письмо появится после первой записи за этот период.</p>':`
      <h3>${annual?'Твои наблюдения за год':'На память о прожитом'}</h3>
      <p>В дневнике ${rows.length} ${pluralRecord(rows.length)}. Дней с наблюдениями — ${days.length}.</p>
      ${theme?`<p>${days.length===1?'Эмоции этого дня':'Самые частые отметки по дням'} «${theme}».</p>
      ${chart}<small>Считаем дни, когда ты отмечал эмоцию. В один день эмоций может быть несколько.</small>`:''}
      ${wishes||actions?`<p>Записей с описанием желания — ${wishes}. С описанием действия — ${actions}.</p>`:''}
      ${excerpt?'<p>Вот твои слова от '+dateText(moment.day,{day:'numeric',month:'long'})+'</p><blockquote>'+esc(excerpt)+'</blockquote>'+button('letterDay:'+moment.day,'Открыть этот день','dj-outline'):''}
      <p>${actions?'Какой поступок тебе хочется повторить?':wishes?'Какому желанию хочется дать место?':'Какой момент хочется запомнить?'}</p>
      ${annual?'':'<details><summary>Дни с записями</summary>'+days.map(d=>button('letterDay:'+d,dateText(d,{day:'numeric',month:'long'})+' · '+byDay(d).length,'dj-quiet')).join('')+'</details>'}
      `}</section>
      ${annual?'':button('letterYear','Весь '+period.slice(0,4)+' год','dj-gold')}
      ${button('letterExit','Вернуться','dj-quiet')}`,'Только на этом устройстве');
  }
  function pluralRecord(n){
    if(n%100>=11&&n%100<=14)return 'записей';
    return n%10===1?'запись':n%10>=2&&n%10<=4?'записи':'записей';
  }
  function exitLetter(){
    if(letterReturn.length)return letter(letterReturn.pop());
    if(letterOrigin.page==='sky')sky();else home();
    box.scrollTop=letterOrigin.scroll;
  }
  function insights(restoreView=false){
    const months=[...new Set([month,dateKey().slice(0,7),...indexOfDays(entries).months])].sort();
    const ix=months.indexOf(month);
    const rows=entries.filter(r=>r.day.startsWith(month)).sort((a,b)=>b.day.localeCompare(a.day)||b.id-a.id);
    const groups=groupRows(rows,insightTab);
    const filled=new Set(groups.flatMap(g=>g.items)).size;
    const hints=['Выбери эмоцию, чтобы увидеть, какие потребности ты отмечаешь вместе с ней.',
      'Выбери потребность, чтобы вспомнить, с какими эмоциями она встречалась.',
      'Сравни свои оценки сразу и позже. Вместе собраны действия с одинаковой формулировкой.'];
    const empty=['Отметь эмоцию в дневнике, чтобы увидеть её здесь.','В шаге «Желание» открой «Что стоит за желанием?» и отметь потребность.','На шаге «Действие» опиши поступок. Его результат можно оценить сразу и позже.'];
    const nav=(offset,caption)=>months[ix+offset]?button('period:'+months[ix+offset],caption):'';
    frame('insights','Мои наблюдения',`
      <div class="dj-month">${nav(-1,'‹')}${dateText(month+'-01',{month:'long',year:'numeric'})}${nav(1,'›')}</div>
      <div class="mi-tabs">${insightLabels.map((label,i)=>button('lens:'+i,label)).join('')}</div>
      <div class="dj-heaven mi-panel">
        <small>Записей · ${rows.length}　Дней · ${dates(rows).length}</small>
        ${groups.length?groups.map(g=>insightCard(g,rows.length)).join(''):'<p>'+ (rows.length?empty[insightTab]:'В этом месяце пока нет записей. Начни с одного момента или выбери другой месяц.')+'</p>'}
      </div>
      ${groups.length?'<p>'+hints[insightTab]+'</p>':''}
      ${rows.length?'<p class="dj-hint">Заполнено в '+filled+' из '+rows.length+' записей. '+(insightTab===2?'Пропущенные оценки не учитываются.':'В одной записи может быть несколько отметок. Сочетания считаются только для «Одного момента».')+'</p>':''}
      ${button('home','В дневник','dj-outline')}`,'Летопись');
    box.querySelectorAll('[data-do^="period:"]').forEach(b=>b.ariaLabel='Открыть '+dateText(b.dataset.do.slice(7)+'-01',{month:'long',year:'numeric'}));
    box.querySelectorAll('.mi-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===insightTab)));
    if(restoreView){
      box.querySelectorAll('.mi-card').forEach(d=>{d.open=insightOpen.includes(d.querySelector('summary span').textContent);});
      box.scrollTop=insightScroll;
    }
  }
  function stats(days){
    const cache=indexOfDays(entries).stats;
    if(cache.has(month))return cache.get(month);
    const rows=entries.filter(r=>r.day.startsWith(month));
    const toneSet=items=>new Set(items.flatMap(r=>r.emotions.flatMap(e=>e.tones.map(t=>palette[e.id][t+2]))));
    const tones=toneSet(rows);
    const prior=priorMonth(month);
    const before=entries.filter(r=>r.day.startsWith(prior));
    const previousTones=toneSet(before);
    const older=toneSet(entries.filter(r=>r.day.slice(0,7)<month));
    const first=[...tones].filter(t=>!older.has(t));
    const top=palette.map(([name],i)=>[name,new Set(rows.filter(r=>r.emotions.some(e=>e.id===i)).map(r=>r.day)).size])
      .filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);
    const means=[['desire','Сила желания'],['fulfilled','Исполнение желания'],['extent','Выполнение задуманного']].map(([f,label])=>{
      const v=rows.map(r=>r[f]).filter(Boolean);
      return v.length?`<p>${label} · <b>${(v.reduce((a,b)=>a+b,0)/v.length).toLocaleString('ru',{maximumFractionDigits:1})}/10</b> (${v.length})</p>`:'';
    }).join('');
    const pairs=new Map();
    for(const r of rows){
      if(!r.emotions.length||r.mode!=='moment'||!spheres[r.sphere])continue;
      const label=emotion(r.emotions[0])[0]+' → '+spheres[r.sphere];
      pairs.set(label,(pairs.get(label)||0)+1);
    }
    const pair=[...pairs].sort((a,b)=>b[1]-a[1])[0];
    const focus=spheres.map((s,i)=>[s,rows.filter(r=>r.sphere===i).length]).sort((a,b)=>b[1]-a[1])[0];
    const html=`<div class="dj-card"><h3>За месяц · дней ${days.length}</h3>${top.map(([name,n])=>`<p>${name} · ${n} из ${days.length}</p>`).join('')}
      <hr><p>Разных оттенков и состояний · <b>${tones.size}</b>${before.length?' (в прошлом месяце · '+previousTones.size+')':''}</p>
      ${first.length?'<p>Впервые в записях · '+first.map(esc).join(', ')+'</p>':''}
      ${means?'<hr><small>Среднее и число ответов</small>'+means:''}
      ${focus[1]?'<p>Частая сфера желаний · '+focus[0]+' ('+focus[1]+')</p>':''}
      ${pair&&pair[1]>=2?'<p>В «Одном моменте» повторяется сочетание эмоции и сферы желания <b>'+pair[0]+'</b> ('+pair[1]+').</p>':''}
      <em>${top.length?'В какие моменты ты замечаешь '+top[0][0].toLowerCase()+'? Что обычно происходит дальше?':'Какие ощущения запомнились тебе за этот месяц?'}</em></div>`;
    cache.set(month,html);
    return html;
  }
  // Only day keys and the camera return point live in this session.
  let trail=null,offered=[],promptIndex=0;
  const guideName=()=>esc(companionName()||'Твой спутник');
  function invitation(keys,friend){
    offered=keys;
    if(!keys.length)return '';
    // Rotate the first suggestion each Moscow day. Never rank emotions.
    const start=Math.floor(Date.parse(dateKey())/86400000)%keys.length;
    offered=keys.slice(start).concat(keys.slice(0,start));
    const label=dateText(offered[0],{day:'numeric',month:'long'})+
      (offered[0].slice(0,4)===dateKey().slice(0,4)?'':' '+offered[0].slice(0,4)+' года');
    return button('guideStart',(friend||companion('listen','#ffd38d'))+
      `<span><b>${guideName()}</b><span>Вспомним ${label}?</span></span><i aria-hidden="true">›</i>`,'cx-invite');
  }
  function startTrail(){
    if(!offered.length||page!=='sky')return;
    trail={keys:offered,at:0,level:timeLevel,year:timeYear,month,scroll:box.scrollTop,rows:entries};
    visit(0);
  }
  function visit(at){
    if(!trail?.keys[at])return;
    trail.at=at;
    day=trail.keys[at];previous='sky';
    showDay();
  }
  function leaveTrail(){
    const saved=trail;
    trail=null;
    month=saved.month;
    travel(saved.level,saved.year);
    box.scrollTop=saved.scroll;
    box.querySelector('.cx-invite')?.focus({preventScroll:true});
  }
  const moodPrompts=[
    'Что для тебя было особенно важно в момент гнева?',
    'Что ты вспоминаешь о радости того дня?',
    'Чего тебе хотелось в тот момент печали?',
    'Что могло бы дать тебе опору в тот момент страха?',
    'Что в тот день оказалось для тебя неожиданным?',
    'От чего тебе тогда хотелось отдалиться?',
    'Как ты ощущал покой в теле в тот день?'
  ];
  function guideMood(rows){
    const moods=rows.flatMap(r=>r.emotions);
    return moods.find(e=>e.id===cosmos.focusMood())||moods[0];
  }
  // Questions stay tied to this day. Never interpret the contents of a note.
  let quietGuide=false;
  function guideQuestions(rows){
    const list=[],add=(source,text)=>list.push({source,text});
    const topic=cosmos.topic();
    if(topic)add('Выбранное созвездие',topic);
    const mood=guideMood(rows);
    if(mood&&moodPrompts[mood.id])add('Отмечено · '+palette[mood.id][0],moodPrompts[mood.id]);
    if(gratitude.sealDates().includes(day))add('Практика благодарности','Что тебе хочется вспомнить о той благодарности?');
    if(rows.some(r=>r.body))add('Ощущения','Что ты замечаешь в теле, когда вспоминаешь этот момент?');
    if(rows.some(r=>r.motive))add('Мотив','Как ты сейчас понимаешь своё побуждение того дня?');
    if(rows.some(r=>r.wish&&r.action))add('Желание и выбор','Как твой выбор соотносился с тем, чего тебе хотелось?');
    if(rows.some(r=>r.emotions.some(e=>e.tones?.length)))add('Оттенки эмоций','Какой оттенок эмоции ты замечаешь сейчас?');
    if(rows.some(r=>r.wish))add('Желание','Что из того желания по-прежнему важно для тебя, если что-то осталось?');
    if(rows.some(r=>needText(r)))add('Потребность','Какое место эта потребность занимает сегодня?');
    if(rows.some(r=>r.action))add('Выбор','Что было важно для тебя в тот момент?');
    if(rows.some(r=>r.insight))add('Наблюдение','Что ты добавил бы сегодня к тому наблюдению?');
    add('Пауза','Что ты замечаешь в себе, когда возвращаешься в этот день?');
    add('Духовное сердце','Если на минуту отложить объяснения, что ты чувствуешь сейчас?');
    add('Свободный выбор','Что из этого дня хочется взять с собой?');
    return list;
  }
  function promptText(rows){
    const options=guideQuestions(rows);
    promptIndex%=options.length;
    const q=options[promptIndex];
    return '<small>'+esc(q.source)+'</small>'+esc(q.text);
  }
  function witness(rows){
    const e=guideMood(rows);
    const tone=e?palette[e.id]?.[1]:'#8eeed4';
    const face=companion(e?.id===6?'still':e?.id===1?'bright':'listen',tone,e?.power,0,e?.id??null);
    const progress=trail&&trail.keys.length<=12?(' · '+(trail.at+1)+' из '+trail.keys.length):'';
    promptIndex=0;
    return `<section class="cx-witness" style="--guide:${tone}">
      <div>${face}<div><b>${guideName()}${progress}</b>
      <p role="status" aria-live="polite" ${quietGuide?'hidden':''}>${promptText(rows)}</p></div></div>
      <div class="cx-walk"><button type="button" data-do="guideAsk" ${quietGuide?'hidden':''}>Другой вопрос</button>
      ${button('guideQuiet',quietGuide?'Вернуть вопросы':'Без вопросов')}
      ${trail?.at?button('guidePrev','‹ Назад'):''}
      ${trail?(trail.at+1<trail.keys.length?button('guideNext','Следующая звезда ›'):'')+button('guideExit','К карте'):''}</div></section>`;
  }
  let timeLevel='month',timeYear;
  function travel(level,year){
    const old=timeLevel;
    const animate=old!==level&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.folio.effects.tier!==2;
    const out=level==='history'||old==='month';
    const origin=animate&&!out&&box.querySelector('.cx-epochs [data-do="'+(level==='year'?'year:'+(year||timeYear):'month:'+month)+'"]')?.getBoundingClientRect();
    timeLevel=level;
    if(year)timeYear=year;
    else if(old==='month')timeYear=month.slice(0,4);
    if(level==='month')sky();
    else{
      const all=dates(entries),current=dateKey().slice(0,7);
      const years=[...new Set([current,month,...indexOfDays(entries).months,...gratitude.months(),...(school?.months()||[])].map(d=>d.slice(0,4)))].sort();
      const guide=companion('listen','#ffe4a7',4,all.length);
      frame('sky','Моя Вселенная',timeTabs()+cosmos.overview(all,level==='year'?timeYear:null,years,current,guide));
    }
    const el=box.querySelector('.cx-epochs,.cx-galaxy,.cx-list');
    if(el?.animate&&animate){
      const gentle=window.folio.effects.tier===1;
      const rect=el.getBoundingClientRect();
      const center=out?el.querySelector('[aria-current="date"]')?.getBoundingClientRect():origin;
      const dx=center?Math.max(-90,Math.min(90,center.left+center.width/2-rect.left-rect.width/2)):0;
      const dy=center?Math.max(-100,Math.min(100,center.top+center.height/2-rect.top-rect.height/2)):0;
      const timing={duration:gentle?220:410,easing:'cubic-bezier(.2,.72,.24,1)'};
      const start=gentle?'scale(.98)':'translate3d('+dx*.55+'px,'+dy*.55+'px,0) scale('+(out?1.14:.78)+')';
      el.animate([{opacity:.24,transform:start},{opacity:1,transform:'none'}],timing);
      if(!gentle)el.querySelector('.cx-depth')?.animate([{opacity:.25,transform:'scale(1.24)'},{transform:'none'}],timing);
    }
  }
  function timeTabs(){
    return '<nav class="cx-time-tabs" aria-label="Масштаб времени">'+
      [['month','Месяц'],['year','Год'],['history','Вся история']].map(([id,label])=>
        `<button type="button" data-do="time:${id}" aria-pressed="${timeLevel===id}">${label}</button>`).join('')+'</nav>';
  }
  // A private collection holds only calendar dates. Never copy a journal entry.
  const savedSkyKey=()=>key()+':constellations-v1';
  let savedSky=[],skyVersion=null,editingSky=-1,skyScroll=0;
  const skyDates=()=>[...new Set([...dates(entries),...gratitude.sealDates()])].sort().reverse();
  function readSky(){
    savedSky=[];skyVersion=undefined;
    try{
      const raw=localStorage.getItem(savedSkyKey());
      const groups=JSON.parse(raw??'[]');
      if(!Array.isArray(groups)||!groups.every(g=>g&&typeof g.name==='string'&&Array.isArray(g.days)&&g.days.every(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d))))return;
      savedSky=groups;skyVersion=raw;
    }catch{}
  }
  function manageSky(index){
    if(page==='sky')skyScroll=box.scrollTop;
    editingSky=index;
    const active=savedSky[index],chosen=new Set(active?.days),months=new Map();
    const available=skyDates();
    for(const d of available){
      const m=d.slice(0,7);
      if(!months.has(m))months.set(m,[]);
      months.get(m).push(d);
    }
    const picker=[...months].map(([m,days])=>`<details ${m===month||months.size===1?'open':''}><summary>${dateText(m+'-01',{month:'long',year:'numeric'})} · ${days.length}</summary>
      <div class="cx-days">${days.map(d=>`<label><input type="checkbox" value="${d}" ${chosen.has(d)?'checked':''}><span>${d.slice(-2)}</span><small>${[...new Set(byDay(d).flatMap(r=>r.emotions.map(e=>palette[e.id]?.[0])))].join(' · ')||(byDay(d).length?'Через тело':'Благодарность')}</small></label>`).join('')}</div></details>`).join('');
    const names=savedSky.map((g,i)=>button('skyEdit:'+i,'✦　'+esc(g.name)+'　›','dj-outline')).join('');
    frame('collection',active?'Изменить созвездие':'Своё созвездие',`<section class="cx-editor">
      <p>Объедини важные дни своим названием. Из двух звёзд одного месяца на карте получится линия. Дни разных месяцев видны в масштабе года и всей истории.</p>
      <small>Здесь хранятся только название и даты. Если за дату нет записей и благодарностей, звезда скрыта. Новая запись за эту дату вернёт её.</small>
      <label>Название<input id="skyName" maxlength="40" placeholder="Например, первые шаги"></label>
      ${picker||'<p>Добавь запись или благодарность, чтобы выбрать день.</p>'}
      <div class="cx-tally" role="status"></div>
      ${button('skySave','Показать на карте','dj-gold')}
      ${active?button('skyRemove','Удалить созвездие','dj-quiet'):''}
      ${button('skyCancel','К карте без изменений','dj-outline')}
      ${names?'<h3>Изменить мои созвездия</h3>'+names:''}
      ${active?button('skyEdit:-1','＋ Создать ещё','dj-outline'):''}</section>`);
    const input=box.querySelector('#skyName');
    input.value=active?.name||'';
    const editor=box.querySelector('.cx-editor');
    const count=()=>editor.querySelector('.cx-tally').textContent='Выбрано дней · '+editor.querySelectorAll(':checked').length;
    editor.oninput=count;count();
  }
  function returnSky(){
    sky();
    box.scrollTop=skyScroll;
  }
  function saveSky(remove){
    const groups=savedSky.slice();
    const warn=t=>box.querySelector('.cx-tally').textContent=t;
    let selected=editingSky;
    if(remove){
      if(!groups[selected]||!confirm('Удалить только созвездие? Записи и благодарности сохранятся.'))return;
      groups.splice(selected,1);
    }else{
      const name=box.querySelector('#skyName').value.trim();
      const days=[...box.querySelectorAll('.cx-days input:checked')].map(el=>el.value).sort();
      if(!name||!days.length)return warn('Укажи название и выбери хотя бы один день.');
      if(groups.some((g,i)=>i!==selected&&g.name.toLowerCase()===name.toLowerCase()))return warn('Такое название уже есть. Выбери другое.');
      if(selected<0)selected=groups.length;
      groups[selected]={name,days};
    }
    try{
      if(skyVersion===undefined)return warn('Хранилище недоступно. Изменения не сохранены.');
      if(localStorage.getItem(savedSkyKey())!==skyVersion)return warn('Созвездия изменились в другом окне. Открой дневник заново.');
      const raw=JSON.stringify(groups);
      localStorage.setItem(savedSkyKey(),raw);
      skyVersion=raw;savedSky=groups;
    }catch{return warn('Не удалось сохранить. Проверь свободное место.');}
    cosmos.setGroups(savedSky,remove?-1:selected);
    if(!remove){
      const days=groups[selected].days;
      if(!days.some(d=>d.startsWith(month)))month=days.at(-1).slice(0,7);
    }
    sky();
  }
  function sky(){
    trail=null;offered=[];
    timeLevel='month';
    const all=dates(entries), days=all.filter(d=>d.startsWith(month));
    const next=awards.find(([n])=>n>all.length);
    const last=awards.filter(([n])=>n<=all.length).pop();
    const title=dateText(month+'-01',{month:'long',year:'numeric'});
    const months=[...new Set([month,...gratitude.months(),...(school?.months()||[]),...all.map(d=>d.slice(0,7)),dateKey().slice(0,7)])].sort();
    const index=months.indexOf(month);
    frame('sky','Моя Вселенная',timeTabs()+`
      <div class="dj-month">${index>0?button('month:'+months[index-1],'‹'):''}${title}${index<months.length-1?button('month:'+months[index+1],'›'):''}</div>
      ${cosmos.chart(days)}
      <section class="cx-library"><h3>Мои созвездия</h3><small>Звезда появляется за запись или благодарность. Счётчик ниже учитывает только дни с записью в дневнике.</small><p>Дней с записью в дневнике за всё время · ${all.length}${last?' · '+last[1]:''}</p>
      ${next?'<small>'+next[1]+' · '+all.length+' из '+next[0]+'</small>':''}
      ${next?'<progress class="es-meter" aria-label="Звёзды дневника" max="'+next[0]+'" value="'+all.length+'"></progress>':''}
      ${button('skyEdit:-1','✧　Свои созвездия · '+savedSky.length,'dj-outline')}
      ${seals.link()}
      ${journey.link()}
      ${gratitude.archiveLink(month)}
      ${insightLink()}
      ${letterLink()}
      ${school?.achievements(month)||''}
      ${days.length?stats(days):''}${button('home','В дневник','dj-gold')}</section>`);
  }
  function entryTime(r){
    const t=new Date(r.startedAt||r.id);
    return Number.isFinite(t.getTime())&&t.toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})===r.day?
      ' · '+t.toLocaleTimeString('ru',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'}):'';
  }
  function showDay(updated){
    const rows=byDay(day);
    if(trail&&trail.rows!==entries){
      // Edits may change the selected constellation. Rebuild on the next trip.
      trail.keys=[day];trail.at=0;trail.rows=entries;
    }
    const keys=[['body','Ощущения'],['impulse','Первый порыв'],['note','Событие'],['wish','Желание'],['desire','Сила желания'],['fulfilled','Осуществилось'],['influence','Что повлияло'],['plan','Намерение'],['action','Действие'],['extent','Выполнено'],...facets.map(([k,label])=>[k,label]),['insight','Наблюдение']];
    frame('day',dateText(day),`<div class="dj-heaven">${star(day)}${button('share','Сохранить звезду без записей','dj-outline')}</div>
      ${previous==='sky'?(trail||quietGuide?witness(rows):cosmos.reflection(day)||witness(rows)):''}
      ${gratitude.dayCard(day)}
      ${rows.map(r=>`<article class="dj-card" data-row="${Number(r.id)}"><h3>${r.mode==='moment'?'Один момент':'День целиком'}${entryTime(r)}</h3>${updated===r.id?'<small role="status">✓ Изменения сохранены</small>':''}
      ${r.emotions.length?'':'<p>Эмоция пока без названия</p>'}
      ${r.emotions.map(e=>`<p><b>${emotion(e)[0]} · ${e.power}/10</b> ${e.tones.map(i=>emotion(e)[i+2]+(e.ratings?.[i]?' ('+Number(e.ratings[i])+'/10)':'')).join(', ')}</p>`).join('')}
      ${r.emotions.map(({observation:o})=>o&&(o.completed||o.note||o.change||o.light||o.heart)?`<div class="ob-record"><b>✧ Наблюдатель · ${esc(o.subject)}</b>${o.change?'<p>'+esc(o.change)+'</p>':''}${heartSummary(o.heart)}${o.light?lightSummary(o.light):''}${o.note?'<p>'+esc(o.note)+'</p>':''}</div>`:'').join('')}
      ${spheres[r.sphere]?'<p>'+spheres[r.sphere]+'</p>':''}
      ${bridgeHint(r.context)}
      ${hasPath(r)?pathSummary(r):''}
      ${keys.map(([k,label])=>r[k]&&!(hasPath(r)&&['wish','action'].includes(k))?'<p><b>'+label+'</b> · '+esc(r[k])+(typeof r[k]==='number'?'/10':'')+'</p>':'').join('')}
      ${reviewSummary(r)}
      ${inquiry.summary(r)}
      ${inquiry.link(r)}
      ${button('review:'+r.id,r.review?'Дополнить наблюдение':'Вернуться к моменту','dj-gold')}
      ${reminderLink(r)}
      ${button('edit:'+r.id,draft?.id===r.id?'Продолжить правки':'Редактировать','dj-outline')}
      ${r.mode==='daily'?button('explore:'+r.id,'Разобрать момент этого дня','dj-outline'):''}
      ${button('delete:'+r.id,'Удалить запись','dj-quiet')}</article>`).join('')}${button('sky','Моя Вселенная','dj-gold')}`);
    if(updated)box.querySelector('[data-row="'+updated+'"]')?.scrollIntoView({block:'center'});
  }
  async function share(){
    try{
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawing(day));
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=960;
      const ctx=canvas.getContext('2d');
      const bg=ctx.createRadialGradient(480,425,0,480,425,630);
      bg.addColorStop(0,'#4b3958');bg.addColorStop(1,'#080e26');
      ctx.fillStyle=bg;ctx.fillRect(0,0,960,960);ctx.fillStyle='#ffe6af';
      for(let i=0;i<260;i++)ctx.fillRect(Math.random()*960,Math.random()*960,2,2);
      ctx.shadowColor='#ffda86';ctx.shadowBlur=25;ctx.drawImage(img,155,98,650,650);
      ctx.textAlign='center';ctx.font='54px Onest, sans-serif';ctx.fillText('Звезда моего дня',480,795);
      ctx.font='32px Onest, sans-serif';ctx.fillText('Дневник осознанности',480,866);
      const file=new File([await new Promise(resolve=>canvas.toBlob(resolve))],'star.png',{type:'image/png'});
      if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]});
      const a=document.createElement('a');a.download=file.name;a.href=canvas.toDataURL();a.click();
    }catch(err){if(err.name!=='AbortError')status('Устройство не поддерживает сохранение изображения.');}
  }
  function hasDetails(){
    return Object.keys(draft).some(k=>!['mode','depth','context','day','step','emotions','startedAt'].includes(k)&&draft[k]!=null&&draft[k]!=='');
  }
  function back(){
    if(!box?.open)return false;
    if(box.querySelector('.da-cover'))return true;
    if(finishBirth){finishBirth();return true;}
    if(page==='bridge'){box.close();return true;}
    if(page==='day'&&previous==='bridge'&&bridge){bridgePage();return true;}
    if(page==='letter'){exitLetter();return true;}
    if(page==='day'&&previous==='letter'){letter(letterPeriod);return true;}
    if(page==='dwLibrary'){finishWalk();return true;}
    if(page==='dwWalk'){if(walkStep)walk(walkStep-1);else library();return true;}
    if(page==='day'&&trail){leaveTrail();return true;}
    if(page==='collection'){returnSky();return true;}
    if(page==='sky'&&cosmos.exitFocus())return true;
    if(page==='sky'&&timeLevel!=='month'){travel(timeLevel==='history'?'year':'month');return true;}
    if(seals.back(page))return true;
    if(journey.back(page))return true;
    if(gratitude.back(page))return true;
    if(page==='insights'){if(insightOrigin==='sky')sky();else home();return true;}
    if(page==='day'&&previous==='insights'){insights(true);return true;}
    if(page==='practice'){if(practice.n)practiceStep(practice.n-1);else leavePractice();return true;}
    if(page==='light'){lightBack();return true;}
    if(page==='inquiry'){inquiry.back();return true;}
    if(page==='observe'||page==='reflect'){returnToEntry();return true;}
    if(page==='body'){guide.back();return true;}
    if(school?.back(page))return true;
    if(page==='step'&&!draft.step&&quickPick){
      draft.emotions=draft.emotions.filter(e=>e.power||e.tones.length||e.observation);
      if(!draft.emotions.length&&!hasDetails())draft=null;
      checkpoint();
      home();return true;
    }
    if(page==='step'&&!draft.step&&!useList&&selected!==null){leaveOrbit();return true;}
    if(page==='step'&&draft.step)step(draft.step-1);
    else if(page==='day'&&previous==='sky')sky();
    else if(page==='home'||page==='error')box.close();
    else {
      if(page==='step'&&!draft.emotions.length&&!hasDetails())discard();
      home();
    }
    return true;
  }
  function leaveOrbit(){
    draft.emotions=draft.emotions.filter(e=>e.id!==selected||e.power||e.tones.length||e.observation);
    selected=null;focusTone=null;step(0);
  }
  function click(event){
    const btn=event.target.closest('[data-do]');
    if(!btn)return;
    const [a,v,num]=btn.dataset.do.split(':'), i=Number(v);
    const e=draft?.emotions.find(x=>x.id===selected);
    if(finishBirth){
      if(a==='skipBirth')finishBirth();
      return;
    }
    if(a==='depth'&&depths.some(d=>d[0]===v)){
      if(page==='home'){
        landingDepth=v;
        const group=btn.closest('.dj-depth');
        group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        group.querySelector('[aria-live]').textContent=depths.find(d=>d[0]===v)[3];
      }else if(page==='step'&&draft.depth!==v){
        draft.depth=v;
        if(v==='flash')focusTone=null;
        step(draft.step);
        box.querySelector('[data-do="depth:'+v+'"]')?.focus({preventScroll:true});
      }
      return;
    }
    if(a==='archive')return archive.open();
    if(a==='bridgeStart'&&!draft&&bridge){
      begin('moment',false,'flow');draft.context={...bridge};return step(0);
    }
    if(a==='bridgeDay'){day=v;previous='bridge';trail=null;return showDay();}
    if(a==='letter'){
      letterOrigin={page,scroll:box.scrollTop};letterReturn=[];
      const months=indexOfDays(entries).months;
      const prior=priorMonth(dateKey().slice(0,7));
      return letter(page==='sky'?month:months.includes(prior)?prior:months.at(-1)||dateKey().slice(0,7));
    }
    if(a==='letterYear'){letterReturn=[letterPeriod];return letter(letterPeriod.slice(0,4));}
    if(a==='letterPeriod'){
      if(letterPeriod.length!==v.length){
        if(letterReturn.length)letterReturn.pop();
        letterReturn.push(letterPeriod);
      }
      return letter(v);
    }
    if(a==='letterDay'){previous='letter';day=v;trail=null;return showDay();}
    if(a==='letterExit'){letterReturn=[];return exitLetter();}
    if(a==='dwOpen'){walkY=box.scrollTop;return library();}
    if(a==='walk'){walkIndex=i;return walk(0);}
    if(a==='walkNext')return walk(walkStep+1);
    if(a==='walkList')return library();
    if(a==='walkFinish')return finishWalk();
    if(a==='walkNote'&&!draft){
      begin('moment',false,'full');
      draft.note='Практика «'+experiments[walkIndex][0]+'»';
      return step(0);
    }
    if(a==='skyEdit')return manageSky(i);
    if(page==='collection'){
      if(a==='skyCancel')return returnSky();
      if(a==='skySave'||a==='skyRemove')return saveSky(a==='skyRemove');
    }
    if(a==='guideStart')return startTrail();
    if(a==='guideQuiet'){
      quietGuide=!quietGuide;
      box.querySelector('.cx-witness p').hidden=quietGuide;
      box.querySelector('[data-do="guideAsk"]').hidden=quietGuide;
      btn.textContent=quietGuide?'Вернуть вопросы':'Без вопросов';
      return;
    }
    if(a==='guideAsk'){
      promptIndex++;
      box.querySelector('.cx-witness p').innerHTML=promptText(byDay(day));
      return;
    }
    if(trail&&page==='day'){
      if(a==='guideNext')return visit(trail.at+1);
      if(a==='guidePrev')return visit(trail.at-1);
      if(a==='guideExit'||a==='sky')return leaveTrail();
    }
    if(cosmos.handle(a,v,page))return;
    if(seals.handle(a,v,page))return;
    if(journey.handle(a,v,page))return;
    if(gratitude.handle(a,v,page))return;
    if(inquiry.handle(a,i,page))return;
    if(a==='heart'||a==='ground'){
      const entry=page==='home'?null:e;
      practice={origin:page,entry,kind:a,scroll:box.scrollTop,data:{...entry?.observation?.heart}};
      return practiceStep(0);
    }
    if(page==='practice'){
      if(a==='prNext')return practiceStep(practice.n+1);
      if(a==='prExit')return leavePractice();
      if(a==='prSave'){
        const entry=practice.entry;
        entry.observation||={subject:emotion(entry)[0]};
        entry.observation.heart=practice.data;
        checkpoint();
        return leavePractice();
      }
    }
    if(a==='light'){
      light={origin:page,scroll:box.scrollTop,entry:page==='home'?null:e,zone:null,rounds:0,marks:[]};
      return showLight(0);
    }
    if(page==='light'&&a.startsWith('lt'))return lightAction(a,i);
    if(a==='pause')return;
    if(a==='observe')return observe(e);
    if(a==='reflect')return reflect(e);
    if(a==='change'){
      e.observation ||= {subject:emotion(e)[0]};
      const o=e.observation;
      o.change=o.change===changes[i]?undefined:changes[i];
      box.querySelectorAll('[data-do^="change:"]').forEach((b,j)=>{
        b.classList.toggle('on',o.change===changes[j]);
        b.setAttribute('aria-pressed',String(o.change===changes[j]));
      });
      checkpoint();return;
    }
    if(guide.handle(a,i))return;
    if(school?.handle(a,v,page,box))return;
    if(a==='pet')return pet();
    if(a==='close'){stopObservation?.();return box.close();}
    if(a==='back')return back();
    if(a==='home')return home();
    if(a==='sky')return sky();
    if(a==='insights'){
      insightOrigin=page;insightTab=0;
      if(page==='home')month=dateKey().slice(0,7);
      return insights();
    }
    if(a==='period'){month=v;return insights();}
    if(a==='lens'){insightTab=i;return insights();}
    if(a==='source'){
      const row=entries.find(r=>r.id===i);
      if(!row)return insights();
      insightOpen=Array.from(box.querySelectorAll('.mi-card[open] summary span'),el=>el.textContent);
      insightScroll=box.scrollTop;
      previous='insights';day=row.day;
      showDay();
      const target=box.querySelector('[data-row="'+i+'"]');
      target.tabIndex=-1;target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
      return;
    }
    if(a==='time')return travel(v);
    if(a==='year')return travel('year',v);
    if(a==='timeClear'){cosmos.reset();return travel(timeLevel);}
    if(a==='month'){month=v;return travel('month');}
    if(a==='reminder')return preference(reminder!=='error');
    if(a==='name'){
      try{localStorage.setItem(key()+':name',box.querySelector('.dj-name input').value.trim());home();}
      catch{status('Не удалось сохранить имя.');}
      return;
    }
    if(a==='later')return returnTime(i);
    if(a==='when')return scheduleReturn(i,num);
    if(a==='review')return review(i);
    if(a==='reviewSave')return saveReview();
    if(a==='need'){
      const name=needs[i][Number(num)+1];
      const chosen=draft.needs||[];
      const on=!chosen.includes(name);
      draft.needs=on?[...chosen,name]:chosen.filter(s=>s!==name);
      if(!draft.needs.length)delete draft.needs;
      btn.classList.toggle('on',on);
      btn.setAttribute('aria-pressed',String(on));
      return checkpoint();
    }
    if(a==='outcome'){
      const record=page==='review'?answers:draft;
      record.outcome=record.outcome===outcomes[i]?undefined:outcomes[i];
      box.querySelectorAll('[data-do^="outcome:"]').forEach((b,j)=>{
        const on=record.outcome===outcomes[j];
        b.classList.toggle('on',on);
        b.setAttribute('aria-pressed',String(on));
      });
      return page==='review'?keepAnswers():checkpoint();
    }
    if(page==='review'&&(a==='faded'||(a==='rate'&&v==='nowPower'))){
      const value=a==='faded'?0:Number(num);
      answers.nowPower=answers.nowPower===value?undefined:value;
      answers.subject=reviewRow.emotions.length===1?emotion(reviewRow.emotions[0])[0]:'';
      markReturnPower();
      keepAnswers();
      return;
    }
    if(a==='resume'){
      if(draft.id){day=draft.day;month=day.slice(0,7);previous='home';}
      return step(draft.step);
    }
    if(a==='discard'||a==='cancelEdit'){
      if(!confirm(draft.id?'Отменить правки? Исходная запись останется.':'Удалить черновик с устройства?'))return;
      day=draft.day;discard();
      return a==='discard'?home():showDay();
    }
    if(a==='edit'){
      if(draft?.id===i)return step(draft.step);
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      draft=JSON.parse(JSON.stringify(entries.find(r=>r.id===i)));
      draft.depth='full';
      selected=draft.emotions.length===1?draft.emotions[0].id:null;
      focusTone=null;quickPick=false;
      return step(0);
    }
    if(a==='daily'||a==='moment'||a==='again'){
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      return start(a==='again'?'moment':a);
    }
    if(a==='today'||a==='date'){trail=null;previous=page;day=v||(page==='done'?day:dateKey());return showDay();}
    if(a==='explore'){
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      const row=entries.find(r=>r.id===i);
      quickPick=false;
      draft={day:row.day,mode:'moment',step:0,emotions:[],note:row.note||''};
      selected=null;
      return step(0);
    }
    if(a==='share')return share();
    if(a==='delete'){
      if(!confirm('Удалить эту запись с устройства?'))return;
      try{const kept=read().filter(r=>r.id!==i);write(kept);entries=kept;seals.reset();}
      catch{return status('Не удалось удалить запись.');}
      inquiry.clear(i);
      clearReturn(i);
      if(draft?.id===i)discard();
      return entries.some(r=>r.day===day)?showDay():trail?leaveTrail():previous==='insights'?insights(true):sky();
    }
    if(a==='next'||a==='skip'||a==='quick'){
      if(!draft.emotions.length&&!draft.body)return status('Выбери эмоцию или покой.');
      const missing=draft.emotions.find(x=>!x.power);
      if(missing){
        if(selected!==missing.id){selected=missing.id;focusTone=null;step(0);}
        status('Укажи силу эмоции «'+emotion(missing)[0]+'».');
        box.querySelector('.ow-panel,.dj-card')?.scrollIntoView({block:'center'});
        return;
      }
      if(a==='quick')return save();
      if(a==='skip'){
        for(const k of draft.step===1?['wish','sphere','desire','fulfilled','influence','needs','personalNeed']:['plan','action','extent','insight','motive','result','outcome'])delete draft[k];
      }
      return draft.step===2?save(a==='next'):step(draft.step+1);
    }
    if(a==='view'){
      useList=v==='list';
      try{localStorage.setItem(viewKey(),v);}catch{}
      if(page==='home')home();else step(0);
      return;
    }
    if(a==='pick'&&page==='home'){
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      begin('moment',true);
    }
    if(a==='orbit'){quickPick=false;return leaveOrbit();}
    if(a==='adjust')return adjust(e,Math.max(1,Math.min(10,(rating(e)||0)+i)));
    if(a==='pick'||a==='drop')focusTone=null;
    if(a==='base'){
      if(focusTone===null)return;
      focusTone=null;
    }else if(a==='pick' && selected===i && draft.mode==='daily'){
      selected=null;
    }else if(a==='pick'){
      if(draft.mode==='moment'&&selected!==i)draft.emotions=[];
      selected=i;
      if(!draft.emotions.some(x=>x.id===i))draft.emotions.push({id:i,tones:[]});
    }else if(a==='drop'){
      draft.emotions=draft.emotions.filter(x=>x!==e);selected=null;
    }else if(a==='tone'){
      if(focusTone===i){
        setPower(e,undefined);
        e.tones=e.tones.filter(t=>t!==i);
        focusTone=null;
      }else{
        if(!e.tones.includes(i))e.tones.push(i);
        focusTone=i;
      }
    }else if(a==='sphere'){
      draft.sphere=draft.sphere===i?undefined:i;
    }else if(a==='rate'){
      if(v==='power')setPower(e,rating(e)===+num?undefined:+num);
      else draft[v]=draft[v]===+num?undefined:+num;
    }else return;
    if(draft.step>0&&(a==='rate'||a==='sphere')){
      refreshJourney();
      return checkpoint();
    }
    // Preserve the current flap, gaze and blink across field updates.
    const source=a==='pick'&&!useList?btn.querySelector('.ow-globe,.dj-friend')?.getBoundingClientRect():null;
    const oldSpirit=box.querySelector('.sp-focus svg');
    const motion=oldSpirit?.getAnimations?.({subtree:true}).reduce((times,anim)=>{
      times[anim.animationName]=anim.currentTime;
      return times;
    },{});
    const needsOpen=box.querySelector('.nd-picker')?.open;
    const scroll=page==='home'?0:box.scrollTop;
    step(draft.step);

    if(needsOpen!==undefined&&box.querySelector('.nd-picker'))box.querySelector('.nd-picker').open=needsOpen;
    box.scrollTop=scroll;
    const newSpirit=box.querySelector('.sp-focus svg');
    if(oldSpirit&&newSpirit&&motion){
      newSpirit.getAnimations({subtree:true}).forEach(anim=>{
        if(motion[anim.animationName]!=null)anim.currentTime=motion[anim.animationName];
      });
      newSpirit.querySelector('.sp-face').style.transform=oldSpirit.querySelector('.sp-face').style.transform;
    }
    if(a==='pick' && !useList){
      box.querySelector('.ow-panel').scrollIntoView({block:'nearest',behavior:'instant'});
      const globe=box.querySelector('.ow-dial .ow-globe');
      if(globe&&source&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        const dest=globe.getBoundingClientRect();
        const x=source.left-dest.left+(source.width-dest.width)/2;
        const y=source.top-dest.top+(source.height-dest.height)/2;
        const scale=Number(globe.closest('.ow-dial').style.getPropertyValue('--scale'))||1;
        const launch='translate('+x/scale+'px,'+y/scale+'px) scale('+source.width/dest.width+')';
        globe.animate([{transform:launch},{transform:'scale(1.17)',offset:.76},{transform:'none'}],
          {duration:550,easing:'cubic-bezier(.22,.72,.28,1)'});
        const art=box.querySelector('.ow-lines');
        art.animate([{transform:'scale(.66)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:520});
        const bounds=box.getBoundingClientRect();
        for(let i=0;i<16;i++){
          const dust=document.createElement('i'),angle=i*2.4,r=38+(i%5)*12;
          dust.className='or-speck';dust.setAttribute('aria-hidden','true');
          dust.style.left=dest.left+dest.width/2-bounds.left+'px';
          dust.style.top=dest.top+dest.height/2-bounds.top+box.scrollTop+'px';
          box.querySelector('.dj-sheet').append(dust);
          const effect=dust.animate([
            {opacity:0,transform:'translate('+(x+Math.cos(angle)*r)+'px,'+(y+Math.sin(angle)*r)+'px)'},
            {opacity:1,offset:.3},{opacity:0,transform:'translate(0,0) scale(.25)'}
          ],{duration:470,delay:i*6,fill:'backwards'});
          effect.onfinish=()=>dust.remove();
        }
        box.querySelector('.ow-space').classList.add('ow-enter');
      }
    }
    if(a==='pick' && useList && selected!==null){
      const panel=box.querySelector('.dj-card');
      if(panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:'center'});
    }
    box.querySelector('[data-do="'+btn.dataset.do+'"]')?.focus({preventScroll:true});
  }
  return {mount,mountBridge,open,back};
})();

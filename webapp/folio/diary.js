// Only reminder preferences leave the device. Keep journal data separate from the chronicle.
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
  const practices=[
    'Если тебе комфортно, закрой глаза на несколько секунд. Открой их и заметь одну деталь вокруг, которой ты сегодня ещё не замечал.',
    'Вспомни маленькое проявление заботы. Что тебе захотелось сделать в ответ?',
    'Прислушайся к самому далёкому звуку, который можешь различить. Что изменилось за эту минуту?',
    'Какое желание ты сегодня отложил? Хочется ли тебе дать ему немного времени завтра?',
    'Вспомни момент, когда ты позволил себе остановиться. Что ты заметил?',
    'Что сегодня получилось по-своему, даже если ты планировал иначе?',
    'Сделай глоток воды. Заметь температуру, вкус и то, как меняются ощущения.'
  ];
  const awards=[[7,'Первое созвездие'],[30,'Наблюдатель'],[90,'Исследователь'],[180,'Хранитель опыта'],[365,'Год знакомства с собой']];
  const esc=s=>escapeHtml(String(s??''));
  const dateKey=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'});
  const dateText=(d,opts={day:'numeric',month:'long',year:'numeric'})=>new Date(d+'T12:00:00').toLocaleDateString('ru',opts);
  const key=()=> 'soul-journal:v1:'+(dataParam?'demo':effectiveUid);
  const read=()=>{
    const rows=JSON.parse(localStorage.getItem(key())||'[]');
    if(!Array.isArray(rows))throw Error();
    return rows;
  };
  const write=rows=>localStorage.setItem(key(),JSON.stringify(rows));
  const dates=rows=>[...new Set(rows.map(r=>r.day))].sort();
  const button=(action,text,cls='')=>`<button type="button" data-do="${action}" class="${cls}">${text}</button>`;
  const wing='<path d="M50 45Q30 21 4 26Q17 58 42 54M42 49Q25 32 9 31M37 49Q21 45 14 37M43 56Q23 59 14 47Q21 66 40 60"/>';
  const companionName=()=>{
    try{return localStorage.getItem(key()+':name')||'';}catch{return '';}
  };
  function companion(done){
    const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Moscow'}).format(new Date()));
    const state=done?'bright':hour>=18||hour<5?'night':hour<12?'morning':'day';
    return `<svg class="dj-friend dj-${state}" viewBox="0 0 120 94" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
    <ellipse cx="60" cy="48" rx="39" ry="36" stroke-dasharray="1 4"/><ellipse cx="60" cy="47" rx="34" ry="32" opacity=".35"/>
    <g>${wing}<g transform="translate(120 0) scale(-1 1)">${wing}</g></g>
    <circle cx="60" cy="48" r="21" fill="#f9c367" fill-opacity=".23"/><circle cx="60" cy="48" r="17" fill="#ffe2a3"/>
    <path d="${done?'M49 47q3-6 6 0m10 0q3-6 6 0M55 52q5 8 10 0':state==='night'?'M49 46q3 5 6 0m10 0q3 5 6 0M56 54q4 2 8 0':'M52 45v3m16-3v3m-12 5q4 4 8 0'}" stroke="#702d23" stroke-linecap="round" stroke-width="2"/>
    <path d="m60 2 2 10 8 2-8 2-2 10-2-10-8-2 8-2Z" fill="currentColor"/>
    ${done?'<path fill="currentColor" d="m18 7 2 7 7 2-7 2-2 7-2-7-7-2 7-2Zm84 0 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>':''}</svg>`;
  }
  let box, entries, draft, page, month, day, selected, previous, reminder=null;
  const own=()=>!dataParam && tg?.initData && tgUserId===effectiveUid;
  function mount(tab){
    const target=tabPanel.querySelector(tab==='today'?'.almanac':'#chronicle-form');
    if(!target || !['today','chronicle'].includes(tab))return;
    tabPanel.querySelector('.dj-launch')?.remove();
    const div=document.createElement('div');
    div.className='dj-launch';
    let done=false;
    try{done=read().some(r=>r.day===dateKey());}catch{}
    const evening=msUntilAppDay()<21600000;
    div.innerHTML=button('home',companion(done)+`<span><small>Дневник осознанности</small>${done?'Звезда дня зажглась':evening?'Как прошёл твой день?':'Что ты сейчас ощущаешь?'}</span><b>›</b>`,'dj-invite')+
      (tab==='chronicle'?button('sky','✧　Моя Вселенная　→','dj-sky-link')+'<h3>События</h3>':'');
    div.onclick=e=>{const a=e.target.closest('button');if(a)open(a.dataset.do);};
    target.insertAdjacentElement(tab==='today'?'afterend':'beforebegin',div);
  }
  function open(start='home'){
    if(box?.open || document.querySelector('#issuance[open]'))return;
    box=document.createElement('dialog');
    box.id='journal';
    box.setAttribute('aria-label','Дневник осознанности');
    document.body.append(box);
    box.oncancel=e=>{e.preventDefault();back();};
    box.onclose=()=>{box.remove();box=null;entries=[];mount(activeTab);};
    box.onclick=click;
    box.oninput=e=>{if(e.target.dataset.field)draft[e.target.dataset.field]=e.target.value;};
    box.showModal();
    month=dateKey().slice(0,7);
    try{entries=read();}catch{frame('error','Записи недоступны','Проверь доступ к памяти устройства.');return;}
    if(start==='sky')sky();else home();
    if(own())preference();
  }
  function frame(id,title,body,step=''){
    page=id;
    box.innerHTML=`<div class="dj-sheet"><header>${button('back','‹','dj-back')}<span>${step||'Дневник осознанности'}</span>${button('close','×','dj-close')}</header>
      <main><h2 tabindex="-1">${title}</h2>${body}<div role="status"></div></main></div>`;
    box.querySelectorAll('.dj-palette button,.dj-chips button,.dj-scale button').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.classList.contains('on')||b.classList.contains('chosen')));
    });
    box.querySelector('.dj-close').ariaLabel='Закрыть';
    box.querySelector('.dj-back').ariaLabel='Назад';
    box.scrollTop=0;
    box.querySelector('h2').focus({preventScroll:true});
  }
  const status=s=>box.querySelector('[role=status]').textContent=s;
  const school=window.emotionSchool?.({palette,key,dateKey,frame,button,home,sky,status});
  function priorMonth(m){
    const d=new Date(m+'-01T12:00:00Z');
    d.setUTCMonth(d.getUTCMonth()-1);
    return d.toISOString().slice(0,7);
  }
  function home(){
    const today=dateKey(), count=entries.filter(r=>r.day===today).length;
    const prior=priorMonth(today.slice(0,7));
    const recap=entries.some(r=>r.day.startsWith(prior))||school?.months().includes(prior);
    frame('home','Мой день',`<div class="dj-heaven">${companion(count)}<div>${dateText(today)}</div>
      <small>${count?'Записей за день · '+count:'Эмоция　·　Желание　·　Действие'}</small></div>
      ${draft?button('resume','Продолжить запись','dj-gold'):''}
      ${button('daily','День целиком <small>Отметь все эмоции за сегодня</small>','dj-choice')}
      ${button('moment','Один момент <small>Проследи путь от эмоции до действия</small>','dj-choice')}
      ${school?.link()||''}
      ${recap?button('month:'+prior,'Итоги · '+dateText(prior+'-01',{month:'long',year:'numeric'}),'dj-outline'):''}
      ${count?button('today','Посмотреть записи за сегодня','dj-outline'):''}
      ${button('sky','✧　Моя Вселенная　→','dj-outline')}
      ${own()?button('reminder','Вечернее напоминание…','dj-outline'):''}
      <details class="dj-name"><summary>${esc(companionName())||'Дать имя спутнику'}</summary>
        <input maxlength="24" aria-label="Имя спутника" placeholder="Имя спутника" value="${esc(companionName())}">
        ${button('name','Сохранить','dj-quiet')}</details>
      <p class="dj-hint">Записи хранятся только на этом устройстве. При очистке данных приложения они могут исчезнуть.</p>`);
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
  function start(mode){
    draft={mode,day:dateKey(),emotions:[],step:0};
    selected=null;step(0);
  }
  const questions=['Эмоция','Желание','Действие'];
  function scale(field,label,source=draft){
    return `<fieldset><legend>${label}</legend><div class="dj-scale">${Array.from({length:10},(_,i)=>button('rate:'+field+':'+(i+1),i+1,source[field]===i+1?'on':'')).join('')}</div></fieldset>`;
  }
  const field=(name,label,placeholder='')=>`<label>${label}<textarea data-field="${name}" maxlength="600" rows="2" placeholder="${placeholder}">${esc(draft[name])}</textarea></label>`;
  const emotion=e=>palette[e.id];
  function wheel(){
    return '<div class="dj-palette">'+palette.map(([name,color],i)=>{
      const e=draft.emotions.find(x=>x.id===i);
      return button('pick:'+i,`<i style="--tone:${color}"></i>${name}${e?' · '+(e.power||'✓'):''}`,selected===i?'on':e?'chosen':'');
    }).join('')+'</div>';
  }
  function detail(){
    const e=draft.emotions.find(x=>x.id===selected);
    if(!e)return '';
    const [name,color,...tones]=emotion(e);
    return `<section class="dj-card" style="--tone:${color}"><h3>${name}</h3><div class="dj-chips">${tones.map((t,i)=>button('tone:'+i,t,e.tones.includes(i)?'on':'')).join('')}</div>
      ${school?'<details class="es-help"><summary>Как различить оттенки?</summary>'+school.glossary(e.id)+'</details>':''}
      ${scale('power','Насколько сильно?',e)}${button('drop','Убрать эмоцию','dj-quiet')}</section>`;
  }
  function step(n){
    draft.step=n;
    const deep=draft.mode==='moment';
    const [title,body]=n===0?[deep?'Какая эмоция запомнилась?':'Какие эмоции были сегодня?',
      `<p>${deep?'Выбери одну эмоцию и её оттенки.':'Можно выбрать несколько. Нажми на эмоцию, чтобы уточнить оттенок и силу.'}</p>${wheel()}${detail()}
       ${field('note',deep?'Что произошло?':'Что особенно запомнилось?','По желанию')}`]:
      n===1?[deep?'Чего хотелось в тот момент?':'Чего тебе хотелось сегодня?',
        `${field('wish','Моё желание','Например, побыть в тишине')}
        <div class="dj-chips">${spheres.map((s,i)=>button('sphere:'+i,s,draft.sphere===i?'on':'')).join('')}</div>
        ${scale('desire','Насколько сильно хотелось?')}${scale('fulfilled','Насколько желание осуществилось?')}
        ${field('influence','Что на это повлияло?','По желанию')}`]:
      [deep?'Что ты сделал в ответ?':'Что ты сегодня сделал?',
       `${field('plan','Что хотелось сделать?')}${field('action','Что получилось в итоге?','В том числе осознанный отказ')}
       ${scale('extent','Насколько удалось сделать задуманное?')}
       ${field('insight','Что ты заметил в себе?','По желанию')}`];
    frame('step',title,`<div class="dj-progress">${questions.map((q,i)=>'<span class="'+(i<=n?'on':'')+'">'+q+'</span>').join('')}</div>
      ${n?'<div class="dj-path">'+draft.emotions.map(e=>emotion(e)[0]).join(' · ')+(n===2&&draft.wish?' → '+esc(draft.wish):'')+'</div>':''}
      ${body}${button('next',n===2?'Зажечь звезду':'Дальше →','dj-gold')}
      ${n?button('skip',n===1?'Пропустить желание':'Сохранить без действия','dj-quiet'):''}`,
      (draft.day!==dateKey()?dateText(draft.day,{day:'numeric',month:'long'}):deep?'Один момент':'День целиком')+' · '+(n+1)+' / 3');
  }
  function save(){
    const row={...draft,id:Date.now()};
    try{const all=[...read(),row];write(all);entries=all;}
    catch{return status('Не удалось сохранить. Проверь свободное место. Черновик пока здесь.');}
    draft=null;
    day=row.day;month=day.slice(0,7);
    const total=dates(entries).length;
    const award=awards.find(([n])=>total===n && entries.filter(r=>r.day===day).length===1);
    frame('done','Звезда дня зажглась',`<div class="dj-heaven dj-birth">${star(day)}${dateText(day)}</div>
      ${award?'<h3>Новое созвездие · '+award[1]+'</h3>':''}
      <div class="dj-card"><h3>Практика дня</h3>${practices[Math.floor(Date.parse(day)/86400000)%practices.length]}</div>
      ${button('again',day===dateKey()?'Разобрать ещё один момент':'Новый момент за сегодня','dj-outline')}${button('sky','Моя Вселенная','dj-gold')}${button('today','Мои записи','dj-quiet')}`);
    try{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tg?.HapticFeedback?.impactOccurred?.('light');}catch{}
  }

  // The day's palette, desires and actions give the star its rays and inner light.
  function drawing(d){
    const rows=entries.filter(r=>r.day===d);
    const colors=[...new Set(rows.flatMap(r=>r.emotions.map(e=>emotion(e)[1])))];
    const rays=6+rows.reduce((n,r)=>n+(r.extent||0),0)%7;
    const radius=9+Math.max(0,...rows.map(r=>r.desire||0));
    const paths=Array.from({length:rays},(_,i)=>{
      const y=5+((Date.parse(d)/86400000+i*7)%19);
      return `<path transform="rotate(${i*360/rays} 60 60)" fill="${colors[i%colors.length]}" d="M60 ${y} Q62 51 71 60 L60 66 49 60 Q58 51 60 ${y}"/>`;
    }).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="46" stroke="#f4ca80" stroke-opacity=".6" fill="none" stroke-dasharray="1 5"/>'+paths+'<circle cx="60" cy="60" r="'+radius+'" fill="#fff6c9"/><circle cx="60" cy="60" r="6" fill="white"/></svg>';
  }
  function star(d){return '<div class="dj-star">'+drawing(d)+'</div>';}
  function stats(days){
    const rows=entries.filter(r=>days.includes(r.day));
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
      if(r.mode!=='moment'||!spheres[r.sphere])continue;
      const label=emotion(r.emotions[0])[0]+' → '+spheres[r.sphere];
      pairs.set(label,(pairs.get(label)||0)+1);
    }
    const pair=[...pairs].sort((a,b)=>b[1]-a[1])[0];
    const focus=spheres.map((s,i)=>[s,rows.filter(r=>r.sphere===i).length]).sort((a,b)=>b[1]-a[1])[0];
    return `<div class="dj-card"><h3>За месяц · дней ${days.length}</h3>${top.map(([name,n])=>`<p>${name} · ${n} из ${days.length}</p>`).join('')}
      <hr><p>Разных оттенков и состояний · <b>${tones.size}</b>${before.length?' (в прошлом месяце · '+previousTones.size+')':''}</p>
      ${first.length?'<p>Впервые в записях · '+first.map(esc).join(', ')+'</p>':''}
      ${means?'<hr><small>Среднее и число ответов</small>'+means:''}
      ${focus[1]?'<p>Частая сфера желаний · '+focus[0]+' ('+focus[1]+')</p>':''}
      ${pair&&pair[1]>=2?'<p>В «Одном моменте» повторяется сочетание эмоции и сферы желания <b>'+pair[0]+'</b> ('+pair[1]+').</p>':''}
      <em>В какие моменты ты замечаешь ${top[0][0].toLowerCase()}? Что обычно происходит дальше?</em></div>`;
  }
  function sky(){
    const all=dates(entries), days=all.filter(d=>d.startsWith(month));
    const next=awards.find(([n])=>n>all.length);
    const last=awards.filter(([n])=>n<=all.length).pop();
    const title=dateText(month+'-01',{month:'long',year:'numeric'});
    const months=[...new Set([...(school?.months()||[]),...all.map(d=>d.slice(0,7)),dateKey().slice(0,7)])].sort();
    const index=months.indexOf(month);
    const stars=days.map((d,i)=>({d,x:days.length<4?50+(i-(days.length-1)/2)*26:12+(Math.floor(i/4)%2?3-i%4:i%4)*25,y:34+Math.floor(i/4)*77+Math.sin(i*2)*12}));
    const h=Math.ceil(days.length/4)*77+12;
    frame('sky','Моя Вселенная',`
      <div class="dj-month">${index>0?button('month:'+months[index-1],'‹'):''}${title}${index<months.length-1?button('month:'+months[index+1],'›'):''}</div>
      <div class="dj-heaven">
      ${days.length?`<div class="dj-map" style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none"><polyline points="${stars.map(({x,y})=>x+','+y).join(' ')}" fill="none" stroke="#ffdf9866" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>
      ${stars.map(({d,x,y})=>`<button data-do="date:${d}" style="left:${x}%;top:${y}px">${star(d)}${d.slice(-2)}</button>`).join('')}</div><small>Нажми на звезду, чтобы открыть день</small>`:'Здесь появятся звёзды твоих дней.'}
      </div><p>Звёзд дневника за всё время · ${all.length}${last?' · '+last[1]:''}</p>
      ${next?'<small>'+next[1]+' · '+all.length+' из '+next[0]+'</small>':''}
      ${next?'<progress class="es-meter" aria-label="Звёзды дневника" max="'+next[0]+'" value="'+all.length+'"></progress>':''}
      ${school?.achievements(month)||''}
      ${days.length?stats(days):''}${button('home','В дневник','dj-gold')}`);
  }
  function showDay(){
    const rows=entries.filter(r=>r.day===day);
    const keys=[['note','Событие'],['wish','Желание'],['desire','Сила желания'],['fulfilled','Осуществилось'],['influence','Что повлияло'],['plan','Намерение'],['action','Действие'],['extent','Выполнено'],['insight','Наблюдение']];
    frame('day',dateText(day),`<div class="dj-heaven">${star(day)}${button('share','Сохранить звезду без записей','dj-outline')}</div>
      ${rows.map(r=>`<article class="dj-card"><h3>${r.mode==='moment'?'Один момент':'День целиком'}</h3>
      ${r.emotions.map(e=>`<p><b>${emotion(e)[0]} · ${e.power}/10</b> ${e.tones.map(i=>emotion(e)[i+2]).join(', ')}</p>`).join('')}
      ${spheres[r.sphere]?'<p>'+spheres[r.sphere]+'</p>':''}
      ${keys.map(([k,label])=>r[k]?'<p><b>'+label+'</b> · '+esc(r[k])+(typeof r[k]==='number'?'/10':'')+'</p>':'').join('')}
      ${r.mode==='daily'?button('explore:'+r.id,'Разобрать момент этого дня','dj-outline'):''}
      ${button('delete:'+r.id,'Удалить запись','dj-quiet')}</article>`).join('')}${button('sky','Моя Вселенная','dj-gold')}`);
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
      ctx.textAlign='center';ctx.font='62px Forum, serif';ctx.fillText('Звезда моего дня',480,795);
      ctx.font='32px Onest, sans-serif';ctx.fillText('Паспорт души',480,866);
      const file=new File([await new Promise(resolve=>canvas.toBlob(resolve))],'star.png',{type:'image/png'});
      if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]});
      const a=document.createElement('a');a.download=file.name;a.href=canvas.toDataURL();a.click();
    }catch(err){if(err.name!=='AbortError')status('Устройство не поддерживает сохранение изображения.');}
  }
  function back(){
    if(!box?.open)return false;
    if(school?.back(page))return true;
    if(page==='step'&&draft.step)step(draft.step-1);
    else if(page==='day'&&previous==='sky')sky();
    else if(page==='home'||page==='error')box.close();
    else home();
    return true;
  }
  function click(event){
    const btn=event.target.closest('[data-do]');
    if(!btn)return;
    const [a,v,num]=btn.dataset.do.split(':'), i=Number(v);
    const e=draft?.emotions.find(x=>x.id===selected);
    if(school?.handle(a,v,page,box))return;
    if(a==='close')return box.close();
    if(a==='back')return back();
    if(a==='home')return home();
    if(a==='sky')return sky();
    if(a==='month'){month=v;return sky();}
    if(a==='reminder')return preference(reminder!=='error');
    if(a==='name'){
      try{localStorage.setItem(key()+':name',box.querySelector('.dj-name input').value.trim());home();}
      catch{status('Не удалось сохранить имя.');}
      return;
    }
    if(a==='resume')return step(draft.step);
    if(a==='daily'||a==='moment'||a==='again'){
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      return start(a==='again'?'moment':a);
    }
    if(a==='today'||a==='date'){previous=page;day=v||(page==='done'?day:dateKey());return showDay();}
    if(a==='explore'){
      if(draft&&!confirm('Заменить незавершённую запись новой?'))return;
      const row=entries.find(r=>r.id===i);
      draft={day:row.day,mode:'moment',step:0,emotions:[],note:row.note||''};
      selected=null;
      return step(0);
    }
    if(a==='share')return share();
    if(a==='delete'){
      if(!confirm('Удалить эту запись с устройства?'))return;
      try{const kept=read().filter(r=>r.id!==i);write(kept);entries=kept;}
      catch{return status('Не удалось удалить запись.');}
      return entries.some(r=>r.day===day)?showDay():sky();
    }
    if(a==='next'||a==='skip'){
      if(!draft.emotions.length)return status('Выбери эмоцию или покой.');
      const missing=draft.emotions.find(x=>!x.power);
      if(missing)return status('Укажи силу эмоции «'+emotion(missing)[0]+'».');
      if(a==='skip'){
        for(const k of draft.step===1?['wish','sphere','desire','fulfilled','influence']:['plan','action','extent','insight'])delete draft[k];
      }
      return draft.step===2?save():step(draft.step+1);
    }
    if(a==='pick' && selected===i && draft.mode==='daily'){
      selected=null;
    }else if(a==='pick'){
      if(draft.mode==='moment'&&selected!==i)draft.emotions=[];
      selected=i;
      if(!draft.emotions.some(x=>x.id===i))draft.emotions.push({id:i,tones:[]});
    }else if(a==='drop'){
      draft.emotions=draft.emotions.filter(x=>x!==e);selected=null;
    }else if(a==='tone'){
      e.tones=e.tones.includes(i)?e.tones.filter(t=>t!==i):[...e.tones,i];
    }else if(a==='sphere'){
      draft.sphere=draft.sphere===i?undefined:i;
    }else if(a==='rate'){
      const target=v==='power'?e:draft;
      target[v]=target[v]===+num?undefined:+num;
    }else return;
    const scroll=box.scrollTop;
    step(draft.step);
    box.scrollTop=scroll;
    if(a==='pick' && selected!==null){
      const panel=box.querySelector('.dj-card');
      if(panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:'center'});
    }
    box.querySelector('[data-do="'+btn.dataset.do+'"]')?.focus({preventScroll:true});
  }
  return {mount,open,back};
})();

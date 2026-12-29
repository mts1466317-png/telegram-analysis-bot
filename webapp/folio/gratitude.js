// Original invitations inspired by Atlas §§4.3.2, 4.5 and the author's sight exercise.
// Keep these IDs stable. Only a finished practice is stored, separately from emotion drafts.
window.gratitudeGuide=({key,dateKey,dateText,frame,button,esc,companion,home,sky,status})=>{
  const prompts=[
    ['Увидеть заново','В удобном и безопасном месте, если хочется, закрой глаза на несколько секунд. Открой их. Какая деталь вокруг тебя сейчас радует?','Можно вместо этого заметить знакомый звук или прикосновение.'],
    ['Незаметная забота','Вспомни маленький жест заботы. Что человек сделал для тебя? Что тебе захотелось сделать в ответ?'],
    ['Звуки вокруг','Прислушайся к самому далёкому звуку, который можешь различить. Потом заметь ближайший. Какой хочется запомнить?'],
    ['Моё желание','Какое желание ты сегодня отложил? Подумай, как дать ему немного времени завтра.'],
    ['Право на паузу','Вспомни момент, когда тебе удалось остановиться. Что ты заметил в этой паузе?'],
    ['По-своему','Что сегодня получилось по-своему, даже если планы были другими? Какой маленький выбор ты ценишь?'],
    ['Первый глоток','Сделай глоток воды. Заметь температуру, вкус и то, как меняются ощущения.'],
    ['То, что служит мне','Найди рядом привычную вещь. Представь на мгновение свой день без неё. Чем она облегчает твою жизнь?'],
    ['Тепло','Заметь, где тебе сейчас тепло. Это может быть рукав, кружка или солнечный луч. Побудь с этим ощущением.'],
    ['Чьи-то руки','Вспомни, что было у тебя на столе сегодня. Чей труд помог этому оказаться рядом? Кому хочется мысленно сказать спасибо?'],
    ['Слова, которые остались','Вспомни добрую фразу, которую тебе однажды сказали. Повтори её про себя. Как она звучит для тебя сегодня?'],
    ['Место для себя','Вспомни место, где можно побыть собой. Какая маленькая деталь делает это место твоим?'],
    ['Маленький вклад','Вспомни один свой поступок, который сделал чей-то день чуть легче. Что тебе хочется сказать себе за это?'],
    ['Знакомая фактура','Коснись поверхности рядом. Заметь её фактуру и температуру. Что в этом прикосновении приятно или просто интересно?']
  ];
  const index=d=>Math.floor((Date.parse(d)-Date.UTC(2026,11,28))/86400000);
  const daily=d=>((index(d)%prompts.length)+prompts.length)%prompts.length;
  const storage=()=>key()+':gratitude-v1';
  function load(){
    try{
      const all=JSON.parse(localStorage.getItem(storage())||'{}');
      return all&&typeof all==='object'&&!Array.isArray(all)?all:null;
    }catch{return null;}
  }
  const days=all=>Object.keys(all||{}).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&prompts[all[d]?.id]).sort().reverse();
  const months=()=>days(load()).map(d=>d.slice(0,7));
  function link(){
    const d=dateKey(),r=load()?.[d];
    return button('gratitude',`<i aria-hidden="true">${r?'✦':'✧'}</i><span><small>${r?'Выполнено сегодня':'Задание дня'}</small>${prompts[r?.id??daily(d)]?.[0]||'Благодарность'}</span>›`,'gt-link');
  }
  function archiveLink(m){
    const n=days(load()).filter(d=>d.startsWith(m)).length;
    return n?button('gtMonth:'+m,'Мои благодарности · '+n,'dj-outline'):'';
  }
  let origin,filter,d,id,base,note;
  const title=()=>dateText(d,{day:'numeric',month:'long'});
  const archiveButton=()=>button('gtArchive','Мои благодарности','dj-outline');
  function open(from,m=''){
    origin=from;filter=m;note='';
    if(m)return archive();
    d=dateKey();
    const row=load()?.[d];
    if(row)return detail(d);
    base=null;id=daily(d);task();
  }
  function task(){
    const [name,text,alternative]=prompts[id];
    frame('gtTask',name,`<section class="dj-heaven gt-card">
      ${companion('still','#ffd479',5,0)}<p>${text}</p></section>
      ${alternative?'<p class="dj-hint">'+alternative+'</p>':''}
      <p>Можно заметить любое ощущение или выбрать другое задание.</p>
      ${button('gtWrite','Перейти к наблюдению','dj-gold')}
      ${button('gtSwap','Другое задание','dj-quiet')}
      ${archiveButton()}`,'Задание дня · '+title());
  }
  function write(){
    frame('gtWrite','Что хочется запомнить?',`
      <div class="gt-quote">${prompts[id][1]}</div>
      <label>За что хочется сказать спасибо?<textarea id="gtNote" maxlength="800" placeholder="Можно оставить пустым">${esc(note)}</textarea></label>
      <p class="dj-hint">Любой отклик подходит. Заметка останется на этом устройстве.</p>
      ${button('gtSave',base?'Сохранить изменения':'Отметить выполнение','dj-gold')}
      ${button('back',base?'Отменить':'К заданию','dj-quiet')}`,title());
    document.querySelector('#journal #gtNote').oninput=e=>{note=e.target.value;};
  }
  function detail(day,justSaved=false){
    d=day;base=load()?.[d];note='';
    if(!base||!prompts[base.id])return archive();
    id=base.id;
    frame('gtDetail',justSaved?'Момент сохранён':prompts[id][0],`
      <div class="dj-heaven gt-card">${companion('reward','#ffcc70',8,0)}
        <small>✦　${dateText(d)}</small>${justSaved?prompts[id][0]:''}</div>
      ${base.note?'<blockquote class="gt-note">'+esc(base.note)+'</blockquote>':''}
      <details class="es-word"><summary>Задание дня</summary><p>${prompts[id][1]}</p></details>
      ${button('gtWrite',base.note?'Изменить заметку':'Добавить заметку','dj-outline')}
      ${archiveButton()}${button('home','В дневник','dj-gold')}
      ${button('gtDelete','Удалить отметку и заметку','dj-quiet')}`,'Благодарность');
  }
  function archive(){
    const all=load(),list=days(all).filter(x=>x.startsWith(filter));
    frame('gtArchive','Мои благодарности',`
      <p>${filter?dateText(filter+'-01',{month:'long',year:'numeric'}):'За всё время'} · дней ${list.length}</p>
      ${list.map(x=>button('gtRead:'+x,`<small>${dateText(x)}</small>${prompts[all[x].id][0]}`,'dj-choice gt-entry')).join('')}
      ${list.length?'':'<p>Здесь появятся дни, когда ты выполняешь задания. Можно пропускать дни и возвращаться в своём ритме.</p>'}
      ${filter?button('gtAll','Показать все дни','dj-outline'):''}
      ${button('gratitude','К заданию сегодня','dj-gold')}`,'Летопись');
    if(!all)status('Не удалось прочитать заметки на устройстве.');
  }
  function save(remove){
    const all=load();
    if(!all)return status('Нет доступа к памяти устройства. Изменения не сохранены.');
    if(JSON.stringify(all[d]??null)!==JSON.stringify(base))return status('Запись изменилась. Открой её заново.');
    if(remove)delete all[d];
    else all[d]={id,note:note.trim()};
    try{localStorage.setItem(storage(),JSON.stringify(all));}
    catch{return status('Не удалось сохранить изменения. Проверь свободное место.');}
    note='';base=null;
    if(remove)archive();else detail(d,true);
  }
  let fromArchive=false;
  function handle(a,v,page){
    if(a==='gratitude'||a==='gtMonth'){
      fromArchive=false;
      open(page==='sky'?'sky':'home',a==='gtMonth'?v:'');
    }else if(a==='gtArchive'){
      if(!base&&note.trim()&&!confirm('Открыть архив без сохранения текста?'))return true;
      archive();
    }
    else if(a==='gtRead'){fromArchive=true;detail(v);}
    else if(a==='gtAll'){filter='';archive();}
    else if(a==='gtSwap'){
      if(note.trim()&&!confirm('Сменить задание и убрать несохранённый текст?'))return true;
      note='';id=(id+1)%prompts.length;task();
    }
    else if(a==='gtWrite'){if(base)note=base.note;write();}
    else if(a==='gtSave')save(false);
    else if(a==='gtDelete'){if(confirm('Удалить отметку и заметку за '+title()+'?'))save(true);}
    else return false;
    return true;
  }
  function back(page){
    if(page==='gtWrite'){if(base)detail(d);else task();}
    else if(page==='gtDetail'&&fromArchive)archive();
    else if(page.startsWith('gt')){clear();if(origin==='sky')sky();else home();}
    else return false;
    return true;
  }
  function clear(){base=null;note='';fromArchive=false;}
  function dayCard(day){
    const item=load()?.[day],prompt=prompts[item?.id];
    if(!prompt)return '';
    return `<article class="dj-card gt-day"><h3>Благодарность · ${prompt[0]}</h3>
      <p>${esc(item.note||prompt[1])}</p></article>`;
  }
  return {dayCard,sealDates:()=>days(load()),link,archiveLink,months,handle,back,open,clear,noteFor:d=>load()?.[d]?.note};
};

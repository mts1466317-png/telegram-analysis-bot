// An original sequence based on Atlas §§4.3.2, 4.4.3, 4.5, 5.7 and 10.15.
// The index is the position on the journey, not the number of days since signup.
window.journeyGuide=({key,dateKey,dateText,frame,button,esc,companion,home,sky,status,context})=>{
  const chapters=[
    ['Замечать','#ffcd82','Как я узнаю, что со мной происходит?'],
    ['Понимать','#a9d8ff','Что для меня важно в этих ситуациях?'],
    ['Выбирать','#8aead0','Как мне действовать с учётом своих потребностей?']
  ];
  const steps=[
    ['Остановиться на миг','Выбери обычный момент сегодня. Вспомни одну деталь вокруг и назови то, что происходило внутри тебя.','Что удалось заметить в этой паузе?'],
    ['Сигнал тела','Прислушайся к телу. Где сейчас ощущается тепло, тяжесть, лёгкость или напряжение? Если ничего не выделяется, это тоже наблюдение.','Как бы ты описал это ощущение своими словами?'],
    ['Оттенок эмоции','Вспомни сегодняшний отклик. Подбери два близких слова, например «раздражение» и «злость». Примерь каждое к своему опыту.','Какое слово ближе и почему?'],
    ['Сила волны','Выбери одну эмоцию. Оцени её силу в начале события и сейчас по шкале от 1 до 10. Значения могут совпасть.','Что происходило между этими двумя моментами?'],
    ['Событие и догадка','Опиши знакомый эпизод так, как его могла бы записать камера. Затем вспомни, какой смысл ты придал происходящему.','Что можно проверить, а что остаётся догадкой?'],
    ['Первый порыв','Вспомни момент, когда захотелось сразу что-то сделать. Мысленно остановись перед действием и назови свой порыв.','Какое ещё действие было возможно в тот момент?'],
    ['Взгляд Наблюдателя','Перечитай свои первые заметки или вспомни один яркий момент. Попробуй описать его без оценки себя.','Какой сигнал в себе теперь легче узнать?'],
    ['За желанием','Назови одно сегодняшнее «хочу». Представь, что это уже случилось. Заметь, что стало для тебя возможным.','Какую потребность могло выражать это желание?'],
    ['Два желания сразу','Вспомни два желания, которые трудно совместить. Например, хочется отдохнуть и одновременно побыть с друзьями.','Какой маленький шаг учитывает оба желания?'],
    ['Голос тела','Вспомни, когда сегодня тело просило о чём-то простом. Если хочется, дай себе минуту отдыха или устройся поудобнее.','Как ты замечаешь, что пора позаботиться о себе?'],
    ['Быть услышанным','Вспомни недавний разговор. Что было ценно именно тогда — поддержка, обмен опытом, признание или что-то своё?','Как можно было попросить об этом прямо?'],
    ['Внутренний ориентир','Вспомни поступок, после которого у тебя осталось чувство внутреннего согласия. Дай этому чувству имя.','Какая ценность проявилась в поступке?'],
    ['Вопрос к сердцу','Выбери ситуацию, о которой можешь спокойно подумать. Заметь свою мысль и отклик тела. Если бы ощущение могло говорить, что бы оно сказало?','Какое чувство или потребность хочется услышать?'],
    ['Что для меня важно','Вернись к заметкам второй главы. Найди одну потребность, которой хотелось бы дать больше места.','Какую поддержку ты можешь себе предложить?'],
    ['Мой мотив','Выбери один сегодняшний поступок. Вспомни, чего ты ждал от него в тот момент. Позволь себе заметить несколько мотивов.','Какой из мотивов больше всего повлиял на выбор?'],
    ['Один посильный шаг','Возьми желание из второй главы или назови сегодняшнее. Подбери действие, которое можно выполнить за несколько минут.','С чего хочется начать?'],
    ['Честные слова','Закончи фразу «Сейчас для меня важно…». Произнеси её про себя или вслух. Делиться ею с кем-либо необязательно.','Какие слова точнее всего передают твоё намерение?'],
    ['Попробовать иначе','В знакомой ситуации заметь привычный порыв. Если это уместно, попробуй маленькое изменение, например паузу перед ответом.','Что ты заметил после своего выбора?'],
    ['Что изменилось','Вспомни шаг последних дней. Отдельно назови, на что ты надеялся и какой результат уже виден.','Что стало яснее, а что ещё рано оценивать?'],
    ['Благодарность в действии','Вспомни то, за что хочется сказать спасибо. Подумай, как выразить это небольшим поступком для себя или другого человека.','Какой способ выразить благодарность тебе близок?'],
    ['Взять с собой','Вернись к первому дню и к итогам двух глав. Что осталось таким же? Что ты замечаешь теперь?','Какое одно наблюдение или действие хочется сохранить в своей жизни?']
  ];
  const storage=()=>key()+':journey-v1';
  const last=rows=>rows[rows.length-1];
  const ready=rows=>rows.length<steps.length&&(!rows.length||last(rows).day<dateKey());
  let origin,index,snapshot;
  function read(){
    try{
      const raw=localStorage.getItem(storage());
      const rows=raw===null?[]:JSON.parse(raw);
      if(Array.isArray(rows)&&rows.length<=steps.length&&rows.every((r,i)=>
        /^\d{4}-\d\d-\d\d$/.test(r.day)&&typeof r.note==='string'&&(!i||r.day>rows[i-1].day)))return rows;
    }catch{}
    return null;
  }
  function link(){
    const rows=read(),n=rows?.length||0;
    const caption=!rows?'Открыть маршрут':n===21?'Все 21 звезда · мои итоги':ready(rows)?'День '+(n+1)+' · '+steps[n][0]:'Пройдено '+n+' из 21 · продолжим завтра';
    return button('journey21',`<span aria-hidden="true">✧</span><span>Путешествие на 21 день<small>${caption}</small></span>›`,'jr-link');
  }
  function constellation(rows,c){
    const y=[[42,16,37,22,49,28,14],[20,44,50,17,50,44,20],[47,33,16,42,24,37,13]][c];
    const points=y.map((h,i)=>[7+i*86/6,h]);
    const path=pts=>pts.map(p=>p.join(',')).join(' ');
    const count=Math.min(7,Math.max(0,rows.length-c*7));
    return `<section class="jr-group" style="--ray:${chapters[c][1]}">
      <div>${chapters[c][0]}<small>${count} / 7</small></div>
      <div class="jr-track"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${path(points)}" fill="none" stroke="#fff4d54d" vector-effect="non-scaling-stroke" stroke-dasharray="2 3"/>
      <polyline points="${path(points.slice(0,count))}" fill="none" stroke="var(--ray)" vector-effect="non-scaling-stroke"/></svg>
      ${points.map(([x,h],j)=>{
        const i=c*7+j,done=i<rows.length,current=i===rows.length&&ready(rows);
        return `<button type="button" data-do="jrStar:${i}" class="${done?'lit':current?'current':''}" style="left:${x}%;top:${h}%" aria-label="День ${i+1}. ${steps[i][0]}. ${done?'Пройден':current?'Сегодня':'Предстоит'}"><b>${done?'✦':current?'✧':'·'}</b>${i+1}</button>`;
      }).join('')}</div></section>`;
  }
  function map(){
    snapshot=null;
    const rows=read();
    if(!rows)return frame('jrMap','Маршрут недоступен','<p>Не удалось прочитать прогресс на устройстве.</p>'+button('back','Назад','dj-outline'));
    const n=rows.length,available=ready(rows);
    frame('jrMap',n===21?'Путь пройден':'Путешествие на 21 день',`
      <div class="dj-heaven jr-sky"><small>Зажжено звёзд · ${n} из 21</small>
      ${chapters.map((_,i)=>constellation(rows,i)).join('')}</div>
      ${n===21?button('jrTotal','Открыть итоги','dj-gold'):available?button('jrStar:'+n,'День '+(n+1)+' · '+steps[n][0],'dj-gold'):
        button('jrStar:'+(n-1),'Сегодня · '+steps[n-1][0]+' ✓','dj-gold')}
      <p class="dj-hint">${n===21?'Коснись звезды, чтобы перечитать свой ответ.':available?'Один шаг в день. Коснись звезды, чтобы открыть день. После перерыва продолжишь с того же места.':'Следующий шаг откроется в полночь по Москве.'}</p>
      <small>Прогресс и заметки хранятся на этом устройстве.</small>`,'Моя Вселенная');
  }
  function journal(rows,from,to){
    return rows.slice(from,to).map((r,j)=>`<div class="jr-entry"><b>${from+j+1}. ${steps[from+j][0]}</b>
      <small>${dateText(r.day)}</small><p>${esc(r.note)||'Шаг пройден без заметки'}</p></div>`).join('');
  }
  const pendingKey=()=>storage()+':pending';
  function draft(i){
    try{
      const item=JSON.parse(localStorage.getItem(pendingKey())||'null');
      return item?.i===i&&typeof item.note==='string'?item.note:'';
    }catch{return '';}
  }
  function show(i){
    const rows=read();
    if(!rows||!steps[i])return map();
    const c=Math.floor(i/7),[name,task,question]=steps[i];
    if(i>=rows.length&&(i!==rows.length||!ready(rows))){
      return frame('jrDay',name,`<div class="dj-heaven jr-hero">${companion('still',chapters[c][1],4,rows.length)}
        <p>${chapters[c][2]}</p></div><p>День ${i+1} откроется после предыдущих шагов. Новый шаг доступен с начала следующего дня по Москве.</p>
        ${button('jrMap','К карте','dj-gold')}`,chapters[c][0]);
    }
    index=i;snapshot=JSON.stringify(rows);
    const saved=rows[i],d=saved?.day||dateKey();
    const pending=saved?'':draft(i);
    const recap=(i+1)%7===0||[15,18].includes(i);
    const prior=recap?journal(rows,i===20?0:Math.max(0,i-7),i):'';
    frame('jrDay',name,`<div class="dj-heaven jr-hero" style="--ray:${chapters[c][1]}">
      ${companion(saved?'reward':'still',chapters[c][1],5,rows.length)}<small>${chapters[c][0]} · ${dateText(d)}</small><p>${task}</p></div>
      ${prior?'<details class="es-word"><summary>Предыдущие шаги</summary>'+prior+'</details>':''}
      ${context(d)}
      <label>${question}<textarea id="jr-note" maxlength="900" placeholder="Можно ответить про себя">${esc(saved?.note??pending)}</textarea></label>
      <small class="jr-sync" role="status">${pending?'Черновик восстановлен':saved?'':'Черновик сохраняется на устройстве'}</small>
      ${button('jrSave',saved?'Сохранить изменения':'Зажечь звезду','dj-gold')}
      ${button('jrMap','К карте','dj-quiet')}`,'День '+(i+1)+' из 21');
    if(!saved){
      const field=document.querySelector('#journal #jr-note');
      field.oninput=()=>{
        const hint=document.querySelector('#journal .jr-sync');
        try{
          if(read()?.length!==i){hint.textContent='Прогресс изменился. Открой карту заново.';return;}
          if(field.value)localStorage.setItem(pendingKey(),JSON.stringify({i,note:field.value}));
          else localStorage.removeItem(pendingKey());
          hint.textContent=field.value?'Черновик сохранён на устройстве':'';
        }catch{hint.textContent='Не удалось сохранить черновик.';}
      };
    }
  }
  function save(){
    const rows=read(),d=dateKey();
    if(!rows||snapshot!==JSON.stringify(rows))return status('Прогресс изменился. Открой карту заново.');
    const editing=!!rows[index];
    if(!editing&&(index!==rows.length||!ready(rows)))return map();
    const note=document.querySelector('#journal #jr-note').value.trim();
    rows[index]={day:rows[index]?.day||d,note};
    try{localStorage.setItem(storage(),JSON.stringify(rows));}
    catch{return status('Сохранить не удалось. Проверь свободное место на устройстве.');}
    snapshot=null;
    if(editing)return map();
    try{localStorage.removeItem(pendingKey());}catch{}
    if(rows.length===21)return total();
    const done=rows.length%7===0;
    frame('jrReward',done?'Глава пройдена':'Звезда зажглась',`
      <div class="dj-heaven jr-sky">${companion('reward','#ffd586',8,rows.length)}${constellation(rows,Math.floor(index/7))}</div>
      <p>${done?'Следующая глава · '+chapters[(index+1)/7][0]+'<br>':''}Завтра · ${steps[index+1][0]}</p>
      ${button('jrMap','К карте · '+rows.length+' из 21','dj-gold')}${button('home','В дневник','dj-outline')}`,'День '+rows.length+' из 21');
  }
  function total(){
    const rows=read();
    if(rows?.length!==21)return map();
    frame('jrTotal','Мои открытия',`<div class="dj-heaven jr-hero">${companion('reward','#ffdc8c',10,21)}
      21 звезда<small>${dateText(rows[0].day)} — ${dateText(rows[20].day)}</small></div>
      ${[6,13,20].map((i,c)=>`<details class="es-word"><summary>${chapters[c][0]} · 7 дней</summary>${journal(rows,i-6,i+1)}</details>
        <p class="jr-answer">${esc(rows[i].note)}</p>`).join('')}
      ${button('jrMap','К созвездиям','dj-gold')}`,'Путешествие завершено');
  }
  function open(from){origin=from;map();}
  function back(page){
    if(page==='jrMap'){if(origin==='sky')sky();else home();}
    else if(page.startsWith('jr'))map();
    else return false;
    return true;
  }
  function handle(a,v,page){
    if(a==='journey21')open(page);
    else if(a==='jrStar')show(Number(v));
    else if(a==='jrSave')save();
    else if(a==='jrTotal')total();
    else if(a==='jrMap')map();
    else return false;
    return true;
  }
  return {link,open,back,handle,sealDates:()=>(read()||[]).map(r=>r.day)};
};

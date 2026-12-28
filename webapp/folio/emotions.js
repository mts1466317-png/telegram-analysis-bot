// The author's vocabulary follows the diary palette. These are examples, not a test of the reader.
window.emotionSchool = ({palette,key,dateKey,frame,button,home,sky,status}) => {
  const lessons = [
    ['Когда что-то идёт вразрез с нашими желаниями или границами, может появиться гнев.',
     'Что мне захотелось изменить или защитить?',
     ['Что-то не устраивает. Уже хочется иначе.','Я смотрю на готовую работу. Вроде всё на месте, но результат меня не устраивает.'],
     ['Что-то задевает снова и снова, терпения становится меньше.','Сосед в десятый раз щёлкает ручкой. С каждым щелчком всё труднее сосредоточиться.'],
     ['Есть явный внутренний протест и желание действовать.','Друг без спроса берёт мой телефон. Хочу тут же забрать его и сказать «Хватит!»'],
     ['Особенно задевает то, что кажется несправедливым.','Коллегу обвинили в чужой ошибке. Хочется встать и сказать, как нечестно с ним поступили.'],
     ['Гнев такой силы, что трудно удержаться от резкой реакции.','В споре меня словно захлестнуло. Сжимаю кулаки и едва удерживаюсь от крика.']],
    ['Радость можно узнать и по тихому наслаждению моментом, и по порыву поделиться им с другими.',
     'Что мне захотелось продолжить или повторить?',
     ['Приятно само переживание здесь и сейчас.','Утром держу в ладонях тёплую чашку и смакую первый глоток.'],
     ['Появляется игривость, хочется шутить и смеяться.','Мы с друзьями придумываем нелепые рифмы и хохочем до слёз.'],
     ['Радость даёт энергию взяться за что-то.','После концерта у меня столько идей, что хочется прямо сейчас сесть за свою песню.'],
     ['Что-то настолько восхищает, что хочется воскликнуть «Как же красиво!»','На закате море стало золотым. Замираю от восхищения и зову друзей посмотреть.'],
     ['Волна радостного подъёма окрашивает всё вокруг.','Мы победили! Уже час иду по городу словно на крыльях, и даже пробки кажутся прекрасными.']],
    ['Печаль бывает связана с потерей, расставанием или тем, что важное для нас не случилось.',
     'Что оказалось для меня особенно ценным?',
     ['Стало тяжело оттого, что надежда не оправдалась.','Ждал встречи неделю, а её отменили. День сразу потускнел.'],
     ['Тихая печаль, иногда рядом с тёплыми воспоминаниями.','Перелистываю школьный альбом. Улыбаюсь, но немного щемит внутри.'],
     ['Всё кажется безрадостным, трудно увидеть перспективу.','После нескольких отказов смотрю на список дел. Руки опускаются, начинать заново совсем не хочется.'],
     ['Остро ощущается отсутствие кого-то или чего-то дорогого.','Я далеко от дома. Так не хватает родного двора и знакомых голосов за окном.'],
     ['Глубокая печаль в связи с тяжёлой утратой.','После потери близкого человека особенно больно видеть его пустое кресло.']],
    ['Страх может появиться, когда мы замечаем угрозу или представляем, что что-то пойдёт не так.',
     'Что помогло бы мне ощутить больше безопасности?',
     ['Здесь это сигнал об угрозе. Сама опасность — обстоятельство, которое мы замечаем.','Вижу трещины на льду впереди. Замечаю риск и решаю не идти дальше.'],
     ['В этой группе речь об осторожности перед силой чего-либо. Уважение к человеку может существовать и без страха.','Хорошо знаю силу моря. Даже в ясный день отношусь к большим волнам с почтением и держу дистанцию.'],
     ['Короткая резкая реакция на неожиданность.','Дверь с грохотом захлопнулась. Я вздрогнул и тут же выдохнул.'],
     ['Беспокойство о том, что может произойти.','Собеседование только завтра, но я уже весь вечер перебираю, что может пойти не так.'],
     ['Страх такой силы, что на мгновение можно оцепенеть.','В кошмаре я оказался на краю пропасти. Стало так страшно, что не мог пошевелиться.']],
    ['Удивление возникает при встрече с чем-то неожиданным. Иногда вслед за ним приходит другая эмоция.',
     'Что я ожидал и что случилось на самом деле?',
     ['Событие не укладывается в привычное объяснение.','На часах полдень, а кафе закрыто. Перечитываю часы работы и пытаюсь понять, как так вышло.'],
     ['Внезапно трудно выбрать, что делать или говорить.','Меня неожиданно позвали на сцену. Стою с микрофоном и не знаю, с чего начать.'],
     ['Увиденное настолько необычно, что трудно поверить глазам.','Фокусник достал мою карту из запечатанной бутылки. Смотрю во все глаза. Как это возможно?'],
     ['Новость глубоко затронула и изменила представление о чём-то.','Из старого письма узнаю о неизвестной части истории семьи. Несколько дней всё переосмысливаю.']],
    ['Отвращение можно заметить по желанию отстраниться, отвернуться или прекратить контакт.',
     'От чего мне захотелось отдалиться?',
     ['Неприятно даже прикасаться, хочется избежать контакта.','Беру липкую ручку двери двумя пальцами и сразу хочу вымыть руки.'],
     ['Что-то противоречит моим ценностям, и я внутренне это отвергаю.','Компания предлагает высмеять новичка. Мне чужд сам этот способ развлекаться.'],
     ['Очень сильное отвращение с почти телесным протестом.','Открыл контейнер с испорченной едой. От запаха сразу затошнило, хочется уйти.']],
    ['Покой в нашем дневнике — нейтральное состояние. Его тоже можно замечать.',
     'Как я узнаю, что сейчас мне спокойно?',
     ['Внимание свободно, ни одна яркая эмоция не выходит на первый план.','Сижу у окна. Вижу, как качаются ветки. Никуда не спешу, внутри ровно.']]
  ];
  const chapters=palette.map(([name,color,...tones],i)=>({
    name,color,intro:lessons[i][0],prompt:lessons[i][1],
    cards:tones.map((word,j)=>({word,id:i+'-'+j,meaning:lessons[i][j+2][0],scene:lessons[i][j+2][1]}))
  }));
  const cards=chapters.flatMap(c=>c.cards);
  const storeKey=()=>key()+':school-v1';
  function load(){
    try{return JSON.parse(localStorage.getItem(storeKey())||'{}')||{};}catch{return {};}
  }
  let progress={}, chapter, target, origin, choices, solved;
  const known=c=>Boolean(progress[c.id]);
  const score=()=>cards.filter(known).length;
  const complete=c=>c.cards.every(known);
  const meter=(n,total)=>`<progress class="es-meter" aria-label="Пройдено заданий" value="${n}" max="${total}"></progress>`;
  // Atlas §§4.4.1, 4.5 and 10.15. Fictional situations, never scored diary entries.
  const stories=[
    ['Сообщение без ответа','#92d6ff',[
      ['Телесная реакция','Лена прочитала моё сообщение и молчит. У меня сжались плечи. Кажется, я её обидел.','Что герой заметил в теле?',
       [['Плечи сжались','Напряжение можно почувствовать прямо сейчас. Что означает молчание Лены, пока неизвестно.'],['Лена обиделась','Это предположение о Лене. Что герой чувствует в собственном теле?'],['Ответа пока нет','Это факт из переписки. А как откликнулось тело?']],
       'Как тело подсказывает тебе, что ты волнуешься?'],
      ['Отношение к человеку','Сначала я разозлился. Потом немного успокоился. Мне по-прежнему дорога Лена, хотя я думаю, что она меня избегает.','Что осталось важным для героя, когда первая реакция стихла?',
       [['Мне дорога Лена','Злость прошла, а тёплое отношение осталось. Его можно заметить даже во время разногласий.'],['Я разозлился','Это первая реакция. Что осталось после неё?'],['Она меня избегает','Это попытка объяснить молчание. Что герой говорит о своём отношении к Лене?']],
       'Что ты чувствуешь к близкому человеку, когда обида стихает?']
    ]],
    ['Вечер после работы','#ffd783',[
      ['Две потребности','Сил почти нет, хочется прилечь. И так хочется, чтобы кто-нибудь выслушал, как прошёл мой день.','Какие две потребности звучат в этих словах?',
       [['Отдых и поддержка','Тело просит отдыха, а человеку хочется быть услышанным. Обе потребности можно учитывать одновременно.'],['Отдых и признание','Усталость заметна. Есть ли просьба оценить успехи или хочется просто выговориться?'],['Безопасность и поддержка','Желание выговориться ты заметил. О чём говорит желание прилечь?']],
       'Какие два желания у тебя сегодня возникали одновременно?'],
      ['Способ позаботиться о себе','Друг зовёт в гости. Я хочу поговорить с ним, но на дорогу совсем нет сил.','В каком варианте есть место и отдыху, и разговору сегодня?',
       [['Прилечь и предложить созвониться','Разговор по телефону позволяет остаться дома и побыть на связи. Это один из возможных вариантов.'],['Лечь спать и написать завтра','Так можно отдохнуть. В каком варианте разговор тоже состоится сегодня?'],['Поехать через весь город','Встреча даст возможность поговорить. Как ещё можно это сделать, сберегая силы?']],
       'Какой маленький шаг учёл бы сразу две твои потребности?']
    ]],
    ['Один поступок, два мотива','#cfb1ff',[
      ['Мотив поступка','Ира и Саша остались помочь с выставкой. Ире хотелось поддержать подругу. Саша надеялся, что его заметит куратор.','Что мы узнали бы, если бы только видели их поступок?',
       [['Оба остались помогать','Поступок виден со стороны. О разных мотивах мы узнали из рассказа ребят.'],['Оба ждали признания','Об этом желании рассказал Саша. Что видно без его объяснения?'],['Оба хотели поддержать подругу','Так объяснила свой выбор Ира. Можно ли увидеть намерение Саши со стороны?']],
       'Зачем тебе хотелось сделать то, что ты сегодня сделал?'],
      ['Результат действия','Я остался, чтобы куратор увидел мои работы. Мы успели открыть выставку вовремя. Увидел ли он мои картины, я пока не знаю.','Какой результат Саша уже может записать в дневник?',
       [['Выставка открылась вовремя','Общий результат уже известен. К личной цели Саша может вернуться позже и дополнить запись.'],['Куратор заметил картины','Саша на это надеялся. Что уже произошло наверняка?'],['Куратор прошёл мимо','Отсутствие ответа оставляет вопрос открытым. Какой итог уже можно проверить?']],
       'Что изменилось после твоего поступка? Что станет понятно позже?']
    ]]
  ];
  const exercises=stories.flatMap(([name,color,pair],i)=>pair.map(([word,scene,question,options,prompt],j)=>
    ({id:'story-'+i+'-'+j,name,color,word,scene,question,options,prompt})));
  let current;
  const countStories=()=>exercises.filter(known).length;
  function journey(){
    progress=load();
    const n=countStories();
    frame('journey','От реакции к выбору',`<div class="dj-heaven">
      <div class="es-trail" aria-hidden="true">${exercises.map(c=>known(c)?'✦':'☆').join(' ')}</div>
      <small>${n===6?'Ясный взгляд · 6 из 6':'Пройдено · '+n+' из 6'}</small>${meter(n,6)}</div>
      <p>Три истории по два вопроса. Ищи подсказки в словах героев. Личные вопросы в конце каждого задания можно просто обдумать.</p>
      ${stories.map(([name,color],i)=>{
        const pair=exercises.slice(i*2,i*2+2);
        return button('story:'+i,`<i style="--tone:${color}"></i>${name}<small>${pair.filter(known).length}/2</small>`,'es-row');
      }).join('')}${button('learn','Все главы','dj-quiet')}`,'Школа осознанности');
  }
  function story(index){
    current=index;
    const c=exercises[index];
    const order=[0,1,2];
    for(let j=2;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [order[k],order[j]]=[order[j],order[k]];
    }
    frame('story',c.name,`<div class="dj-heaven es-scene">«${c.scene}»</div>
      <p>${c.question}</p>${order.map(j=>button('tryStory:'+j,c.options[j][0],'dj-outline')).join('')}
      <div class="es-feedback" aria-live="polite"></div>`,'История '+(1+Math.floor(index/2))+' · Вопрос '+(index%2+1)+' из 2');
  }
  function tryStory(j,box){
    const c=exercises[current];
    if(j){
      const feedback=box.querySelector('.es-feedback');
      feedback.textContent=c.options[j][1]+' Попробуй ещё раз.';
      feedback.scrollIntoView({block:'nearest'});
      return;
    }
    if(!record(c))return;
    const n=countStories();
    const next=exercises.findIndex(x=>!known(x));
    frame('reward',c.word,`<div class="dj-heaven es-reward" style="--tone:${c.color}">
      <small>${c.options[0][1]}</small>${meter(n,6)}<small>${n===6?'✦ Ясный взгляд · ':''}${n} из 6</small></div>
      <div class="dj-card"><h3>Вспомни свой опыт</h3>${c.prompt}</div>
      ${current%2===0?button('continueStory','Второй вопрос','dj-gold'):next>=0?button('story:'+Math.floor(next/2),'Следующая история','dj-gold'):button('sky','Мои достижения','dj-gold')}
      ${button('journey','Все истории','dj-outline')}${button('home','Вернуться в дневник','dj-quiet')}`,'От реакции к выбору');
  }
  function link(){
    progress=load();
    return button('learn',`Школа осознанности <small>Эмоции · ${score()}/28　Истории · ${countStories()}/6</small>${meter(score()+countStories(),cards.length+exercises.length)}`,'dj-choice es-entry');
  }
  function constellation(){
    const rays=chapters.map((c,i)=>{
      const dots=c.cards.map((card,j)=>`<circle cx="90" cy="${58-j*9}" r="3" stroke="${c.color}" fill="${known(card)?c.color:'#151932'}"/>`).join('');
      return `<g transform="rotate(${360*i/7} 90 90)">
        <path d="M90 64Q53 32 90 7Q127 32 90 64Z" fill="${c.color}" fill-opacity="${complete(c) ? .53 : .06}" stroke="${c.color}" stroke-opacity=".6"/>
        <path d="M90 64V12" stroke="${c.color}" opacity=".4"/>${dots}
        <path d="M90 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="${complete(c)?'#fff4bf':'#595974'}"/></g>`;
    }).join('');
    return `<div class="dj-heaven es-orbit"><svg viewBox="0 0 180 180" aria-hidden="true">${rays}
      <circle cx="90" cy="90" r="23" stroke="#f6d295" fill="#161c36"/>
      <text x="90" y="97" font-size="22" fill="#ffe1a5" text-anchor="middle">${score()}</text>
      </svg><div>${score()===cards.length?'Палитра души':'Созвездие эмоций'}</div>
      <small>Задания · ${score()} из ${cards.length}　 Главы · ${chapters.filter(complete).length} из 7</small>${meter(score(),cards.length)}</div>`;
  }
  function atlas(from){
    if(from)origin=from;
    progress=load();
    current=null;
    frame('atlas','Школа осознанности',button('journey',`От реакции к выбору <small>Три истории · Вопросы ${countStories()}/6</small>`,'dj-choice')+constellation()+
      '<p>Выбери главу. За каждую разгаданную ситуацию загорается звезда. Можно повторять без штрафов.</p>'+
      chapters.map((c,i)=>button('lesson:'+i,`<i style="--tone:${c.color}"></i>${c.name}<small>${complete(c)?'✦ ':''}${c.cards.filter(known).length} / ${c.cards.length}</small>`,'es-row')).join('')+
      button('sky','Моя Вселенная','dj-outline'));
  }
  function glossary(i){
    return chapters[i].cards.map(c=>`<details class="es-word"><summary>${c.word}</summary><p>${c.meaning}</p></details>`).join('');
  }
  function lesson(i){
    chapter=chapters[i];
    const n=chapter.cards.filter(known).length;
    frame('lesson',chapter.name,`<div class="dj-heaven"><i class="es-gem" style="--tone:${chapter.color}"></i>
      <small>${chapter.intro}</small>${meter(n,chapter.cards.length)}<small>Задания · ${n} из ${chapter.cards.length}</small></div>
      ${button('play',complete(chapter)?'Сыграть ещё раз':n?'Продолжить игру':'Узнать по ситуации','dj-gold')}
      <section class="dj-card"><h3>${i===6?'О состоянии':'Оттенки'}</h3>${glossary(i)}</section>
      <p><em>${chapter.prompt}</em></p>${button('learn','Все главы','dj-quiet')}`,'Школа эмоций');
  }
  function pick(list){return list[Math.floor(Math.random()*list.length)];}
  function play(){
    const todo=chapter.cards.filter(c=>!known(c));
    target=pick(todo.length?todo:chapter.cards);
    const others=chapter.cards.length>1?chapter.cards:cards;
    const pool=others.filter(c=>c!==target);
    choices=[target];
    while(choices.length<3)choices.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    // Vary the order so the correct position cannot be memorised.
    for(let j=choices.length-1;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [choices[j],choices[k]]=[choices[k],choices[j]];
    }
    solved=false;
    frame('quiz','Какое слово ближе?',`<div class="dj-heaven es-scene">«${target.scene}»</div>
      <p class="dj-hint">Выбери слово для этой истории. В жизни можно переживать несколько эмоций сразу.</p>
      ${choices.map(c=>button('answer:'+c.id,c.word,'dj-outline')).join('')}
      <div class="es-feedback" aria-live="polite"></div>${button('hint','Посмотреть подсказку','dj-quiet')}`,chapter.name+' · '+chapter.cards.filter(known).length+' / '+chapter.cards.length);
  }
  function record(card){
    progress=load();
    if(known(card))return true;
    progress[card.id]=dateKey();
    try{localStorage.setItem(storeKey(),JSON.stringify(progress));return true;}
    catch{delete progress[card.id];status('Не удалось сохранить прогресс. Попробуй ещё раз.');return false;}
  }
  function answer(id,box){
    if(solved)return;
    const response=box.querySelector('.es-feedback');
    const chosen=choices.find(c=>c.id===id);
    if(chosen!==target){
      response.textContent=chosen?chosen.word+'. '+chosen.meaning+' Попробуй ещё раз.':target.meaning;
      response.scrollIntoView({block:'nearest'});
      return;
    }
    const repeat=known(target);
    if(!record(target))return;
    solved=true;
    const finished=complete(chapter);
    const title=repeat?'Верно':score()===cards.length?'Палитра души':finished?'Глава пройдена':'Звезда зажглась';
    frame('reward',title,`<div class="dj-heaven es-reward" style="--tone:${chapter.color}"><b>✦</b>${target.word}
      <small>${target.meaning}</small>${meter(score(),cards.length)}<small>Пройдено · ${score()} из ${cards.length}</small></div>
      <div class="dj-card"><h3>Вспомни свой опыт</h3>${chapter.prompt}</div>
      ${finished?button('learn','Все главы','dj-gold'):button('play','Следующая история','dj-gold')}
      ${button('sky','Мои достижения','dj-outline')}${button('home','Вернуться в дневник','dj-quiet')}`,'Школа эмоций');
  }
  function achievements(month){
    progress=load();
    const newCards=cards.filter(c=>progress[c.id]?.startsWith(month));
    const n=newCards.length;
    const badges=[['Первая искра',score()>0],['Первая глава',chapters.some(complete)],['Семь лучей',chapters.every(c=>c.cards.some(known))],['Палитра души',score()===cards.length]];
    const criteria=['1 задание','Пройти главу','По заданию в каждой главе','Все 28 заданий'];
    badges.push(['Ясный взгляд',countStories()===6]);
    criteria.push('Все 6 вопросов в историях');
    const recent=exercises.filter(c=>progress[c.id]?.startsWith(month));
    return `<section class="es-awards">${constellation()}
      <p>Новых звёзд за выбранный месяц · ${n}</p>
      ${n?'<details class="es-word"><summary>Что удалось распознать</summary><p>'+newCards.map(c=>c.word).join(', ')+'</p></details>':''}
      <h3>Достижения за всё время</h3>
      <div class="es-badges">${badges.map(([name,ok],i)=>`<div class="${ok?'earned':''}"><b>${ok?'✦':'☆'} ${name}</b><small>${criteria[i]}</small></div>`).join('')}</div>
      <p>Вопросов в историях за месяц · ${recent.length}</p>
      ${recent.length?'<details class="es-word"><summary>Чему я учился</summary><p>'+recent.map(c=>c.word).join(' · ')+'</p></details>':''}
      ${button('learn','В Школу осознанности','dj-outline')}</section>`;
  }
  function months(){progress=load();return [...cards,...exercises].filter(known).map(c=>progress[c.id].slice(0,7));}
  function back(page){
    if(page==='atlas'){if(origin==='sky')sky();else home();}
    else if(page==='journey'||page==='lesson')atlas();
    else if(page==='story'||(page==='reward'&&current!=null))journey();
    else if(page==='quiz'||page==='reward')lesson(chapters.indexOf(chapter));
    else return false;
    return true;
  }
  function handle(a,v,page,box){
    if(a==='learn')atlas(page==='home'||page==='sky'?page:null);
    else if(a==='journey')journey();
    else if(a==='story'){
      const start=Number(v)*2;
      story(start+Number(known(exercises[start])&&!known(exercises[start+1])));
    }
    else if(a==='tryStory'&&page==='story')tryStory(Number(v),box);
    else if(a==='continueStory')story(current+1);
    else if(a==='lesson')lesson(Number(v));
    else if(a==='play')play();
    else if(a==='answer'||a==='hint')answer(v,box);
    else return false;
    return true;
  }
  function sealDates(){
    const saved=load(),day=c=>saved[c.id];
    return {chapters:chapters.map(c=>c.cards.map(day)),stories:exercises.map(day)};
  }
  return {sealDates,link,glossary,achievements,months,back,handle,meaning:(i,j)=>chapters[i].cards[j].meaning};
};

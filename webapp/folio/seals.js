// Only dated milestones enter this view. No journal text or separate tracking store.
window.passportSeals=({sources,frame,button,home,sky,scroll})=>{
  const sets=['Дневник','Школа','Благодарность','Путешествие'];
  const inks=['#80203a','#243f7b','#176151','#84440f'];
  const petals=(n,shape)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n})">${shape}</g>`).join('');
  const ray='<path d="M0 -8L4 -20 0 -38 -4 -20Z M0 -14V-30"/>';
  const lens='<path d="M0 0Q-16 -19 0 -36Q16 -19 0 0Z"/>';
  const star='<path d="M0 -34L6 -7 29 0 6 7 0 34 -6 7 -29 0 -6 -7Z M0 -22V22M-17 0H17"/>';
  const eye='<path d="M-36 0Q0 -38 36 0Q0 38 -36 0Z"/><circle r="14"/><circle r="8"/><circle r="4" fill="currentColor"/>';
  const heart='<path d="M0 27C-57 -9 -18 -40 0 -17C18 -40 57 -9 0 27Z"/>';
  const book='<path d="M0 -13Q-17 -25 -31 -18V21Q-16 15 0 25Q16 15 31 21V-18Q17 -25 0 -13V25M-24 -9L-6 -5M-24 -1L-6 3M-24 7L-6 11M24 -9L6 -5M24 -1L6 3M24 7L6 11"/>';
  const icons=[
    '<path d="M-30 30Q-8 3 20 -20M-19 16Q-17 -24 31 -33L25 -9L12 -5L21 -5Q7 13 -19 16Z M-9 4L-5 -10M1 -6L5 -19M-25 31H28"/>',
    '<path d="M-31 15L-21 -12L-5 -7L8 -29L28 -10L11 4L23 25L-31 15"/>'+[[-31,15],[-21,-12],[-5,-7],[8,-29],[28,-10],[11,4],[23,25]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`).join(''),
    eye+'<path d="M-19 -20L-24 -28M0 -23V-34M19 -20L24 -28M0 23V32"/>',
    '<circle r="28"/><circle r="24"/><path d="M-9 8L21 -26L9 -8L-21 26Z M-31 0H-15M31 0H15M0 31V15M0 -31V-15"/><circle r="4"/>',
    '<path d="M-29 -25Q0 -22 0 -33Q0 -22 29 -25V-1Q28 21 0 35Q-28 21 -29 -1Z"/><g transform="scale(.62)">'+book+'</g>',
    petals(12,'<path d="M0 -19L4 -29 0 -37 -4 -29Z"/>')+'<circle r="18"/><circle r="13"/>',
    star+'<path d="M-10 -11L-22 -23M10 -11L22 -23M-10 11L-22 23M10 11L22 23"/>',
    book+'<path d="M0 -20V-34M-8 -21L-16 -32M8 -21L16 -32"/>',
    petals(7,ray)+'<circle r="8"/>',
    petals(7,lens)+'<circle r="13"/><circle r="6"/>',
    '<circle r="33" stroke-dasharray="2 4"/>'+eye,
    heart+'<path d="M0 16V-7M-11 4H11M0 -24V-35M-25 19L-18 27M25 19L18 27"/>',
    petals(12,lens)+'<circle r="11" fill="currentColor"/>',
    '<path d="M-34 13H34M-26 20H26M-14 27H14M-20 12A20 20 0 0 1 20 12M-32 0L-24 4M32 0L24 4M0 -16V-34M14 -11L23 -25M-14 -11L-23 -25"/>',
    '<g transform="translate(0 -7) scale(.75)">'+heart+'</g><path d="M0 31Q-33 28 -34 -7Q-12 0 0 31Q12 0 34 -7Q33 28 0 31Z"/>',
    '<path d="M-37 19L-15 -14L1 2L15 -21L37 19Z M-9 19L1 2M-26 4L-14 -3L-9 0L-6 -4M7 -7L15 -12L21 -7L23 -9"/><g transform="translate(-3 -23) scale(.32)">'+star+'</g>'
  ];
  const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
  function collection(){
    const {diary,school,gratitude,journey}=sources();
    const items=[];
    function add(group,label,rule,meaning,days,goal){
      const dates=days.filter(valid).sort();
      items.push({id:items.length,group,label,rule,meaning,day:dates[goal-1],count:Math.min(dates.length,goal),goal});
    }
    const diarySteps=[
      [1,'Первая строка','Перо оставляет первый след. В дневнике появился момент, к которому можно вернуться.'],
      [7,'Первое созвездие','Семь точек соединяются в созвездие. У каждого дня свой рисунок.'],
      [30,'Наблюдатель','Открытый глаз напоминает о внимании к себе без осуждения.'],
      [90,'Исследователь','Компас напоминает о вопросах, которые помогают выбрать своё направление.'],
      [180,'Хранитель опыта','Книга под защитой щита хранит и радостные, и непростые моменты.'],
      [365,'Год знакомства с собой','Двенадцать лучей солнца отмечают полный круг наблюдений.']
    ];
    diarySteps.forEach(([n,label,meaning])=>add(0,label,n===1?'Сохрани первую запись в дневнике.':'Веди дневник в разные дни. Всего нужно '+n+', перерывы допустимы.',meaning,diary,n));
    const chapters=school.chapters.map(days=>days.filter(valid).sort());
    const cards=chapters.flat();
    add(1,'Первая искра','Разгадай одну ситуацию в главе об эмоции.','Искра отмечает первое знакомство с языком эмоций.',cards,1);
    add(1,'Первая глава','Заверши любую главу об эмоции.','Раскрытая книга посвящена первой изученной главе.',chapters.map((a,i)=>a.length===school.chapters[i].length?a.at(-1):null),1);
    add(1,'Семь лучей','Разгадай хотя бы одну ситуацию в каждой из семи глав.','Каждый луч напоминает об одной из семи граней твоей палитры.',chapters.map(a=>a[0]),7);
    add(1,'Палитра души','Разгадай все 28 ситуаций в главах об эмоциях.','Семь лепестков складываются в один цветок. Здесь есть место каждому переживанию.',cards,28);
    add(1,'Ясный взгляд','Ответь на все шесть вопросов в игре «От реакции к выбору».','Круг вокруг глаза напоминает о паузе между наблюдением и выводом.',school.stories,6);
    add(2,'Тёплый момент','Отметь выполнение первого задания дня. Заметка по желанию.','Сердце отмечает минуту внимания к тому, что тебе дорого.',gratitude,1);
    add(2,'Цветок благодарности','Выполни задания дня в семь разных дней.','Переплетённые лепестки собирают маленькие радости разных дней.',gratitude,7);
    add(3,'Замечать','Пройди первые семь дней путешествия.','Рассвет напоминает о том, как привычные вещи открываются заново.',journey,7);
    add(3,'Понимать','Заверши вторую главу путешествия.','Сердце в ладонях напоминает о бережном отношении к своим потребностям.',journey,14);
    add(3,'Выбирать','Пройди все 21 шаг путешествия.','Три вершины обозначают пройденный путь от наблюдения к осознанному выбору.',journey,21);
    return items;
  }
  const date=d=>d.split('-').reverse().join('.');
  function stamp(item){
    const {id,day,group}=item,serial=String(id+1).padStart(2,'0');
    const ink=day?inks[group]:'#76624f';
    return `<svg viewBox="-84 -84 168 168" class="ps-stamp" aria-hidden="true" style="color:${ink};--tilt:${[-7,5,-4,8][id%4]}deg" fill="none" stroke="currentColor">
      <defs><path id="ps-top-${id}" d="M-58 0A58 58 0 0 1 58 0"/>
      <path id="ps-low-${id}" d="M-68 0A68 68 0 0 0 68 0"/></defs>
      <circle r="78" stroke-width="2.6"/><circle r="74" stroke-dasharray="1 2" stroke-width="3"/>
      <circle r="71"/><circle r="53"/><circle r="50" stroke-width="1.6"/>
      <g stroke-width=".72">${petals(24,'<ellipse cy="-44" rx="8" ry="4"/>')}</g>
      <g fill="currentColor" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-weight="bold">
        <text font-size="11.2" letter-spacing="1.1"><textPath href="#ps-top-${id}" startOffset="50%">ПАСПОРТ ДУШИ</textPath></text>
        <text font-size="13" letter-spacing="1.3"><textPath href="#ps-low-${id}" startOffset="50%">${day?date(day):'№ '+serial}</textPath></text>
        <text x="-62" y="5" font-size="14">✦</text><text x="62" y="5" font-size="14">✦</text></g>
      <g stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${icons[id]}</g></svg>`;
  }
  let origin,tab,offset,selected,known;
  function reset(){known=new Set(collection().filter(x=>x.day).map(x=>x.id));}
  function announce(){
    const all=collection(),newItems=all.filter(x=>x.day&&!known.has(x.id));
    known=new Set(all.filter(x=>x.day).map(x=>x.id));
    return newItems.map(x=>`<details class="ps-issued"><summary>${stamp(x)}<span><small>Новая печать</small>${x.label}</span></summary><p>${x.meaning}</p></details>`).join('');
  }
  function link(){
    const items=collection(),n=items.filter(x=>x.day).length;
    return button('seals',`<span>Печати достижений<small>Небесная канцелярия · ${n} из ${items.length}</small></span>›`,'ps-link');
  }
  function album(restore=false){
    const all=collection(),earned=all.filter(x=>x.day);
    const shown=tab<0?earned:all.filter(x=>x.group===tab);
    if(tab<0)shown.sort((a,b)=>b.day.localeCompare(a.day)||a.id-b.id);
    frame('psAlbum','Печати достижений',`
      <div class="ps-count">✦　${earned.length} из ${all.length}　✦</div>
      <div class="ps-tabs">${['Мои печати',...sets].map((name,i)=>button('psTab:'+(i-1),name)).join('')}</div>
      ${!shown.length?'<p>Сохрани первую запись в дневнике, чтобы зажечь звезду и получить печать «Первая строка».</p>':''}
      <div class="ps-grid">${shown.map(x=>button('psItem:'+x.id,`${stamp(x)}<span>${x.label}</span><small>${x.day?date(x.day):x.count+' из '+x.goal}</small>`,x.day?'ps-given':'ps-wait')).join('')}</div>
      <p class="dj-hint">Печати рассчитаны по сохранённым данным этого устройства. При удалении записей дата и доступность печати могут измениться.</p>
      ${button('back','Назад','dj-outline')}`,'Небесная канцелярия');
    document.querySelectorAll('#journal .ps-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i-1===tab)));
    if(restore){
      scroll(offset);
      document.querySelector('#journal [data-do="psItem:'+selected+'"]')?.focus({preventScroll:true});
    }
  }
  function detail(i){
    selected=i;offset=scroll();
    const x=collection()[i];
    frame('psView',x.label,`<div class="ps-large ${x.day?'ps-given':'ps-wait'}">${stamp(x)}</div>
      <h3>${x.day?'Выдана '+date(x.day):'Ещё не получена'}</h3>
      <p>${x.meaning}</p><div class="dj-card"><b>${x.day?'Условие выполнено':'Как получить'}</b><p>${x.rule}</p>
      ${x.day?'':'<progress class="es-meter" max="'+x.goal+'" value="'+x.count+'"></progress>'+x.count+' из '+x.goal}</div>
      ${button('back','К коллекции','dj-gold')}`,sets[x.group]+' · № '+String(i+1).padStart(2,'0'));
  }
  function handle(a,v,page){
    if(a==='seals'){origin=page;tab=collection().some(x=>x.day)?-1:0;album();}
    else if(a==='psTab'){tab=Number(v);album();}
    else if(a==='psItem')detail(Number(v));
    else return false;
    return true;
  }
  function back(page){
    if(page==='psView')album(true);
    else if(page==='psAlbum'){if(origin==='sky')sky();else home();}
    else return false;
    return true;
  }
  return {reset,announce,link,handle,back};
};

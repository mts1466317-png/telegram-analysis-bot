// Atlas §4.4.3 and the diary transcript (34:10–37:45).
// Matching emotions are prompts for comparison, never evidence of a shared cause.
window.diaryInquiry=({key,read,write,frame,button,companion,esc,dateText,entryTime,emotion,localJSON,status,home,commit})=>{
  const fields=[
    ['cause','Реакция','Что именно вызвало отклик?','Вспомни один момент. Какие слова, поступок или ощущение особенно запомнились?','Я заметил…'],
    ['expectation','Ожидание','Чего ты ожидал в тот момент?','Как, по твоему представлению, всё могло сложиться? Чем это отличалось от того, что произошло?','Мне хотелось, чтобы…'],
    ['belief','Убеждение','Какая мысль стояла за этим?','Попробуй выразить её своими словами. Это пока предположение. Если мысль не приходит, можно идти дальше.','В тот момент мне казалось, что…'],
    ['reflection','Проверка','Всегда ли это так?','Вспомни случай, когда всё было иначе. Что ты замечаешь, сравнивая эти ситуации?','Сейчас я вижу…']
  ];
  const effects=['Помогает','Мешает','Зависит от ситуации','Пока не знаю'];
  const storage=id=>key()+':inquiry:'+id;
  let row,values,part,origin;
  const pending=id=>localJSON(storage(id));
  const hasContent=()=>fields.some(([k])=>values[k]?.trim());
  const caption=r=>dateText(r.day,{day:'numeric',month:'long',year:'numeric'})+entryTime(r);
  const label=r=>r.emotions.map(e=>emotion(e)[0]).join(' · ')||'Без названия';
  function link(r){
    const title=pending(r.id)?'Продолжить исследование':r.inquiry?'Изменить исследование':'Исследовать реакцию';
    return button('inquire:'+r.id,'✧　'+title+'<small>Причины и убеждения · 4 шага</small>','dj-choice rv-card iq-link');
  }
  function summary(r){
    const item=r.inquiry;
    if(!item)return '';
    return `<details class="iq-history"><summary>Моё исследование</summary>
      ${fields.map(([k,name])=>item[k]?.trim()?'<p><small>'+name+'</small><br>'+esc(item[k])+'</p>':'').join('')}
      ${item.effect?'<p>Как это влияет на меня · '+esc(item.effect)+'</p>':''}
      ${button('iqDelete:'+r.id,'Удалить исследование','dj-quiet')}</details>`;
  }
  function compare(){
    const same=read().filter(r=>r.id!==row.id&&r.emotions.some(e=>row.emotions.some(x=>x.id===e.id)))
      .sort((a,b)=>b.id-a.id).slice(0,3);
    if(!same.length)return '';
    return `<details class="iq-history"><summary>Другие записи с той же эмоцией</summary>
      <small>Что общего в этих ситуациях? Чем они отличаются?</small>
      ${same.map(r=>`<p><small>${caption(r)} · ${label(r)}</small><br>${esc(r.note||r.body||r.review?.cause||r.insight||'Без описания')}</p>
      ${r.inquiry?.belief?'<p>Моя мысль · '+esc(r.inquiry.belief)+'</p>':''}`).join('')}</details>`;
  }
  function checkpoint(){
    try{
      localStorage.setItem(storage(row.id),JSON.stringify({part,values,version:row.inquiry?.at||0}));
      document.querySelector('#journal .dj-sync').textContent='✓ Черновик на устройстве';
    }catch{status('Не удалось сохранить черновик на устройстве.');return false;}
    return true;
  }
  function show(n){
    part=n;
    const [k,,question,hint,placeholder]=fields[n];
    const prior=fields.slice(0,n).reverse().find(([prev])=>values[prev]?.trim());
    const context=prior?values[prior[0]]:row.note||row.body||row.insight;
    const title=prior?prior[1]:label(row);
    const openQuestion=n===3&&!values.belief?.trim();
    frame('inquiry',openQuestion?'Что тебе удалось заметить?':question,`
      <section class="dj-heaven iq-sky">
        ${companion('listen','#ffce80',4,0)}
        <small>${caption(row)} · ${title}</small>
        ${context?'<p>'+esc(context)+'</p>':''}
        <div class="iq-track" aria-label="Шаг ${n+1} из 4">${fields.map(([,name],i)=>
          `<button type="button" data-do="iqStep:${i}" aria-current="${i===n?'step':'false'}"><span>${i<=n?'✦':'✧'}</span>${name}</button>`).join('')}</div>
      </section>
      <p class="iq-hint">${openQuestion?'Можно оставить вопрос об убеждении открытым. Что в этой ситуации уже знакомо тебе по другим моментам?':hint}</p>
      ${n===3?compare():''}
      <label>${n===3?'Моё открытие':'Мой ответ'}<textarea data-iq="${k}" maxlength="600" rows="3" placeholder="${placeholder}">${esc(values[k])}</textarea></label>
      ${n===3&&!openQuestion?'<p>Как эта мысль влияет на тебя?</p><div class="dj-chips">'+effects.map((s,i)=>button('iqEffect:'+i,s,values.effect===s?'on':'')).join('')+'</div>':''}
      <div class="dj-savebar"><small class="dj-sync">Все вопросы по желанию</small><div role="status"></div>
        <div>${n===3?button('iqSave','Сохранить исследование','dj-gold'):button('iqNext',values[k]?.trim()?'Дальше →':'Пропустить →','dj-gold')}</div></div>
      ${button('iqLater','Продолжить позже','dj-quiet')}
      ${button('iqDiscard','Удалить черновик','dj-quiet')}`,'Исследование · '+(n+1)+' / 4');
    const next=document.querySelector('#journal [data-do=iqNext]');
    document.querySelector('#journal [data-iq]').oninput=ev=>{
      values[k]=ev.target.value;
      if(next)next.textContent=values[k].trim()?'Дальше →':'Пропустить →';
      checkpoint();
    };
  }
  function start(id,from){
    const records=read();
    row=records.find(r=>r.id===id);
    if(!row)return home();
    origin=from;
    const draft=pending(id);
    values=draft?.values||{...row.inquiry};
    if(!draft&&!row.inquiry&&row.review?.cause)values.cause=row.review.cause;
    show(fields[draft?.part]?draft.part:0);
    if(draft?.version!=null&&draft.version!==(row.inquiry?.at||0))
      status('Сохранённая версия изменилась. Проверь ответы перед сохранением.');
  }
  function leave(){
    if(origin==='home')home();else commit(read(),row.id,false);
  }
  function update(id,remove=false){
    const all=read(),target=all.find(r=>r.id===id);
    if(!target)return status('Запись уже удалена.');
    if(remove){
      if(!confirm('Удалить исследование и его черновик? Сама запись останется.'))return;
      delete target.inquiry;
    }else{
      if(!hasContent())return status('Добавь хотя бы один ответ или выбери «Продолжить позже».');
      if(target.inquiry?.at!==row.inquiry?.at)return status('Исследование изменилось. Открой его заново.');
      target.inquiry={...values,at:Date.now()};
      if(!values.belief?.trim())delete target.inquiry.effect;
    }
    write(all);
    localStorage.removeItem(storage(id));
    commit(all,id,true);
  }
  function handle(action,i,page){
    if(action!=='inquire'&&!action.startsWith('iq'))return false;
    try{
      if(action==='inquire')start(i,page);
      else if(action==='iqDelete')update(i,true);
      else if(action==='iqSave')update(row.id);
      else if(action==='iqLater'){if(checkpoint())home();}
      else if(action==='iqDiscard'){
        if(confirm('Удалить черновик исследования? Сохранённые ответы останутся.')){
          localStorage.removeItem(storage(row.id));leave();
        }
      }else if(action==='iqEffect'){
        values.effect=values.effect===effects[i]?null:effects[i];
        document.querySelectorAll('#journal [data-do^="iqEffect:"]').forEach((el,j)=>{
          el.classList.toggle('on',effects[j]===values.effect);
          el.setAttribute('aria-pressed',String(effects[j]===values.effect));
        });
        checkpoint();
      }else if(['iqStep','iqNext'].includes(action)){
        show(action==='iqStep'?i:part+1);checkpoint();
      }
    }catch{status('Не удалось обновить исследование. Проверь память устройства.');}
    return true;
  }
  return {handle,summary,link,clear:id=>localStorage.removeItem(storage(id)),
    resume:(rows,keys)=>{const r=rows.find(r=>(!keys||keys.has(storage(r.id)))&&pending(r.id));return r?link(r):'';},
    back(){if(part){show(part-1);checkpoint();}else leave();}};
};

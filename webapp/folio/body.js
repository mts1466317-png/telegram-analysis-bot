// Atlas §5.1.1–3 and §4.4. Body locations are observations, never classifiers.
window.bodyGuide = ({key,status,frame,button,home,palette,companion,esc,finish}) => {
  const zones=[
    ['Голова',160,44,53,34],['Горло',160,76,267,70],
    ['Плечи',121,91,53,105],['Грудь',166,119,267,132],
    ['Живот',157,163,53,170],['Руки',226,193,267,223],
    ['Спина',142,144,53,235],['Ноги',180,283,267,298]
  ];
  const sensations=['Сжатие','Холод','Жар','Ком в горле','Тяжесть','Покалывание','Напряжение','Тепло','Лёгкость','Другое','Пока ничего не замечаю'];
  // Alternatives for reflection based only on the person's chosen impulse.
  const prompts=[
    ['Защитить свои границы',[0,3]],['Отойти подальше',[3,5]],['Поделиться с кем-то',[1,4]],
    ['Получить поддержку',[2,3]],['Задержаться в этом моменте',[6,1]],['Разобраться, что случилось',[4,0]],
    ['Пока не знаю',[]]
  ];
  const clues=['Хочется что-то остановить или изменить?','Хочется продлить приятный момент?','Чего-то важного сейчас не хватает?',
    'Хочется убедиться, что ты в безопасности?','Что-то оказалось неожиданным?','Хочется отстраниться от чего-то неприятного?','Сейчас просто спокойно?'];
  let zone,marks,impulse,part,custom;
  const title=()=> 'Через тело · '+(part+1)+' / 4';
  const summary=()=>[zones[zone]?.[0]||'Без точной области',...marks.map(i=>i===9&&custom?custom:sensations[i])].join(' · ');
  const noLabel=()=>button('bsave','Сохранить без названия эмоции','dj-quiet');
  function chart(selected=zone,action='bzone',beam=false){
    const [,tx,ty]=zones[selected]||['',160,119];
    const light=`<path fill="none" stroke="white" stroke-width="2" d="M160 0V119"/>
      <circle cx="160" cy="119" r="45" fill="url(#bsun)"/>
      <circle cx="160" cy="119" r="9" fill="#ffecaa"/>
      <path class="lt-ray" fill="none" stroke="#ffda82" stroke-width="3" d="M160 119 Q194 72 160 37 Q${tx>160?278:42} ${ty/2} ${tx} ${ty}"/>
      <circle cx="${tx}" cy="${ty}" r="29" fill="url(#bsun)"/>`;
    const half='M160 20 C142 20 141 36 144 47 Q147 59 152 62 L151 72 Q150 78 126 82 Q115 84 114 100 L111 122 Q108 132 107 142 Q99 150 96 171 L92 184 Q84 189 82 202 L88 196 L87 214 Q93 224 100 205 L101 188 Q112 171 118 150 L132 113 Q134 135 137 145 Q134 167 127 186 C121 216 132 243 133 267 Q129 285 137 311 L141 341 L132 354 Q131 360 148 357 L152 351 L150 341 Q151 315 154 297 Q155 284 151 267 Q154 244 158 213 L160 200';
    const ink=Array.from({length:115},(_,i)=>`<circle cx="${(i*131)%318}" cy="${(i*i*71)%365}" r="${i%6===0?1:.5}" opacity="${.25+i%5*.14}"/>`).join('');
    const figure=`<path d="${half}" fill="url(#bsilk)" stroke="#ffe2a0" stroke-width=".85"/>
      <path d="M160 104Q141 88 122 90M160 188Q125 147 134 104M160 202Q133 229 142 265L146 339M121 97L115 141L96 188M160 65L147 55" fill="none" stroke="#fff5ca" opacity=".55"/>`;
    return `<div class="ow-panel bs-panel"><div class="bs-map">
      <svg viewBox="0 0 320 376" aria-hidden="true">
        <defs><linearGradient id="bsilk"><stop stop-color="#e0ac67" stop-opacity=".75"/><stop offset=".55" stop-color="#968ef0" stop-opacity=".38"/><stop offset="1" stop-color="#ffe7a4" stop-opacity=".78"/></linearGradient>
        <radialGradient id="bsun"><stop stop-color="#fff8d6"/><stop offset=".21" stop-color="#ffbd53" stop-opacity=".85"/><stop offset="1" stop-color="#fc983f" stop-opacity="0"/></radialGradient></defs>
        <g fill="#ffe5a3">${ink}</g>
        <g fill="none" stroke="#efc57e" opacity=".39"><ellipse cx="160" cy="188" rx="111" ry="179"/><ellipse cx="160" cy="188" rx="105" ry="174" stroke-dasharray="1 4"/><circle cx="160" cy="120" r="92"/><circle cx="160" cy="120" r="84" stroke-dasharray="1 5"/></g>
        ${figure}<g transform="translate(320 0) scale(-1 1)">${figure}</g>
        ${beam?light:zones.map(([,x,y,u,v],i)=>`<path stroke="#ffdb8e" opacity=".67" fill="none" d="M${u} ${v} L${u<160?101:219} ${v} L${x} ${y}"/><circle fill="url(#bsun)" cx="${x}" cy="${y}" r="${selected===i?35:13}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff6cc"/>`).join('')}
      </svg>
      ${beam?'':zones.map(([name,x,y,u,v],i)=>`<button class="bs-zone" style="left:${u/3.2}%;top:${v/3.76}%" data-do="${action}:${i}" aria-pressed="${i===selected}">${name}</button>
        <button tabindex="-1" aria-hidden="true" class="bs-dot" style="left:${x/3.2}%;top:${y/3.76}%" data-do="${action}:${i}"></button>`).join('')}
      </div></div>`;
  }
  const storageKey=()=>key()+':body-draft-v1';
  function pending(){
    try{return JSON.parse(localStorage.getItem(storageKey())||'null');}catch{return null;}
  }
  function clear(){
    try{localStorage.removeItem(storageKey());}catch{status('Не удалось удалить черновик наблюдения.');}
  }
  function persist(){
    try{localStorage.setItem(storageKey(),JSON.stringify({zone,marks,impulse,part,custom}));}
    catch{status('Не удалось сохранить наблюдение на устройстве.');}
  }
  function show(n){
    render(n);
    if(zone!==null){
      const main=document.querySelector('#journal main');
      main.querySelector('[role=status]').insertAdjacentHTML('beforebegin',button('bdiscard','Удалить черновик наблюдения','dj-quiet'));
      persist();
    }
  }
  function render(n){
    part=n;
    if(!n)return frame('body','Где в теле ты это ощущаешь?',chart()+button('bzone:8','Трудно определить место','dj-outline'),title());
    const intro=`<div class="bs-intro">${companion('listen','#ffc675',4,0)}<span>${esc(summary())}</span></div>`;
    if(n===1)return frame('body','Что ты замечаешь?',intro+`<p>Можно выбрать несколько ощущений.</p>
      <div class="dj-chips">${sensations.map((s,i)=>button('bmark:'+i,s,marks.includes(i)?'on':'')).join('')}</div>
      ${marks.includes(9)?'<label>Своими словами<textarea id="bs-other" rows="2" maxlength="120">'+esc(custom)+'</textarea></label>':''}
      ${button('bnext','Продолжить','dj-gold')}`,title());
    if(n===2)return frame('body','Чего тебе сейчас хочется?',intro+
      prompts.map(([s],i)=>button('bimpulse:'+i,s,'dj-outline')).join('')+noLabel(),title());
    const ids=prompts[impulse][1];
    const choice=i=>button('bchoose:'+i,`<i style="--tone:${palette[i][1]}"></i><span>${palette[i][0]}<small>${clues[i]}</small></span>`,'dj-outline bs-option');
    const other=palette.map((_,i)=>i).filter(i=>!ids.includes(i)).map(choice).join('');
    frame('body','Что тебе ближе?',intro+`<p>Прислушайся к себе. Можно оставить вопрос открытым.</p>
      ${ids.map(choice).join('')}${ids.length?'<details class="es-help"><summary>Другие эмоции и состояния</summary>'+other+'</details>':other}
      ${noLabel()}`,title());
  }
  function handle(a,i){
    if(a==='bnext'||a==='bmark')custom=document.getElementById('bs-other')?.value.trim()??custom;
    if(a==='body'){
      const prev=pending();
      if(prev&&[0,1,2,3].includes(prev.part)&&Array.isArray(prev.marks)){
        ({zone,marks,impulse,part,custom}=prev);show(part);
      }else{custom='';zone=null;marks=[];impulse=null;show(0);}
    }
    else if(a==='bdiscard'){if(confirm('Удалить черновик наблюдения?')){clear();home();}}
    else if(a==='bzone'){if(i!==zone){marks=[];custom='';}zone=i;show(1);}
    else if(a==='bmark'){
      const none=sensations.length-1;
      if(marks.includes(i))marks=marks.filter(x=>x!==i);
      else marks=i===none?[i]:[...marks.filter(x=>x!==none),i];
      show(1);
      if(i===9&&marks.includes(i))document.getElementById('bs-other').focus();
      else document.querySelector('#journal [data-do="bmark:'+i+'"]')?.focus({preventScroll:true});
    }else if(a==='bnext'){impulse=null;show(2);}
    else if(a==='bimpulse'){impulse=i;show(3);}
    else if(a==='bchoose'||a==='bsave'){
      finish({body:summary(),impulse:prompts[impulse]?.[0]},a==='bsave'?null:i);
    }else return false;
    return true;
  }
  return {chart,zoneName:i=>zones[i]?.[0],handle,pending,clear,input(value){custom=value;persist();},back:()=>part?show(part-1):home()};
};

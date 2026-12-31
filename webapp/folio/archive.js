// Account-scoped, authenticated local backup of saved journal records only.
window.journalArchive=({key,read,write,frame,button,home,refresh,palette})=>{
  const max=12*1024*1024;
  const encoder=new TextEncoder(),magic=encoder.encode('SOUL-JOURNAL/1\n');
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d).toISOString().slice(0,10)===d;
  function valid(r){
    const rating=v=>v==null||Number.isInteger(v)&&v>=1&&v<=10;
    if(!r||!Number.isSafeInteger(r.id)||r.id<1||!validDate(r.day)||!['moment','daily'].includes(r.mode))return false;
    if(!Array.isArray(r.emotions)||r.emotions.length>7||!r.emotions.every(e=>
      Number.isInteger(e.id)&&palette[e.id]&&rating(e.power)&&rating(e.base)&&Array.isArray(e.tones)&&
      e.tones.every(i=>Number.isInteger(i)&&i>=0&&i<palette[e.id].length-2)&&Object.values(e.ratings||{}).every(rating)))return false;
    const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
    const strings=o=>object(o)&&Object.entries(o).every(([k,v])=>v==null||typeof v==='string'||(['at','nowPower'].includes(k)&&Number.isFinite(v)));
    if(r.context!=null&&!strings(r.context))return false;
    if(r.review!=null&&(!strings(r.review)||!Number.isSafeInteger(r.review.at)||Math.abs(r.review.at)>8640000000000000))return false;
    if(r.inquiry!=null&&!strings(r.inquiry))return false;
    for(const e of r.emotions){
      const o=e.observation;
      if(o==null)continue;
      if(!object(o)||o.heart!=null&&!strings(o.heart))return false;
      if(o.light&&(!Array.isArray(o.light.signs)||!o.light.signs.every(s=>typeof s==='string')||!Number.isSafeInteger(o.light.rounds)))return false;
    }
    if(r.sphere!=null&&(!Number.isInteger(r.sphere)||r.sphere<0||r.sphere>6))return false;
    if(r.needs!=null&&(!Array.isArray(r.needs)||r.needs.some(x=>typeof x!=='string')))return false;
    if(!['extent','desire','fulfilled'].every(k=>rating(r[k])))return false;
    if(!['wish','note','action','innerFeeling','firstThought','ownChoice','body','motive','personalNeed','result','outcome','insight','plan','impulse','influence'].every(k=>r[k]==null||typeof r[k]==='string'))return false;
    return true;
  }
  async function derive(password,salt){
    const seed=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},seed,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  function open(){
    const scope=key();
    frame('archive','Приватность',`
      <section class="dl-card da-box">
      <p>Записи хранятся в памяти этого приложения на устройстве. Очистка данных может удалить их. Пароль защищает только файл копии.</p>
      <label><input type="checkbox" id="da-mask"> Скрывать дневник при сворачивании</label>
      <small>При возвращении нажми «Показать». Это защита от случайного взгляда.</small>
      <h3>Копия записей</h3>
      <p>В файл войдут сохранённые записи, исследования и ответы к ним. Черновики, созвездия, благодарности, обучение и настройки остаются на устройстве.</p>
      <label>Пароль файла · от 12 символов<input type="password" id="da-pass" autocomplete="new-password" maxlength="256"></label>
      <small>Без пароля восстановить копию нельзя. Храни его отдельно. Файл откроется в этом же профиле.</small>
      ${button('daExport','Подготовить копию','dj-gold')}
      <div id="da-download"></div>
      <h3>Восстановление</h3>
      <label>Выбери свой файл и введи его пароль выше<input type="file" id="da-file"></label>
      ${button('daInspect','Проверить файл','dj-outline')}
      <p role="status" id="da-status"></p>
      ${button('daMerge','Добавить недостающие записи','dj-gold')}
      </section>${button('home','В дневник','dj-quiet')}`);
    const root=document.querySelector('#journal .da-box'),find=s=>root.querySelector(s);
    const pass=find('#da-pass'),file=find('#da-file'),info=find('#da-status'),save=find('#da-download');
    const merge=find('[data-do=daMerge]'),mask=find('#da-mask');
    let pending=null;
    const reset=()=>{pending=null;merge.style.display='none';info.textContent='';save.replaceChildren();};
    reset();
    try{mask.checked=localStorage.getItem(scope+':mask')==='1';}catch{}
    mask.onchange=()=>{try{localStorage.setItem(scope+':mask',mask.checked?'1':'0');}catch{mask.checked=!mask.checked;info.textContent='Не удалось сохранить настройку.';}};
    file.onchange=pass.oninput=reset;
    async function process(exporting){
      reset();
      if(!window.crypto?.subtle){info.textContent='Шифрование недоступно в этом браузере.';return;}
      if(pass.value.length<12){info.textContent='Введи пароль длиной от 12 символов.';return;}
      const controls=root.querySelectorAll('input,button');
      controls.forEach(b=>b.disabled=true);
      info.textContent=exporting?'Готовим копию…':'Проверяем файл…';
      try{
        if(exporting){
          const rows=read();
          if(!rows.length){info.textContent='Пока нет сохранённых записей.';return;}
          if(!rows.every(valid))throw Error();
          const salt=random(16),iv=random(12);
          const secret=await derive(pass.value,salt);
          const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(scope)},secret,encoder.encode(JSON.stringify(rows)));
          const blob=new Blob([magic,salt,iv,data],{type:'application/octet-stream'});
          if(blob.size>max)throw Error();
          if(!root.isConnected||key()!==scope)return;
          const link=document.createElement('a');
          link.textContent='Скачать файл · записей '+rows.length;link.download='journal-'+new Date().toISOString().slice(0,10)+'.soul';
          link.href=URL.createObjectURL(blob);link.className='dj-gold';
          const url=link.href;
          const observer=new MutationObserver(()=>{if(!link.isConnected){URL.revokeObjectURL(url);observer.disconnect();}});
          observer.observe(document.body,{childList:true,subtree:true});
          save.append(link);info.textContent='Копия готова. Нажми «Скачать файл».';
          if(navigator.share&&navigator.canShare){
            const files=[new File([blob],link.download,{type:blob.type})];
            if(navigator.canShare({files})){
              const share=document.createElement('button');
              share.type='button';share.className='dj-outline';share.textContent='Сохранить через меню телефона';
              share.onclick=async()=>{
                try{await navigator.share({files});}
                catch(e){if(e.name!=='AbortError')info.textContent='Меню недоступно. Используй ссылку для скачивания.';}
              };
              save.append(share);
            }
          }
        }else{
          const input=file.files[0];
          if(!input||input.size>max||input.size<magic.length+44)throw Error();
          const bytes=new Uint8Array(await input.arrayBuffer()),k=magic.length;
          if(!magic.every((x,i)=>bytes[i]===x))throw Error();
          const secret=await derive(pass.value,bytes.slice(k,k+16));
          const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(k+16,k+28),additionalData:encoder.encode(scope)},secret,bytes.slice(k+28));
          const rows=JSON.parse(new TextDecoder().decode(raw));
          if(!Array.isArray(rows)||!rows.every(valid)||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error();
          const ids=new Set(read().map(r=>r.id));
          pending=rows.filter(r=>!ids.has(r.id));
          info.textContent='Новых записей · '+pending.length+'. Уже есть · '+(rows.length-pending.length)+'. Текущие записи останутся без изменений.';
          if(pending.length)merge.style.display='';
        }
      }catch{info.textContent=exporting?'Не удалось подготовить копию. Записи не изменены.':'Проверь файл, профиль и пароль. Записи не изменены.';}
      finally{pass.value='';controls.forEach(b=>b.disabled=false);}
    }
    find('[data-do=daExport]').onclick=()=>process(true);
    find('[data-do=daInspect]').onclick=()=>process(false);
    merge.onclick=()=>{
      if(!pending||key()!==scope)return;
      try{
        const current=read(),ids=new Set(current.map(r=>r.id)),extra=pending.filter(r=>!ids.has(r.id));
        const rows=current.concat(extra).sort((a,b)=>a.id-b.id);
        if(extra.length)write(rows);
        reset();refresh(rows);info.textContent='Добавлено записей · '+extra.length;
      }catch{info.textContent='Не удалось добавить записи. Проверь свободное место.';}
    };
  }
  function protect(box){
    const onHide=()=>{
      if(!document.hidden||!box.open||box.querySelector('.da-cover'))return;
      try{if(localStorage.getItem(key()+':mask')!=='1')return;}catch{return;}
      const cover=document.createElement('dialog');
      cover.className='da-cover';cover.innerHTML='<p>Дневник скрыт</p><button type="button">Показать</button>';
      box.append(cover);cover.oncancel=e=>e.preventDefault();
      cover.querySelector('button').onclick=()=>{cover.close();cover.remove();};
      cover.showModal();
    };
    document.addEventListener('visibilitychange',onHide);
    box.addEventListener('close',()=>document.removeEventListener('visibilitychange',onHide),{once:true});
  }
  return {open,protect};
};

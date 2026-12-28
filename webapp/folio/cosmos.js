// Local sky renderer. No remote textures, location, device motion or journal text.
window.diaryCosmos=({palette,button,dateText,star,home,sky,entries,month,dialog})=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const random=rnd(148);
  const field=Float32Array.from({length:65536},random);
  const smooth=x=>x*x*(3-2*x);
  function noise(x,y){
    const u=Math.floor(x),v=Math.floor(y),a=smooth(x-u),b=smooth(y-v),k=u+v*256;
    return (field[k&65535]*(1-a)+field[k+1&65535]*a)*(1-b)+(field[k+256&65535]*(1-a)+field[k+257&65535]*a)*b;
  }
  function mist(x,y){
    let z=0;
    for(let s=1;s<=32;s*=2)z+=(noise(x*s,y*s)-.5)/s**.73;
    return z;
  }
  function paint(w,h,fn){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    const ctx=el.getContext('2d');
    if(!ctx)return;
    const data=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)fn(x,y,data.data,(y*w+x)*4);
    ctx.putImageData(data,0,0);
    return el;
  }
  let space,skyLayer;
  function backdrop(){
    if(space)return space;
    const w=360,h=720;
    space=paint(w,h,(i,j,p,k)=>{
      const x=i/w,y=j/w;
      const n=mist(x*4,y*7);
      const r=mist(x*7+n*1.6,y*12+n);
      const band=y-.72+.63*x+.09*Math.sin(7*x)+n*.12;
      const haze=Math.exp(-band*band*17);
      const cloud=haze*(.5+r*.65+n*.4);
      const edge=Math.exp(-Math.abs(band+.085*r)*22)*Math.max(0,.35+n+r*.62);
      const gold=Math.exp(-((x-.26)**2*8+(y-.74)**2*46));
      const light=Math.max(0,cloud)*(.42+Math.abs(x-.5))*.88;
      p[k]=7+(47+42*gold)*light+92*edge+28*gold;
      p[k+1]=12+48*light+74*edge+17*gold;
      p[k+2]=32+(104-30*gold)*light+97*edge+20*gold;
      p[k+3]=255;
    });
    return space;
  }
  const worlds=[];
  function planet(i){
    if(worlds[i])return worlds[i];
    const colors=[[255,64,33],[255,177,41],[55,119,255],[166,68,255],[56,225,244],[199,111,61],[248,240,216]];
    const base=colors[i],t=i*1.89+.3;
    worlds[i]=paint(112,112,(a,b,p,k)=>{
      const x=(a-55.5)/55,y=(b-55.5)/55,z=Math.sqrt(1-x*x-y*y);
      if(!Number.isFinite(z))return;
      const u=x*Math.cos(t)+y*Math.sin(t),v=x*Math.sin(t)-y*Math.cos(t);
      const n=mist(3*u+z+i*8,3*v+z);
      const marbling=mist(5*u+n+z,9*v+2*n);
      const bands=Math.sin(22*v+7*n+marbling*3);
      const light=Math.max(0,-.59*x-.61*y+.56*z);
      const albedo=.59+marbling*.47+.27*n+.18*bands;
      const rim=Math.pow(1-z,3)*(.45+light);
      const lit=Math.pow(light,.64);
      const sparkle=Math.pow(light,7)*.35+Math.max(0,albedo-.74)*lit*.86;
      for(let c=0;c<3;c++){
        const lava=i===0?Math.max(0,.14-Math.abs(marbling))*(c===0?640:c===1?190:55):0;
        p[k+c]=[9,8,28][c]+base[c]*(.12+lit*albedo+rim)+230*sparkle+lava;
      }
      p[k+3]=255;
    });
    return worlds[i];
  }
  function prepare(){
    try{backdrop();palette.forEach((_,i)=>planet(i));}catch{/* CSS gradients remain usable */}
  }
  if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1500});
  else setTimeout(prepare,500);
  function stars(el){
    const ctx=el.getContext('2d');
    if(!ctx)return;
    const rand=rnd(3003);
    for(let i=0;i<1550;i++){
      const x=rand()*900,y=rand()*1800,r=rand()**6*1.9+.36;
      ctx.globalAlpha=.22+rand()*.76;
      ctx.fillStyle=i%5===0?'#ffe5ac':'#e2efff';
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      if(i%43===0){
        ctx.fillRect(x-6,y-.45,12,.9);ctx.fillRect(x-.45,y-8,.9,16);
        const halo=ctx.createRadialGradient(x,y,0,x,y,16);
        halo.addColorStop(0,'#fff5dca8');halo.addColorStop(1,'#93affe00');
        ctx.fillStyle=halo;ctx.fillRect(x-16,y-16,32,32);
      }
    }
  }
  const paths=[
    'M12 2C10 6 3 11 3 15a9 7 0 0 0 18 0c0-4-7-9-9-13ZM8 15q0 3 4 3',
    'M4 17 8 6l8 5 5-7M4 17l12 2 0-8M2 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    'M12 21C7 20 2 16 2 8Q10 9 12 21Q14 9 22 8C22 16 17 20 12 21ZM7 10Q8 6 12 2Q16 6 17 10',
    'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM12 9v6M9 12h6'
  ];
  const labels=['Чувства','Вселенная','Практики','Путь'];
  function dock(page){
    return '<nav class="cx-dock" aria-label="Разделы дневника">'+labels.map((name,i)=>button('cxNav:'+i,`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>${name}`,i===(page==='sky'?1:0)?'cx-active':'')).join('')+'</nav>';
  }
  function decorate(page){
    const box=dialog(),full=page==='home'||page==='sky';
    box.dataset.scene=page;
    const sheet=box.querySelector('.dj-sheet');
    if(full)sheet.insertAdjacentHTML('beforeend',dock(page));
    if(space) sheet.prepend(space);
    else {try{if(backdrop())sheet.prepend(space);}catch{}}
    if(space)space.className='cx-space';
    box.onscroll=null;
    if(full){
      if(!skyLayer){
        skyLayer=document.createElement('canvas');
        skyLayer.setAttribute('aria-hidden','true');
        skyLayer.className='cx-stars';
        skyLayer.width=900;skyLayer.height=1800;
        stars(skyLayer);
      }
      sheet.prepend(skyLayer);
      const links=sheet.querySelectorAll('.cx-dock button');
      const path=sheet.querySelector('.jr-link'),practice=sheet.querySelector('.pr-menu');
      const mark=()=>{
        const edge=box.getBoundingClientRect().top+box.clientHeight*.34;
        const active=page==='sky'?1:practice?.getBoundingClientRect().top<=edge?2:path?.getBoundingClientRect().top<=edge?3:0;
        links.forEach((link,i)=>{
          link.classList.toggle('cx-active',i===active);
          if(i===active)link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
      };
      mark();
      if(page==='home')box.onscroll=mark;
    }
    box.querySelectorAll('.ow-node .ow-globe').forEach(el=>{
      const b=el.parentNode;
      const i=palette.findIndex(p=>p[1]===b.style.getPropertyValue('--orb'));
      if(i<0)return;
      const texture=planet(i);
      if(!texture)return;
      const canvas=texture.cloneNode();
      canvas.setAttribute('aria-hidden','true');
      canvas.getContext('2d').drawImage(texture,0,0);el.prepend(canvas);
      if(i===1||i===4)el.classList.add('cx-ring');
    });
    if(page==='sky')bindChart();
  }
  function parallax(e){
    if(motion.matches||!space||e.pointerType==='touch')return;
    const b=dialog().getBoundingClientRect();
    space.style.transform='translate3d('+((e.clientX-b.left)/b.width-.5)*-16+'px,'+((e.clientY-b.top)/b.height-.5)*-12+'px,0)';
  }
  let lens=-1,mode='stars',scale=1,viewMonth,offset={x:0,y:0};
  function reset(){lens=-1;mode='stars';scale=1;offset={x:0,y:0};}
  function chart(days){
    if(month()!==viewMonth){reset();viewMonth=month();}
    const grouped=new Map(days.map(d=>[d,[]]));
    for(const row of entries())grouped.get(row.day)?.push(row);
    const data=days.map(d=>{
      const rows=grouped.get(d),moods=[...new Set(rows.flatMap(r=>r.emotions.map(e=>e.id)))];
      return {d,moods,count:rows.length,color:palette[moods[0]]?.[1]||'#f9d08d'};
    });
    const visible=data.filter(r=>lens===-1||r.moods.includes(lens));
    if(!days.length)return `<div class="cx-empty">${planetArt()}<h3>Здесь зажгутся твои звёзды</h3>
      <p>Один день с записью — одна звезда. Её лучи окрашены в цвета твоих эмоций.</p>${button('home','Записать момент','dj-gold')}</div>`;
    const options=palette.map(([name],i)=>data.some(r=>r.moods.includes(i))?'<option value="'+i+'" '+(lens===i?'selected':'')+'>'+name+'</option>':'').join('');
    const controls=`<div class="cx-filters"><select aria-label="Эмоция на карте"><option value="-1">Все эмоции</option>${options}</select>
      ${button('cxView',mode==='stars'?'Список дней':'Карта звёзд')}</div>`;
    const note=`<small class="cx-total">Дней на карте · ${visible.length} из ${days.length}</small>`;
    if(!visible.length)return controls+button('cxClear','Показать все дни','dj-outline');
    if(mode==='list')return controls+note+'<div class="cx-list">'+visible.slice().reverse().map(({d,moods,count})=>
      button('date:'+d,star(d)+'<span>'+dateText(d,{day:'numeric',month:'long'})+'<small>'+(moods.map(i=>palette[i][0]).join(' · ')||'Через тело')+' · Записей '+count+'</small></span>›')).join('')+'</div>';
    const n=data.length,cols=n<=3?n:n<=9?3:n<=16?4:5,rows=Math.ceil(n/cols);
    const height=Math.max(306,rows*64+16);
    const points=data.map(({d},i)=>{
      const rand=rnd(Math.floor(Date.parse(d)/86400000)*3929);
      // Give the first few days a shared orbit before the month fills the sky.
      if(n===1)return {x:50,y:height/2};
      if(n<=6){
        const angle=i*2*Math.PI/n-(n===2?2.58:1.76);
        return {x:50+Math.cos(angle)*31,y:height/2+Math.sin(angle)*95};
      }
      const row=Math.floor(i/cols),len=Math.min(cols,n-row*cols);
      const col=row%2?len-1-i%cols:i%cols;
      const x=50+(col-(len-1)/2)*Math.min(80/(cols-1||1),34)+(rand()-.5)*(cols>=5?1.6:5);
      const y=height/2+(row-(rows-1)/2)*Math.min(110,(height-80)/(rows-1||1))+(rand()-.5)*(rows>=4?14:16);
      return {x,y};
    });
    const lines=data.slice(0,-1).map((_,i)=>`<line x1="${points[i].x}" y1="${points[i].y}" x2="${points[i+1].x}" y2="${points[i+1].y}" vector-effect="non-scaling-stroke"/>`).join('');
    return controls+`<div class="cx-window" style="--chart:${height}px">
      <div class="dj-map" data-days="${n}"><svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true" stroke="#ffe2a468" stroke-width="1" stroke-dasharray="3 3">${lines}</svg>
      ${data.map((item,i)=>{const {x,y}=points[i],{d,moods,count,color}=item;
        const style=`left:${x}%;top:${100*y/height}%;--shine:${color};--lag:-${i*.37}s`;
        if(!visible.includes(item))return `<i class="cx-muted" style="${style}"></i>`;
        return `<button data-do="date:${d}" style="${style}" aria-label="${dateText(d)}, ${moods.map(i=>palette[i][0]).join(', ')||'Через тело'}. Записей ${count}">${star(d)}<span>${d.slice(-2)}</span></button>`;
      }).join('')}</div></div>
      <div class="cx-tools">${button('cxZoom:-1','−')}${button('cxZoom:0','100%')}${button('cxZoom:1','+')}</div>
      ${note}<p class="dj-hint">Коснись звезды, чтобы открыть день. Увеличенную карту можно двигать пальцем.</p>`;
  }
  function planetArt(){
    return '<div class="cx-orbit" aria-hidden="true"><i></i><b>✦</b></div>';
  }
  function bindChart(){
    const box=dialog(),select=box.querySelector('.cx-filters select');
    if(select)select.onchange=()=>{lens=Number(select.value);sky();};
    const map=box.querySelector('.dj-map');
    if(!map)return;
    const buttons=box.querySelectorAll('.cx-tools button');
    buttons.forEach((b,i)=>b.ariaLabel=['Уменьшить','Вернуть исходный масштаб','Увеличить'][i]);
    const viewport=map.parentNode;
    function update(){
      const w=viewport.clientWidth,h=viewport.clientHeight;
      const clamp=(v,size)=>Math.min(Math.max(0,v),size*(scale-1));
      offset={x:clamp(offset.x,w),y:clamp(offset.y,h)};
      map.style.width=map.style.height=100*scale+'%';
      viewport.scrollLeft=offset.x;viewport.scrollTop=offset.y;
      buttons[0].disabled=scale===1;buttons[2].disabled=scale===2;
      buttons[1].textContent=Math.round(scale*100)+'%';
    }
    map.onfocusin=e=>{
      if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    viewport.onscroll=()=>{offset={x:viewport.scrollLeft,y:viewport.scrollTop};};
    buttons.forEach((b,i)=>b.onclick=()=>{
      const old=scale;
      scale=i===1?1:Math.min(2,Math.max(1,scale+(i-1)*.5));
      offset.x=(viewport.scrollLeft+viewport.clientWidth/2)*scale/old-viewport.clientWidth/2;
      offset.y=(viewport.scrollTop+viewport.clientHeight/2)*scale/old-viewport.clientHeight/2;
      update();
    });
    update();
  }
  function handle(a,v,page){
    if(a==='cxZoom')return true;
    if(a==='cxClear'){lens=-1;sky();}
    else if(a==='cxView'){mode=mode==='stars'?'list':'stars';sky();}
    else if(a==='cxNav'){
      if(v==='1'){if(page==='sky')reset();sky();}
      else{
        if(page!=='home')home();
        const box=dialog();
        const target=v==='2'?box.querySelector('.pr-menu'):v==='3'?box.querySelector('.jr-link'):null;
        box.scrollTo({top:target?target.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-box.querySelector('header').offsetHeight-12:0,behavior:motion.matches?'instant':'smooth'});
      }
    }else return false;
    return true;
  }
  return {decorate,handle,chart,parallax,reset};
};

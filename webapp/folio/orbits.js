// Orthographic spheres. Cache the visible normals and spherical UVs, then
// rotate longitude only. No full-screen GPU work or continuous layout reads.
self.emotionOrbits=(()=>{
  const N=96,TAU=Math.PI*2,tex=[],surfaces=[];
  const colors=[[255,63,34],[255,177,39],[44,115,255],[177,74,255],[50,224,239],[194,112,67],[230,240,255]];
  function texture(id){
    if(tex[id])return tex[id];
    const data=new Uint8Array(256*128*2);
    let seed=5659+id;
    const base=new Float32Array(65536);
    for(let i=0;i<base.length;i++)base[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    function sample(x,y,mask){
      let i=Math.floor(x),j=Math.floor(y);
      x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
      const a=i&mask,b=(i+1)&mask,c=(j&255)*256,d=((j+1)&255)*256;
      return ((1-x)*base[c+a]+x*base[c+b])*(1-y)+((1-x)*base[d+a]+x*base[d+b])*y;
    }
    for(let v=0;v<128;v++)for(let u=0;u<256;u++){
      const k=(v*256+u)*2;
      const n=sample(u/32,v/32,7)-.5;
      const q=sample(u/8+n*2,v/8+n*2,31)-.5;
      const r=sample(u/2+q*3,v/2+n*5,127)-.5;
      const cloud=n*.6+q*.36+r*.22;
      let m=.56+cloud,emission=0;
      switch(id){
        case 0: // molten faults
          m=.32+cloud*.9+r*.27;emission=Math.max(0,1-Math.abs(cloud)*10);break;
        case 1: m=.68+.18*Math.sin(v*1.16+n*5)+.16*Math.cos(v*.41+q)+cloud*.58;break;
        case 2: m=.4+cloud*.8+Math.max(0,q+r-.19)*.9;break;
        case 3: m=.56+Math.sin(16*cloud+v*.19)*.25+r*.35;break;
        case 4: m=.67+.18*Math.cos(v*.58+n*3)+q*.37+r*.12;break;
        case 5: m=.44+cloud*.73+.17*Math.sin(27*cloud)+r*.35;break;
        case 6: m=.82+cloud*.28;
      }
      data[k]=Math.max(0,Math.min(255,255*m));data[k+1]=255*emission;
    }
    return tex[id]=data;
  }
  function sphere(id){
    if(surfaces[id])return surfaces[id];
    const tilt=[.34,-.42,.65,-.5,-.42,.2,0][id],c=Math.cos(tilt),s=Math.sin(tilt);
    const points=new Float32Array(N*N*7);
    let k=0;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const x=(2*i+1)/N-1,y=(2*j+1)/N-1,z=Math.sqrt(1-x*x-y*y);
      if(!Number.isFinite(z))continue;
      const longitude=128+Math.atan2(c*x+s*y,z)*256/TAU;
      const latitude=Math.floor(63.5+Math.asin(c*y-s*x)*127/Math.PI);
      points[k++]=4*(j*N+i);points[k++]=longitude;points[k++]=latitude*512;
      points[k++]=x;points[k++]=y;points[k++]=z;points[k++]=(1-z)**3;
    }
    return surfaces[id]=points.subarray(0,k);
  }
  // Prepare the seven finite texture/normal pairs off the UI thread.
  // The worker receives only numeric planet IDs, never journal data.
  if(typeof document==='undefined'){
    self.onmessage=({data:ids})=>{
      for(const id of ids){
        const pixels=texture(id),uv=sphere(id);
        self.postMessage({id,pixels,uv},[pixels.buffer,uv.buffer]);
      }
      self.close();
    };
    return;
  }
  const script=document.currentScript?.src;
  let preparing=false,refresh;
  function prepare(){
    if(preparing||colors.every((_,i)=>tex[i]))return;
    preparing=true;
    const ids=colors.map((_,i)=>i).filter(i=>!tex[i]);
    let worker;
    function fallback(){
      worker?.terminate();
      const step=()=>{
        const id=ids.shift();
        if(!tex[id]){texture(id);sphere(id);}
        if(ids.length)requestAnimationFrame(step);
        else{preparing=false;refresh?.();}
      };
      requestAnimationFrame(step);
    }
    try{
      if(!script||!window.Worker)return fallback();
      worker=new Worker(script);
      worker.onerror=e=>{e.preventDefault();fallback();};
      worker.onmessage=({data:{id,pixels,uv}})=>{
        tex[id]=pixels;surfaces[id]=uv;
        if(id===ids.at(-1)){worker.terminate();preparing=false;refresh?.();}
      };
      worker.postMessage(ids);
    }catch{fallback();}
  }
  const lastFrames=[];
  function renderer(canvas,id,reuse){
    const ctx=canvas.getContext('2d');
    if(!ctx)return ()=>{};
    const img=lastFrames[id]||ctx.createImageData(N,N),p=img.data,uv=sphere(id),map=texture(id),rgb=colors[id];
    function present(){
      if(canvas.width!==N||canvas.height!==N)canvas.width=canvas.height=N;
      ctx.putImageData(img,0,0);
    }
    if(reuse&&lastFrames[id])present();
    return (time,angle)=>{
      const shift=time*(.009+id*.0013)+id*41;
      const lx=-Math.sin(angle)*.81,ly=Math.cos(angle)*.81;
      for(let i=0;i<uv.length;i+=7){
        const k=uv[i],u=uv[i+1]+shift,row=uv[i+2],f=u-Math.floor(u);
        const a=row+((u&255)<<1),b=row+(((u+1)&255)<<1);
        const value=(map[a]*(1-f)+map[b]*f)/255;
        const glow=(map[a+1]*(1-f)+map[b+1]*f)/255;
        const dot=uv[i+3]*lx+uv[i+4]*ly+uv[i+5]*.586;
        const light=Math.max(0,dot),rim=uv[i+6];
        const shine=light*light*light*light;
        const energy=value*(.35+1.12*light)+.13*rim;
        const haze=104*rim*(.42+light)+shine*(36+95*value*value);
        p[k]=8+rgb[0]*energy+haze+glow*211;
        p[k+1]=10+rgb[1]*energy+haze+glow*76;
        p[k+2]=27+rgb[2]*energy+haze+glow*13;
        p[k+3]=255;
      }
      lastFrames[id]=img;
      present();
    };
  }
  let turn=0;
  function mount(root,motion){
    const wheel=root.querySelector('.ow-space');
    if(!wheel)return;
    const dial=wheel.querySelector('.ow-dial');
    const nodes=[...wheel.querySelectorAll('.ow-node')];
    const canvases=nodes.map(n=>n.querySelector('canvas'));
    if(!canvases.length||canvases.some(c=>!c))return;
    let draws=[],alive=true;
    if(dial){
      const el=document.createElement('canvas');
      el.setAttribute('aria-hidden','true');
      dial.querySelector('.ow-globe').append(el);
      el.dataset.planet=canvases[0].dataset.planet;
      canvases.splice(0,canvases.length,el);
    }else{
      wheel.classList.add('or-system');
      nodes.forEach(node=>{node.style.left=node.style.top='50%';});
    }
    let timer,visible=true,drag,ignore=false,started=performance.now(),paused=false;
    const angle=i=>(i*60+turn)*TAU/360;
    function draw(){
      const t=motion.matches?0:performance.now()-started;
      draws.forEach((fn,i)=>fn(t,dial?-.94:angle(i)));
    }
    function arrange(){
      nodes.forEach((node,i)=>{
        node.style.transform='translate(-50%,-50%) translate('+
          37.5*Math.sin(angle(i))+'cqw,'+(-37.5*Math.cos(angle(i)))+'cqw)';
      });
    }
    let current=0,last=0;
    function tick(t){
      if(!alive||!visible||document.hidden||motion.matches||paused)return;
      // Paint one planet per frame rather than bursting six pixel loops at once.
      const tier=window.folio?.effects.tier||0;
      if(t-last>=[80,135,200][tier]/draws.length){
        const i=current++%draws.length;
        draws[i](t-started,dial?-.94:angle(i));
        last=t;
      }
      timer=requestAnimationFrame(tick);
    }
    function play(){
      cancelAnimationFrame(timer);
      if(!draws.length||!alive||!visible||document.hidden||motion.matches||paused)return;
      timer=requestAnimationFrame(tick);
    }
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play();});
    view.observe(wheel);
    document.addEventListener('visibilitychange',play);
    motion.addEventListener('change',play);
    if(!dial){
      arrange();
      // Only horizontal drags take the orbit. Vertical gestures scroll normally.
      wheel.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        ignore=false;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:turn,width:wheel.clientWidth};
      };
      wheel.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!ignore){
          if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;
          if(Math.abs(dy)>Math.abs(dx)){drag=null;return;}
          ignore=true;wheel.setPointerCapture(e.pointerId);
          wheel.classList.add('or-moving');
        }
        turn=drag.start+dx*180/drag.width;
        arrange();
      };
      function release(e){
        if(!drag||e.pointerId!==drag.id)return;
        if(ignore){
          wheel.classList.remove('or-moving');
          turn=(Math.round(turn/60)*60)%360;
          arrange();if(motion.matches)draw();
        }
        drag=null;
      }
      wheel.onpointerup=wheel.onpointercancel=release;
      wheel.onlostpointercapture=e=>{if(e.target===wheel)release(e);};
      for(const dir of [-1,1]){
        const button=document.createElement('button');
        button.type='button';button.className='or-turn';
        button.setAttribute('aria-label','Повернуть планеты '+(dir===1?'вправо':'влево'));
        button.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20Q11 6 27 13M23 6L27 13L20 17"/></svg>';
        button.onclick=()=>{turn=(turn+60*dir)%360;arrange();if(motion.matches)draw();};
        wheel.append(button);
      }
      wheel.addEventListener('click',e=>{
        if(ignore&&e.detail){e.preventDefault();e.stopPropagation();ignore=false;}
      },true);
    }else{
      dial.addEventListener('pointerdown',()=>{paused=true;play();});
      dial.addEventListener('lostpointercapture',()=>{paused=false;play();});
    }
    function activate(){
      if(!alive)return;
      draws=canvases.map(c=>renderer(c,+c.dataset.planet,!dial&&!motion.matches));
      if(dial||motion.matches)draw();
      play();
    }
    if(canvases.every(c=>tex[+c.dataset.planet]))activate();
    else{refresh=activate;prepare();}
    return ()=>{
      if(refresh===activate)refresh=null;
      alive=false;cancelAnimationFrame(timer);view.disconnect();
      document.removeEventListener('visibilitychange',play);motion.removeEventListener('change',play);
    };
  }
  return {mount,prepare,reset(){turn=0;}};
})();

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
  // The two channels store neighbouring slices of the same noise volume.
  // Sampling between them gives continuous 3D density with one fetch per octave.
  function nebula(gl){
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec2 corner;
      varying vec2 uv;
      void main(){uv=corner;gl_Position=vec4(corner,0.,1.);}
    `);
    attach(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform sampler2D field;
      uniform vec4 eye, light;
      uniform vec3 scene;
      float grain(vec3 p){
        vec3 b=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 at=b.xy+f.xy+vec2(37.,17.)*b.z;
        vec4 slices=texture2D(field,(at+.5)/256.);
        return mix(slices.r,slices.a,f.z);
      }
      void main(){
        vec2 screen=vec2(uv.x*scene.x,uv.y);
        vec3 ray=normalize(vec3(screen,1.24));
        vec3 camera=vec3(eye.xy*.095,eye.z);
        float time=eye.w;
        float through=1.;
        vec3 radiance=vec3(0.);
        for(int i=0;i<12;i++){
          float d=.92+float(i)*.183;
          vec3 p=camera+ray*d;
          vec3 q=p*3.5+vec3(scene.y+time*.025,-time*.031,0.);
          float base=grain(q);
          float wisps=grain(q*2.83+base*1.65);
          float detail=grain(q*8.13+wisps*1.85);
          float y=p.y-.48-.78*p.x-.26*sin(2.8*p.x+time*.065+scene.z);
          float warp=y+.88*(base-.5)+.28*(wisps-.5);
          float profile=exp(-3.8*abs(warp));
          float filaments=exp(-22.*abs(warp+.1*(detail-.5)));
          float depth=sin((float(i)+.5)*.261799);
          float fog=profile*smoothstep(.22,.78,base*.42+wisps*.38+detail*.2)*depth;
          float energy=(fog*.16+filaments*depth*(.035+.39*detail))*through;
          float edge=filaments*filaments*smoothstep(.4,.83,detail)*depth*through;
          radiance+=edge*mix(vec3(.32,.53,.94),light.rgb,light.a);
          vec3 shade=mix(vec3(.11,.17,.52),light.rgb,clamp(.32+light.a*.68+warp*.8,0.,1.));
          radiance+=energy*(shade+filaments*vec3(.29,.25,.24))*(.55+light.a*1.05);
          through*=1.-fog*.42;
        }
        float mask=.4+.6*smoothstep(.12,.88,abs(uv.x));
        vec3 rgb=(1.-exp(-radiance))*mask;
        gl_FragColor=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));
      }
    `);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
    const quad=gl.createBuffer(),texture=gl.createTexture();
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const texels=new Uint8Array(256*256*2);
    for(let i=0;i<65536;i++){
      texels[2*i]=255*field[i];
      texels[2*i+1]=255*field[(((i>>8)+17)&255)*256+((i+37)&255)];
    }
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,256,256,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,texels);
    const corner=gl.getAttribLocation(program,'corner');
    const eye=gl.getUniformLocation(program,'eye'),light=gl.getUniformLocation(program,'light'),scene=gl.getUniformLocation(program,'scene');
    const current=tint.slice();
    return {
      draw(x,y,z,time){
        gl.useProgram(program);
        gl.disable(gl.BLEND);
        gl.bindBuffer(gl.ARRAY_BUFFER,quad);
        gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
        for(let i=0;i<4;i++)current[i]+=(tint[i]-current[i])*.16;
        gl.uniform4fv(light,current);
        gl.uniform4f(eye,x,y,z+time*.012,time);
        gl.uniform3f(scene,gl.drawingBufferWidth/gl.drawingBufferHeight,signature*9,signature*1.6);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.disableVertexAttribArray(corner);
        gl.enable(gl.BLEND);
      },
      dispose(){gl.deleteTexture(texture);gl.deleteBuffer(quad);gl.deleteProgram(program);}
    };
  }
  const tones={orbit:'#9f9dff',desire:'#ffbd57',action:'#ff895d',ground:'#57eccf',heart:'#ff81ac',
    still:'#87acff',dawn:'#ffab87',path:'#64dfff',archive:'#b796ff'};
  let tint=[.5,.6,1,.3],signature=0,personal;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  function historyLight(){
    const rows=entries(),days=[...new Set(rows.map(row=>row.day))].sort().slice(-7);
    const sum=[0,0,0];
    let weight=0,seed=0;
    for(const row of rows){
      const day=days.indexOf(row.day);
      if(day<0)continue;
      for(const e of row.emotions||[]){
        if(!palette[e.id])continue;
        const w=day+1;
        rgb(palette[e.id][1]).forEach((v,i)=>sum[i]+=v*w);
        seed=(seed+w*(1+Number(e.id))*37)%997;weight+=w;
      }
    }
    signature=seed/997;
    personal=weight?sum.map(v=>v/weight):null;
  }
  function illuminate(id,power){
    if(!stage)return;
    const sky=dialog().dataset.sky;
    const active=palette[id]?.[1],tone=active||tones[sky]||tones.orbit;
    const strength=active ? .24+.076*Math.min(10,Math.max(0,Number(power)||0)):.34;
    const blend=active||!personal ? 0 : sky==='orbit' ? .64 : .18;
    tint=rgb(tone).map((v,i)=>v*(1-blend)+(personal?.[i]||0)*blend);
    stage.style.setProperty('--aura','rgb('+tint.map(v=>Math.round(v*255)).join(',')+')');
    stage.style.setProperty('--strength',strength.toFixed(2));
    stage.style.setProperty('--axis',(25+signature*45)+'%');
    tint.push(strength);
  }
  // A single perspective dust field lives for the lifetime of the open journal.
  let stage,stopDust,warmup,flight,lastSpark=0;
  function dust(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,depth:false,antialias:false,powerPreference:'low-power'});
    if(!gl)return;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec4 a;
      uniform vec2 gaze, origin;
      uniform float clock, pulse, aspect, density, travel;
      varying vec4 tint;
      void main(){
        float z=1.0+mod(a.z-clock*.023-travel,3.0);
        vec2 p=a.xy;
        p.x+=.09*sin(clock*.13+a.w*22.)+gaze.x*.075;
        p.y+=.05*cos(clock*.17+a.w*9.)+gaze.y*.055;
        vec2 clip=p/vec2(aspect,1.)/z;
        vec2 delta=clip-origin;
        float ring=exp(-18.*abs(length(delta)-pulse*.54))*(1.-pulse);
        clip+=delta*ring*.18;
        gl_Position=vec4(clip*z,0.,z);
        float light=.56+.25*sin(clock*1.4+a.w*132.);
        float nearGlow=smoothstep(1.,1.4,z)*(1.-smoothstep(3.3,4.,z));
        gl_PointSize=density*(2.5+pow(a.w,8.)*12.+ring*12.)/z;
        tint=vec4(mix(vec3(.55,.77,1.),vec3(1.,.77,.4),a.w),nearGlow*(light+.8*ring));
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec4 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint.rgb,tint.a*(.8*exp(-19.*r*r)+.2*max(0.,1.-r)));
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
    gl.useProgram(program);
    const rand=rnd(12731),count=2400,coords=new Float32Array(count*4);
    for(let i=0;i<coords.length;i+=4){
      const x=(rand()-.5)*5;
      coords[i]=x;
      coords[i+1]=i%12?(x*.74+(.42+(rand()+rand()+rand()-1.5)*.62)*2.1):(rand()-.5)*8;
      coords[i+2]=rand()*3;coords[i+3]=rand();
    }
    const buffer=gl.createBuffer(),a=gl.getAttribLocation(program,'a');
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,coords,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const uniform=name=>gl.getUniformLocation(program,name);
    const distance=uniform('travel'),aspect=uniform('aspect'),density=uniform('density'),clock=uniform('clock'),pulse=uniform('pulse'),origin=uniform('origin'),gaze=uniform('gaze');
    const clouds=nebula(gl);
    if(clouds)canvas.dataset.volume='ready';
    let quality=clouds ? .82:Math.min(devicePixelRatio,1.5),frame,last=0,elapsed=0,slow=0,x=0,y=0,tx=0,ty=0,start=-10000;
    let travel=0,remaining=0,depth=0;
    flight=back=>{remaining=back?-.61:.73;};
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const scale=clouds?Math.min(quality,Math.sqrt(138000/(w*h))):quality;
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(aspect,w/h);gl.uniform1f(density,Math.max(.75,scale));
    }
    function tick(t){
      if(!canvas.isConnected||document.hidden||motion.matches||gl.isContextLost())return;
      frame=requestAnimationFrame(tick);
      const dt=t-last;
      if(dt<(quality<.6?68:36))return;
      if(last&&dt>85&&++slow===6){quality=clouds ? .41:.85;resize();}
      last=t;elapsed+=Math.min(dt,75)/1000;
      x+=(tx-x)*.16;y+=(ty-y)*.16;
      const advance=remaining*(1-Math.exp(-Math.min(dt,75)/210));
      remaining-=advance;travel=(travel+advance)%3;
      depth+=advance*.55;
      if(clouds){
        clouds.draw(x,y,depth,elapsed);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
      }
      gl.uniform1f(distance,travel);
      gl.uniform1f(clock,elapsed);gl.uniform2f(gaze,x,y);
      gl.uniform1f(pulse,Math.max(0,Math.min(1,(t-start)/850)));
      if(!clouds)gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS,0,quality<.6?900:count);
    }
    function resume(){
      cancelAnimationFrame(frame);
      if(!document.hidden&&!motion.matches){last=0;frame=requestAnimationFrame(tick);}
    }
    function point(e){
      const rect=canvas.getBoundingClientRect();
      tx=2*(e.clientX-rect.left)/rect.width-1;ty=1-2*(e.clientY-rect.top)/rect.height;
      if(e.type==='pointerdown'){gl.uniform2f(origin,tx,ty);start=performance.now();}
    }
    const observer=new ResizeObserver(resize),box=dialog();
    observer.observe(canvas);resize();
    box.addEventListener('pointermove',point,{passive:true});
    box.addEventListener('pointerdown',point,{passive:true});
    document.addEventListener('visibilitychange',resume);
    motion.addEventListener('change',resume);resume();
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      box.removeEventListener('pointermove',point);box.removeEventListener('pointerdown',point);
      document.removeEventListener('visibilitychange',resume);
      motion.removeEventListener('change',resume);
      clouds?.dispose();gl.deleteBuffer(buffer);gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }
  function dispose(){
    clearTimeout(warmup);stopDust?.();stopDust=null;stage=null;flight=null;
    if(space)space.style.transform='';
  }
  function skyStage(){
    if(stage)return;
    stage=document.createElement('div');stage.className='cx-stage';
    stage.setAttribute('aria-hidden','true');
    dialog().prepend(stage);
    try{if(backdrop())stage.append(space);}catch{}
    if(space)space.className='cx-space';
    if(!skyLayer){
      skyLayer=document.createElement('canvas');skyLayer.className='cx-stars';
      skyLayer.width=900;skyLayer.height=1800;stars(skyLayer);
    }
    stage.append(skyLayer);
    const veil=document.createElement('div');veil.className='cx-aura';stage.append(veil);
    if(motion.matches||navigator.connection?.saveData)return;
    warmup=setTimeout(()=>{
      if(!stage?.isConnected||motion.matches)return;
      const layer=document.createElement('canvas');layer.className='cx-dust';stage.append(layer);
      try{stopDust=dust(layer);}catch{/* Keep the painted sky on older WebViews. */}
      if(!stopDust)layer.remove();
    },350);
  }
  function decorate(page,phase){
    skyStage();
    const sky=page==='step'?['orbit','desire','action'][phase]:page==='practice'?phase:
      page.startsWith('gt')?'dawn':page.startsWith('jr')?'path':
      ['light','observe','reflect'].includes(page)?'still':
      ['day','review','psView','psAlbum','insights'].includes(page)?'archive':
      ['done','reward'].includes(page)?'action':'orbit';
    const previous=dialog().dataset;
    const entering=previous.scene!==page||previous.sky!==sky;
    if(entering&&previous.scene&&!motion.matches){
      const back=page==='home'||page==='sky';
      flight?.(back);
      if(stage.animate){
        stage.getAnimations().forEach(a=>a.cancel());
        stage.animate([{transform:back?'scale(1.13)':'scale(1)'},
          {transform:back?'scale(1.02)':'scale(1.14)',offset:.44},
          {transform:'scale(1)'}],{duration:980,easing:'cubic-bezier(.32,0,.18,1)'});
      }
    }
    dialog().dataset.sky=sky;
    if(!previous.scene||entering&&['home','sky','done','day'].includes(page))historyLight();
    illuminate();
    const box=dialog(),full=page==='home'||page==='sky';
    box.dataset.scene=page;
    const sheet=box.querySelector('.dj-sheet');
    if(full)sheet.insertAdjacentHTML('beforeend',dock(page));
    if(!full){
      const main=sheet.querySelector('main');
      main.before(main.querySelector('h2'));
      const wheel=main.querySelector('.ow-panel');
      if(page==="step"&&wheel){
        const leaf=document.createElement('div');
        leaf.className='cx-leaf';
        const bar=main.querySelector('.dj-savebar');
        while(wheel.nextSibling&&wheel.nextSibling!==bar)leaf.append(wheel.nextSibling);
        main.insertBefore(leaf,bar);
        main.classList.add('cx-open');
      }
    }
    box.onscroll=null;
    if(full){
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
    if(entering&&!motion.matches&&sheet.animate){
      const first=sheet.querySelector('.ow-space,.pr-scene,.gt-card,.dj-birth,.jr-sky,.cx-window,.es-orbit,.ob-scene,.ps-large');
      const second=sheet.querySelector('.dj-modes,.cx-tools,.ps-grid,.dj-progress,main > .dj-gold');
      [first,second].forEach((el,i)=>{
        if(el)el.animate([{opacity:.3},{opacity:1}],{duration:300,delay:70+i*90,fill:'backwards',easing:'ease-out'});
      });
    }
    if(page==='sky')bindChart();
  }
  function parallax(e){
    if(motion.matches||!space)return;
    const b=dialog().getBoundingClientRect();
    // Decorative particles stay behind the sheet, away from inputs and labels.
    if(stage?.animate&&e.timeStamp-lastSpark>46&&
       (e.buttons||e.type==='pointerdown')&&!e.target.closest('textarea,input,select,header,nav,.dj-savebar')){
      lastSpark=e.timeStamp;
      const dot=document.createElement('i');
      dot.className='cx-spark';
      dot.style.left=(e.clientX-b.left)+'px';dot.style.top=(e.clientY-b.top)+'px';
      stage.append(dot);
      const dx=Math.sin(e.timeStamp*.02)*16;
      const anim=dot.animate([{transform:'scale(.25)',opacity:0},{transform:'scale(1)',opacity:.95,offset:.16},
        {transform:'translate('+dx+'px,-32px) scale(.2)',opacity:0}],{duration:680});
      anim.onfinish=()=>dot.remove();
    }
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
  return {dispose,decorate,illuminate,handle,chart,parallax,reset};
};

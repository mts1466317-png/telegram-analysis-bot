// Local sky renderer. No remote textures, location, device motion or journal text.
(()=>{
  // This file also runs as a one-shot worker. Only the disk diameter crosses
  // the boundary. The same renderer yields in strips on older WebViews.
  const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function raster(size,done,schedule){
    const rand=rnd(57021);
    const grid=new Float32Array(65536);
    for(let i=0;i<grid.length;i++)grid[i]=rand();
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      const u=a*a*(3-2*a),v=b*b*(3-2*b);
      const l=i&255,r=(i+1)&255,t=(j&255)*256,h=((j+1)&255)*256;
      return (grid[t+l]*(1-u)+grid[t+r]*u)*(1-v)+(grid[h+l]*(1-u)+grid[h+r]*u)*v;
    }
    const data=new Uint8ClampedArray(size*size*4);
    let y=0;
    function strip(){
      const start=performance.now();
      do{
        const dy=2*y/size-1;
        for(let x=0;x<size;x++){
          const dx=2*x/size-1,r=Math.sqrt(dx*dx+dy*dy);
          if(r>=1)continue;
          const angle=Math.atan2(dy,dx)+3.8*Math.log(1+5*r);
          const u=r*Math.cos(angle),v=r*Math.sin(angle);
          const wisps=noise(u*7,v*7)-.5+(noise(u*23,v*23)-.5)*.52+
            (noise(u*64,v*64)-.5)*.29+(noise(u*136,v*136)-.5)*.18;
          const phase=angle*2+1.45*wisps;
          const arm=(1+Math.cos(phase))*.5;
          const lane=1-.83*Math.pow(.5+.5*Math.cos(phase+.68+wisps),15);
          const stars=rand()**22;
          const gas=(.16+arm**3+.23*Math.cos(phase*1.5)**6)*lane*
            (.88+wisps)**2*(1+stars*3)*Math.pow(1-r,1.3);
          const bulge=Math.exp(-r*7),core=Math.exp(-r*21);
          const warm=Math.max(0,1-r*2);
          const k=(y*size+x)*4;
          data[k]=255*(core*2+bulge*.95+gas*(.35+warm*.93));
          data[k+1]=255*(core*1.35+bulge*.53+gas*(.55+warm*.33));
          data[k+2]=255*(core+bulge*.47+gas*1.45);
          data[k+3]=255*Math.min(1,(1-r)*3);
        }
        y++;
      }while(y<size&&(!schedule||performance.now()-start<2));
      if(y<size){schedule(strip);return;}
      done(data);
    }
    if(schedule)schedule(strip);else strip();
  }
  if(typeof document==='undefined'){
    self.onmessage=({data:size})=>raster(size,data=>self.postMessage(data,[data.buffer]));
    return;
  }
  const source=document.currentScript?.src;
window.diaryCosmos=({invitation,travel,gratitude,byDay,dates,palette,button,dateText,star,home,sky,entries,month,dialog})=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');

  // Baked from the original renderer: 360x720 sky, then seven 112px planets.
  // Decode once. CSS gradients remain visible even if the sheet is offline.
  const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  let space,skyLayer,atlas,stopOrbit;
  function paintPlanets(){
    if(!stage||!atlas?.naturalWidth)return;
    dialog().querySelectorAll('canvas[data-planet]').forEach(el=>{
      if(el.width!==112||(motion.matches&&!el.closest('.ow-zoom')))return;
      const i=Number(el.dataset.planet);
      el.getContext('2d')?.drawImage(atlas,i%3*112,720+Math.floor(i/3)*112,112,112,0,0,112,112);
    });
  }
  function backdrop(){
    if(!space){
      space=document.createElement('canvas');space.width=360;space.height=720;
      atlas=new Image();atlas.decoding='async';
      atlas.onload=()=>{
        space.getContext('2d')?.drawImage(atlas,0,0,360,720,0,0,360,720);
        paintPlanets();
      };
      atlas.src='folio/sky-atlas.webp';
    }
    return space;
  }
  function stars(el){
    const ctx=el.getContext('2d');
    if(!ctx)return;
    ctx.scale(el.width/900,el.height/1800);
    const rand=rnd(3003);
    for(let i=0;i<1550;i++){
      const x=rand()*900,y=rand()*1800,r=rand()**6*1.9+.36;
      ctx.globalAlpha=.22+rand()*.76;
      ctx.fillStyle=i%5===0?'#ffe5ac':'#e2efff';
      if(r<1.1)ctx.fillRect(x-r,y-r,r*1.8,r*1.8);
      else{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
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
    const field=Float32Array.from({length:65536},rnd(148));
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
    const days=dates(entries()).slice(-7);
    const sum=[0,0,0];
    let weight=0,seed=0;
    for(const [day,d] of days.entries())for(const row of byDay(d)){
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
    let quality=clouds ? .53:1,frame,last=0,elapsed=0,slow=0,x=0,y=0,tx=0,ty=0,start=-10000;
    let travel=0,remaining=0,depth=0;
    flight=back=>{remaining=back?-.61:.73;};
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const scale=clouds?Math.min(quality,Math.sqrt(60000/(w*h))):quality;
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(aspect,w/h);gl.uniform1f(density,Math.max(.75,scale));
    }
    let quietUntil=0;
    function pauseSky(){quietUntil=performance.now()+240;}
    function tick(t){
      if(!canvas.isConnected||document.hidden||motion.matches||gl.isContextLost())return;
      frame=requestAnimationFrame(tick);
      if(t<quietUntil){last=0;return;}
      const dt=t-last;
      const tier=window.folio?.effects.tier;
      const interval=tier===2?165:quality<.5||tier?100:55;
      if(dt<interval)return;
      if(last&&dt>interval+55&&++slow===4){quality=.32;resize();}
      if(slow>=8){cancelAnimationFrame(frame);canvas.hidden=true;return;}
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
      if(!canvas.hidden&&!document.hidden&&!motion.matches){last=0;frame=requestAnimationFrame(tick);}
    }
    function point(e){
      if(e.target.closest('.ow-dial')){pauseSky();return;}
      const rect=canvas.getBoundingClientRect();
      tx=2*(e.clientX-rect.left)/rect.width-1;ty=1-2*(e.clientY-rect.top)/rect.height;
      if(e.type==='pointerdown'){gl.uniform2f(origin,tx,ty);start=performance.now();}
    }
    const observer=new ResizeObserver(resize),box=dialog();
    observer.observe(canvas);resize();
    box.addEventListener('scroll',pauseSky,{passive:true});
    box.addEventListener('pointermove',point,{passive:true});
    box.addEventListener('pointerdown',point,{passive:true});
    document.addEventListener('visibilitychange',resume);
    motion.addEventListener('change',resume);resume();
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      box.removeEventListener('scroll',pauseSky);
      box.removeEventListener('pointermove',point);box.removeEventListener('pointerdown',point);
      document.removeEventListener('visibilitychange',resume);
      motion.removeEventListener('change',resume);
      clouds?.dispose();gl.deleteBuffer(buffer);gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }
  function dispose(){
    stopFlight?.();origin=null;
    stopOrbit?.();stopOrbit=null;window.emotionOrbits.reset();
    clearTimeout(warmup);stopDust?.();stopDust=null;stage=null;flight=null;
    if(space)space.style.transform='';
  }
  function prepare(){
    if(skyLayer)return;
    backdrop();
    skyLayer=document.createElement('canvas');skyLayer.className='cx-stars';
    skyLayer.width=touch?540:900;skyLayer.height=skyLayer.width*2;stars(skyLayer);
  }
  function skyStage(){
    if(stage)return;
    stage=document.createElement('div');stage.className='cx-stage';
    stage.setAttribute('aria-hidden','true');
    dialog().prepend(stage);
    stage.append(backdrop());
    stage.classList.toggle('cx-light',touch);
    if(space)space.className='cx-space';
    prepare();
    stage.append(skyLayer);
    const veil=document.createElement('div');veil.className='cx-aura';stage.append(veil);
    if(touch||motion.matches||navigator.connection?.saveData||navigator.hardwareConcurrency<=4)return;
    warmup=setTimeout(()=>{
      if(!stage?.isConnected||motion.matches)return;
      const layer=document.createElement('canvas');layer.className='cx-dust';stage.append(layer);
      try{stopDust=dust(layer);}catch{/* Keep the painted sky on older WebViews. */}
      if(!stopDust)layer.remove();
    },350);
  }
  function decorate(page,phase){
    window.folio?.effects.sample();
    stopOrbit?.();
    skyStage();
    const sky=page==='step'?['orbit','desire','action'][phase]:page==='practice'?phase:
      page.startsWith('gt')?'dawn':page.startsWith('jr')?'path':
      ['light','observe','reflect'].includes(page)?'still':
      ['day','review','psView','psAlbum','insights'].includes(page)?'archive':
      ['done','reward'].includes(page)?'action':'orbit';
    dialog().classList.toggle('cx-full',page==='sky'&&!!dialog().querySelector('.cx-options'));
    if(page==='home')immersive=false;
    const previous=dialog().dataset;
    const entering=previous.scene!==page||previous.sky!==sky;
    if(entering&&previous.scene&&!motion.matches){
      const back=page==='home'||page==='sky';
      flight?.(back);
      if(stage.animate&&!touch&&window.folio.effects.tier!==2){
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
    let mark;
    box.onscroll=null;
    if(full){
      const links=sheet.querySelectorAll('.cx-dock button');
      const path=sheet.querySelector('.jr-link'),practice=sheet.querySelector('.pr-menu');
      let marked=-1;
      mark=()=>{
        const edge=page==='sky'?0:box.getBoundingClientRect().top+box.clientHeight*.34;
        const active=page==='sky'?1:practice?.getBoundingClientRect().top<=edge?2:path?.getBoundingClientRect().top<=edge?3:0;
        if(active===marked)return;
        marked=active;
        links.forEach((link,i)=>{
          link.classList.toggle('cx-active',i===active);
          if(i===active)link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
      };
      if(page==='home')box.onscroll=mark;
    }
    box.querySelectorAll('.ow-node .ow-globe').forEach(el=>{
      const b=el.parentNode;
      const i=palette.findIndex(p=>p[1]===b.style.getPropertyValue('--orb'));
      if(i<0)return;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=112;canvas.dataset.planet=i;
      canvas.setAttribute('aria-hidden','true');
      el.prepend(canvas);
      if(i===1||i===4)el.classList.add('cx-ring');
    });
    stopOrbit=window.emotionOrbits.mount(sheet,motion);
    paintPlanets();
    mark?.();
    if(entering&&!motion.matches&&sheet.animate&&window.folio.effects.tier!==2){
      const first=sheet.querySelector('.ow-space,.pr-scene,.gt-card,.dj-birth,.jr-sky,.cx-window,.es-orbit,.ob-scene,.ps-large');
      const second=sheet.querySelector('.dj-modes,.cx-tools,.ps-grid,.dj-progress,main > .dj-gold');
      [first,second].forEach((el,i)=>{
        if(el)el.animate([{opacity:.3},{opacity:1}],{duration:300,delay:70+i*90,fill:'backwards',easing:'ease-out'});
      });
    }
    if(page==='sky')bindChart();
  }
  function parallax(e){
    if(motion.matches||!space||touch)return;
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
  let immersive=false,priorScroll=0,anchorRatio=null;
  function toggleFocus(){
    const box=dialog(),viewport=box.querySelector('.cx-window');
    if(!viewport)return;
    if(!immersive)priorScroll=box.scrollTop;
    anchorRatio=[viewport.scrollLeft/viewport.clientWidth,viewport.scrollTop/viewport.clientHeight];
    immersive=!immersive;
    sky();
    if(!immersive)box.scrollTop=priorScroll;
    box.querySelector('[data-do="cxFocus"]')?.focus({preventScroll:true});
  }
  function exitFocus(){
    const box=dialog();
    if(!box.classList.contains('cx-full'))return false;
    const menu=box.querySelector('.cx-options[open]');
    if(menu){menu.open=false;menu.querySelector('summary').focus();}else toggleFocus();
    return true;
  }
  function reset(){immersive=false;anchorRatio=null;theme=-1;lens=-1;mode='stars';scale=1;offset={x:0,y:0};}
  // Rasterize the galaxy once, in short strips. Only the layer transforms
  // move afterwards, even when the chart contains a full month of entries.
  let disk,nearStars;
  function renderDisk(canvas){
    const ctx=canvas.getContext('2d'),size=canvas.width;
    if(!ctx)return;
    function finish(data){
      ctx.putImageData(new ImageData(data,size,size),0,0);
      canvas.classList.add('cx-lit');
    }
    let worker;
    const fallback=()=>{
      worker?.terminate();
      raster(size,finish,requestAnimationFrame);
    };
    try{
      if(!source||!window.Worker)return fallback();
      worker=new Worker(source);
      worker.onerror=e=>{e.preventDefault();fallback();};
      worker.onmessage=({data})=>{worker.terminate();finish(data);};
      worker.postMessage(size);
    }catch{fallback();}
  }
  function mountGalaxy(host){
    if(!disk){
      disk=document.createElement('canvas');
      disk.width=disk.height=touch?448:640;
      renderDisk(disk);
      nearStars=document.createElement('canvas');
      nearStars.width=nearStars.height=800;
      const ctx=nearStars.getContext('2d'),rand=rnd(31281);
      if(ctx)for(let i=0;i<820;i++){
        const x=rand()*800,y=rand()*800,s=.55+rand()**7*2.15;
        ctx.fillStyle=i%4?'#c6e7ff':'#ffe1ad';
        ctx.globalAlpha=.24+rand()*.65;
        ctx.fillRect(x,y,s,s);
        if(i%41===0){
          ctx.fillRect(x-4,y,9,1);ctx.fillRect(x,y-6,1,13);
          const glow=ctx.createRadialGradient(x,y,0,x,y,14);
          glow.addColorStop(0,'#a6dfff99');glow.addColorStop(1,'#6398ff00');
          ctx.fillStyle=glow;ctx.fillRect(x-14,y-14,28,28);
        }
      }
    }
    host.querySelector('.cx-disk').append(disk);
    host.querySelector('.cx-near').append(nearStars);
    function drift(x,y){
      if(motion.matches||window.folio?.effects.tier===2)return;
      host.style.setProperty('--dx',x+'px');
      host.style.setProperty('--dy',y+'px');
    }
    if(touch){
      const box=dialog();
      box.onscroll=()=>drift(0,Math.min(28,box.scrollTop*.08));
    }else{
      host.onpointermove=e=>{
        const rect=host.getBoundingClientRect();
        drift((.5-(e.clientX-rect.left)/rect.width)*24,(.5-(e.clientY-rect.top)/rect.height)*18);
      };
      host.onpointerleave=()=>drift(0,0);
    }
  }
  function galaxy(content,kind){
    return `<div class="cx-galaxy ${kind}">
      <div class="cx-depth" aria-hidden="true"><div class="cx-camera"><div class="cx-disk"></div><div class="cx-near"></div></div></div>
      ${content}</div>`;
  }
  // Atlas §4.3.2. Show recorded observations without inferring a cause or outcome.
  const themes=[
    ['Радость','#ffdc80','В записях отмечена радость.','Что приносило тебе радость?',r=>r.emotions.some(e=>e.id===1)],
    ['Выбор и страх','#d1adff','В записи отмечен страх и описано, как ты поступил.','Повлиял ли страх на твой выбор? Если да, то как?',r=>r.emotions.some(e=>e.id===3)&&!!r.action?.trim()],
    ['Познание себя','#8ce6ff','Сохранено наблюдение о себе.','Что ты замечаешь в себе снова?',r=>!!r.insight?.trim()||r.emotions.some(e=>e.observation?.completed||e.observation?.note?.trim())],
    ['Желания сбылись','#ffae94','Исполнение желания отмечено на 10 из 10.','Что помогло желанию осуществиться?',r=>Number(r.fulfilled)===10],
    ['Благодарность','#86eed0','Отмечена практика благодарности.','Что особенно хочется запомнить?']
  ];
  let theme=-1;
  const automatic=themes.length;
  function setGroups(groups,index){
    themes.length=automatic;
    for(const group of groups){
      const dates=new Set(group.days);
      const label=document.createElement('span');
      label.textContent=group.name;
      themes.push([label.innerHTML,'#f6bdff','Ты выбрал эти даты.','Что для тебя объединяет эти дни?',null,dates]);
    }
    theme=index<0?-1:automatic+index;
    lens=-1;
  }
  const matchesTheme=(t,d,rows,thanks)=>t[5]?t[5].has(d):t[4]?rows.some(t[4]):thanks.has(d);
  function patterns(data){
    const counts=themes.map((_,i)=>data.filter(item=>item.tags.includes(i)).length);
    const current=themes[theme];
    const art='<svg viewBox="0 0 42 24" aria-hidden="true"><path d="M3 15L14 5L24 18L37 6" fill="none" stroke="currentColor"/><path d="M14 0L15 4L20 5L15 6L14 11L13 6L8 5L13 4Z"/><circle cx="3" cy="15" r="2"/><circle cx="24" cy="18" r="3"/><circle cx="37" cy="6" r="2"/></svg>';
    return `<section class="cx-patterns" style="--thread:${current?.[1]||'#ffdb93'}">
      <button type="button" data-do="cxThemes" aria-expanded="false">${art}${current?.[0]||'Созвездия месяца'}<span>+</span></button>
      <div class="cx-choices" hidden>${[['Все дни','#ffe4be'],...themes].map(([name,color],j)=>
        `<button type="button" data-do="cxTheme:${j-1}" aria-pressed="${theme===j-1}" style="--hue:${color}">${name}<b>${j?counts[j-1]:data.length}</b></button>`).join('')}</div>
      <button type="button" data-do="skyEdit:${theme>=automatic?theme-automatic:-1}" class="cx-edit">${theme>=automatic?'Изменить созвездие':'＋ Собрать своё созвездие'}</button>
      ${current?`<p role="status">${counts[theme]?'✦ '+counts[theme]+'　':'Пока нет таких дней. '}${current[2]}${counts[theme]===1?' Линия появится со второй звездой.':''}</p>`:''}</section>`;
  }
  function reflection(d){
    const t=themes[theme];
    return t&&month()===d.slice(0,7)&&(matchesTheme(t,d,byDay(d),new Set(gratitude.sealDates())))
      ?`<aside class="cx-reflection" style="--thread:${t[1]}"><b>✧　${t[0]}</b>${t[3]}</aside>`:'';
  }
  // A single path per colour, even for years with hundreds of entries.
  function cluster(group,key){
    const colors=new Map(),n=group.length;
    const angle=Number(key.replace('-',''))*.743;
    group.forEach(({color},i)=>{
      const r=37*Math.sqrt((i+.35)/(n+.35)),a=i*2.39996+angle;
      const x=(50+r*Math.cos(a)).toFixed(1),y=(44+r*Math.sin(a)*.82).toFixed(1);
      colors.set(color,(colors.get(color)||'')+'M'+x+' '+y+'h.01');
    });
    return `<svg aria-hidden="true" viewBox="0 0 100 88">
      <ellipse cx="50" cy="44" rx="46" ry="32" transform="rotate(-26 50 44)" stroke="#aec9ff45" fill="none"/>
      <ellipse cx="50" cy="44" rx="35" ry="19" transform="rotate(-26 50 44)" stroke="#ffe9ba44" fill="none"/>
      <g stroke-linecap="round" stroke-width="${n>90?2.2:n>24?3.4:5}">${[...colors].map(([c,d])=>`<path stroke="${c}" d="${d}"/>`).join('')}</g></svg>`;
  }
  function overview(days,year,years,current,friend){
    const history=!year,groups=new Map(),thanks=new Set(gratitude.sealDates());
    const matches=[];
    for(const d of new Set([...days,...thanks])){
      if(year&&!d.startsWith(year))continue;
      const rows=byDay(d);
      if(theme>=0&&!matchesTheme(themes[theme],d,rows,thanks))continue;
      if(lens>=0&&!rows.some(r=>r.emotions.some(e=>e.id===lens)))continue;
      const id=d.slice(0,history?4:7);
      if(!groups.has(id))groups.set(id,[]);
      const emotion=rows.find(r=>r.emotions.length)?.emotions[0];
      const color=themes[theme]?.[1]||palette[lens]?.[1]||palette[emotion?.id]?.[1]||'#ffe09a';
      groups.get(id).push({color});matches.push(d);
    }
    const count=matches.length;
    const keys=history?[...years].reverse():Array.from({length:12},(_,i)=>year+'-'+String(i+1).padStart(2,'0'));
    const label=themes[theme]?.[0]||palette[lens]?.[0];
    const i=years.indexOf(year);
    const arrow=(id,title,symbol)=>id?`<button type="button" data-do="year:${id}" aria-label="${title} · ${id}">${symbol}</button>`:'';
    const cards=keys.map(key=>{
      const rows=groups.get(key)||[],title=history?key:dateText(key+'-01',{month:'long'});
      const active=month().startsWith(key);
      return `<button type="button" data-do="${history?'year':'month'}:${key}" ${active?'aria-current="date"':''}
        ${!history&&!rows.length&&key!==current&&!active?'disabled':''}>
        ${cluster(rows,key)}<b>${title}</b><small>${rows.length?'Дней · '+rows.length:'—'}</small></button>`;
    }).join('');
    return `<div class="cx-time">
      <div class="dj-month">${history?'Вся история':arrow(years[i-1],'Предыдущий год','‹')+year+arrow(years[i+1],'Следующий год','›')}</div>
      ${invitation(matches.sort(),friend)}
      <div class="cx-guide">${count?'':friend}<div><b>${label||'Все дни'} · ${count}</b>
      ${count?'Одна точка — один день. Выбери '+(history?'год':'месяц')+', чтобы приблизиться.':label?'За этот период совпадений пока нет.':'Здесь появятся дни с записями и благодарностями.'}</div></div>
      ${label?button('timeClear','Показать все дни','dj-outline'):''}
      <div class="cx-epochs${history?' cx-years':''}">${cards}</div></div>`;
  }
  function chart(days){
    if(month()!==viewMonth){
      if(lens!==-1&&!days.some(d=>byDay(d).some(r=>r.emotions.some(e=>e.id===lens))))lens=-1;
      scale=1;offset={x:0,y:0};viewMonth=month();
    }
    const thanks=new Set(gratitude.sealDates().filter(d=>d.startsWith(month())));
    if(thanks.size)days=[...new Set([...days,...thanks])].sort();
    const data=days.map(d=>{
      const rows=byDay(d),moods=[...new Set(rows.flatMap(r=>r.emotions.map(e=>e.id)))];
      const tags=[];
      themes.forEach((t,i)=>{if(matchesTheme(t,d,rows,thanks))tags.push(i);});
      return {d,moods,tags,count:rows.length,color:palette[moods[0]]?.[1]||'#f9d08d'};
    });
    const visible=data.filter(r=>theme>=0?r.tags.includes(theme):lens===-1||r.moods.includes(lens));
    if(!days.length)return (theme>=0?patterns([])+button('cxClear','Снять фильтр','dj-outline'):'')+`<div class="cx-empty">${galaxy('','cx-new')}<h3>Здесь зажгутся твои звёзды</h3>
      <p>День с записью или благодарностью зажигает одну звезду. Даже если записей несколько.</p>${button('home','Записать момент','dj-gold')}</div>`;
    const options=palette.map(([name],i)=>data.some(r=>r.moods.includes(i))?'<option value="'+i+'" '+(lens===i?'selected':'')+'>'+name+'</option>':'').join('');
    const picker=theme>=0?button('cxClear','Все дни'):`<select aria-label="Эмоция на карте"><option value="-1">Все эмоции</option>${options}</select>`;
    const controls=patterns(data)+`<div class="cx-filters">${picker}
      ${button('cxView',mode==='stars'?'Список дней':'Карта звёзд')}</div>`;
    const note=`<small class="cx-total">Дней на карте · ${visible.length} из ${days.length}</small>`;
    if(!visible.length)return theme>=0?patterns(data)+button('cxClear','Показать все дни','dj-outline'):controls+button('cxClear','Показать все дни','dj-outline');
    const lead=invitation(visible.map(item=>item.d));
    if(mode==='list')return controls+lead+note+'<div class="cx-list">'+visible.slice().reverse().map(({d,moods,count})=>
      button('date:'+d,star(d)+'<span>'+dateText(d,{day:'numeric',month:'long'})+'<small>'+(moods.map(i=>palette[i][0]).join(' · ')||(count?'Через тело':'Благодарность'))+' · Записей '+count+'</small></span>›')).join('')+'</div>';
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
    const path=visible.map(item=>points[data.indexOf(item)]);
    const lines=path.slice(0,-1).map((_,i)=>`<line x1="${path[i].x}" y1="${path[i].y}" x2="${path[i+1].x}" y2="${path[i+1].y}" vector-effect="non-scaling-stroke"/>`).join('');
    const chartWindow=`<div class="cx-window" style="--chart:${height}px">
      <div class="dj-map" data-days="${n}"><svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true" stroke="${themes[theme]?.[1]||'#ffe2a468'}" stroke-width="${theme<0?1:1.6}" stroke-dasharray="${theme<0?'3 3':'none'}" >${lines}</svg>
      ${data.map((item,i)=>{const {x,y}=points[i],{d,moods,count,color}=item;
        const style=`left:${x}%;top:${100*y/height}%;--shine:${color};--lag:-${i*.37}s`;
        if(!visible.includes(item))return `<i class="cx-muted" style="${style}"></i>`;
        return `<button data-do="date:${d}" style="${style}" aria-label="${dateText(d)}, ${moods.map(i=>palette[i][0]).join(', ')||(count?'Через тело':'Благодарность')}. Записей ${count}">${star(d)}<span>${d.slice(-2)}</span></button>`;
      }).join('')}</div></div>`;
    const toggle=button('cxFocus',immersive?'↙　Свернуть':'⤢　На весь экран','cx-focus');
    const bar=immersive?'<div class="cx-bar">'+toggle+'<details class="cx-options"><summary>'+ (themes[theme]?.[0]||palette[lens]?.[0]||'Настройки')+'</summary><div>'+controls+note+'</div></details></div>':controls+toggle;
    return bar+lead+galaxy(chartWindow,n>9?'cx-dense':'')+`
      <div class="cx-tools">${button('cxZoom:-1','−')}${button('cxZoom:0','100%')}${button('cxZoom:1','+')}</div>
      ${note}<p class="dj-hint">Коснись звезды, чтобы открыть день. ${touch?'Разведи два пальца и двигай карту.':'Ctrl + колесо мыши — масштаб. Перетаскивай карту мышью.'} Нажми на процент для сброса.</p>`;
  }
  function bindChart(){
    const box=dialog(),select=box.querySelector('.cx-filters select');
    if(select)select.onchange=()=>{theme=-1;lens=Number(select.value);sky();};
    const host=box.querySelector('.cx-galaxy');
    if(!host){
      const grid=box.querySelector('.cx-epochs:not(.cx-years)');
      if(!grid)return;
      const gap=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      let start=0;
      grid.addEventListener('touchstart',e=>{start=e.touches.length===2?gap(e.touches):0;},{passive:true});
      grid.addEventListener('touchmove',e=>{
        if(!start||e.touches.length!==2||!e.cancelable)return;
        e.preventDefault();
        if(gap(e.touches)<start*.64){start=0;travel('history');}
      },{passive:false});
      return;
    }
    mountGalaxy(host);
    const map=box.querySelector('.dj-map');
    if(!map)return;
    const buttons=box.querySelectorAll('.cx-tools button');
    buttons.forEach((b,i)=>b.ariaLabel=['Уменьшить','Вернуть исходный масштаб','Увеличить'][i]);
    const viewport=map.parentNode,limit=3;
    const camera=host.querySelector('.cx-camera');
    function sync(){
      const w=viewport.clientWidth,h=viewport.clientHeight;
      offset={x:viewport.scrollLeft,y:viewport.scrollTop};
      // The background travels less than the dates, as if farther away.
      const depth=motion.matches?0:.46;
      const dx=(w*(scale-1)/2-offset.x)*depth,dy=(h*(scale-1)/2-offset.y)*depth;
      camera.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${1+(scale-1)*depth})`;
    }
    function update(next,x,y){
      scale=next;
      map.style.width=map.style.height=100*scale+'%';
      map.style.setProperty('--star-size',1+(scale-1)*.24);
      viewport.classList.toggle('cx-zoomed',scale>1);
      // scrollLeft/Top are clamped by the browser at all four edges.
      viewport.scrollLeft=scale===1?0:x;viewport.scrollTop=scale===1?0:y;
      buttons[0].ariaLabel=scale===1?'Показать год':'Уменьшить';buttons[2].disabled=scale===limit;
      buttons[1].textContent=Math.round(scale*100)+'%';
      buttons[1].ariaLabel='Вернуть исходный масштаб. Сейчас '+buttons[1].textContent;
      sync();
    }
    function anchor(x,y){
      return {x:(viewport.scrollLeft+x)/scale,y:(viewport.scrollTop+y)/scale};
    }
    function zoom(next,point,x,y){
      next=Math.max(1,Math.min(limit,next));
      update(next,point.x*next-x,point.y*next-y);
    }
    map.onfocusin=e=>{
      if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    viewport.onscroll=sync;
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(i===0&&scale===1)return travel('year');
      const x=viewport.clientWidth/2,y=viewport.clientHeight/2;
      zoom(i===1?1:scale+(i-1)*.5,anchor(x,y),x,y);
    });
    viewport.addEventListener('wheel',e=>{
      if(!(e.ctrlKey||e.metaKey)||!e.cancelable)return;
      e.preventDefault();
      const rect=viewport.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
      const delta=e.deltaY*(e.deltaMode===1?16:1);
      zoom(scale*Math.exp(-delta*.007),anchor(x,y),x,y);
    },{passive:false});

    // Let the WebView scroll normally until two fingers take over the map.
    let pinch=null,drag=null,moved=false;
    function measure(a,b){
      const rect=viewport.getBoundingClientRect();
      return {x:(a.clientX+b.clientX)/2-rect.left,y:(a.clientY+b.clientY)/2-rect.top,
        distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
    }
    function startDrag(e){
      return {x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
    }
    function pan(e){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!moved&&Math.hypot(dx,dy)<6)return;
      moved=true;
      viewport.scrollLeft=drag.left-dx;viewport.scrollTop=drag.top-dy;
    }
    const inside=e=>Array.from(e.touches).filter(t=>viewport.contains(t.target));
    function contacts(e){
      const fingers=inside(e);
      if(fingers.length>=2){
        const {x,y,distance}=measure(fingers[0],fingers[1]);
        pinch={point:anchor(x,y),ratio:scale/distance,base:scale};
        drag=null;moved=true;
      }else if(fingers.length===1){
        if(e.type==='touchstart')moved=false;
        drag=pinch?startDrag(fingers[0]):null;
        pinch=null;
      }else{pinch=null;drag=null;}
    }
    for(const type of ['touchstart','touchend','touchcancel'])viewport.addEventListener(type,contacts,{passive:true});
    viewport.addEventListener('touchmove',e=>{
      if(!e.cancelable||(!pinch&&!drag))return;
      const fingers=inside(e);
      if(pinch&&fingers.length>=2){
        e.preventDefault();
        const {x,y,distance}=measure(fingers[0],fingers[1]);
        const proposed=pinch.ratio*distance;
        if(pinch.base===1&&proposed<.64){pinch=null;return travel('year');}
        zoom(proposed,pinch.point,x,y);
      }else if(drag&&fingers.length===1){
        e.preventDefault();pan(fingers[0]);
      }
    },{passive:false});
    viewport.onpointerdown=e=>{
      if(e.pointerType==='touch'||e.button!==0)return;
      moved=false;
      if(scale<=1)return;
      drag=startDrag(e);
      (e.target.closest('button')||viewport).setPointerCapture(e.pointerId);
      viewport.classList.add('cx-panning');
    };
    viewport.onpointermove=e=>{
      if(drag&&e.pointerType!=='touch'&&e.buttons===1)pan(e);
    };
    viewport.onlostpointercapture=e=>{
      if(e.pointerType==='touch')return;
      drag=null;
      viewport.classList.remove('cx-panning');
    };
    viewport.addEventListener('click',e=>{
      if(moved&&e.detail){e.stopPropagation();e.preventDefault();}
    },true);
    if(anchorRatio){
      offset={x:anchorRatio[0]*viewport.clientWidth,y:anchorRatio[1]*viewport.clientHeight};
      anchorRatio=null;
    }
    if(scale===1){
      // A new unzoomed map already starts at the origin. Avoid forcing
      // another layout just to read zero scroll offsets.
      offset={x:0,y:0};
      buttons[0].ariaLabel='Показать год';
      buttons[1].textContent='100%';
      buttons[1].ariaLabel='Вернуть исходный масштаб. Сейчас 100%';
    }else update(scale,offset.x,offset.y);
  }
  // Preserve the scroll position of the whole sheet as well as the chart's camera.
  let origin=null,stopFlight=null;
  function depart(from,to,date){
    stopFlight?.();
    const box=dialog();
    const entering=from==='sky'&&to==='day';
    const returning=from==='day'&&to==='sky'&&origin?.date===date;
    if(!entering&&!returning){
      if(to==='sky'||to==='home')origin=null;
      return;
    }
    const dayStar=()=>box.querySelector('.dj-sheet .dj-heaven .dj-star svg');
    const onMap=()=>Array.from(box.querySelectorAll('.cx-galaxy button,.cx-list button'))
      .find(b=>b.dataset.do==='date:'+date)?.querySelector('.dj-star svg');
    const source=entering?onMap():dayStar();
    if(entering)origin=source?{date,scroll:box.scrollTop}:null;
    const start=source?.getBoundingClientRect();
    // Reuse the outgoing galaxy and its canvases during the first part of
    // the flight. No copy of journal entries or of the full sheet is needed.
    const galaxy=entering?source?.closest('.cx-galaxy'):null;
    const area=galaxy?galaxy.getBoundingClientRect():null;
    const scroll=galaxy?.querySelector('.cx-window');
    if(scroll){
      offset={x:scroll.scrollLeft,y:scroll.scrollTop};
      scroll.onscroll=null;
    }
    return ()=>{
      const restored=origin?.scroll;
      if(returning)origin=null;
      const target=entering?dayStar():onMap();
      if(!target)return;
      if(returning){
        const dateButton=target.closest('button');
        dateButton.focus({preventScroll:true});
        // The map keyboard handler can scroll a focused date into view.
        box.scrollTop=restored;
      }
      if(!start||motion.matches||!target.animate)return;
      const lowMotion=window.folio.effects.tier===2;
      const end=target.getBoundingClientRect();
      const bounds=box.getBoundingClientRect();
      const wide=immersive&&innerWidth>540;
      const center=r=>({x:r.left+r.width/2-(wide?0:bounds.left),y:r.top+r.height/2-bounds.top});
      const a=center(start),b=center(end);
      // When returning from deep inside a long day, begin above the reading area.
      a.y=Math.max(0,Math.min(bounds.height,a.y));
      const color=target.querySelector('path[fill]')?.getAttribute('fill')||'#ffde98';
      const layer=document.createElement('div');
      layer.className='cx-passage';
      if(wide)layer.style.width='100%';
      layer.setAttribute('aria-hidden','true');
      layer.style.setProperty('--light',color);
      layer.style.setProperty('--fx',b.x+'px');
      layer.style.setProperty('--fy',b.y+'px');
      const rand=rnd(739);
      const traces=Array.from({length:lowMotion?0:window.folio.effects.tier===1?28:72},(_,i)=>{
        const radius=42+rand()*218;
        return `<path transform="rotate(${i*137.51})" stroke-opacity="${.16+rand()*.72}" d="M0 ${radius}v${2+rand()**3*32}"/>`;
      }).join('');
      layer.innerHTML=`<div class="cx-flare"></div>
        <svg class="cx-streaks" viewBox="-300 -300 600 600" stroke="currentColor" stroke-linecap="round">${traces}</svg>
        <div class="cx-traveller"></div>`;
      const traveller=layer.lastElementChild;
      traveller.append(target.cloneNode(true));
      box.append(layer);
      if(galaxy){
        const left=area.left-(wide?0:bounds.left),top=area.top-bounds.top;
        galaxy.inert=true;
        galaxy.querySelectorAll('[data-do]').forEach(button=>button.removeAttribute('data-do'));
        source.style.visibility='hidden';
        Object.assign(galaxy.style,{position:'absolute',margin:'0',left:left+'px',top:top+'px',
          width:area.width+'px',height:area.height+'px',transformOrigin:(a.x-left)+'px '+(a.y-top)+'px'});
        layer.prepend(galaxy);
        scroll.scrollLeft=offset.x;scroll.scrollTop=offset.y;
        galaxy.animate(lowMotion?[{opacity:1},{opacity:0}]:[{transform:'scale(1)',opacity:1},{transform:'scale(1.85)',opacity:0}],
          {duration:390,easing:'ease-in',fill:'forwards'});
      }
      const duration=lowMotion?400:window.folio.effects.tier===1?510:entering?740:560;
      const play=(el,frames)=>el.animate(frames,{duration,fill:'both'});
      const pose=(p,s)=>`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${s/144})`;
      const peak=lowMotion?112:Math.min(bounds.width*.83,350);
      const mid={x:a.x*.22+b.x*.78,y:a.y*.22+b.y*.78};
      const flight=play(traveller,[
        {transform:pose(a,start.width),easing:'cubic-bezier(.32,0,.38,1)'},
        {transform:pose(mid,entering?peak:Math.min(176,peak)),offset:entering?.48:.28,easing:'cubic-bezier(.25,.6,.2,1)'},
        {transform:pose(b,end.width)}
      ]);
      play(layer.querySelector('.cx-flare'),[{opacity:0},{opacity:.76,offset:.43},{opacity:0}]);
      play(layer.querySelector('.cx-streaks'),[
        {transform:entering?'scale(.22)':'scale(1.4)',opacity:0},
        {opacity:.95,offset:.43},
        {transform:entering?'scale(1.45)':'scale(.22)',opacity:0}
      ]);
      const reveal=play(box.querySelector('.dj-sheet'),[
        {opacity:0},{opacity:0,offset:.26},{opacity:1,offset:.92},{opacity:1}
      ]);
      target.style.visibility='hidden';
      const cancel=()=>{
        box.removeEventListener('pointerdown',cancel,true);
        box.removeEventListener('wheel',cancel);
        flight.onfinish=null;
        reveal.cancel();
        target.style.removeProperty('visibility');
        layer.remove();
        stopFlight=null;
      };
      stopFlight=cancel;
      // If the reader scrolls or taps immediately, let the live page take over.
      box.addEventListener('pointerdown',cancel,{once:true,capture:true});
      box.addEventListener('wheel',cancel,{once:true,passive:true});
      flight.onfinish=cancel;
      flight.oncancel=()=>{if(stopFlight===cancel)cancel();};
    };
  }
  function handle(a,v,page){
    if(a==='cxFocus'){toggleFocus();return true;}
    if(a==='cxZoom')return true;
    if(a==='cxThemes'||a==='cxTheme'){
      if(a==='cxThemes'){
        const toggle=dialog().querySelector('[data-do="cxThemes"]');
        const menu=toggle.nextElementSibling;
        menu.hidden=!menu.hidden;
        toggle.setAttribute('aria-expanded',String(!menu.hidden));
        toggle.querySelector('span').textContent=menu.hidden?'+':'−';
        return true;
      }
      theme=Number(v);lens=-1;
      sky();
      dialog().querySelector('[data-do="cxThemes"]')?.focus({preventScroll:true});
    }
    else if(a==='cxClear'){theme=lens=-1;sky();}
    else if(a==='cxView'){immersive=false;mode=mode==='stars'?'list':'stars';sky();}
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
  return {setGroups,exitFocus,topic:()=>themes[theme]?.[3],focusMood:()=>lens>=0?lens:theme===0?1:theme===1?3:-1,overview,reflection,prepare,dispose,depart,decorate,illuminate,handle,chart,parallax,reset};
};
})();

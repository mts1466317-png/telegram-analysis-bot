import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import asset from '../art/book.glb?url'
import data from './example.json'

const TAU=Math.PI*2
function artwork(page=''){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1024;c.height=1444
 const gold=g.createLinearGradient(0,0,900,1300)
 ;['#ac692c','#ffda90','#fff7cb','#d5984b','#ffeac0','#d89b48','#fff1b1'].forEach((v,i)=>gold.addColorStop(i/6,v))
 const bg=g.createRadialGradient(275,130,20,520,670,950)
 bg.addColorStop(0,page?'#fffcf2':'#2c4575');bg.addColorStop(1,page?'#dec8a3':'#050e25')
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
 const pixels=g.getImageData(0,0,c.width,c.height)
 for(let i=0;i<pixels.data.length;i+=4){
  const grain=(Math.random()-.5)*(page?10:26)
  for(let j=0;j<3;j++)pixels.data[i+j]+=grain
 }
 g.putImageData(pixels,0,0)
 g.strokeStyle=g.fillStyle=page?'#392338':gold
 g.lineWidth=3
 function line(path){g.stroke(new Path2D(path))}
 function circle(x,y,r,fill=false){g.beginPath();g.arc(x,y,r,0,TAU);fill?g.fill():g.stroke()}
 function type(t,y,sz,spacing=4){
  g.textAlign='center';g.font=sz+'px "Cormorant Garamond",serif';g.letterSpacing=spacing+'px';g.fillText(t,512,y,870)
 }
 function star(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r)
  g.fill(new Path2D('M0 -1 Q.08 -.08 .72 0 Q.08 .08 0 1 Q-.08 .08 -.72 0 Q-.08 -.08 0 -1'));g.restore()
 }
 g.strokeRect(55,53,914,1338);g.lineWidth=1.6;g.strokeRect(65,63,894,1318)
 for(const x of [98,926])for(const y of [98,1346])star(x,y,27)
 if(page==='seal'){
  type('ПАСПОРТ ДУШИ',235,65,9)
  g.save();g.translate(512,698)
  for(const r of [149,158,292,312,355])circle(0,0,r)
  for(let i=0;i<72;i++){
    g.rotate(TAU/72)
    line('M0 162L'+(i%2?75:-75)+' 280')
    if(i%6===0)star(0,332,21)
  }
  g.lineWidth=6
  line('M-150 0Q0 -150 150 0Q0 150 -150 0Z')
  circle(0,0,73);circle(0,0,49);star(0,0,44)
  g.restore()
  type('ЛИЧНОЕ ЧИСЛО',1175,40,8);type(String(data.number),1310,120)
 }else if(typeof page==='object'){
  type(page.title,230,67)
  for(let i=0;i<3;i++){
   const y=475+i*320
   type(page.labels[i],y,50)
   type(page.numbers[i],y+120,118,12)
   if(i<2)line('M220 '+(y+200)+'h584')
  }
 }else if(page){
  type('НЕБЕСНАЯ КАНЦЕЛЯРИЯ',190,34,8)
  star(512,338,65)
  type(page,530,74)
  type('Егор Малеев',727,83)
  type('16   ·   07   ·   2000',846,49)
  line('M210 945H814');type('СЕРИЯ    №',1070,31,9);type(data.code,1170,67,11)
 } else {
  type('НЕБЕСНАЯ  КАНЦЕЛЯРИЯ',184,34,7)
  type('ПАСПОРТ',370,107,10);type('ДУШИ',472,94,12)
  g.save();g.translate(512,840)
  for(const radius of [178,187,267,276])circle(0,0,radius)
  for(let i=0;i<120;i++){
    g.rotate(TAU/120);g.lineWidth=i%5?1.6:3
    line('M0 196V'+(i%5?220+i%3*9:257))
  }
  for(let i=0;i<12;i++){g.rotate(TAU/12);star(0,-277,i%3?14:38)}
  g.lineWidth=5
  line('M-162 0Q0 -158 162 0 Q0 158 -162 0Z')
  circle(0,0,72);circle(0,0,49,true)
  g.fillStyle='#14203f';star(0,0,44);g.fillStyle=gold
  for(const dir of [-1,1]){
    g.save();g.scale(dir,1)
    for(let i=0;i<9;i++){
      g.lineWidth=4
      line('M0 '+(98+i*10)+' Q125 '+(85+i*10)+' '+(179+i*17)+' '+(4-i*16))
    }
    g.restore()
  }
  g.restore()
  type('✦',1223,42);type(data.code,1310,45,12)
  const ridge=g.createLinearGradient(0,0,50,0)
  ridge.addColorStop(0,'#0007');ridge.addColorStop(.5,'#fff2');ridge.addColorStop(.72,'#0009');ridge.addColorStop(1,'#0000')
  g.fillStyle=ridge;g.fillRect(0,0,50,1444)
 }
 return c
}

export async function createBook(root,reduce,rhythms){
 await document.fonts.load('400 64px "Cormorant Garamond"', "ПАСПОРТ 123")
 await document.fonts.ready
 const cover=artwork()
 cover.style='position:absolute;left:50%;top:50%;height:55%;transform:translate(-50%,-50%) rotate(9deg);border-radius:2%;box-shadow:0 16px 50px #0008'
 const fallback=document.createElement('div');fallback.className='fallback';fallback.append(cover);root.append(fallback)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,50)
 camera.position.z=8
 const book=(await new GLTFLoader().loadAsync(asset)).scene
 const leather=new T.MeshStandardMaterial({color:0x182643,roughness:.48})
 const pages=new T.MeshStandardMaterial({color:0xe5b874,roughness:.55,metalness:.27})
 book.children.forEach(o=>o.material=o.name==='Paper'?new T.MeshBasicMaterial({color:0x75512c}):o.name.startsWith('Folio')?pages:leather)
 const front=book.getObjectByName('Front')
 const hinge=new T.Group();hinge.position.set(-.957,0,.141);book.add(hinge);hinge.attach(front)
 function print(canvas,parent,z,reverse=false){
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const face=new T.Mesh(new T.PlaneGeometry(1.945,2.76),new T.MeshStandardMaterial({map:tex,roughness:.8,metalness:.12}))
  face.position.z=z;if(reverse)face.rotation.y=Math.PI
  parent.add(face);return face
 }
 print(cover,front,.037)
 print(artwork('seal'),front,-.037,true)
 const leaf=print(artwork({title:'Жизненные этапы',labels:data.stages,numbers:data.code.split(' ')}),book,.104)
 leaf.scale.set(.976,.99,1)
 const leaves=['Паспорт души',{title:'Сегодня',labels:['Личный день','Месяц','Год'],numbers:rhythms}].map((layout,i)=>{
  const joint=new T.Group()
  joint.position.set(-.938,0,.114-i*.005);book.add(joint)
  for(const reverse of [false,true]){
   const paper=print(artwork(reverse?'seal':layout),joint,reverse?-.001:.001,reverse)
   paper.position.x=.938;paper.scale.set(.97,.99,1)
  }
  return joint
 })
 scene.add(book,new T.HemisphereLight(0xffffff,0xfad9b8,1.55))
 const sun=new T.DirectionalLight(0xffedcf,2.1);sun.position.set(3,4,5);scene.add(sun)
 const rim=new T.DirectionalLight(0xabcaff,3);rim.position.set(-4,2,0);scene.add(rim)
 root.append(renderer.domElement);fallback.remove()
 renderer.domElement.addEventListener('webglcontextlost',()=>root.append(fallback))
 renderer.domElement.addEventListener('webglcontextrestored',()=>fallback.remove())
 let last=0,previous=-1
 let x=0,y=0,w,h,small,progress=0
 function resize(){
  previous=-1;w=innerWidth;h=innerHeight;small=w<=740;camera.aspect=w/h
  camera.setViewOffset(w,h,small?0:w*.45,0,small?w:w*.55,small?h*.4:h)
  camera.updateProjectionMatrix()
  renderer.domElement.style.position='absolute'
  renderer.domElement.style.right='0'
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.setSize(small?w:w*.55,small?h*.4:h)
 }
 resize();addEventListener('resize',resize)
 if(!reduce)addEventListener('pointermove',e=>{x=e.clientX/w-.5;y=e.clientY/h-.5})
 function frame(t){
  if(t-last<30||reduce&&last&&previous===progress)return
  last=t;previous=progress
  const p=progress,i=Math.min(3,Math.floor(p)),q=p-i
  const mix=a=>T.MathUtils.lerp(a[i],a[i+1],q*q*(3-2*q))
  const open=mix([0,1,.99,.98,0])
  leaves.forEach((joint,j)=>{
   const a=T.MathUtils.smoothstep(p,j+1.12,j+1.86)
   joint.visible=a<1
   joint.rotation.y=-a*2.98
  })
  const float=reduce?0:Math.sin(t*.0011)
  const height=16*Math.tan(35*Math.PI/360)
  const size=small?Math.min(.215,w/h*.55):Math.min(mix([.56,.4,.43,.41,.54]),w/h*mix([.39,.27,.27,.27,.38]))
  const scale=height*size/2.82
  book.scale.setScalar(scale)
  hinge.rotation.y=-open*2.98
  book.rotation.set(mix([-.14,.05,-.12,.12,-.1])+y*.16+float*.022,mix([-.37,.08,-.18,.19,-.27])+x*.35,mix([-.18,.07,-.08,.04,.15])+float*.025)
  book.position.set((small?0:.22*w/h*height)+open*.94*scale,(small?.28*height:0)+float*.027,0)
  sun.position.x=3+x*4+float
  renderer.render(scene,camera)
 }
 renderer.setAnimationLoop(frame)
 return p=>{progress=p}
}

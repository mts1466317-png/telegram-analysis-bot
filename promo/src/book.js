import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import asset from '../art/book.glb?url'
import coverURL from '../art/burgundy.webp?inline'
import data from './example.json'

const TAU=Math.PI*2
function artwork(page=''){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1024;c.height=1444
 const bg=g.createRadialGradient(275,130,20,520,670,950)
 bg.addColorStop(0,'#fffaf5');bg.addColorStop(1,'#efdcd7')
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
 const pixels=g.getImageData(0,0,c.width,c.height)
 for(let i=0;i<pixels.data.length;i+=4){
  const grain=(Math.random()-.5)*10
  for(let j=0;j<3;j++)pixels.data[i+j]+=grain
 }
 g.putImageData(pixels,0,0)
 // Fine linework on the inner leaves, with shade along the folded edge.
 g.strokeStyle='#92496331';g.lineWidth=1.2
 for(let j=0;j<86;j++){
  g.beginPath()
  for(let x=0;x<=1024;x+=4){
   const y=j*18+22*Math.sin(x*.022+j*.17)+14*Math.sin(x*.038-j*.11)
   g.lineTo(x,y)
  }
  g.stroke()
 }
 const gutter=g.createLinearGradient(0,0,1024,0)
 gutter.addColorStop(0,'#4b192b52');gutter.addColorStop(.09,'#fff0');gutter.addColorStop(.91,'#fff0');gutter.addColorStop(1,'#4b192b42')
 g.fillStyle=gutter;g.fillRect(0,0,1024,1444)
 g.strokeStyle=g.fillStyle='#642639'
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
 }else{
  type('НЕБЕСНАЯ КАНЦЕЛЯРИЯ',196,40,6)
  line('M120 256H904')
  star(512,340,54)
  type('Паспорт души',510,86)
  type('ИМЯ',660,34,9)
  type('Егор Малеев',756,83)
  type('ДАТА РОЖДЕНИЯ',898,32,8)
  type('16.07.2000',978,65)
  line('M120 1055H904')
  type('СЕРИЯ    №',1160,34,9)
  type(data.code,1266,76,10)
 }
 return c
}

// The scanned leather already contains diffuse light. Only the foil gets a moving glint.
function coverMaterial(map){
 return new T.ShaderMaterial({
  uniforms:{coverMap:{value:map}},
  vertexShader:`
   varying vec2 coords;
   varying float tilt;
   void main(){
    coords=uv;
    tilt=normalize(normalMatrix*normal).x;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
  fragmentShader:`
   uniform sampler2D coverMap;
   varying vec2 coords;
   varying float tilt;
   void main(){
    vec3 ink=texture2D(coverMap,coords,-0.45).rgb;
    float foil=smoothstep(0.015,0.24,max(ink.g,ink.b));
    float stripe=coords.x+0.27*coords.y-0.85-tilt*0.92;
    float glint=exp(-44.0*stripe*stripe);
    vec3 leather=ink*vec3(1.34,0.88,1.05)*(1.0-0.14*abs(tilt));
    vec3 metal=ink*(1.12+0.33*glint);
    gl_FragColor=vec4(mix(leather,metal,foil),1.0);
    #include <colorspace_fragment>
   }`
 })
}

export async function createBook(root,reduce,rhythms){
 await document.fonts.load('400 64px "Cormorant Garamond"', "ПАСПОРТ 123")
 await document.fonts.ready
 const cover=new Image()
 cover.src=coverURL
 await cover.decode()
 cover.style='position:absolute;left:50%;top:50%;height:55%;transform:translate(-50%,-50%) rotate(7deg);border-radius:1% 5% 5% 1%;box-shadow:0 16px 50px #0008'
 const fallback=document.createElement('div');fallback.className='fallback';fallback.append(cover);root.append(fallback)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,50)
 camera.position.z=8
 const book=(await new GLTFLoader().loadAsync(asset)).scene
 const leather=new T.MeshStandardMaterial({color:0x530f24,roughness:.48})
 const pages=new T.MeshStandardMaterial({color:0xfff3da,roughness:.86})
 book.children.forEach(o=>o.material=o.name.startsWith('Folio')?pages:leather)
 const front=book.getObjectByName('Front')
 const hinge=new T.Group();hinge.position.set(-.961,0,.049);book.add(hinge);hinge.attach(front)
 function print(canvas,parent,z,reverse=false){
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const outer=canvas===cover
  const w=outer?.994:.972,h=outer?1.404:1.378
  const corner=.097
  const panel=new T.Shape()
  panel.moveTo(-w,-h)
  panel.lineTo(w-corner,-h)
  panel.absarc(w-corner,-h+corner,corner,-Math.PI/2,0,false)
  panel.lineTo(w,h-corner)
  panel.absarc(w-corner,h-corner,corner,0,Math.PI/2,false)
  panel.lineTo(-w,h);panel.closePath()
  const geometry=new T.ShapeGeometry(panel)
  const {uv,position}=geometry.attributes
  for(let n=0;n<uv.count;n++)uv.setXY(n,.5+position.getX(n)/(2*w),.5+position.getY(n)/(2*h))
  const material=outer?coverMaterial(tex):new T.MeshStandardMaterial({map:tex,roughness:.94})
  const face=new T.Mesh(geometry,material)
  face.position.z=z;if(reverse)face.rotation.y=Math.PI
  parent.add(face);return face
 }
 print(cover,front,.0118)
 print(artwork('seal'),front,-.0118,true)
 const leaf=print(artwork({title:'Жизненные этапы',labels:data.stages,numbers:data.code.split(' ')}),book,.032)
 leaf.scale.set(.995,.998,1)
 const leaves=['Паспорт души',{title:'Сегодня',labels:['Личный день','Месяц','Год'],numbers:rhythms}].map((layout,i)=>{
  const joint=new T.Group()
  joint.position.set(-.958,0,.036-i*.002);book.add(joint)
  for(const reverse of [false,true]){
   const paper=print(artwork(reverse?'seal':layout),joint,reverse?-.0006:.0006,reverse)
   paper.position.x=.958;paper.scale.set(.99,.997,1)
  }
  return joint
 })
 scene.add(book,new T.HemisphereLight(0xffffff,0xfad9b8,1.55))
 const sun=new T.DirectionalLight(0xfff4e6,2.1);sun.position.set(3,4,5);scene.add(sun)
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
  book.rotation.set(mix([-.14,.05,-.12,.12,-.1])+y*.16+float*.022,mix([-.32,.08,-.18,.19,-.29])+x*.35,mix([-.135,.07,-.08,.04,.15])+float*.025)
  book.position.set((small?0:.22*w/h*height)+open*.94*scale,(small?.28*height:0)+float*.027,0)
  sun.position.x=3+x*4+float
  renderer.render(scene,camera)
 }
 renderer.setAnimationLoop(frame)
 return p=>{progress=p}
}

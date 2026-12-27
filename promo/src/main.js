import './style.css'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {createBook} from './book'
import data from './example.json'

const $=s=>document.querySelector(s)
const sections=[...document.querySelectorAll('section')]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const now=new Date()
const [d,m,y]=now.toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'}).split('.').map(Number)
const age=y-2000-Number(m<7||m===7&&d<16)
const digit=n=>1+(n-1)%9
const year=digit(16+7+y),month=digit(year+m),day=digit(month+d)
const pos=data.positions.findIndex(p=>p.age_range[0]<=age&&age<=p.age_range[1])
$('#now').textContent=now.toLocaleDateString('ru-RU',{dateStyle:'long',timeZone:'Europe/Moscow'})+' · Егор'
$('#age').textContent='Егор Малеев · '+(pos>=0?data.stages[Math.floor(pos/3)]+' · '+data.positions[pos].age:'Все периоды')
$('#portrait').textContent=data.portrait
function tabs(el,items,select,initial=0){
 items.forEach((label,i)=>{
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>{
   Array.from(el.children).forEach(b=>b.setAttribute('aria-pressed',b===button))
   select(i);ScrollTrigger.refresh()
  }
  el.append(button)
 })
 el.children[initial].click()
}
tabs($('#rhythm'),['Личный день','Месяц','Год'],i=>{
 $('#focus').textContent=data.rhythms[[day,month,year][i]][['day','month','year'][i]]
})
tabs($('#years'),data.stages,i=>{
 const entry=data.positions[pos>=0&&Math.floor(pos/3)===i?pos:i*3]
 $('#task').innerHTML='<h3>'+entry.task_title+'</h3><p>'+entry.task_brief.split('. ').slice(0,1).join('. ').replace(/\.?$/,'.')+'</p>'
 $('#age').textContent='Егор Малеев · '+entry.age+(entry===data.positions[pos]?' · сейчас':'')
},Math.max(0,Math.floor(pos/3)))
const row=([name,text])=>'<details><summary>'+name+'</summary><p>'+text+'</p></details>'
$('#features').innerHTML=[
 ['Атлас психосоматики','Библиотека для самонаблюдения. Можно искать темы по словам и отмечать, в каких ситуациях ты замечаешь напряжение.'],
 ['Пара','Разбор двух паспортов помогает начать разговор о близости. Что для каждого из вас значит поддержка?'],
 ['Бренд','Введи название и дату запуска проекта, чтобы посмотреть, как его задачи соотносятся с твоими.'],
 ['PDF','Сохрани паспорт и портрет одним документом, чтобы вернуться к ним без Telegram.'],
 ['Летопись','Запиши событие, свои чувства и решение. Позже можно перечитать запись и увидеть, как изменилось твоё отношение.']
].map(row).join('')
$('#features').addEventListener('toggle',()=>ScrollTrigger.refresh(),true)
const readerDialog=$('dialog')
const dismiss=()=>readerDialog.close()
$('#dismiss').onclick=dismiss
$('#close-reader').onclick=dismiss
readerDialog.addEventListener('click',event=>{
 if(event.target!==readerDialog)return
 const box=readerDialog.getBoundingClientRect()
 if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dismiss()
})
function show(html){
 $('#reader').innerHTML=html
 readerDialog.showModal();$('#reader').scrollTop=0
}
$('#read').onclick=()=>show('<label>Паспорт Егора</label><h3>Содержание</h3>'+data.chapters.slice(0,7).map(row).join('')+'<h3>Род</h3>'+data.chapters.slice(7).map(row).join(''))
$('#formula').onclick=()=>show('<label>Малеев Егор Олегович</label><h3>'+data.code+'</h3><p>В системе приложения каждой букве соответствует число. Цифры суммы складываются до тех пор, пока не останется одна.</p><p>Становление · 378<br>Олегович → 3, Малеев → 7, Егор → 8.</p><p>Созидание · 277<br>2000 → 2, 16 → 7, июль → 7.</p><p>Жатва · 556<br>3 + 2 → 5, 7 + 7 → 5, 8 + 16 → 6.</p><h3>Личное число · '+data.number+'</h3><p>Сумма девяти цифр равна 50. '+data.meaning+'.</p>'+data.positions.map(p=>row([p.age+' · '+p.task_title,p.task_brief])).join(''))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('header').classList.toggle('open'))
$('header').addEventListener('click',e=>{if(e.target.closest('a')&&$('header').classList.contains('open'))$('#menu').click()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header').classList.contains('open'))$('#menu').click()})
if(location.protocol.startsWith('http'))fetch('/site/config').then(r=>r.json()).then(({bot_url})=>{
 if(/^https:\/\/t\.me\//.test(bot_url))document.querySelectorAll('.tg').forEach(a=>a.href=bot_url)
}).catch(()=>{})
gsap.registerPlugin(ScrollTrigger)
let move=()=>{},prev=-1
function update(){
 if(innerWidth<=740)document.documentElement.style.setProperty("--scroll",scrollY+"px")
 const offset=scrollY+innerHeight/2
 let p=0
 sections.forEach((s,i)=>{
  if(i===0)return
  const before=sections[i-1]
  const start=before.offsetTop+before.offsetHeight/2
  p+=gsap.utils.clamp(0,1,(offset-start)/(s.offsetTop+s.offsetHeight/2-start))
 })
 const idx=Math.round(p)
 move(reduce?idx:p)
 if(!reduce){
  gsap.set('.orbit',{rotation:p*44,scale:1+.09*Math.sin(p*Math.PI)})
  gsap.set('.veil',{opacity:Math.min(.55,p*.55)})
 }
 if(idx===prev)return
 prev=idx
 $('#next').href='#'+sections[(idx+1)%5].id
 $('#next').innerHTML=idx===4?'<span>↑</span> В начало':'<span>↓</span> Листай дальше'
 $('#position').firstChild.nodeValue='0'+(idx+1)+' '
 $('progress').value=idx+1
 document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('active',i+1===idx))
}
ScrollTrigger.create({start:0,end:'max',onUpdate:update,onRefresh:update})
if(!reduce){
 gsap.from('#start h1',{opacity:0,y:20,stagger:.08,duration:.68,ease:'power2.out'})
 sections.slice(1).forEach(s=>gsap.from(s.querySelector('article'),{opacity:0,y:65,scrollTrigger:{trigger:s,start:'top 95%',end:'top 36%',scrub:true}}))
}
update()
createBook($('#stage'),reduce,[day,month,year]).then(fn=>{move=fn;update()}).catch(e=>console.warn('Режим обложки',e))

import {makeStreet} from './street.js'
import {makeProps} from './props.js'
import {makeCast} from './cast.js'
import {makeAudio} from './audio.js'

export function game(T) {
const el=id=>document.getElementById(id), canvas=el('world'), screen=el('screen'), keys=new Set()
const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene(), cam=new T.PerspectiveCamera(76,1,.035,66)
scene.add(cam)
scene.background=new T.Color(0x19343c)
scene.fog=new T.FogExp2(0x29414a,.054)
const sky=new T.HemisphereLight(0xb5dce9,0x554236,.85),sun=new T.DirectionalLight(0x97bbca,.55)
sun.position.set(2,9,1)
scene.add(sky,sun)
const beam=new T.SpotLight(0xffeed4,29,15,.46,.84,1.68)
cam.add(beam,beam.target)
beam.position.set(.12,-.18,0);beam.target.position.set(.08,-.42,-3)
const audio=makeAudio(),street=makeStreet(T,scene),cast=makeCast(T,scene,cam),props=makeProps(T,scene)
const film=el('lens'),ctx=film.getContext('2d')
function size(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?90:73;cam.updateProjectionMatrix()
 r.setPixelRatio(Math.min(1.55,devicePixelRatio,1800/Math.max(innerWidth,innerHeight)));r.setSize(innerWidth,innerHeight,false)
 film.width=innerWidth;film.height=innerHeight
}
size();addEventListener('resize',size)
const random=Math.random,bits=Array.from({length:50},()=>[random(),random(),.5+random()*2,random()*7])
const rainData=new Float32Array(2500*6), rainGeo=new T.BufferGeometry()
const rainPos=new T.BufferAttribute(rainData,3)
rainGeo.setAttribute('position',rainPos)
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd6eeff,transparent:true,opacity:.21,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
for(let i=0;i<rainData.length;i+=6){
 rainData[i]=random()*19-9.5;rainData[i+1]=random()*10;rainData[i+2]=random()*19-9.5
}
function weather(dt){
 rain.position.set(p.x,0,p.z)
 for(let i=0;i<rainData.length;i+=6){
  let y=rainData[i+1]-dt*(10+i%7)
  rainData[i+1]=y<0?10:y
  rainData[i+3]=rainData[i]-.023;rainData[i+4]=rainData[i+1]+.17+(i%5)*.03;rainData[i+5]=rainData[i+2]
 }
 rainPos.needsUpdate=true;rain.visible=p.lift<.95
 const w=film.width,h=film.height
 ctx.clearRect(0,0,w,h)
 if(rain.visible)for(const [u,v,d,b] of bits){
  const x=w*u+Math.sin(t+b)*d,y=((v+t*.005*d+b*.002*Math.sin(.7*t+b))%1)*h
  ctx.strokeStyle='rgba(5,16,20,.34)';ctx.lineWidth=1.5
  ctx.beginPath();ctx.ellipse(x,y,d,1.6*d,0,0,Math.PI*2);ctx.stroke()
  ctx.strokeStyle='rgba(231,250,255,.42)';ctx.lineWidth=.9
  ctx.beginPath();ctx.arc(x,y+d*.6,d*.8,.35,2.56);ctx.stroke()
 }
 if(fright>0){ctx.fillStyle='rgba(86,8,6,'+g.lunge*.18+')';ctx.fillRect(0,0,w,h)}
}
const p={phase:'title',x:0,z:7.6,yaw:0,speed:0,action:'',progress:0,hasKey:false,fall:0,lift:0}
const g={x:0,z:0,y:0,visible:false,gap:25,blocked:false,lunge:0,corner:false}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=n=>n*n*(3-2*n)
const turn=Math.PI/2, wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
const bends=[12,25,40,47]
const heading=d=>(d>=12&&d<25||d>=40&&d<47)?turn:0
function at(d){
 if(d<12)return [0,-d]
 if(d<25)return [d-12,-12]
 if(d<40)return [13,13-d]
 if(d<47)return [d-27,-27]
 return [20,20-d]
}
let t=0,d=-8.2,side=0,pitch=0,look=0,last=performance.now(),paused=false,torch=true
let fright=0,scare=0,age=0,ghostD=0,delay=0,step=0,toast=0,over=false,fallen=false,jumpStart=0
const active=()=>p.phase==='search'||p.phase==='chase'
const event=name=>audio.event(name)
function enter(phase){
 p.phase=phase;age=0
 screen.hidden=active()||phase==='open'||phase==='caught'
 el('play').hidden=!active()
 if(!screen.hidden){
  document.exitPointerLock?.()
  el('final').hidden=phase==='title'
  el('logo').hidden=phase!=='title'
  el('final').textContent=phase==='dead'?'她找到你了':'逃 出 生 天'
  el('final').style.color=phase==='dead'?'#ed6746':'#f5c789'
  el('start').textContent=phase==='title'?'进入后巷　↵':'再来一次　R'
 }
}
function lock(){
 if(!matchMedia('(pointer:coarse)').matches)canvas.requestPointerLock?.()?.catch(()=>{})
}
function begin(){
 audio.start();audio.pause(false);lock();keys.clear()
 d=-8.2;side=look=0;pitch=-.064;ghostD=-20;step=0
 fright=scare=delay=toast=0;torch=true;over=fallen=paused=false
 Object.assign(p,{action:'',progress:0,speed:0,lift:0,fall:0,hasKey:false})
 g.blocked=false;enter('search');event('start')
}
function pause(){
 if(!active())return
 paused=!paused;audio.pause(paused);keys.clear()
 screen.hidden=!paused;el('play').hidden=paused
 if(paused){
  document.exitPointerLock?.()
  el('logo').hidden=true;el('final').hidden=false;el('final').textContent='暂 停'
  el('start').textContent='继续　P'
 }else lock()
}
screen.onclick=()=>paused?pause():begin()
canvas.onclick=()=>{if(active())lock()}
function task(){
 if(p.action)return ''
 if(!p.hasKey)return d>=6.5?'取下钥匙':''
 if(!over&&d>=15.8)return '翻过手推车'
 if(!fallen&&d>=28.85)return '推倒货架'
 if(d>=60.1)return '拉开卷闸门'
 return ''
}
function use(jump,touch=false){
 if(!active()||paused)return
 const target=task()
 if(!target)return
 if(target==='翻过手推车'){
  if(jump||touch){p.action='vault';jumpStart=d;p.progress=0;event('vault')}
 }else if(!jump){
  if(target==='取下钥匙'){p.hasKey=true;ghostD=d-11.5;enter('chase');event('key')}
  else if(target==='推倒货架'){p.action='shove';jumpStart=d;p.progress=0;event('shove')}
  else {enter('open');event('gate')}
 }
}
addEventListener('keydown',e=>{
 if(e.repeat)return
 keys.add(e.code)
 if(e.code==='KeyR'||e.code==='Enter'&&!screen.hidden){paused?pause():begin();return}
 if(e.code==='KeyP'||e.code==='Escape'){pause();return}
 if(e.code==='KeyF'&&active()&&!paused){torch=!torch;event('torch')}
 if(e.code==='KeyE'||e.code==='Space')use(e.code==='Space')
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{if(active()&&!paused)pause()})
function rotate(x,y){
 if(!paused&&active()){look=wrap(look+x*.0025); pitch=clamp(pitch-y*.0025,-1.12,.91)}
}
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas||e.buttons===1)rotate(e.movementX,e.movementY)})
el('walk').onpointerdown=e=>{el('walk').setPointerCapture(e.pointerId);keys.add('KeyW');keys.add('ShiftLeft')}
el('walk').onlostpointercapture=()=>keys.clear()
el('do').onpointerdown=()=>use(false,true)
let finger
canvas.ontouchstart=e=>finger=e.changedTouches[0]
canvas.ontouchmove=e=>{let n=e.changedTouches[0];if(finger)rotate((n.pageX-finger.pageX)*2,(n.pageY-finger.pageY)*2);finger=n}
if(matchMedia('(pointer:coarse)').matches)el('controls').textContent='建议横屏 · 左手按住快跑，右手滑动视角或互动'
function update(dt){
 age+=dt;t+=dt;fright=Math.max(0,fright-dt);toast=Math.max(0,toast-dt)
 const held=k=>keys.has(k)?1:0
 const shift=held('ShiftLeft')||held('ShiftRight')
 if(active()){
  look=wrap(look+(held('ArrowRight')-held('ArrowLeft'))*dt*2.5)
  if(p.action){
   const vault=p.action==='vault'
   p.progress=clamp(p.progress+dt/(vault?1.15:1.28),0,1)
   d=jumpStart+ease(p.progress)*((vault?20.5:31.3)-jumpStart)
   side*=1-7*dt;look*=1-6*dt;p.speed=0
   if(!vault)p.fall=ease(clamp((p.progress-.25)/.67,0,1))
   if(p.progress===1){
    if(vault){over=true; event('run')}else fallen=true
    p.action='';p.progress=0
   }
  }else{
   const f=held('KeyW')-held('KeyS'),s=held('KeyD')-held('KeyA')
   const move=(shift?(p.hasKey?4.9:3.6):2.12)*dt/Math.max(1,Math.hypot(f,s))
   const old=d,oldside=side
   d=clamp(d+(f*Math.cos(look)-s*Math.sin(look))*move,fallen?31.3:over?20.5:-9.1,!p.hasKey?9.4:!over?17.8:!fallen?29.85:61.67)
   side=clamp(side+(f*Math.sin(look)+s*Math.cos(look))*move,-1.05,1.05)
   const travel=Math.hypot(d-old,side-oldside)
   p.speed=travel/dt;step+=travel
   if(step>=(shift?1.16:.82)){event(shift?'run':'step');step=0}
  }
  if((!scare&&d>3.85)||(scare===1&&d>41.6)){scare++;fright=.78;event('scare')}
  if(p.hasKey){
   if(delay>0)delay-=dt
   else ghostD+=clamp(3.42+(d-ghostD-4.3)*.092,3,5.15)*dt*(p.action?.69:fright?.42:1)
   if(fallen&&!g.blocked&&ghostD>=29.4){
    ghostD=29.4;g.blocked=true;delay=4.2;toast=1.7;event('block')
   }
   if(d-ghostD<.72&&!p.action){enter('caught');event('catch');fright=.93}
  }
 }else if(p.phase==='caught'&&age>.94)enter('dead')
 else if(p.phase==='open'){
  p.lift=ease(clamp((age-.18)/1.2,0,1))
  d=61.67+3.73*ease(clamp((age-.74)/1.76,0,1))
  side*=1-dt*6;look*=1-dt*5;pitch*=1-dt*6
  if(age>2.55){enter('safe');event('win')}
 }
 let dir=heading(d)
 const [a,b]=at(d)
 p.x=a+side*Math.cos(dir);p.z=b+side*Math.sin(dir)
 p.yaw=look+dir
 for(const k of bends)if(Math.abs(d-k)<1.18){
  const turnMix=ease((d-k+1.18)/2.36)
  const h=heading(k-1)*(1-turnMix)+heading(k+1)*turnMix
  p.x=a+side*Math.cos(h);p.z=b+side*Math.sin(h);p.yaw=look+h
 }
 if(p.phase==='title'){p.yaw=.045*Math.sin(t*.38);pitch=-.047}
 const lift=Math.sin(Math.PI*p.progress),caught=p.phase==='caught'
 const vault=p.action==='vault'
 g.visible=fright>0||p.phase==='chase'
 g.gap=d-ghostD;g.corner=bends.some(k=>ghostD<k&&d>k)
 g.lunge=fright?(caught?ease(Math.min(age*5,1)):Math.min(1,fright*5,(.78-fright)*4)):0
 const jitter=g.lunge*.025*Math.sin(56*t)
 cam.position.set(p.x,1.57+Math.sin(t*1.8)*.009+(vault?.58:-.07)*lift+
    (active()?Math.sin(5.4*d)*p.speed*.008:0)-.36*Math.sin(Math.PI*clamp((d-61.67)/3.73,0,1)),p.z)
 cam.rotation.set(pitch+jitter-(vault?.67:.17)*lift,-p.yaw,jitter+.06*lift,'YXZ')
 if(fright>0){
  const reach=.59+2.46*(1-g.lunge)
  g.x=p.x+Math.sin(p.yaw)*reach;g.z=p.z-Math.cos(p.yaw)*reach
 }else [g.x,g.z]=at(ghostD)
 beam.intensity=torch?(fright?15:30):0
 sky.intensity=fright?.43:.85
 el('quest').textContent=p.hasKey?'跑！找到巷尾的卷闸门':'找到红灯下的钥匙'
 const hint=task()
 el('hint').textContent=hint?((hint==='翻过手推车'?'[ 空格 ] ':'[ E ] ')+hint):''
 el('toast').textContent=toast?'她被挡住了':p.phase==='search'&&age<3?'沿着红光往前走':''
 if(p.phase!=='title')audio.tick(p,g,t,dt)
 street(t,dt,p);props(t,dt,p);cast(p,g,t,dt);weather(dt)
}
function frame(now){
 const dt=clamp((now-last)/1000,.001,.067);last=now
 if(!paused){update(dt);r.render(scene,cam)}
 requestAnimationFrame(frame)
}
enter('title')
frame(performance.now())
}


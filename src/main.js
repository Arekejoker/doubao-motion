import {T,V,pi,sin,cos,clamp,smooth,mesh,gradient} from './shapes.js'
import {character} from './model.js'
import {actions,pose,blend} from './motion.js'
import {figure,lines,playback} from './icons.js'
import {localPlayer} from './local.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const view=$('#view'),stage=$('#stage'),list=$('#list'),scrub=$('#scrub')
const pausedByDefault=matchMedia('(prefers-reduced-motion: reduce)').matches
let suspended=false,last=0
localPlayer(value=>{suspended=value;last=0})
for(const close of all('.close'))close.onclick=()=>close.closest('dialog').close()
$('#help').onclick=()=>$('#guide').showModal()
$('#import').insertAdjacentHTML('afterbegin',lines('M2 7V5h7l2 2h10v12H2V7ZM2 10h19'))
$('#home').innerHTML=lines('M3 5v6h6M3 11a9 9 0 1 1 2 7')
$('#fullscreen').innerHTML=lines('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')
$('#fullscreen').hidden=!document.fullscreenEnabled
$('#fullscreen').onclick=async()=>{
 try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
 catch{$('#fullscreen').hidden=true}
}
document.onfullscreenchange=()=>$('#fullscreen').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏')
$('#prev').innerHTML=lines('M5 5v14M18 5 8 12l10 7Z')
$('#next').innerHTML=lines('M19 5v14M6 5l10 7-10 7Z')
$('#spin').insertAdjacentHTML('afterbegin',lines('M17 4l3 3-3 3M20 7h-9a5 5 0 0 0-5 5M7 20l-3-3 3-3M4 17h9a5 5 0 0 0 5-5'))
function buttons(selector,run,attribute='aria-pressed'){
 const items=all(selector)
 const set=i=>items.forEach((btn,j)=>btn.setAttribute(attribute,i===j))
 items.forEach((btn,i)=>btn.onclick=()=>{set(i);run(i,btn)})
 items[0].click()
 return set
}
buttons('[data-tab]',(_,btn)=>{
 for(const section of all('#panel>section'))section.classList.toggle('active',section.id===btn.dataset.tab)
},'aria-selected')

function init(){
 const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.05,40)
 const native=location.hash!=='#mini'
 const model=character(scene,native)
 document.body.dataset.model=native?'gnm':'mini'
 const variant=$('#variant')
 variant.textContent=native?'GNM 写实版':'卡通版'
 variant.onclick=()=>{location.hash=native?'mini':'portrait';location.reload()}
 const floor=mesh(scene,new T.PlaneGeometry(2.38,1.32),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,map:gradient([[0,'#28172057'],[.45,'#40303724'],[1,'#50312500']])
 }))
 floor.rotation.x=-pi/2
 const sky=new T.HemisphereLight(0xfffaff,0xf2d3ca,1.54)
 const key=new T.DirectionalLight(0xfff3e4,2.18),rim=new T.DirectionalLight(0xffeeee,2.72)
 key.position.set(-4,6,5);rim.position.set(3,4,-4)
 scene.add(sky,key,rim)
 buttons('#tones button',i=>{
  stage.dataset.tone=i
  sky.color.set([0xfffaff,0xffe5cd,0xc5cbff][i]);sky.intensity=[1.76,1.49,1.12][i]
  key.color.set([0xfff3e9,0xffddaa,0xffc6e4][i]);key.intensity=[1.79,2.52,1.67][i]
  rim.color.set([0xffeeee,0xffc089,0xabbfff][i]);rim.intensity=[2.55,3.23,4.6][i]
 })
 let current=native?15:0,u=.3,t=1.17,playing=!pausedByDefault,auto=false,speed=1
 let previous,actual,fade=1
 const rates=[1,1.25,1.5,2,.25,.5,.75]
 function play(on){
  playing=on;$('#play').innerHTML=playback(on)
  $('#play').setAttribute('aria-label',on?'暂停':'播放')
 }
 function select(i){
  current=(i+actions.length)%actions.length
  u=0;previous=actual;fade=pausedByDefault?1:0
  $('#now').textContent=actions[current][1]
  ;[...list.children].forEach((el,j)=>el.setAttribute('aria-pressed',j===current))
  const active=list.children[current]
  if(list.scrollWidth>list.clientWidth)list.scrollLeft=active.offsetLeft-list.offsetLeft-(list.clientWidth-active.offsetWidth)/2
  if(native&&shot===2&&intro){shots(0);shot=0;zoom=1;pitch=.07}
  intro=false
  play(true)
 }
 actions.forEach(([id,label],i)=>{
  const btn=document.createElement('button')
  btn.dataset.action=id;btn.innerHTML=figure(id)+'<span>'+label+'</span>'
  btn.onclick=()=>select(i);list.append(btn)
 })
 const toggle=()=>play(!playing)
 $('#prev').onclick=()=>select(current-1);$('#next').onclick=()=>select(current+1)
 $('#play').onclick=toggle
 $('#rate').onclick=()=>{speed=rates[(rates.indexOf(speed)+1)%rates.length];$('#rate').textContent=speed+'×'}
 $('#auto').onclick=()=>$('#auto').setAttribute('aria-checked',auto=!auto)
 scrub.oninput=()=>{play(false);fade=1;u=+scrub.value/1000;t=u*actions[current][2]}
 $('#now').textContent=actions[current][1]
 list.children[current].setAttribute('aria-pressed','true');play(playing)

 let intro=false
 let yaw=0,pitch=.07,shot=0,zoom=1,spin=false
 const rotate=on=>$('#spin').setAttribute('aria-pressed',spin=on)
 $('#spin').onclick=()=>rotate(!spin)
 const shots=buttons('#shots button',i=>{shot=i;intro=false;zoom=1;pitch=i?.015:.07})
 const angles=buttons('#angles button',i=>{yaw=-i*pi/2;rotate(false)})
 if(native){shot=2;pitch=.013;shots(2);intro=true}
 const home=()=>{intro=false;shot=yaw=0;pitch=.07;zoom=1;rotate(false);shots(0);angles(0)}
 $('#home').onclick=view.ondblclick=home
 function orbit(dx,dy){
  yaw-=dx*.008;pitch=clamp(pitch+dy*.006,-.13,.85)
  rotate(false);angles(-1)
 }
 const points=new Map()
 const gap=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);points.set(e.pointerId,e);view.focus({preventScroll:true})}
 view.onlostpointercapture=view.onpointerup=view.onpointercancel=e=>points.delete(e.pointerId)
 view.onpointermove=e=>{
  const p=points.get(e.pointerId)
  if(!p)return
  const before=points.size===2?gap():0
  points.set(e.pointerId,e)
  if(points.size===1)orbit(e.x-p.x,e.y-p.y)
  else if(before)zoom=clamp(zoom*gap()/before,.7,3.2)
 }
 view.addEventListener('wheel',e=>{
  e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.7,3.2)
 },{passive:false})
 document.addEventListener('keydown',e=>{
  if(suspended||$('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target===scrub)return
  const commands={' ':toggle,'0':home,'[':$('#prev').onclick,']':$('#next').onclick,
   f:$('#fullscreen').onclick,arrowleft:()=>orbit(15,0),arrowright:()=>orbit(-15,0),
   arrowup:()=>orbit(0,12),arrowdown:()=>orbit(0,-12)}
  const key=e.key.toLowerCase()
  if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return
  if(Object.hasOwn(commands,key)){e.preventDefault();commands[key]()}
 })
 let w,h,top,bottom
 const transport=$('.transport')
 const observer=new ResizeObserver(()=>{
  w=view.clientWidth;h=view.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2400000/(w*h))))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  top=w>720?42:$('#corner').offsetTop+$('#corner').offsetHeight+6
  bottom=h-transport.offsetTop+7
 })
 observer.observe(view);observer.observe(transport)
 const aim=V()
 let lastShot=-1
 function render(now){
  requestAnimationFrame(render)
  if(suspended||!w||!h||document.hidden){last=0;return}
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now
  if(playing){
   t+=dt*speed;u+=dt*speed/actions[current][2]
   if(u>=1){if(auto)select(current+1);else u%=1}
   fade=Math.min(1,fade+dt/.31)
  }
  const [id,,period]=actions[current]
  actual=blend(previous,pose(id,u,t),smooth(0,1,fade))
  model.update(actual,t)
  if(spin){yaw+=dt*.52;angles(-1)}
  model.head.getWorldPosition(aim)
  if(!shot)aim.set(0,id==='jump'||id==='rope'?1.51:native?1.12:1.36,0)
  else if(shot===1)aim.y-=native?.31:.365
  else if(native)aim.y-=.035
  const span=[aim.y*2+.21,native?1.27:1.96,native?.565:1.17][shot]
  if(shot!==lastShot){
   stage.dataset.shot=String(shot);lastShot=shot
  }
  const fit=Math.max(span*h/Math.max(90,h-top-bottom),[2.33,native?1.15:1.84,native?.454:1.22][shot]/camera.aspect)
  camera.fov=native&&shot===2?16:28
  const distance=fit/(2*Math.tan(camera.fov*pi/360))
  camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(aim)
  camera.lookAt(aim);camera.zoom=zoom;camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[9]=(top-bottom)/h
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  renderer.render(scene,camera)
  scrub.value=Math.round(1000*u);scrub.style.setProperty('--value',100*u+'%')
  $('#time').textContent=(u*period).toFixed(1)+' / '+period.toFixed(1)+'s'
  if(!document.body.dataset.ready){$('#loading').hidden=true;document.body.dataset.ready='1'}
 }
 document.onvisibilitychange=()=>last=0
 requestAnimationFrame(render)
}
try{init()}catch(error){
 $('#loading').textContent='舞台启动失败。请开启浏览器硬件加速，并使用支持 WebGL 2 的浏览器。'
 console.error(error)
}

import {T,pi,tau,sin,cos,abs,exp,sqrt,smooth,mix,grid,group,mesh,oval,path,fuse,paint,plain,skin,silver} from './shapes.js'

const faceMat=paint(0xffffff,.71,0,{vertexColors:true})
const lash=paint(0x301f29,.65), lip=paint(0xa23a3d), light=plain(0xfffbed),pink=paint(0xe88b78)
const eyeWhite=paint(0xfff7ef,.4), pupil=paint(0x211920,.3), brown=paint(0x844731,.44)
const hair=[0x211f29,0x292630,0x24222b,0x312c36,0x26232e].map(c=>paint(c,.4,.07,{side:T.DoubleSide}))
const glint=paint(0x403740,.46)
const skinTone=new T.Color(0xffd2b9),blush=new T.Color(0xf6786d)
function headWidth(y){
 return .383*(1-.125*smooth(.09,.41,-y))
}
const bell=(x,y)=>exp(-x*x-y*y)
function sculpt(x,y){
 return .043*bell(x/.042,(y+.132)/.044)+.018*bell(x/.033,(y+.081)/.09)
  +.013*bell(x/.104,(y+.215)/.056)+.017*bell((abs(x)-.19)/.085,(y+.14)/.07)
  -.014*bell((abs(x)-.142)/.09,(y+.034)/.055)+.011*bell(x/.12,(y+.33)/.08)
}
function front(x,y){
 return .349*sqrt(Math.max(.001,1-(x/headWidth(y))**2-(y/.43)**2))+sculpt(x,y)
}
function head(parent){
 const shades=[],color=new T.Color()
 const g=grid(112,96,(u,v)=>{
  const t=tau*u,l=(v-.5)*pi,y=.43*sin(l),x=headWidth(y)*cos(l)*sin(t),f=smooth(.02,.53,cos(t))
  const z=.349*cos(l)*cos(t)+f*sculpt(x,y)
  const a=bell((abs(x)-.205)/.088,(y+.134)/.057)
  const b=bell(x/.045,(y+.132)/.037),c=bell((abs(x)-.147)/.11,(y+.006)/.065)
  color.copy(skinTone).lerp(blush,f*(.52*a+.34*b+.28*c))
  shades.push(...color.toArray())
  return [x,y,z]
 },true)
 g.setAttribute('color',new T.Float32BufferAttribute(shades,3));mesh(parent,g,faceMat)
 for(const s of [-1,1]){
  oval(parent,skin,.365*s,-.093,.017,.052,.094,.053).rotation.z=-s*.21
  oval(parent,pink,.383*s,-.09,.048,.026,.058,.022).rotation.z=-s*.21
  // A pair of narrow polished bands on the exposed ear.
  if(s===1)for(const y of [-.112,-.091]){
   path(parent,silver,[[.37,y+.009,.068],[.402,y+.001,.067],[.418,y-.003,.045],[.413,y-.005,.004]],.005,14)
  }
  const brow=[]
  for(let j=0;j<=12;j++){
   const t=j/12,x=s*(.073+.141*t),y=.058+.016*sin(t*2.95)-.004*t
   brow.push([x,y,front(x,y)+.006])
  }
  path(parent,lash,brow,.0074)
  for(let i=0;i<4;i++){
   const x=s*[.198,.237,.217,.242][i],y=[-.128,-.137,-.15,-.113][i]
   oval(parent,lip,x,y,front(x,y)+.001,.0027,.0021,.0027)
  }
 }
 const smile=[]
 for(let i=0;i<=18;i++){
  const t=i/18,x=mix(-.055,.055,t),y=-.201-.016*sin(t*pi)
  smile.push([x,y,front(x,y)+.004])
 }
 path(parent,lip,smile,.0049,22)
 oval(parent,pink,0,-.223,front(0,-.223)+.004,.034,.009,.007)
 fuse(parent)
}
function eye(parent,s){
 const x=.144*s,y=-.05
 const lid=group(parent,x,y,front(x,y)-.005)
 lid.rotation.y=s*.379;lid.rotation.z=s*.07;lid.rotation.x=.095
 oval(lid,eyeWhite,0,0,0,.077,.056,.025)
 const iris=group(lid,-.004*s,.001,.019)
 oval(iris,pupil,0,0,0,.05,.054,.013)
 oval(iris,brown,0,-.003,.006,.044,.047,.011)
 oval(iris,pupil,0,.006,.012,.032,.035,.009)
 oval(iris,light,-.017,.022,.021,.012,.012,.004)
 oval(iris,light,.018,-.019,.018,.005,.005,.003)
 const rim=[]
 for(let i=0;i<=18;i++){
  const a=pi*(i/18-.5)
  rim.push([s*.076*sin(a),.05*cos(a)+.007*sin(a),.018])
 }
 rim.push([s*.088,.018,.016]);path(lid,lash,rim,.008,22)
 path(lid,lash,[[s*.06,.034,.017],[s*.071,.041,.016],[s*.078,.051,.012]],.004)
 fuse(iris)
 return {lid,iris}
}
// The bob has a smooth inner shell and overlapping tapered locks. Every point is
// generated from angles and radii. The part and the two temples are asymmetric.
function cut(parent){
 const h=group(parent,0,.19,0)
 const shell=(u,v,extra=0)=>{
  const a=(u-.5)*tau,k=abs(a),s=a<0?-1:1
  const edge=(s===1?1.22:.81)+.08*sin(3*a)
  const side=smooth(edge-.28,edge+.15,k)
  const fringe=.195+.049*cos(3*a-.48)
  const end=mix(fringe,-.489+.045*cos(3.63*a)+.022*sin(9*a),side)
  const across=1-v
  const arc=mix(Math.acos(fringe/.487),1.49,side)*Math.min(1,across/.63)
  const b=smooth(.56,1,across)
  const height=mix(.487*cos(arc),end,b)
  const f=min1(across/.63)
  const radius=(sin(arc)+side*(.075*sin(pi*b)-.021*b))*(1+extra)
  const t=a+.16*(1-f)+.09*sin(across*pi*1.5)*side
  return [.437*radius*sin(t)+.049*(1-f),height-.19,.403*radius*cos(t)-.017]
 }
 mesh(h,grid(112,38,(u,v)=>shell(u,v),true),hair[0])
 for(let i=0;i<48;i++){
  const a=i/48,b=(i+1)/48
  mesh(h,grid(6,32,(u,v)=>{
   const bend=.003*sin(i*2.1+v*4)*sin(pi*v)
   const [x,y,z]=shell(mix(a-.002,b+.002,u)+bend,v,.013+.014*sin(pi*u)+.004*sin(3*i))
   return [x,y-.004*(.4+sin(i*34)+sin(pi*u))*(1-v)**6,z]
  }),hair[i%5])
 }
 // Broad side sweeps from the part to the jaw or the tucked temple.
 for(const s of [-1,1])for(let i=0;i<(s<0?7:5);i++){
  const f=i/(s<0?6:4),root=.083-.015*f
  const control=s<0?
    [[root,.374,.202],[-.064-f*.03,.397,.226-f*.065],[-.238-f*.055,.25,.307-f*.078],[-.291-f*.106,.031,.246-.112*f],[-.301-f*.147,-.245,.236-.079*f],[-.245-f*.156,-.481+.035*f,.17-.059*f]]:
    [[root,.374,.202],[.201,.324+.037*f,.253-.093*f],[.302+.069*f,.216+.023*f,.221-.065*f],[.365+.061*f,.083,.109-.084*f],[.362+.068*f,-.022,.008-.072*f],[.358+.072*f,-.259,-.094-.108*f]]
  const curve=new T.CatmullRomCurve3(control.map(q=>new T.Vector3(...q)))
  const lock=(u,v)=>{
   const p=curve.getPoint(v),t=curve.getTangent(v)
   const width=(.138-.059*f)*(.27+.73*sin(pi*v)**.35)*(1-.86*smooth(.89,1,v)),offs=(u-.5)*width
   const ridge=.012*sin(u*pi)
   return [p.x+t.y*offs+s*ridge*.33,p.y-.19-t.x*offs,p.z+ridge+.003*cos(i)]
  }
  mesh(h,grid(10,42,lock),hair[(i+1)%5])
  if(i%2===0)for(let j=0;j<3;j++)path(h,glint,Array.from({length:17},(_,k)=>lock(.17+j*.15,.18+.021*k+.028*i)),.00092,19,4)
 }
 fuse(h);return h
}
const min1=x=>Math.min(1,x)
export function portrait(parent){
 const g=group(parent)
 head(g)
 const eyes=[eye(g,-1),eye(g,1)],haircut=cut(g)
 return {head:g,animate(t,sway,turn){
  const tick=(t+.97)%3.72
  const openness=1-.956*exp(-(((tick-1.94)/.078)**2))
  for(const {lid,iris} of eyes){
   lid.scale.y=openness
   iris.position.x=.009*sin(.94*t)+.014*turn
   iris.position.y=.002*sin(1.32*t)
  }
  haircut.rotation.z=sway*.039;haircut.rotation.x=sway*.018
 }}
}

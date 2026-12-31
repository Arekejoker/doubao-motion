import {pi,tau,cos,sin,abs,max,min,smooth,mix} from './shapes.js'

export const actions=[
 ['wave','招手',3.9],['walk','行走',1.24],['run','慢跑',.85],
 ['turn','回眸',5.8],['reach','上举',4.4],['stretch','侧弯',6],
 ['balance','平衡',6.8],['squat','深蹲',3.55],['tip','踮脚',3.2],
 ['jump','跳跃',2.4],['rope','跳绳',.74],['curl','弯举',3.45],
 ['single','交替举',5.5],['step','弓步',5.4],['walkUp','走动上举',2.8],['idle','站立',6]
]
export const index=new Map(actions.map(([key],i)=>[key,i]))
const hold=(x,start=.02,up=.29,down=.67,end=.98)=>smooth(start,up,x)*(1-smooth(down,end,x))
export function pose(key,u,t){
 const a=u*tau,f=sin(a),c=cos(a),b=hold(u),h=(1-c)*.5
 const p={x:0,height:1.012+.004*sin(t*2.56),z:0,lean:0,twist:.017*sin(t*2.23),roll:0,turn:.062*sin(t*1.7),tilt:0,nod:.019*sin(t*2.4),sit:0,sway:.046*sin(t*3),rope:false,spin:0,bells:false,limbs:[]}
 const alternate=u<.5?1:-1
 const weight=hold(u*2%1)
 if(key==='wave'){p.roll=.105*b;p.tilt=.07*b+.025*sin(4*a)*b;p.turn=.136*b;p.x=-.045*b;p.sway=.21*b*sin(3*a)}
 if(key==='turn'){
  p.twist=-.48*h;p.turn=-.63*h+.31*f;p.roll=-.061*f;p.x=.066*f;p.tilt=.168*h;p.nod=.10*f
  p.sway=.48*f
 }
 if(key==='stretch'){
  p.roll=.45*alternate*weight;p.x=.084*alternate*weight;p.tilt=-p.roll*.55;p.sway=p.roll
 }
 if(key==='balance'){p.x=.119*b;p.roll=-.11*b;p.tilt=.14*b;p.sway=.16*f}
 if(key==='reach'){p.height+=.027*b;p.nod=-.22*b;p.sway=.24*f}
 if(key==='tip'){p.height+=.092*b;p.z=.03*b;p.sway=.12*f}
 if(key==='squat'){
  p.height-=.331*h;p.z=-.258*h;p.lean=.57*h;p.sit=h;p.sway=.55*f
 }
 if(key==='step'){
  p.height-=.223*b;p.z=.14*b;p.lean=.17*b;p.sit=.75*b;p.sway=.32*f
 }
 const run=key==='run',walk=key==='walk'||key==='walkUp'||run
 const cycle=key==='walkUp'?a*2:a
 if(walk){
  p.lean=run?.164:.032;p.x=.038*sin(cycle)
  p.height=(run?.961:.979)+(run?.062:.023)*(-cos(2*cycle))
  p.twist=(run?.24:.132)*cos(cycle);p.turn=-p.twist*.49;p.roll=.045*sin(cycle)
  p.sway=sin(cycle+.61)*(run?1:.56)
 }
 if(key==='curl'||key==='single')p.bells=true
 if(key==='jump'){
  const k=smooth(.06,.221,u)*(1-smooth(.221,.366,u))+.66*hold(u,.587,.719,.739,.966)
  const air=max(0,1-((u-.477)/.119)**2)
  p.height+=.321*air-.216*k;p.lean=.32*k;p.sway=f*.58;p.z-=.151*k;p.sit=k
 }
 if(key==='rope'){
  const air=max(0,1-((u-.5)/.32)**2)
  p.height+=.143*air-.039*(1-air);p.sway=.54*sin(a-.9);p.rope=true;p.spin=a-pi
 }
 for(const s of [-1,1]){
  const l={x:.138*s,y:0,z:0,toe:0,spread:.18,front:-.105,flex:.165,out:0,wrist:0,wave:0}
  if(key==='wave'&&s===-1){l.spread+=1.146*b;l.out=(1.572+.258*sin(a*3))*b;l.wave=.27*sin(a*3-.59)*b;l.front=.364*b;l.flex=.21;l.wrist=1.32*b}
  if(walk){
   const v=cycle+(s===1?pi:0),lift=max(0,sin(v))
   l.x=s*(run?.106:.115);l.z=(run?-.356:-.272)*cos(v)-.038*lift
   l.y=(run?.298:.14)*lift**1.65;l.toe=lift*(run?.72:.36)*(1-cos(v))*.5
   l.front=(run?-.61:-.18)+(run?.75:.428)*cos(v);l.flex=run?1.34:.303;l.spread=.205
  }
  if(key==='reach'||key==='walkUp'){
   l.front=mix(l.front,.085,b);l.spread=mix(l.spread,2.34,b);l.out=.56*b;l.flex=mix(l.flex,.12,b)
  }
  if(key==='stretch'&&s===alternate){l.spread+=2.18*weight;l.out=.70*weight}
  if(key==='balance'){
   if(s===-1){l.y=.322*b;l.z=.168*b;l.toe=.578*b}
   l.spread+=1.33*b
  }
  if(key==='squat'){l.front+=1.85*h;l.spread+=.14*h;l.x+=s*.051*h}
  if(key==='step'){
   l.z=(s===1?.485:-.325)*b;l.y=s===1?.081*abs(f)*(1-smooth(.19,.38,u)+smooth(.71,.97,u)):0
   l.spread+=1.3*b
  }
  if(key==='tip'){l.toe=.61*b;l.y=.084*b;l.spread+=.602*b}
  if(key==='jump'){
   const air=max(0,1-((u-.477)/.119)**2)
   l.y=.358*air;l.toe=.32*air;l.spread+=2.14*hold(u,.213,.401,.554,.72)
  }
  if(key==='rope'){
   l.y=.173*max(0,1-((u-.5)/.32)**2);l.toe=.18*l.y/.173;l.spread=.307;l.flex=.55+.132*sin(a);l.front=-.087-.159*sin(a);l.wrist=.43*cos(a)
  }
  if(p.bells){
   const lift=key==='curl'?h:(1+s*c)*.5
   l.front=.15*lift;l.flex=.17+1.99*lift;l.spread=.388;l.wrist=.76
  }
  p.limbs.push(l)
 }
 return p
}
// Blend each joint and contact target when switching mid-stride.
export function blend(last,next,k){
 if(!last||k>=1)return next
 const out={}
 for(const name in next){
  if(name==='limbs')out.limbs=next.limbs.map((limb,i)=>blend(last.limbs[i],limb,k))
  else if(typeof next[name]==='number')out[name]=mix(last[name],next[name],k)
  else out[name]=next[name]&&k>.77
 }
 return out
}

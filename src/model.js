import {T,V,pi,tau,sin,cos,sqrt,abs,exp,min,max,mix,smooth,group,grid,mesh,oval,path,lathe,paint,fuse,skin,black,silver,wine,gold,knit,red,thread,shadowRed,gradient} from './shapes.js'
import {nativePortrait} from './gnm.js'
import {portrait} from './portrait.js'
const rib=paint(0x3d3944,.85),trim=paint(0x22212b,.78)
const under=paint(0xf3af93),sole=paint(0x4e2830)
const matte=paint(0x555564,.48,.2)
function wool(i){
 const mat=paint([0x951c21,0xba2022,0xc32a28][i],.93)
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 yarn;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nyarn=uv;')
  shader.fragmentShader='varying vec2 yarn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec2 stitch=yarn*vec2(210.,44.);
   float t=abs(fract(stitch.x)-.5);
   float v=stitch.y-.82*t;
   float fade=1.-smoothstep(.38,1.85,length(fwidth(stitch)));
   float loops=cos(6.283*v)*.13+cos(12.566*t)*.058;
   diffuseColor.rgb*=.91+fade*loops+.045*sin(stitch.y*2.1);
  `)
 }
 return mat
}
function wrap(parent,native){
 for(let i=0;i<3;i++){
  const band=group(parent,0,.68+.046*i,0)
  band.rotation.z=[-.129,.094,-.11][i]
  const r=.234-.013*i,d=.213-.012*i
  mesh(band,grid(224,32,(u,v)=>{
   const a=u*tau,b=v*tau,c=.065*cos(b),w=(native?.00075:.0022)*sin(78*a+.53*sin(b))
   return [(r+c+w)*sin(a),.059*sin(b)+.008*sin(a*3+i),(.95*d+c+w)*cos(a)]
  },true),native?wool(i):i===0?shadowRed:red)
  for(let j=0;j<5;j++)path(band,j===3?thread:red,Array.from({length:56},(_,k)=>{
   const a=k*tau/56,b=(j-2)*.4+.12*sin(a*4)
   return [(r+.065*cos(b))*sin(a),.059*sin(b)+.008*sin(a*3+i),(.95*d+.065*cos(b))*cos(a)]
  }),native?.0017:.0049,120,5,true)
  fuse(band)
 }
 const ends=[]
 for(const s of [-1,1]){
  const g=group(parent,s*.102,native?.707:.68,native?.148:.212),l=(s===1?.48:.65)*(native?1.1:1)
  if(native)g.scale.x=1.06
  const strand=(a,t)=>{
   const x=.079*sin(a)*(1+.06*t)+s*(.046*sin(t*2.8)+.006*t)
   return [x,-t*l,(native?.124*smooth(.06,.31,t):0)+.022*cos(a)+.009*sin(a*13)+.018*sin(t*7)-.018*t]
  }
  mesh(g,grid(80,24,(u,v)=>strand(u*tau,1-v),true),native?wool(1):red)
  for(let i=-5;i<=5;i++){
   const a=Math.asin(i/5.6)
   path(g,native?red:thread,Array.from({length:16},(_,k)=>strand(a,k/15)),native?.0012:.0024,18,4)
   let [x,y,z]=strand(a,1)
   oval(g,red,x,y,z,.009,.014,.009)
   for(let j=-1;j<=1;j++)path(g,j===1?shadowRed:red,[[x,y,z],[x+.003*j,y-.041,z+.003*j],[x+.005*j+.007*sin(i),y-.082+.008*cos(i*4+j),z+.009*j]],.0034,6,5)
  }
  fuse(g);ends.push(g)
 }
 return ends
}
function arm(parent,s){
 const pivot=group(parent,.254*s,.59),upper=group(pivot)
 const lower=group(upper,0,-.35),palm=group(lower,0,-.321)
 lathe(upper,knit,[[-.414,.014],[-.393,.064],[-.35,.081],[-.202,.084],[-.062,.102],[.013,.099],[.065,.07],[.084,.005]])
 lathe(lower,knit,[[-.331,.055],[-.261,.06],[-.131,.077],[-.046,.083],[.002,.079],[.06,.013]])
 for(let j=0;j<5;j++)oval(lower,rib,0,-.281-j*.01,0,.061,.016,.061)
 oval(palm,skin,0,-.061,0,.046,.085,.061)
 for(let j=0;j<4;j++){
  const digit=oval(palm,skin,0,-.102-.007*sin(j),.033-.023*j,.0215,.056+.006*sin(j),.017)
  digit.rotation.x=.06*(j-2)
 }
 oval(palm,skin,-.019*s,-.072,.049,.027,.054,.023).rotation.x=-.38
 fuse(palm);fuse(lower)
 const weight=group(palm,0,-.09,0);weight.rotation.z=1.57
 oval(weight,silver,0,0,0,.024,.17,.024)
 for(const side of [-1,1]){
  const disk=mesh(weight,new T.CylinderGeometry(.099,.099,.075,32),matte,0,side*.131,0)
  oval(weight,red,0,side*.168,0,.046,.012,.046)
 }
 fuse(weight)
 return {pivot,upper,lower,palm,weight}
}
function leg(root,s,native){
 const thigh=group(root),shin=group(root),shoe=group(root)
 lathe(thigh,skin,[[-.066,.005],[-.036,.082],[.04,.096],[.25,.112],[.38,.128],[.435,.115],[.463,.031]])
 if(native){
  // A dark lining follows the thigh when a knee is raised above the hem.
  lathe(thigh,knit,[[.18,.11],[.195,.12],[.27,.128],[.39,.14],[.439,.125],[.471,.084]])
 }
 lathe(shin,skin,[[-.01,.051],[.092,.056],[.26,.081],[.335,.087],[.424,.078],[.47,.079],[.508,.01]])
 oval(shoe,skin,0,-.022,.036,.063,.064,.108)
 oval(shoe,sole,0,-.083,.044,.083,.022,.145)
 oval(shoe,wine,0,-.054,.046,.084,.045,.145)
 oval(shoe,wine,0,-.035,.118,.082,.044,.085)
 oval(shoe,wine,0,-.02,-.049,.071,.058,.052)
 oval(shoe,wine,0,.018,0,.063,.016,.063)
 path(shoe,wine,[[s*.056,.018,-.004],[s*.023,.002,.09],[s*-.038,-.012,.117]],.009)
 oval(shoe,gold,s*.061,.021,.013,.009,.016,.018)
 fuse(shoe)
 return {thigh,shin,shoe}
}
function bone(node,a,b){
 const v=b.clone().sub(a)
 node.position.copy(a)
 node.scale.y=v.length()/.463
 node.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
}
function dressed(parent,native){
 lathe(parent,knit,[[-.165,.23,.17],[-.055,.262,.19],[.098,.219,.161],[.197,.197,.146],[.37,.213,.17],[.488,.247,.18],[.57,.279,.16],[.635,.256,.133],[.674,.129,.11]])
 oval(parent,native?paint(0xc78d7d,.82):skin,0,.756,0,native?.067:.131,native?.182:.215,native?.072:.121)
 for(let i=0;i<4;i++)oval(parent,i===2?rib:trim,0,.115+i*.012,0,.217,.023,.165)
 oval(parent,knit,0,-.034,0,.265,.162,.213)
 const skirt=group(parent,0,.142)
 const levels=[[-.468,.359,.279],[-.448,.356,.277],[-.396,.346,.267],[-.289,.311,.23],[-.118,.266,.199],[-.01,.213,.16],[.015,.21,.156]]
 lathe(skirt,knit,levels,144,34,([x,y,z],t)=>{
  const k=1+.023*(cos(17*t)+.29*sin(34*t))*smooth(.03,.47,-y)
  return [x*k,y+.005*sin(8*t),z*k]
 })
 for(let i=0;i<2;i++)path(skirt,i?rib:trim,Array.from({length:170},(_,j)=>{
  const t=tau*j/170,k=1+.023*(cos(17*t)+.29*sin(34*t))
  return [(.358-i*.004)*sin(t)*k,-.464+.005*sin(8*t)+i*.019,(.279-i*.004)*cos(t)*k]
 }),.0055,180,5,true)
 oval(skirt,trim,0,-.455,0,.345,.018,.268)
 fuse(skirt)
 // Curve the front hem over the advancing thigh while the back stays down.
 const fabric=skirt.children.map(m=>[m.geometry,m.geometry.attributes.position.array.slice()])
 return (angles,roll,lean,sway)=>{
  skirt.rotation.set(-lean,0,-roll*.92+.036*sway)
  const lift=smooth(.39,1.11,max(...angles))
  for(const [geometry,rest] of fabric){
   const pos=geometry.attributes.position
   for(let i=0;i<rest.length;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2]
    const weight=smooth(.015,.44,-y)
    const side=smooth(-.30,.30,x)
    const bend=weight*mix(angles[0],angles[1],side)*smooth(-.234,.137,z)
    const ease=1+.27*lift*weight*smooth(-.16,.17,z)
    const a=.14+y
    pos.array[i]=x*(1+.13*weight*abs(roll))
    pos.array[i+1]=a*cos(bend)+z*ease*sin(bend)-.14
    pos.array[i+2]=z*ease*cos(bend)-a*sin(bend)
   }
   pos.needsUpdate=true
   geometry.computeVertexNormals()
  }
 }
}
function cable(parent){
 const g=group(parent)
 const m=mesh(g,grid(54,6,()=>[0,0,0]),paint(0xdf5333,.48,0,{side:T.DoubleSide}))
 m.frustumCulled=false
 const attr=m.geometry.attributes.position
 function update(a,b,spin){
  const left=a.getWorldPosition(V()),right=b.getWorldPosition(V())
  const center=left.clone().lerp(right,.5)
  const top=cos(spin),forward=sin(spin)
  const depth=mix(center.y-.047,3.016-center.y,(1-top)/2)
  for(let i=0;i<=54;i++){
   const k=i*pi/54
   const point=center.clone().add(V(-.766*cos(k),-top*depth*sin(k),forward*1.24*sin(k)))
   point.lerp(i<27?left:right,1-smooth(0,.32,sin(k)))
   const dir=V(.766*sin(k),-top*depth*cos(k),forward*1.24*cos(k)).normalize()
   const axis=V(0,forward*1.24,top*depth).normalize()
   const across=V().crossVectors(dir,axis)
   for(let j=0;j<=6;j++){
    const v=point.clone().addScaledVector(axis,.009*cos(tau*j/6)).addScaledVector(across,.009*sin(tau*j/6))
    attr.setXYZ(j*55+i,v.x,v.y,v.z)
   }
  }
  attr.needsUpdate=true;m.geometry.computeVertexNormals()
 }
 return {g,update}
}
export function character(scene,native=true){
 const root=group(scene),body=group(root),skirt=dressed(body,native)
 const collar=native?group(body,0,.153,.025):body
 if(native)collar.scale.set(.645,.79,.684)
 const scarf=wrap(collar,native),face=(native?nativePortrait:portrait)(body),rope=cable(scene)
 const sides=[-1,1].map(s=>({s,...arm(body,s),...leg(root,s,native)}))
 if(native){
  for(const q of sides){
   q.pivot.scale.set(.82,1.14,.82)
   q.pivot.position.x=q.s*.246
   q.pivot.position.y=.566
   q.shoe.scale.set(.86,.96,.92)
   q.palm.scale.set(1.18,1.08,1.13)
  }
 }
 if(native){
  oval(body,knit,0,.578,0,.269,.114,.153)
  oval(body,knit,0,.657,0,.16,.088,.122)
 }
 const shadowMap=gradient([[0,'#000000a0'],[.47,'#00000040'],[1,'#00000000']])
 for(const q of sides){
  const mat=new T.MeshBasicMaterial({transparent:true,map:shadowMap,depthWrite:false})
  q.shadow=mesh(scene,new T.PlaneGeometry(.41,.61),mat)
  q.shadow.rotation.x=-pi/2
 }
 fuse(body)
 return {root,body,head:face.head,update(p,t){
  body.position.set(p.x,p.height,p.z)
  body.rotation.set(p.lean,p.twist,p.roll,'YXZ')
  face.head.position.set(0,native?.961:1.228,.023)
  face.head.rotation.set(p.nod-p.lean*.67,p.turn,p.tilt-p.roll*.46,'YXZ')
  face.animate(t,p.sway,p.turn)
  const angles=[]
  for(let i=0;i<2;i++){
   const q=sides[i],s=q.s,l=p.limbs[i]
   const ankle=V(l.x,.105+l.y,l.z)
   const hip=V(s*.128,0,0).applyQuaternion(body.quaternion).add(body.position)
   const end=hip.clone().sub(ankle),d=end.length(),v=end.normalize()
   const perp=V(s*.15,0,1);perp.addScaledVector(v,-v.dot(perp)).normalize()
   const knee=ankle.clone().lerp(hip,.5).addScaledVector(perp,sqrt(max(.00005,.463**2-d*d/4)))
   const step=knee.clone().sub(hip).applyAxisAngle(V(0,1,0),-p.twist)
   angles.push(max(0,Math.atan2(step.z,-step.y)-.24))
   bone(q.shin,ankle,knee);bone(q.thigh,knee,hip)
   q.shoe.position.copy(ankle);q.shoe.rotation.set(l.toe,s*.095,0,'YXZ')
   q.shadow.position.set(ankle.x,.004,ankle.z+.042);q.shadow.material.opacity=.63*exp(-l.y*9)
   q.pivot.rotation.set(0,0,s*l.spread)
   q.upper.rotation.set(-l.front,0,0)
   q.lower.rotation.set(-l.flex,0,s*l.out)
   q.palm.rotation.set(-.06,s*l.wrist,s*l.wave)
   q.weight.visible=p.bells
   const tail=scarf[i]
   tail.rotation.set(-.1-.08*p.sway-.055*sin(4*t+i)-p.lean*.25,0,.036*sin(3*t+i)+s*.03+.08*p.sway)
  }
  skirt(angles,p.roll,p.lean,p.sway)
  rope.g.visible=p.rope
  if(p.rope)rope.update(sides[0].palm,sides[1].palm,p.spin)
 }}
}

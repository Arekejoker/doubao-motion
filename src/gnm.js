import {T,pi,sin,cos,exp,abs,smooth,mix,grid,group,mesh,path,paint,silver,fuse} from './shapes.js'
import {vertices,faces,fields} from './head-data.js'
import {bob} from './bob.js'

function decode(type,data){
 return new type(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
}
// The neutral surface stays in millimetres for makeup and eyelid calculations.
function complexion(){
 const g=new T.BufferGeometry()
 const p=Float32Array.from(decode(Int16Array,vertices),v=>v*.01)
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setIndex(new T.BufferAttribute(decode(Uint16Array,faces),1))
 g.setAttribute('masks',new T.BufferAttribute(decode(Uint8Array,fields),2,true))
 g.computeVertexNormals()
 const mat=paint(0xffffff,.65,0,{side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 masks;varying vec2 field;varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;field=masks;')
  s.fragmentShader=`
  varying vec3 rest;varying vec2 field;
  float soft(float v){return exp(-v*v);}
  float tint(vec2 xy){return exp(-dot(xy,xy));}
  float grain(vec2 p){return fract(52.982*.5*fract(dot(p,vec2(.06711056,.00583715))));}
  `+s.fragmentShader.replace('#include <color_fragment>',`
  float x=abs(rest.x),y=rest.y,z=rest.z;
  float face=smoothstep(-49.,-12.,z);
  vec3 c=vec3(.935,.663,.569);
  float cheek=tint(vec2((x-42.)/18.,(y+24.)/14.));
  float cheeks=tint(vec2((x-40.)/27.,(y+29.)/22.));
  float nose=tint(vec2(x/10.,(y+38.)/8.));
  float shadow=tint(vec2((x-34.)/19.,(y-1.)/10.));
  c=mix(c,vec3(.91,.255,.21),(.27*cheek+.11*cheeks+.30*nose)*face);
  c=mix(c,vec3(.66,.23,.18),smoothstep(63.,83.,x)*smoothstep(-60.,-41.,y)*.64);
  c=mix(c,vec3(.40,.14,.081),.48*shadow*face);
  float u=clamp((x-12.)/44.,0.,1.);
  float arch=15.5+4.7*sin(3.2*u)-1.6*u;
  float brow=soft((y-arch)/(2.7-.8*u))*smoothstep(10.,20.,x)*(1.-smoothstep(46.,56.,x));
  float fine=sin(x*5.-y*(1.1+4.6*u));
  c=mix(c,vec3(.042,.019,.016),min(.96,brow*(1.03+.073*fine)*face));
  float eyeX=(x-32.2)/14.;
  float fold=6.85-7.6*eyeX*eyeX+1.1*eyeX;
  float lashBand=4.68-6.67*eyeX*eyeX+1.0*eyeX;
  float lashTail=-.78+max(0.,x-44.)*.36;
  float upperLid=mix(lashBand,lashTail,smoothstep(.69,.99,eyeX));
  float widthLid=.58+.49*smoothstep(20.,43.,x);
  float liner=soft((y-upperLid)/widthLid)*smoothstep(18.,28.,x)*(1.-smoothstep(44.,50.,x));
  c=mix(c,vec3(.012,.004,.005),min(1.,1.37*liner)*face);
  c*=1.-.18*soft((y+7.-4.8*eyeX*eyeX)/1.48)*soft(eyeX)*face;

  c*=1.-.44*soft((y-fold)/.72)*soft(eyeX*1.27)*face;
  float lip=smoothstep(.08,.88,field.y);
  float lipShadow=tint(vec2(x/21.,(y+66.)/8.))*face;
  c=mix(c,vec3(.67,.17,.13),.58*lipShadow);
  c=mix(c,mix(vec3(.53,.082,.067),vec3(.75,.175,.137),(1.-smoothstep(-71.,-65.,y))),.86*lip);
  c*=1.-.47*soft((y+65.0+.65*sin(x*.28))/.79)*lip;
  c+=vec3(.13,.074,.06)*lip*tint(vec2((x-5.)/5.,(y+69.)/1.2));
  float ao=field.x;
  c*=mix(.43,1.,smoothstep(-113.,-78.,y));
  c*=1.-.29*soft((y+94.)/34.)*smoothstep(15.,57.,x);
  c+=.055*vec3(1.,.94,.83)*tint(vec2(x/11.,(y+88.)/5.))*face;
  c+=vec3(.062,.048,.038)*face*(tint(vec2(x/4.,(y+30.)/9.))+tint(vec2((x-38.)/14.,(y+16.)/7.)));
  c*=1.-.28*face*smoothstep(49.,68.,x)*smoothstep(-78.,-46.,y);
  c*=1.-.46*face*smoothstep(43.,65.,y);
  c*=1.-.20*tint(vec2((x-10.)/5.,(y+44.)/3.));

  c*=mix(vec3(.14,.038,.03),vec3(1.),pow(ao,1.19));
  c*=1.-.32*smoothstep(44.,80.,y)-.15*smoothstep(48.,71.,x)*face;
  c*=.97+.061*grain(floor(rest.xy*4.+rest.z*1.85));
  diffuseColor.rgb=c;
  `)
 }
 return {g,mat}
}
function eyes(parent,s,look){
 // Curved corneal surface and an upper lid which sweeps toward the lower rim.
 const center=31.2*s
 const mat=paint(0xfff5ea,.23)
 mat.customProgramCacheKey=()=>'iris-'+s
 mat.onBeforeCompile=shader=>{
  shader.uniforms.gaze=look
  shader.vertexShader='varying vec3 cornea;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncornea=position;')
  shader.fragmentShader='varying vec3 cornea;uniform vec2 gaze;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec2 q=cornea.xy-vec2(${center.toFixed(2)},-.6)-gaze;
   float r=length(q),a=atan(q.y,q.x);
   vec3 sclera=vec3(.92,.822,.777)*(1.-.58*smoothstep(5.,15.,abs(q.x)));
   vec3 iris=mix(vec3(.013,.006,.007),vec3(.085,.034,.022),smoothstep(2.2,3.55,r)*(1.-smoothstep(5.,6.07,r)));
   iris*=.88+.12*sin(a*82.+sin(a*35.)*4.)+.1*sin(a*151.)-.41*q.y/6.;
   vec3 eye=mix(iris,sclera,smoothstep(6.15,6.54,r));
   eye*=1.-.6*smoothstep(-.4,5.,cornea.y);
   eye+=vec3(.97,.95,.93)*(1.-smoothstep(.65,1.07,length(q-vec2(-1.84,2.15))));
   eye+=vec3(.58)*(1.-smoothstep(.22,.56,length(q-vec2(1.88,-2.8))));
   diffuseColor.rgb=eye;
  `)
 }
 const arc=(u,v)=>{
  const a=Math.max(0,sin(u*pi))**.76,x=18.6+27.25*u,y=mix(-4.42,-1.09,u)+a*mix(-4.68,7.35,v)
  const z=4.16-.025*(x-30)**2-.020*(y+1.2)**2-.127*(x-30)
  return [s*x,y,z]
 }
 const ball=mesh(parent,grid(54,14,arc,false,s<0),mat)
 const lash=paint(0x281818,.72,0,{side:T.DoubleSide})
 const liner=mesh(parent,grid(52,4,(u,v)=>{
  const [x,y,z]=arc(u,1)
  return [x+s*1.52*u**9,y+v*(.29+1.38*sin(u*2.43))+.95*u**8,z+1.19+.67*v-2.9*u**7]
 }),lash)
 const strands=group(parent)
 for(let i=0;i<27;i++){
  const u=.14+i/32,[x,y,z]=arc(u,1),r=1.13+1.84*u+.41*sin(i*34)
  path(strands,lash,[[x,y+.66,z+.36],[x+s*u*.8,y+1.27,z+.89],[x+s*r*.87,y+r+.44,z+1.35 ]],.105,5,3)
 }
 fuse(strands)
 const crease=group(parent)
 for(const obj of [ball,liner,...strands.children]){
  const attr=obj.geometry.attributes.position
  const closed=attr.clone()
  for(let i=0;i<attr.count;i++){
   const u=(abs(attr.getX(i))-18.6)/27.25
   const low=arc(Math.max(0,Math.min(1,u)),0)[1]
   const h=attr.getY(i)-low
   closed.setY(i,low+h*(obj===ball?.003:.08))
  }
  obj.geometry.morphAttributes.position=[closed];obj.updateMorphTargets()
  if(obj!==ball)crease.add(obj)
 }
 return k=>{ball.morphTargetInfluences[0]=k;for(const o of crease.children)o.morphTargetInfluences[0]=k}
}
export function nativePortrait(parent){
 const head=group(parent)
 const frame=group(head,0,.027,.113)
 frame.scale.setScalar(.00159)
 const {g,mat}=complexion()
 const face=mesh(frame,g,mat)
 const rest=g.getAttribute('position'),closed=rest.clone()
 for(let i=0;i<rest.count;i++){
  const x=abs(rest.getX(i)),y=rest.getY(i),z=rest.getZ(i)
  const u=(x-18.6)/27.25,a=Math.max(0,sin(pi*Math.max(0,Math.min(1,u))))**.76
  const bottom=mix(-4.42,-1.09,u)-4.68*a
  const b=smooth(-14,-4,z)*smooth(16,24,x)*(1-smooth(42,48,x))*(1-smooth(5,18,y))
  const h=Math.max(0,Math.min(y-bottom,12*a))
  closed.setY(i,y-b*h);closed.setZ(i,z+1.8*b*smooth(0,6,h))
 }
 g.morphAttributes.position=[closed];face.updateMorphTargets()
 const look={value:new T.Vector2()}
 const lids=[eyes(frame,-1,look),eyes(frame,1,look)]
 for(let j=0;j<2;j++)path(frame,silver,[[76,-18-4*j,-77],[85,-18-4*j,-80],[86,-18-4*j,-89],[81,-19-4*j,-96]],1.28,18)
 const hair=bob(frame)
 return {head,animate(t,sway,turn){
  const k=exp(-(((t%4.21-3.06)/.079)**2))
  face.morphTargetInfluences[0]=k
  for(const blink of lids)blink(k)
  look.value.set(.54*sin(t*1.4)-turn*.55,.18*cos(t*.98))
  hair.rotation.z=.027*sway;hair.rotation.x=.012*sway
 }}
}

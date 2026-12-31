import {T,pi,sin,cos,smooth,mix,grid,group,mesh,oval,paint,sample} from './shapes.js'

// Sweep a series of guides from the parting to the nape. Adjacent locks share
// the crown but separate at the hem. The right temple opens over the ear cuff.
function guides(s){
 const r=s>0
 return [
 [[13,63,15],[s*22,49,21],[s*51,22,6],[s*58,3,-7],[s*62,-35,-13],[s*64,-78,-14],[s*57,-117,-18],[s*41,-144,-27]],
 [[13,92,1],[s*37,71,24],[s*64,37,10],[s*78,0,-9],[s*82,-39,-16],[s*84,-81,-19],[s*82,-125,-26],[s*68,-155,-38]],
 [[13,114,-19],[s*44,102,12],[s*74,62,0],[s*89,14,-20],[s*93,-31,-34],[s*99,-74,-37],[s*96,-124,-46],[s*75,-158,-53]],
 [[12,129,-49],[s*50,119,-25],[s*84,82,-28],[s*100,33,-41],[s*106,-13,-65],[s*110,-68,-74],[s*103,-126,-75],[s*81,-160,-86]],
 [[10,131,-84],[s*55,120,-79],[s*91,86,-85],[s*105,37,-96],[s*110,-15,-109],[s*113,-73,-116],[s*105,-126,-115],[s*82,-155,-109]],
 [[7,123,-119],[s*51,111,-133],[s*82,78,-140],[s*98,32,-147],[s*101,-17,-153],[s*102,-70,-154],[s*90,-120,-147],[s*69,-153,-137]],
 [[2,109,-151],[s*38,91,-167],[s*60,58,-177],[s*70,16,-184],[s*70,-23,-185],[s*74,-72,-181],[s*65,-118,-171],[s*49,-151,-158]],
 [[0,80,-174],[s*17,63,-188],[s*28,35,-199],[s*35,0,-203],[s*34,-34,-206],[s*37,-80,-203],[s*33,-120,-195],[s*25,-152,-176]],
 [[0,80,-174],[0,63,-190],[0,35,-201],[0,0,-207],[0,-34,-210],[0,-80,-209],[0,-120,-197],[0,-152,-182]]
 ].map((row,i)=>row.map(([x,y,z],j)=>{
  if(!r||j===0||i>=5)return [x,y,z]
  const f=[0,.12,.39,.81,1,1,1,1][j]*[1,1.03,.95,.51,.22][i]
  return [x+(j<4?15:12)*f-17*f*smooth(4,6,j),y+f*6,z-f*(j<4?74:89)]
 }))
}
function fibre(){
 const m=paint(0x231e23,.48,.08,{side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 strand;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrand=uv;')
  s.fragmentShader='varying vec2 strand;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float t=strand.y;
   float f=strand.x*400.+1.6*sin(17.*strand.x+8.*t);
   float noise=sin(f*1.41)+.75*sin(f*2.13)+.6*sin(f*5.8)+.33*sin(f*8.8);
   float shade=.73+.21*sin(f*.6)+.13*noise;
   diffuseColor.rgb*=shade;
  `).replace('#include <opaque_fragment>',`
   vec3 tangent=normalize(dFdx(vViewPosition)*dFdy(strand.x)-dFdy(vViewPosition)*dFdx(strand.x));
   float band=dot(tangent,normalize(vec3(-.26,.42,1.)));
   float glow=exp(-band*band*24.);
   outgoingLight=outgoingLight*.68+vec3(.059,.052,.055)*glow*(.85+.22*noise)*(.38+.62*abs(normal.z));
   #include <opaque_fragment>
  `)
 }
 return m
}
export function bob(parent){
 const hair=group(parent,0,45,-86)
 let seed=407
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const dark=paint(0x17131a,.82)
 oval(hair,dark,0,-46,-52,88,121,60)
 const lines=[],colors=[]
 const mat=fibre()
 for(const side of [-1,1]){
  const paths=guides(side)
  const frame=t=>paths.map(row=>sample(row,t))
  function point(row,u,t,offset=0){
   const [x,y,z]=sample(row,u)
   const d=offset+.88*sin(130*u+2.3*t)+.54*sin(338*u+3.2*t)+.42*sin(821*u+1.8*t)
   const w=smooth(0,.2,t)
   return [x-7*sin(t*pi)*cos(u*pi)-2*smooth(.12,.53,t)+side*(d*w+2.5*sin(10*t+u*12)*w)*sin(pi*(.19+.81*u)),
    y-45+3.3*sin(pi*t*1.5)*cos(u*6.)+d*(1-smooth(.06,.47,t))*smooth(.0,.15,t)+smooth(.68,1,t)*(6.7*sin(68*u)+3.4*sin(274*u)),
    z+86+d*w*cos(pi*u)]
  }
  const sections=Array.from({length:55},(_,i)=>frame(i/54))
  for(const offset of [0,-6,-12]){
   mesh(hair,grid(offset?94:384,54,(u,t)=>point(sections[Math.round(t*54)],u,t,offset*smooth(0,.29,t))),offset?dark:mat)
  }
  for(let i=0;i<1350;i++){
   const u=rand(),f=rand(),lift=i<63?rand()*6+1:rand()*1.1
   const l=.014+rand()**3*.052
   let prev
   for(let k=0;k<=27;k++){
    const t=k/27,du=(rand()-.5)*.00052+.0025*sin(f*11+6*t)+.0015*t
    const v=point(sections[k*2],Math.max(0,Math.min(1,u+du)),t,lift+.35*sin(f*4+t*9))
    if(i<22){
     const a=t*pi
     const fly=point(sections[k*2],.003+f*.058,t,1.2)
     v[0]=fly[0]-side*(1+6*f)*sin(a)**2
     v[1]=fly[1]-5*f*sin(a*1.6)-2*f
     v[2]=fly[2]+(2+10*f)*sin(a)
    }
    if(prev){lines.push(...prev,...v);for(let a=0;a<2;a++)colors.push(l,l*.85,l*.93)}
    prev=v
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 hair.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false})))
 return hair
}

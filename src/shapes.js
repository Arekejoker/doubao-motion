import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export { T }
export const pi=Math.PI, tau=2*pi, {sin,cos,sqrt,pow,exp,abs,min,max}=Math
export const V=(...p)=>new T.Vector3(...p)
export const mix=(a,b,t)=>a+t*(b-a)
export const clamp=(x,a=0,b=1)=>min(b,max(x,a))
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function paint(color,roughness=.72,metalness=0,more={}){
 return new T.MeshStandardMaterial({color,roughness,metalness,...more})
}
export function mesh(parent,geometry,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m
}
const ball=new T.SphereGeometry(1,32,22),small=new T.SphereGeometry(1,16,12)
export function oval(parent,mat,x,y,z,a,b,c){
 const m=mesh(parent,Math.max(a,b,c)<.04?small:ball,mat,x,y,z)
 m.scale.set(a,b,c);return m
}
export function path(parent,mat,points,r=.01,segments=20,sides=7,closed=false){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),closed)
 return mesh(parent,new T.TubeGeometry(curve,segments,r,sides,closed),mat)
}
// A parametric grid with a welded seam for smooth highlights.
export function grid(n,m,point,closed=false,flip=false){
 const width=closed?n:n+1, verts=[],indices=[],uv=[]
 for(let j=0;j<=m;j++)for(let i=0;i<width;i++){
  const u=i/n,v=j/m
  verts.push(...point(u,v));uv.push(u,v)
  if(j===m||i===n)continue
  const a=j*width+i,b=j*width+(i+1)%width
  indices.push(a,b,a+width,b,b+width,a+width)
 }
 if(flip)indices.reverse()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function sample(rows,t){
 const n=rows.length-1, i=min(n-1,Math.floor(t*n)),a=rows[i],b=rows[i+1],p=rows[max(i-1,0)],q=rows[min(i+2,n)],f=t*n-i
 return a.map((x,k)=>mix(x,b[k],f*f*(3-2*f))+.5*f*(1-f)*((1-f)*(b[k]-p[k])-f*(q[k]-x)))
}
// Profiles run from bottom to top. Each row gives height, radii and optional depth.
export function lathe(parent,mat,rows,n=36,m=32,warp=null){
 return mesh(parent,grid(n,m,(u,v)=>{
  const [y,a,b=a,z=0]=sample(rows,v),t=tau*u
  const p=[sin(t)*a,y,cos(t)*b+z]
  return warp?warp(p,t,v):p
 },true),mat)
}
export function fuse(root){
 // Combine static detail by material. Moving parts live in separate groups.
 const groups=new Map()
 for(const m of [...root.children]){
  if(!m.isMesh||m.userData.moving)continue
  if(!groups.has(m.material))groups.set(m.material,[])
  groups.get(m.material).push(m)
 }
 for(const [mat,nodes]of groups){
  if(nodes.length<2)continue
  const copies=nodes.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix)})
  const g=mergeGeometries(copies)
  for(const m of nodes)root.remove(m)
  for(const c of copies)c.dispose()
  mesh(root,g,mat)
 }
}
export function gradient(stops){
 const c=document.createElement('canvas');c.width=c.height=128
 const t=c.getContext('2d'),g=t.createRadialGradient(64,64,0,64,64,64)
 for(const [u,color]of stops)g.addColorStop(u,color)
 t.fillStyle=g;t.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
export const skin=paint(0xffd1b6,.68)
export const black=paint(0x201b24,.55)
export const silver=paint(0xede9df,.21,.48)
export const wine=paint(0x962d40,.35)
export const gold=paint(0xffc473,.25,.45)
export const knit=paint(0x302e38,.89)
export const red=paint(0xd9362a,.82)
export const thread=paint(0xef4937,.79)
export const shadowRed=paint(0xa71b23,.79)
export const plain=color=>new T.MeshBasicMaterial({color})

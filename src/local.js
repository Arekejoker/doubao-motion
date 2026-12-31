// Only the approved, self-contained player can run. No file persistence or uploads.
const accepted=new Map([
 [46699298,'64d31bce03511d027736855be73151141d9718425878f3a8c4f221a6efd683ca'],
 [43600278,'e8c33da235284fd0d313fc5b9e2549b289e4a3066c1dbf58b26c72bc7ba727e6']
])
export function localPlayer(suspend){
 const dialog=document.querySelector('#local'),input=document.querySelector('#file')
 const status=document.querySelector('#status'),studio=document.querySelector('#studio')
 const say=text=>{status.textContent=text}
 let revision=0
 document.querySelector('#import').onclick=()=>{say('');dialog.showModal()}
 dialog.onclose=()=>{revision++;input.disabled=false;input.value=''}
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  const id=++revision
  input.disabled=true
  try{
   if(!accepted.has(file.size))throw Error('请选择当前版 Doubao-Motion.html 或试装.html。压缩包需要先解压。')
   if(!globalThis.crypto?.subtle)throw Error('请在支持 HTTPS 的现代浏览器打开。')
   say('正在本机核对文件…')
   const bytes=await file.arrayBuffer()
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
   if(id!==revision)return
   if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==accepted.get(file.size))throw Error('文件与当前版不一致，已停止载入。')
   const host=document.createElement('section'),back=document.createElement('button')
   const frame=document.createElement('iframe'),line=document.createElement('div')
   host.id='private';line.textContent='本机完整版';back.textContent='返回在线版'
   frame.title='豆包运动室 · 本机完整版';frame.setAttribute('sandbox','allow-scripts')
   frame.allow='fullscreen'
   frame.srcdoc=new TextDecoder().decode(bytes)
   back.onclick=()=>{host.remove();studio.hidden=false;suspend(false);document.querySelector('#import').focus()}
   frame.onload=()=>frame.focus()
   line.append(back);host.append(line,frame)
   dialog.close();suspend(true);studio.hidden=true;document.body.append(host)
  }catch(e){if(id===revision)say(e.message||'无法读取文件，请重新选择。')}
  finally{input.value='';input.disabled=false}
 }
}

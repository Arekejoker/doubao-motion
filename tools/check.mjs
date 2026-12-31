import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {actions} from '../src/motion.js'

const live=process.argv.includes('--live')
const url=live?'https://arekejoker.github.io/doubao-motion/':'https://studio.invalid/doubao-motion/'
const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,
 args:process.env.USE_VULKAN?['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu-rasterization']:[]})
try{
 const page=await browser.newPage({viewport:{width:1280,height:840},serviceWorkers:'block'})
 const issues=[],seen=new Set(),requests=[]
 page.setDefaultTimeout(20000)
 page.on('pageerror',e=>issues.push(e.message.slice(0,160)))
 page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,160))})
 await page.route('**/*',async route=>{
  const request=route.request(),address=request.url(),name=address.slice(url.length)||'index.html'
  requests.push(name)
  if(!address.startsWith(url)||request.method()!=='GET'||!['index.html','studio.css','studio.js','ribbon.svg'].includes(name)){
   issues.push('Unexpected request');return route.abort()
  }
  const path=resolve('site',name)
  if(live){
   const response=await route.fetch({maxRedirects:0})
   if(!response.ok()||!(await response.body()).equals(await readFile(path)))issues.push('Published asset mismatch '+name)
   seen.add(name)
   return route.fulfill({response})
  }
  return route.fulfill({path})
 })
 await page.goto(url)
 await page.waitForSelector('body[data-ready="1"]')
 if(live)assert.equal(seen.size,4)
 assert.equal(await page.getAttribute('body','data-model'),'gnm')
 assert.equal(await page.getAttribute('#shots button:last-child','aria-pressed'),'true')
 assert.equal(await page.textContent('#now'),'站立')
 assert.equal(await page.locator('#list button').count(),16)
 for(const [id,name] of actions){
  await page.click('[data-action="'+id+'"]')
  assert.equal(await page.textContent('#now'),name)
  assert.equal(await page.getAttribute('#shots button:first-child','aria-pressed'),'true')
  await page.waitForFunction(()=>Number(document.querySelector('#scrub').value)>0)
  await page.evaluate(()=>{
   const s=document.querySelector('#scrub');s.value=475;s.dispatchEvent(new Event('input'))
  })
  await page.waitForFunction(()=>document.querySelector('#play').ariaLabel==='播放')
  assert.equal(await page.inputValue('#scrub'),'475')
 }
 console.log('16 motions, play and scrub passed')
 await page.click('#auto')
 await page.click('[data-action="run"]')
 await page.waitForFunction(()=>document.querySelector('#now').textContent==='回眸')
 await page.click('#auto')
 await page.click('#play')
 await page.click('#rate')
 assert.equal(await page.textContent('#rate'),'1.25×')
 for(const id of ['shots','angles','tones']){
  for(const btn of await page.locator('#'+id+' button').all()){
   await btn.click()
   assert.equal(await btn.getAttribute('aria-pressed'),'true')
  }
 }
 await page.click('#spin')
 await page.mouse.move(210,220);await page.mouse.down()
 await page.mouse.move(410,260,{steps:4});await page.mouse.up()
 assert.equal(await page.getAttribute('#spin','aria-pressed'),'false')
 await page.mouse.wheel(0,-240)
 await page.click('#home')
 await page.click('#help');await page.keyboard.press('Escape')
 await page.setViewportSize({width:390,height:844})
 for(const tab of ['lenses','lights','motions']){
  await page.click('[data-tab="'+tab+'"]')
  assert(await page.isVisible('#'+tab))
 }
 await page.click('[data-action="idle"]')
 await page.click('#next')
 assert.equal(await page.textContent('#now'),'招手')
 assert(await page.evaluate(()=>document.body.scrollWidth===innerWidth&&document.querySelector('#list button').getBoundingClientRect().left>=0))
 await page.click('#import')
 await page.setInputFiles('#file',{name:'wrong.html',mimeType:'text/html',buffer:Buffer.from('wrong')})
 assert.match(await page.textContent('#status'),/请选择/)
 assert.equal(page.frames().length,1)
 console.log('Auto play, camera, lighting, mobile layout and invalid file checks passed')
 if(!live&&process.env.LOCAL_PLAYER){
  await page.setViewportSize({width:1280,height:840})
  const before=requests.length
  await page.setInputFiles('#file',process.env.LOCAL_PLAYER)
  const local=page.frameLocator('#private iframe')
  await local.locator('body[data-ready="1"]').waitFor({timeout:60000})
  await local.locator('#next').click()
  await local.locator('#play').click()
  assert.equal(requests.length,before)
  await page.click('#private button')
  assert(await page.isVisible('#view'))
  assert.equal(page.frames().length,1)
  console.log('Local player opened, interacted and closed without network requests')
 }
 if(await page.isVisible('#local'))await page.keyboard.press('Escape')
 for(const mode of ['mini','gnm']){
  await page.click('#variant')
  await page.waitForSelector('body[data-model="'+mode+'"][data-ready="1"]',{timeout:35000})
  await page.click('[data-action="wave"]')
  assert.equal(await page.textContent('#now'),'招手')
 }
 assert.deepEqual(issues,[])
 console.log('Passed',url)
}finally{await browser.close()}

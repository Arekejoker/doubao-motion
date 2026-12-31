import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {readdir} from 'node:fs/promises'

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
  if(!address.startsWith(url)||request.method()!=='GET'||!['index.html','studio.css','player.js','ribbon.svg'].includes(name)){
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
 const allowed=['.nojekyll','index.html','player.js','ribbon.svg','studio.css']
 assert.deepEqual((await readdir('site')).sort(),allowed)
 for(const suffix of ['', '#mini', '#portrait']){
  await page.goto(url+suffix)
  await page.waitForSelector('#file',{state:'attached'})
  assert.equal(await page.locator('canvas, iframe, #variant').count(),0)
  assert.equal(await page.textContent('h1'),'打开写实版豆包')
 }
 if(live)assert.equal(seen.size,4)
 await page.setViewportSize({width:360,height:760})
 assert(await page.evaluate(()=>document.body.scrollWidth===innerWidth))
 await page.setInputFiles('#file',{name:'wrong.html',mimeType:'text/html',buffer:Buffer.from('wrong')})
 assert.match(await page.textContent('#status'),/请选择/)
 assert.equal(page.frames().length,1)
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
  assert(await page.isVisible('#studio'))
  assert.equal(page.frames().length,1)
  console.log('Local player opened, interacted and closed without network requests')
 }
 assert.deepEqual(issues,[])
 console.log('Passed',url)
}finally{await browser.close()}

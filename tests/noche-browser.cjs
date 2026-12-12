// Sesión real con un teléfono y bots. El servidor de pruebas solo se acelera en un proceso aparte.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {packs,packIds}=require('../sesiones.js')
const base='http://127.0.0.1:'+(process.env.PORT||3230)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const issues=[]
 try{
 await Promise.all(packIds.map(async id=>{
  const pack=packs[id]
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phone=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:780}})
  for(const p of [tv,phone]){
   p.on('pageerror',e=>issues.push(e.message))
   p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
   p.setDefaultTimeout(16000)
  }
  await tv.goto(base)
  await tv.locator('.night-'+id+' button').first().click()
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  await phone.goto(tv.url())
  await phone.tap('#audio')
  await phone.fill('#name','María')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.waitForSelector('.start:enabled')
  assert.equal(await tv.locator('.people>span').count(),pack.min)
  await tv.click('.start')
  const seen=[]
  for(let i=0;i<3;i++){
   await tv.waitForSelector('.game')
   await phone.waitForSelector('.game')
   seen.push(+await tv.locator('body').getAttribute('data-game'))
   const layout=await phone.evaluate(()=>({game:document.body.dataset.game,extra:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>[e.tagName,e.getAttribute("class"),e.getBoundingClientRect().right])}))
   assert(layout.extra<=0,JSON.stringify(layout))
   assert.equal(await tv.locator('.game [data-a]').count(),0)
   const button=phone.locator('.game [data-a]:enabled').first()
   if(await button.isVisible())await button.tap({timeout:3000})
   await phone.waitForSelector('.cup-results',{timeout:360000})
   await tv.waitForSelector('.pd-round')
   assert.equal(await phone.locator('[data-vote]').count(),2-i)
   if(i===2)break
   if(!i){
    await phone.tap('[data-vote="1"]')
    await tv.waitForSelector('[data-vote="1"]:has-text("1 voto")')
   }else assert(await phone.locator('[data-vote]').isDisabled())
   await tv.click('.cup-next')
  }
  assert.deepEqual(seen.sort(),pack.ids)
  await tv.waitForSelector('.cup-final')
  console.log(pack.name,'· sesión completa',seen)
 }))
 assert.deepEqual(issues,[])
 }finally{await b.close()}
})()

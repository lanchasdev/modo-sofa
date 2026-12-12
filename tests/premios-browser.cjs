const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phone=await b.newPage({viewport:{width:320,height:680},isMobile:true,hasTouch:true})
  const errors=[]
  for(const p of [tv,phone])p.on('pageerror',e=>errors.push(e.message))
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=43&party=53')
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  await phone.goto(tv.url())
  await phone.fill('#name','María del Sol')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.click('.start')
  for(let i=0;i<3;i++){
   await tv.waitForSelector('.game')
   const action=phone.locator('.game [data-a]:enabled').first()
   if(await action.isVisible())await action.tap({timeout:1500})
   await tv.waitForSelector('.cup-results',{timeout:360000})
   if(i<2)await tv.click('.cup-next')
  }
  for(const p of [tv,phone]){
   await p.waitForSelector('.cup-final .pd-gala article')
   await p.waitForFunction(()=>document.getAnimations().every(x=>x.effect.getTiming().iterations===Infinity||x.playState==='finished'),null,{timeout:5000}).catch(()=>{})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.screenshot({path:p===tv?'/tmp/premios-tv.png':'/tmp/premios-mando.png'})
   assert(await p.locator('.pd-laureates b').count()>0)
  }
  assert.deepEqual(errors,[])
  console.log(await tv.locator('.pd-gala').innerText())
 }finally{await b.close()}
})()

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base='http://localhost:'+(process.env.PORT||3230)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const issues=[]
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phone=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:780}})
  for(const p of [tv,phone]){
   p.on('pageerror',e=>{issues.push(String(e));console.log(e.message)})
   p.setDefaultTimeout(30000)
  }
  await tv.goto(base+'/sala?id=31&party=3')
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  await phone.goto(tv.url())
  await phone.tap('summary')
  await phone.tap('[data-avatar="4"]')
  await phone.fill('#name','Sofá')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.waitForSelector('.start:enabled')
  await tv.screenshot({path:'/tmp/copa-sala.jpg'})
  await tv.click('.start')
  for(let i=1;i<=3;i++){
   await tv.waitForSelector('.game',{timeout:35000})
   await phone.waitForSelector('.cup-results',{timeout:600000})
   await tv.waitForSelector('.pd-round')
   assert((await tv.locator('.cup-results').textContent()).includes('Ronda '+i+' de 3'))
   if(i===3)break
   await phone.tap('[data-vote="1"]')
   await phone.waitForSelector('[data-vote="1"][aria-pressed=true]')
   await tv.waitForSelector('[data-vote="1"]:has-text("1 voto")')
   assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await tv.screenshot({path:'/tmp/copa-tv.jpg'})
   await phone.screenshot({path:'/tmp/copa-movil.jpg'})
   if(i===2)await tv.click('.cup-next')
  }
  await tv.waitForSelector('.cup-final')
  await tv.click('[data-lobby]')
  await tv.selectOption('#format','0')
  await tv.waitForSelector('#choose')
  assert.deepEqual(issues,[])
  console.log('TV, móvil, avatar, voto, transición automática y manual, final y vuelta a partida individual · OK')
 }finally{await b.close()}
})()

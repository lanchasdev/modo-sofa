const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phones=await Promise.all([320,390,360,412].map(width=>b.newPage({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true})))
  for(const p of [tv,...phones]){
   p.setDefaultTimeout(20000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  }
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/#subastas')
  await tv.screenshot({path:'/tmp/oro-cat.jpg'})
  await tv.click('.oro-promo button');await tv.click('#tv')
  await tv.selectOption('#oroGroups','2')
  for(const [j,p] of phones.entries()){
   await p.goto(tv.url());await p.fill('#name',['Luna','Gael','Inés','Teo'][j]);await p.press('#name','Enter')
   await p.waitForSelector('.people .me')
  }
  await tv.click('#audio');await tv.click('.start:enabled')
  await phones[0].tap('[data-a=raise0][data-v="2:0"]')
  await phones[2].waitForSelector('[data-a=raise0]:disabled')
  await phones[1].tap('[data-a=raise0][data-v="5:2"]')
  await tv.waitForSelector('.or-offer:has-text("Turquesa")')
  await tv.waitForTimeout(600)
  await tv.screenshot({path:'/tmp/oro-tv.jpg',fullPage:true})
  await phones[0].screenshot({path:'/tmp/oro-m.jpg',fullPage:true})
  for(const p of [tv,...phones])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await phones[2].tap('[data-a=react0][data-v="1"]')
  await tv.waitForSelector('.or-log:has-text("caro")')
  await phones[1].waitForSelector('[data-a=raise1]')
  assert.match(await phones[3].locator('.or-pad').innerText(),/23/)
  await tv.waitForSelector('.oro[data-phase=secret]',{timeout:24000})
  await phones[0].tap('[data-a=bid2][data-v="5"]')
  await phones[2].waitForSelector('.or-pad:has-text("Equipo 5")')
  assert(!(await phones[1].locator('.or-pad').innerText()).includes('Equipo 5'))
  assert.equal(await tv.locator('.or-offer strong').innerText(),'1 / 2 sobres')
  assert.deepEqual(errors,[])
  console.log('TV y 4 móviles · equipos, saldos, sobres y reacciones OK')
 }finally{await b.close()}
})()

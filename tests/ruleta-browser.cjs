const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phones=await Promise.all([390,320].map(width=>b.newPage({isMobile:true,hasTouch:true,viewport:{width,height:width===320?568:844}})))
  for(const p of [tv,...phones]){
   p.setDefaultTimeout(16000)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  }
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=46')
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  for(const [i,p] of phones.entries()){
   await p.goto(tv.url());await p.fill('#name',i?'Luis':'Marta');await p.press('#name','Enter')
   await p.waitForSelector('.lobby')
  }
  await tv.click('#audio');await tv.click('.start')
  await tv.waitForSelector('.rl-wheel svg')
  await tv.screenshot({path:'/tmp/rl-tv.jpg'})
  for(const [i,p] of phones.entries()){
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.tap('[data-a=type1][data-v="1"]')
   await p.tap('[data-v="i1-0-1"]')
   await p.tap('[data-a=undo1]')
   await p.tap('[data-a=type1][data-v="0"]')
   await p.tap('[data-a=chip1][data-v="0"]')
   await p.tap('[data-a=put1][data-v="'+(i?'black':'red')+'"]')
   await p.screenshot({path:'/tmp/rl-phone'+i+'.jpg'})
   await p.tap('[data-a=lock1]')
  }
  await tv.waitForSelector('.rl-wheel[data-key="1spin"]')
  const ball=tv.locator('.reu-ball')
  const initial=await ball.getAttribute('transform')
  await tv.waitForTimeout(330)
  assert.notEqual(await ball.getAttribute('transform'),initial)
  await tv.screenshot({path:'/tmp/rl-spin.jpg'})
  await tv.waitForSelector('.rl-wheel[data-key="1result"]')
  await tv.screenshot({path:'/tmp/rl-result.jpg'})
  await tv.waitForSelector('.pd-round',{timeout:24000})
  const text=await tv.locator('.pd-round').innerText()
  assert(text.includes('Marta')&&text.includes('Luis'))
  console.log(text.slice(0,240))
  await tv.screenshot({path:'/tmp/rl-final.jpg'})
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

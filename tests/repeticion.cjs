const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const tv=await b.newPage(),phone=await b.newPage({viewport:{width:360,height:720},hasTouch:true,isMobile:true})
  const errors=[]
  for(const p of [tv,phone])p.on('pageerror',e=>errors.push(String(e)))
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=3')
  await tv.click('#tv');await tv.waitForSelector('#fill')
  await phone.goto(tv.url());await phone.fill('#name','Azul');await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await tv.click('#fill');await tv.click('.start:enabled')
  await tv.waitForSelector('.game')
  await tv.waitForFunction(()=>document.querySelector('.replay')?.textContent.includes('REPETICIÓN'),null,{timeout:100000})
  assert.equal(await phone.locator('.replay').count(),0)
  assert.deepEqual(errors,[])
  console.log('Repetición de gol en TV · OK')
 }finally{await b.close()}
})()

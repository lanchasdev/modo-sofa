// Requiere playwright-core, Chrome y un servidor local en PORT.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala'
const games=require('../games.json')
const ids=games.flatMap(([k],i)=>k===2?[i]:[])
async function run(browser,id){
 const tv=await browser.newPage({viewport:{width:1366,height:768}})
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 for(const page of [phone,tv]){
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>errors.push(e.message))
 }
 try{
  await tv.goto(base+'?id='+id)
  await tv.click('#tv')
  await phone.goto(base+'?code='+await tv.innerText('.invite strong'))
  await phone.fill('#name','María')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.lobby')
  await tv.click('#fill')
  await tv.click('.start')
  await phone.waitForSelector('.pzremote .pzboard')
  await tv.waitForSelector('.pzboard')
  assert.equal(await tv.locator('.pz button,.pzclue,.pzhand').count(),0)
  if(id===7)await phone.waitForSelector('.pzspot')
  for(const page of [phone,tv]){
   const metrics=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    height:document.querySelector('.pz').getBoundingClientRect().bottom,
    tiny:[...document.querySelectorAll('.pzpad button')].filter(b=>b.offsetHeight<44||b.offsetWidth<44).map(b=>b.textContent)
   }))
   assert.ok(metrics.overflow<=1,id+' desbordamiento')
   assert.deepEqual(metrics.tiny,[])
   if(process.env.PZ_SHOTS)await page.screenshot({path:process.env.PZ_SHOTS+'/'+id+(page===tv?'tv':'m')+'.png',fullPage:true})
   if(metrics.height>page.viewportSize().height)console.log(id,page===tv?'TV':'móvil',Math.ceil(metrics.height))
  }
  if(id===19){
   await phone.tap('[data-a^=back]')
   await phone.tap('[data-a^=turn]')
  }else{
   if(id===24)await phone.tap('[data-a^=wind]')
   await phone.locator([7,10].includes(id)?'.pzspot':'.pzpick button').first().tap()
   if([4,16,26].includes(id))await phone.locator('.pzextra button').first().tap()
   if(id!==22)await phone.waitForSelector('.pzpick [aria-pressed=true]')
  }
  if(id!==22)await phone.tap('.pzconfirm [data-a]')
  await phone.waitForSelector('.pzlocked,.pzresult,.pz[data-phase=vote],.pz[data-phase=retry]')
  assert.deepEqual(errors,[])
  console.log('✓',id,games[id][1])
 }finally{await Promise.all([phone.close(),tv.close()])}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const list=process.argv.length>2?process.argv.slice(2).map(Number):ids
  for(let i=0;i<list.length;i+=4)await Promise.all(list.slice(i,i+4).map(id=>run(b,id)))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

// Con el servidor de sala en marcha, ejecutar PORT=3230 node tests/mejora6.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala'
async function run(browser){
 const errors=[],frames=[]
 async function screen(width,height,p){
  const page=await browser.newPage({viewport:{width,height},isMobile:p>=0,hasTouch:p>=0})
  page.setDefaultTimeout(13000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
   const m=JSON.parse(payload)
   if(m.g)frames.push({p,m})
  }))
  return page
 }
 const tv=await screen(1366,768,-1),ana=await screen(390,844,0),leo=await screen(320,568,1)
 const pages=[tv,ana,leo]
 await tv.goto(base+'?id=4')
 await tv.click('#tv')
 const code=await tv.innerText('.invite strong')
 for(const [page,name] of [[ana,'Ana'],[leo,'Leo']]){
  await page.goto(base+'?code='+code)
  await page.fill('#name',name)
  await page.press('#name','Enter')
  await page.waitForSelector('.lobby')
 }
 await tv.click('#fill')
 await tv.click('.start')
 async function check(phase){
  await Promise.all(pages.map(async page=>{
   await page.waitForSelector('.pz[data-phase="'+phase+'"] .pzboard')
   const dims=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    bottom:document.querySelector('.pz').getBoundingClientRect().bottom,
    tiny:[...document.querySelectorAll('.pzpad button')].filter(el=>el.offsetWidth<44||el.offsetHeight<44).map(el=>el.textContent)
   }))
   assert.ok(dims.overflow<=1,'Desbordamiento en '+page.viewportSize().width+' px')
   assert.deepEqual(dims.tiny,[])
   if(page===tv)assert.ok(dims.bottom<=769,'Altura TV '+dims.bottom)
  }))
  assert.equal(await tv.locator('.pz button,.pzhand,.pzlocked').count(),0)
 }
 await check('play')
 const topic=await tv.innerText('.pzquestion')
 async function vote(page,pick,extra){
  await page.tap('.pzpick [data-v="'+pick+'"]')
  await page.waitForSelector('.pzpick [aria-pressed=true]')
  assert.equal(await page.locator('.pzconfirm button').isDisabled(),true)
  await page.tap('.pzextra [data-v="'+extra+'"]')
  await page.tap('.pzconfirm [data-a]')
 }
 await ana.tap('[data-a^=boost]')
 await ana.waitForSelector('[data-a^=boost][aria-pressed=true]')
 if(process.env.PZ_SHOTS)await ana.screenshot({path:'qa6-movil.png',fullPage:true})
 await vote(ana,1,0)
 await ana.waitForSelector('.pzlocked',{state:'attached'})
 await vote(leo,0,2)
 await tv.waitForSelector('.airCountdown')
 await tv.waitForSelector('.airStats')
 await check('result')
 if(process.env.PZ_SHOTS)await tv.screenshot({path:'qa6-tv.png',fullPage:true})
 const g=frames.find(({p,m})=>p===-1&&m.g.s.phase==='result'&&m.g.s.d.yes!=null).m.g
 assert.deepEqual(g.bots,[false,false,true])
 assert.ok([1,2].includes(g.s.d.yes))
 assert.deepEqual(g.scores.slice(0,2),[g.s.d.yes===1?4:0,g.s.d.yes])
 console.log('Resultado TV',await tv.innerText('.pzscene'))
 await check('play')
 assert.notEqual(await tv.innerText('.pzquestion'),topic)
 assert.equal(await leo.locator('[data-a^=boost]:enabled').count(),1)
 assert.equal(await ana.locator('[data-a^=boost]:enabled').count(),0)
 for(const {p,m} of frames){
  const s=m.g.s
  assert.equal(m.p,p)
  assert.deepEqual(Object.keys(s.pr),p<0?[]:[String(p)])
  for(const field of ['hidden','secretDeck','powers'])assert.ok(!(field in s))
  assert.ok(!/"(pick|extra|votes|picks|predictions)":/.test(JSON.stringify({...s,pr:null})))
  if(s.phase==='play')assert.equal(s.d.yes,undefined)
 }
 assert.deepEqual(errors,[])
 console.log('✓ Juego 4, dos móviles, TV y bot. Privacidad verificada en '+frames.length+' estados.')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{await run(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

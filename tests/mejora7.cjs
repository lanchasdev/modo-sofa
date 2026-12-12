// Con el servidor iniciado en el mismo PORT, ejecutar PORT=3230 node tests/mejora7.cjs.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
require('../puzles.js')
const {init,bot,tick,publicState,act}=globalThis.puzles
const url='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala'

function privateView(s,p){
 assert.deepEqual(Object.keys(s.pr),p<0?[]:[String(p)])
 for(const key of ['hidden','secretDeck','powers'])assert.ok(!(key in s),key)
 if(s.phase!=='result'){
  for(const key of ['spy','counts','found','menus','votes','truths','lies'])assert.ok(!(key in s.d),key)
  assert.equal(s.result,'')
 }
}
function debate(){
 const g={id:16,t:0,names:['Ana','Pepe','Luis','Alba'],scores:[0,0,0,0]}
 init(g)
 const s=g.s
 const play=(p,a,v=0)=>act(g,p,a+s.seq,v)
 const others=()=>JSON.stringify([publicState(g,-1),publicState(g,1)])
 const before=others()
 play(0,'story',1)
 play(0,'pick',3)
 play(0,'extra',2)
 assert.equal(others(),before,'La coartada y el menú deben seguir en secreto')
 play(0,'ok')
 for(let i=1;i<4;i++){play(i,'pick',i);play(i,'extra',i);play(i,'ok')}
 tick(g)
 assert.equal(s.phase,'vote')
 assert.equal(s.d.stories[0],1)
 const start=others()
 play(0,'pick',1)
 assert.equal(others(),start,'El voto debe seguir en secreto')
 play(0,'ask',1)
 assert.notEqual(others(),start,'La pregunta debe llegar a la mesa')
 assert.equal(s.pr[0].pick,-1)
 play(1,'reply',1)
 assert.equal(s.d.replies[1],1)
 const asked=others()
 play(0,'pick',2)
 assert.equal(s.pr[0].pick,2)
 assert.equal(others(),asked,'El voto puede cambiar sin avisar a la mesa')
 play(0,'ok')
 play(0,'pick',3)
 assert.equal(s.pr[0].pick,2,'Voto bloqueado al confirmar')
}
function simulate(n){
 const g={id:16,t:0,names:Array.from({length:n},(_,i)=>'NombreLargo'+i),scores:Array(n).fill(0)}
 init(g)
 let rounds=0
 while(!g.done&&g.t<g.limit){
  const s=g.s
  for(let i=-1;i<n;i++)privateView(publicState(g,i),i)
  if(s.phase==='result'){
   rounds++
   assert.equal(s.d.counts.reduce((x,y)=>x+y),n)
   assert.equal(s.d.spy,s.hidden.spy)
   assert.equal(s.d.found,s.d.counts[s.d.spy]>n/2)
   g.t=s.until
  }else{
   if(s.phase==='vote'&&!s.ready[0]){
    act(g,0,'pick'+s.seq,0)
    assert.equal(s.pr[0].pick,-1)
   }
   g.t=Math.min(g.t+2,s.until)
   for(let p=0;p<n;p++)bot(g,p)
  }
  tick(g)
 }
 assert.equal(rounds,4)
 assert.ok(g.done)
}
async function run(browser){
 const tv=await browser.newPage({viewport:{width:1366,height:768}})
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 for(const page of [phone,tv]){
  page.setDefaultTimeout(45000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
   const {g,p}=JSON.parse(payload)
   if(!g||errors.length)return
   try{privateView(g.s,page===phone?0:-1);assert.equal(p,page===phone?0:-1)}
   catch(err){errors.push(err.message)}
  }))
 }
 async function check(phase){
  for(const page of [phone,tv]){
   await page.waitForSelector('.pz[data-phase='+phase+']')
   const metrics=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    bottom:document.querySelector('.pz').getBoundingClientRect().bottom,
    tiny:[...document.querySelectorAll('.pzpad button')].filter(b=>b.offsetHeight<44||b.offsetWidth<44).map(b=>b.textContent)
   }))
   console.log(phase,page===tv?'TV':'móvil',metrics)
   assert.ok(metrics.overflow<=1)
   assert.deepEqual(metrics.tiny,[])
   if(page===tv){
    assert.ok(metrics.bottom<=768)
    assert.equal(await page.locator('.pz button,.pzclue,.pzhand').count(),0)
   }
  }
  assert.deepEqual(errors,[])
 }
 async function choose(group){
  await phone.locator('.pz'+group+' button').first().tap()
  await phone.waitForSelector('.pz'+group+' [aria-pressed=true]')
 }
 await tv.goto(url+'?id=16')
 await tv.click('#tv')
 await phone.goto(url+'?code='+await tv.innerText('.invite strong'))
 await phone.fill('#name','María')
 await phone.press('#name','Enter')
 await phone.waitForSelector('.lobby')
 await tv.click('#fill')
 await tv.click('.start')
 await check('play')
 await phone.waitForSelector('.pzclue')
 await choose('pick')
 await choose('extra')
 const stories=phone.locator('[data-a^=story]')
 assert.equal(await stories.count(),3)
 await stories.nth(1).tap()
 await phone.tap('.pzconfirm [data-a]')
 await check('vote')
 assert.equal(await phone.locator('.pzpick [data-v="0"]').count(),0)
 await choose('pick')
 await phone.locator('[data-a^=ask]').first().tap()
 await phone.locator('.pzpick button').nth(1).tap()
 await phone.waitForSelector('.pzpick [data-v="2"][aria-pressed=true]')
 await phone.tap('.pzconfirm [data-a]')
 await check('result')
 await phone.waitForSelector('.pzresult')
 await check('play')
}
;(async()=>{
 debate()
 for(let n=4;n<=9;n++)simulate(n)
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{await run(browser)}finally{await browser.close()}
 console.log('✓ El crítico infiltrado · bots, privacidad, TV y mando táctil')
})().catch(err=>{console.error(err);process.exitCode=1})

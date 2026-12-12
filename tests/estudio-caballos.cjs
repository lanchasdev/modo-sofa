const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../galope.js')
const {init,act,tick,publicState}=galope
function setup(n){
 const names=['Luna','Teo','Mar','Nico','Álex','Sol','Inés','Leo','Alberto','Vera','Ana','Max'].slice(0,n)
 const g={id:54,t:0,names,scores:names.map(()=>0),bots:names.map(()=>false)}
 init(g)
 return g
}
function packet(g,p){
 return {phase:'play',code:'TEST',id:54,p,admin:true,tv:true,players:g.names.map((name,avatar)=>({name,avatar,online:true})),g:{...g,s:publicState(g,p)}}
}
const url='http://127.0.0.1:'+(process.env.PORT||3307)+'/sala?id=54'
function rules(){
 const duel=setup(4)
 duel.scores=[20,16,24,80]
 duel.s.runners[0].aura=1
 duel.t=.8
 duel.names.forEach((_,i)=>act(duel,i,'route1','1'))
 act(duel,0,'boost1','')
 const preview=galope.view(packet(duel,0).g,0)
 for(const price of ['47 m solo','28 con tráfico','35 m','24 m'])assert(preview.includes(price))
 assert(!galope.view(packet(duel,1).g,1).includes('47 m solo'))
 act(duel,0,'route1','2')
 assert.equal(duel.s.choices[0].hit,8)
 act(duel,0,'route1','1')
 duel.t=8;tick(duel)
 assert.deepEqual(duel.scores,[55,36,44,100])
 assert.match(galope.view(packet(duel,0).g,0),/¡Adelantas a #3! · −4 m → <strong>\+11 m/)
 assert.match(galope.view(packet(duel,2).g,2),/Te supera #1 · \+4 m → <strong>−11 m/)
 const g=setup(5)
 const hits=[0,.4,.8,1.2,1.6]
 hits.forEach((time,i)=>{
  g.t=time
  act(g,i,'route1',String([0,2,0,1,1][i]))
  act(g,i,'boost1','')
  act(g,i,'boost1','')
 })
 assert.deepEqual(g.s.choices.map(c=>c.hit),[0,4,8,4,0])
 assert.deepEqual(g.s.choices.map(c=>+c.stop.toFixed(2)),[0,.25,.5,.75,1])
 assert.equal(publicState(g,-1).mine,null)
 assert(!JSON.stringify(publicState(g,-1)).includes('stop'))
 assert.deepEqual(publicState(g,2).mine,{route:0,hit:8,stop:.5})
 assert(!publicState(g,2).choices)
 assert(publicState(g,2).runners.every(r=>r.route===null))
 const packed=setup(12)
 packed.names[1]='<Pablo>'
 packed.names.forEach((_,i)=>act(packed,i,'route1','0'))
 packed.t=8;tick(packed)
 const result=galope.view(packet(packed,0).g,0)
 assert(result.includes('#12')&&!result.includes('<Pablo>'))
 assert(packed.scores.every(v=>v===13))
 g.t=8;tick(g)
 assert.deepEqual(g.scores,[13,20,21,24,20])
 for(let round=2;round<=5;round++){
  g.t=12*(round-1);tick(g)
  act(g,1,'route'+round,'1')
  g.t+=8;tick(g)
  assert.equal(g.s.runners[1].gain,round<4?27:20)
 }
}
async function live(browser){
 const tv=await browser.newPage({viewport:{width:1366,height:768}})
 const phone=await browser.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true})
 const errors=[]
 for(const page of [phone,tv]){
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>{if(!errors.length)errors.push(e.stack)})
 }
 await tv.goto(url)
 await tv.click('#tv')
 await tv.waitForSelector('#fill')
 await phone.goto(tv.url())
 await phone.fill('#name','Luna')
 await phone.press('#name','Enter')
 await phone.waitForSelector('#fill')
 await tv.click('#fill')
 await tv.click('.start')
 await phone.tap('[data-a=route1][data-v="2"]')
 await phone.waitForFunction(()=>{
  const meter=document.querySelector('.ga-meter i')
  return meter&&Math.abs(meter.getBoundingClientRect().left-meter.parentElement.getBoundingClientRect().left-meter.offsetWidth/2)<meter.offsetWidth*.04
 })
 await phone.tap('.ga-boost')
 await phone.waitForSelector('.ga-boost:disabled')
 console.log('Impulso real',await phone.innerText('.ga-title'))
 await phone.waitForSelector('.ga-out')
 console.log('Primer tramo',await phone.innerText('.ga-out'))
 assert.match(await phone.innerText('.ga-out'),/Aura ×2/)
 await phone.tap('[data-a=route2][data-v="1"]')
 await phone.waitForSelector('.ga-out')
 assert.match(await phone.innerText('.ga-out'),/Aura \+7/)
 console.log('Segundo tramo',await phone.innerText('.ga-out'))
 assert.deepEqual(errors,[])
 await phone.close();await tv.close()
}
async function check(browser,width,height,p,n){
 const page=await browser.newPage({viewport:{width,height},isMobile:p>=0,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{if(!errors.length)errors.push(e.stack)})
 await page.addInitScript(()=>{window.sent=[];window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(m){sent.push(JSON.parse(m))}}})
 await page.goto(url)
 await page.waitForFunction(()=>window.mock)
 const g=setup(n)
 const show=()=>page.evaluate(m=>mock.onmessage({data:JSON.stringify(m)}),packet(g,p))
 g.t=.8
 g.names.forEach((_,i)=>{act(g,i,'route1',String(i%3));if(i)act(g,i,'boost1','')})
 await show()
 const stats=await page.evaluate(m=>{
  const times=[]
  for(let i=0;i<80;i++){
   m.g.t=1+i/20
   const data=JSON.stringify(m),start=performance.now()
   mock.onmessage({data})
   times.push(performance.now()-start)
  }
  const rects=[...document.querySelectorAll('.ga button')].map(b=>{const {x,y,width,height}=b.getBoundingClientRect();return [x,y,width,height].map(Math.round)})
  return {nodes:document.querySelectorAll('.ga *').length,ms:times.sort((a,b)=>a-b)[75],rects,bottom:document.querySelector('.ga').getBoundingClientRect().bottom}
 },packet(g,p))
 assert(stats.bottom<=height+1,'Fuera de pantalla '+width+' '+stats.bottom)
 for(const [x,y,w,h] of stats.rects)assert(w>=48&&h>=48&&x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1)
 assert(stats.nodes<60)
 console.log(width,n,stats)
 await show()
 if(p>=0){
  await page.tap('[data-a=route1][data-v="0"]')
  await page.tap('.ga-boost')
  const actions=await page.evaluate(()=>sent.filter(m=>m.type==='act').map(m=>m.a))
  assert.deepEqual(actions,['route1','boost1'])
  act(g,p,'boost1','');await show()
  await page.waitForFunction(()=>document.querySelector('.ga-meter i').getAnimations()[0]?.currentTime===500)
  assert.match(await page.innerText('.ga-title'),/Perfecto/)
  assert.deepEqual(await page.locator('.ga-routes span').allTextContents(),['40 m solo','21 con tráfico','28 m','Seguro','24 m','Aura ×2'])
  assert.equal(await page.locator('.ga-panel').evaluate(e=>getComputedStyle(e).overflowX),'clip')
  const rect=await page.locator('.ga-boost').boundingBox()
  assert(rect.y+rect.height<=height)
  if(process.env.PREVIEW&&width===740)console.log('IMG'+(await page.locator('.ga').screenshot({type:'jpeg',quality:80})).toString('base64'))
 }
 g.t=8;tick(g);await show()
 const motion=await page.evaluate(async m=>{
  const canvas=document.querySelector('.ga canvas'),times=[]
  const start=performance.now()
  let prev=start
  const before=canvas.toDataURL()
  for(let i=0;i<32;i++){
   await new Promise(requestAnimationFrame)
   const now=performance.now()
   times.push(now-prev);prev=now
   m.g.t=9.2+(now-start)/1000
   mock.onmessage({data:JSON.stringify(m)})
  }
  return {moving:canvas.toDataURL()!==before,same:canvas===document.querySelector('.ga canvas'),p95:Math.round(times.sort((a,b)=>a-b)[30])}
 },packet(g,p))
 assert(motion.same&&motion.moving)
 console.log('Movimiento',motion)
 if(p>=0){
  const out=await page.innerText('.ga-out')
  assert.match(out,/Duelo con #2 · Empate → −7 m/)
  assert.match(out,/Tapón/)
  assert.match(out,/#4 Nico/)
  assert.match(out,/Impulso \+8/)
 }
 if(process.env.PREVIEW&&width===320)console.log('IMG'+(await page.locator('.ga').screenshot({type:'jpeg',quality:75})).toString('base64'))
 await page.emulateMedia({reducedMotion:'reduce'})
 g.t=12;tick(g);await show()
 await page.waitForTimeout(140)
 const still=()=>page.locator('.ga canvas').evaluate(c=>c.toDataURL())
 const first=await still()
 g.t=13;await show();await page.waitForTimeout(120)
 assert.equal(first===await still(),true)
 if(p>=0){
  g.t=13.6;act(g,p,'route2','1');act(g,p,'boost2','');await show()
  await page.waitForFunction(()=>document.querySelector('.ga-meter i').getAnimations()[0]?.currentTime>999)
  assert.match(await page.innerText('.ga-title'),/Fuera/)
 }
 for(let r=2;r<=6;r++){
  g.t=12*(r-1)+8;tick(g);await show()
  await page.evaluate(()=>new Promise(requestAnimationFrame))
  if(r===6)break
  g.t=12*r;tick(g);await show()
  if(p>=0){
   const b=await page.locator('.ga-boost').boundingBox()
   assert(b.y+b.height<=height,'Impulso fuera en tramo '+(r+1))
  }
 }
 if(p>=0)assert.match(await page.innerText('.ga-out'),/¡Meta!/)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.close()
 assert.deepEqual(errors,[])
}
;(async()=>{
 rules()
 const b=await chromium.launch({channel:'chrome'})
 try{
 console.log(b.version())
 if(process.env.LIVE)await live(b)
 for(const args of [[320,568,0,4],[390,844,0,4],[568,320,0,4],[740,360,0,4],[1280,720,-1,12]])await check(b,...args)
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

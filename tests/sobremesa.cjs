const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {allowed}=require('../torneo.cjs'),{prepare,project,vote}=require('../sobremesa.cjs')
const games=require('../games.json')
let cases=0
for(let id=0;id<games.length;id++)for(let n=2;n<=12;n++)if(allowed(id,n)){
 const r={phase:'result',id,seats:Array.from({length:n},()=>({}))}
 for(let k=0;k<6;k++){
  prepare(r);const {round,options}=project(r,0)
  assert.equal(new Set(options).size,3)
  assert(options.every(i=>allowed(i,n)))
  assert(!vote(r,-1,{round,id}));assert(!vote(r,1,{round:round-1,id}))
  assert(vote(r,1,{round,id}));assert.equal(project(r,0).mine,-1)
  assert(vote(r,1,{round,id:options[2]}));assert.deepEqual(project(r,0).counts,[0,0,1])
 }
 cases++
}
console.log(cases,'mesas · propuestas, cambios de voto y privacidad OK')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const phones=await Promise.all([320,390].map(width=>b.newPage({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true})))
  let bytes=0,expanded=0,short=0,last,errors=[]
  for(const p of [tv,...phones])p.on('pageerror',e=>errors.push(e.message))
  tv.on('websocket',ws=>ws.on('framereceived',({payload})=>{
   const m=JSON.parse(payload)
   if(m.phase==='play')last=m
   if(m.tick!=null){assert(last);short++;last.g.t=m.tick}
   if(m.tick!=null||m.phase==='play'){bytes+=Buffer.byteLength(payload);expanded+=Buffer.byteLength(JSON.stringify(last))}
  }))
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=53')
  await tv.click('#tv');await tv.waitForSelector('#fill')
  for(const [i,p] of phones.entries()){
   await p.goto(tv.url());await p.fill('#name',['Luna','Teo'][i]);await p.press('#name','Enter');await p.waitForSelector('.people .me')
  }
  await tv.click('.start:enabled')
  await tv.waitForSelector('.next-round',{timeout:90000})
  const [a,c]=phones
  await c.tap('[data-next="53"]')
  await tv.waitForSelector('.next-heading:has-text("1 voto")')
  assert.equal(await a.locator('[data-next][aria-pressed=true]').count(),0)
  await c.reload();await c.waitForSelector('[data-next="53"][aria-pressed=true]')
  await a.locator('[data-next]').nth(2).tap()
  await tv.waitForSelector('.next-heading:has-text("2 votos")')
  for(const p of [tv,...phones])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await tv.locator('[data-next]').nth(1).click()
  const next=await tv.locator('[data-launch]').getAttribute('data-launch')
  assert.notEqual(next,'53')
  await tv.screenshot({path:'/tmp/revancha-tv.jpg',fullPage:true})
  await a.screenshot({path:'/tmp/revancha-movil.jpg',fullPage:true})
  await tv.click('[data-launch]')
  for(const p of [tv,a,c])await p.waitForSelector('body[data-game="'+next+'"] .game')
  assert(short>0&&bytes<expanded);assert.deepEqual(errors,[])
  console.log({next,short,bytes,expanded})
 }finally{await b.close()}
})()

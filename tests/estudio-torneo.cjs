const assert=require('node:assert/strict')
const t=require('../torneo.cjs'),games=require('../games.json')
const {chromium}=require('playwright')
const base='http://127.0.0.1:'+(process.env.PORT||3315)
// Agrupaciones independientes del selector para comprobar las dos tarjetas.
const paces=[[31,34,3,29,25,36,32,17],[4,16,26,28,39],[0,18,33,6,9,12,15,21],
 [5,38,40,55],[7,22,13,53],[35,41,49,54]]
const gestures=[[31],[34,3,25,36],[4,28,33],[0,18,6,9,12,15,21],[16,26,39],
 [29,32,17],[5,7,38],[22,40,13,55],[35,41,49,54],[53]]
const group=(groups,id)=>groups.findIndex(ids=>ids.includes(id))
const repeat=(a,b)=>[games[a][0]===games[b][0],...[paces,gestures].map(g=>group(g,a)===group(g,b))]
function room(n,id){
 return {party:99,phase:'result',id,seats:Array.from({length:n},()=>({ws:{}})),
  g:{scores:Array(n).fill(0)},cup:{total:99,history:[id],points:Array(n).fill(0),wins:Array(n).fill(0)}}
}
function check(){
 for(const g of [paces,gestures])assert.deepEqual(g.flat().sort(),[...t.competitive].sort())
 let pairs=0,min=Infinity
 for(let n=2;n<=12;n++){
  const pool=t.competitive.filter(id=>t.allowed(id,n))
  for(const id of pool){
   const valid=pool.filter(x=>!repeat(id,x).some(Boolean))
   min=Math.min(min,valid.length)
   assert(valid.length>=2)
   const r=room(n,id)
   t.settle(r,0)
   assert.equal(new Set(r.cup.options).size,2)
   for(const x of r.cup.options)assert(valid.includes(x))
   // Probar cada posible descarte, incluso con solo dos candidatos válidos.
   const alternatives=valid.flatMap((a,i)=>valid.slice(i+1).map(b=>[a,b]))
   const best=Math.max(...alternatives.map(([a,b])=>diversity(a,b)))
   const optimal=alternatives.filter(([a,b])=>diversity(a,b)===best)
   for(const skipped of valid){
    const sample=room(n,id)
    sample.cup.skipped=skipped
    t.settle(sample,0)
    const options=sample.cup.options
    assert.equal(diversity(...options),best)
    if(optimal.some(pair=>!pair.includes(skipped)))assert(!options.includes(skipped))
    assert(!('skipped' in t.view(sample,0)))
   }
   // Con una única pareja inédita, debe aparecer completa en cualquier orden.
   r.cup.history=[...valid.slice(2),id]
   delete r.cup.gain
   t.settle(r,0)
   assert.deepEqual(new Set(r.cup.options),new Set(valid.slice(0,2)))
   // Sin inéditos, las dos propuestas menos recientes siguen teniendo prioridad.
   r.cup.history=[...valid,id]
   delete r.cup.gain
   t.settle(r,0)
   assert.deepEqual(new Set(r.cup.options),new Set(valid.slice(0,2)))
   r.lastOpener=id
   t.start(r)
   assert(valid.includes(r.id))
   pairs++
  }
 }
 console.log({pairs,min})
 const now=Date.now
 let clock=10000
 try{
  Date.now=()=>clock
  for(const party of require('../sesiones.js').packIds){
   const pack=room(3,4)
   pack.party=party
   t.start(pack)
   t.settle(pack,clock)
   for(let i=0;i<3;i++)assert(t.vote(pack,i,0))
   assert.equal(t.view(pack,0).remaining,3000)
   assert(t.advance(pack))
   t.settle(pack,clock)
   assert.equal(t.view(pack,0).remaining,9500)
   assert(!t.vote(pack,0,0))
  }
  const r=room(4,4)
  r.seats[2].bot=true
  r.seats[3].ws=null
  t.settle(r,clock)
  for(const p of [-1,2,4,0.5])assert(!t.vote(r,p,0))
  assert(!t.vote(r,0,2))
  assert(t.vote(r,0,0)&&t.vote(r,1,1))
  assert.equal(t.view(r,-1).vote,-1)
  assert.equal(r.cup.until,28000)
  r.seats[3].ws={}
  clock+=4000
  assert(t.vote(r,3,1))
  assert.equal(r.cup.until,17000)
  clock+=1500
  assert(t.vote(r,3,0))
  assert(!t.vote(r,3,0))
  assert.equal(t.view(r,3).remaining,1500)
  assert.deepEqual(t.view(r,-1).counts,[2,1])
  const winner=r.cup.options[0]
  assert(t.advance(r))
  assert.equal(r.id,winner)
  t.settle(r,clock)
  clock+=17400
  for(const i of [0,1,3])assert(t.vote(r,i,1))
  assert.equal(t.view(r,0).remaining,600)
 }finally{Date.now=now}
}
// Referencia anterior. Misma lista, sorteo destacado y antigüedad.
function before(r){
 const pool=t.competitive.filter(x=>x!==r.id&&t.allowed(x,r.seats.length))
 const age=id=>r.cup.history.lastIndexOf(id)
 const oldest=Math.min(...pool.map(age))
 const list=pool.filter(id=>age(id)===oldest)
 const featured=list.filter(id=>t.competitive.indexOf(id)<8)
 const options=featured.length?featured:list
 const first=options[Math.floor(Math.random()*options.length)]
 pool.splice(pool.indexOf(first),1)
 const next=Math.min(...pool.map(age))
 const other=pool.filter(id=>age(id)===next)
 const second=other[Math.floor(Math.random()*other.length)]
 return Math.random()<.5?[first,second]:[second,first]
}
function diversity(a,b){
 const [genre,pace,gesture]=repeat(a,b)
 return 4*Number(!genre)+2*Number(!gesture)+Number(!pace)
}
// Primera revisión: elegir el destacado antes de buscarle pareja.
function previous(r){
 const pool=t.competitive.filter(id=>t.allowed(id,r.seats.length)&&!repeat(id,r.id).some(Boolean))
 function pick(first){
  const score=id=>-r.cup.history.lastIndexOf(id)*8+
   (first===undefined?Number(t.competitive.indexOf(id)<8):diversity(first,id))
  const ids=pool.filter(x=>x!==first)
  const best=Math.max(...ids.map(score))
  const winners=ids.filter(id=>score(id)===best)
  return winners[Math.floor(Math.random()*winners.length)]
 }
 const first=pick()
 const pair=[first,pick(first)]
 return Math.random()<.5?pair:pair.reverse()
}
function measure(version){
 let seed=20261212
 const random=Math.random
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 try{
  const repeats=[0,0,0]
  let rounds=0,similar=0,returns=0,again=0
  for(let n=2;n<=12;n++)for(let run=0;run<100;run++){
   const r=room(n,7)
   t.start(r)
   let skipped
   for(let round=1;round<8;round++){
    if(version==='actual')t.settle(r,0)
    else{
     r.cup.options=version==='original'?before(r):previous(r)
     r.cup.votes=Array(n).fill(-1)
    }
    if(r.cup.options.includes(skipped))again++
    const [a,b]=r.cup.options
    if(repeat(a,b).some(Boolean))similar++
    const id=r.cup.options[Math.floor(Math.random()*2)]
    repeat(r.id,id).forEach((value,i)=>repeats[i]+=+value)
    if(r.cup.history.includes(id))returns++
    rounds++
    skipped=id===a?b:a
    r.cup.votes[0]=r.cup.options.indexOf(id)
    assert(t.advance(r))
    assert.equal(r.id,id)
    assert(!('skipped' in t.view(r,-1)))
   }
  }
  console.log({version,rounds,repeats,similar,returns,again})
  if(version!=='original')assert.deepEqual(repeats,[0,0,0])
  return {similar,again}
 }finally{Math.random=random}
}
check()
measure('original')
const prior=measure('primera')
const result=measure('actual')
assert(result.again<prior.again)
assert(result.similar<=prior.similar)
async function live(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const tv=await browser.newPage({viewport:{width:1366,height:768}})
  const phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568}})
  const errors=[]
  for(const page of [phone,tv])page.on('pageerror',err=>errors.push(err.message))
  await tv.goto(base+'/sala?id=31&party=3')
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  await phone.goto(tv.url())
  await phone.fill('#name','Sofá')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.click('.start:enabled')
  await tv.waitForSelector('.game')
  console.log('Chrome',browser.version(),await tv.locator('.gamehead').innerText())
  await phone.waitForSelector('.cup-results',{timeout:420000})
  const cards=phone.locator('.cup-cards')
  const box=await cards.boundingBox()
  console.log('Tarjetas',box,await cards.innerText())
  assert(box.y+box.height<=568)
  assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const start=Date.now()
  await phone.tap('[data-vote="1"]')
  await tv.waitForSelector('[data-vote="1"]:has-text("1 voto")')
  assert(Number(await tv.innerText('#cup-sec'))<=3)
  await phone.tap('[data-vote="0"]')
  await tv.waitForSelector('[data-vote="0"]:has-text("1 voto")')
  await tv.waitForSelector('.cup-results',{state:'detached',timeout:5500})
  const elapsed=Date.now()-start
  assert(elapsed>=2900&&elapsed<5500)
  await tv.waitForSelector('.game')
  assert.deepEqual(errors,[])
  console.log('Transición automática',elapsed,'ms',await tv.locator('.gamehead').innerText())
  tv.once('dialog',dialog=>dialog.accept())
  await tv.click('[data-lobby]')
  await tv.waitForSelector('#fill')
 }finally{await browser.close()}
}
if(process.argv.includes('--live'))live()
async function screens(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
  await page.goto(base+'/sala?id=31')
  await page.waitForFunction(()=>window.mock)
  const players=Array.from({length:12},(_,avatar)=>({name:'Participante '+avatar,avatar,online:true}))
  const scores=players.map(()=>0)
  const state={party:3,phase:'result',code:'TEST',id:7,p:0,tv:true,players,
   g:{id:7,names:players.map(p=>p.name),scores,t:100,done:true,s:{}},
   cup:{total:3,round:1,options:[22,53],vote:-1,points:scores,wins:scores,gain:scores,counts:[0,0],remaining:18000}}
  for(const [width,height] of [[320,568],[390,844],[568,320],[740,360],[1366,768]]){
   await page.setViewportSize({width,height})
   state.p=width>800?-1:0
   const metrics=await page.evaluate(async state=>{
    const show=()=>mock.onmessage({data:JSON.stringify(state)})
    show()
    const cards=[...document.querySelectorAll('[data-vote]')]
    const before=cards.map(b=>b.getBoundingClientRect().top)
    await Promise.all(cards.map(b=>b.querySelector('img').decode()))
    Object.assign(state.cup,{counts:[10,2],remaining:3000,vote:state.p<0?-1:0})
    show()
    return {overflow:document.documentElement.scrollWidth-innerWidth,
     cards:cards.map((b,i)=>{
      const {top,bottom,width,height}=b.getBoundingClientRect()
      return {stable:b.isConnected&&top===before[i],bottom,width,height}
     })}
   },state)
   console.log(width,height,metrics)
   assert.equal(metrics.overflow,0)
   assert.equal(metrics.cards.length,2)
   for(const c of metrics.cards)assert(c.stable&&c.bottom<=height&&Math.min(c.width,c.height)>=44)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
if(process.argv.includes('--screens'))screens()

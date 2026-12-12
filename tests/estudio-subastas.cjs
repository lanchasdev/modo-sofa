const assert=require('node:assert/strict')
require('../subastas.js')
const {init,act,bot,tick,publicState,view}=globalThis.subastas
const games=require('../games.json')
const ids=[0,6,9,12,15,18,21]
const samples=[]
function seedBots(){
 let seed=417
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
seedBots()
function game(id,n=4){
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Alejandritooo'+i),scores:Array(n).fill(0)}
 init(g)
 return g
}
function snapshot(g,p){return JSON.parse(JSON.stringify({...g,s:publicState(g,p)}))}
function advance(g){g.t=g.s.end;tick(g)}
function check(g,p){
 const state=snapshot(g,p)
 assert(!state.s.lots.slice(g.s.round+1).some(Boolean))
 const html=view(state,p)
 assert(!/NaN|undefined|\[object Object\]/.test(html),g.id+' '+g.s.stage)
 if(p<0)assert(!html.includes('data-a='))
 return html
}
for(const id of ids){
 const g=game(id),s=g.s
 assert(!check(g,0).includes('sa-closing'))
 g.t=s.end-2.25
 assert.match(check(g,-1),/sa-closing[\s\S]*3 s<\/b>/)
 assert(!check(g,-1).includes('sa-reserve'))
 if(s.open){
  assert.match(check(g,0),/Con 1 quedan 19/)
  act(g,0,'raise','3:0:0')
  assert.match(check(g,0),/Si ganas quedan 17/)
  assert.match(check(g,1),/Con 4 quedan 16/)
  assert(!check(g,1).includes('sa-closing'))
 }else{
  const tv=check(g,-1)
  act(g,0,'pick',20)
  assert.equal(check(g,-1),tv)
  assert.match(check(g,0),/sa-reserve sa-empty[\s\S]*Si ganas quedan 0/)
  samples.push([structuredClone(g),0])
  const last=structuredClone(g)
  last.s.lots.length=1
  assert.match(check(last,0),/Último lote/)
  act(g,0,'bid',20)
  assert.match(check(g,0),/Si ganas quedan 0/)
  assert(!check(g,1).includes('Si ganas quedan 0'))
 }
}
seedBots()
{
 const g=game(0)
 act(g,0,'raise','3:0:0')
 act(g,1,'raise','1:0:3')
 act(g,0,'raise','3:0:0')
 assert.equal(g.s.price,4)
 act(g,0,'raise','0')
 assert.equal(g.s.teams[1].coins,16)
}
{
 const g=game(6),f=g.s.upcoming
 for(let i=0;i<3;i++){act(g,0,'bid',1);advance(g);advance(g)}
 assert.equal(g.s.weather,f)
 assert.equal(g.scores[0],g.s.teams[0].bag.reduce((a,l)=>a+l.val*(l.f===f?2:1),0))
}
{
 const g=game(9)
 g.s.lots.length=1
 act(g,0,'bid',2);advance(g);advance(g)
 const l=g.s.teams[0].bag[0]
 g.s.weather=(l.f+1)%3
 for(let i=0;i<2;i++){
  act(g,0,'sell',5)
  assert.equal(publicState(g,-1).offers[0],0)
  tick(g)
  assert(!l.used)
 }
 act(g,0,'sell',5)
 assert.equal(g.s.offers[0],-1)
 act(g,0,'sell',0);tick(g)
 assert.deepEqual(g.s.teams[0].receipts.map(r=>r.amount),[0,0,l.val*3])
 assert.equal(g.scores[0],3*l.val)
}
{
 const g=game(12)
 const [a,b]=[g.s.lots[0],g.s.lots.find(o=>o.f!==g.s.lots[0].f)]
 g.s.lots=[a,b]
 act(g,0,'raise','1:0:0')
 for(let i=1;i<4;i++)act(g,i,'raise',0)
 samples.push([structuredClone(g),1])
 act(g,0,'seal',0)
 assert.equal(g.s.seals[0],-1)
 const before=snapshot(g,-1)
 act(g,1,'seal',0)
 assert.deepEqual(snapshot(g,-1),before)
 advance(g)
 act(g,2,'bid',1);advance(g)
 act(g,1,'seal',1);advance(g)
 assert.equal(g.s.stamps[a.f],1)
 assert.equal(g.s.stamps[b.f],0)
 assert.deepEqual(g.scores,[a.val+3,0,b.val,0])
}
{
 const g=game(18,8)
 g.s.lots.length=5
 for(let i=0;i<5;i++){
  act(g,0,'bid',1);advance(g);advance(g)
  if(i===2)advance(g)
 }
 samples.push([structuredClone(g),0])
 act(g,1,'next',0)
 assert.equal(g.s.host,0)
 act(g,0,'feature',4)
 assert(check(g,-1).includes('imprescindible'))
 act(g,0,'next',0)
 assert.equal(g.s.host,1)
}
let cases=0
for(const id of ids){
 const [min,max]=games[id][2].match(/\d+/g).map(Number)
 for(let n=min;n<=max;n++){
  const g=game(id,n),seen=new Set()
  for(let step=0;step<12000&&!g.done;step++){
   g.t=step/20
   const s=g.s
   if(!seen.has(s.stage)){
    seen.add(s.stage)
    for(let p=-1;p<n;p++)check(g,p)
    if(n===max)samples.push([structuredClone(g),s.stage==='sell'?s.teams.findIndex(t=>t.bag.length):0])
   }
   if(step%8===0)g.names.forEach((_,p)=>bot(g,p))
   tick(g)
  }
  assert(g.done&&g.scores.every(Number.isFinite))
  for(const t of g.s.teams){
   assert(t.coins>=0&&t.bag.length<=5)
   if(id===21)assert.equal(g.scores[t.people[0]],t.bag.reduce((sum,o,j)=>sum+o.val+3*t.bag.slice(0,j).filter(l=>l.f!==o.f).length,0))
  }
  cases++
 }
}
console.log(cases,'mesas completas')
if(process.argv.includes('--serie')){
 seedBots()
 for(const id of ids){
  const times=[]
  let empty=0,stamps=0,split=0
  for(let i=0;i<100;i++){
   const g=game(id)
   for(let frame=0;frame<12000&&!g.done;frame++){
    g.t=frame/20
    if(frame%8===0)g.names.forEach((_,p)=>bot(g,p))
    tick(g)
   }
   assert(g.done)
   times.push(g.t)
   empty+=g.s.teams.filter(t=>!t.bag.length).length
   if(id===12){
    stamps+=g.s.stamps.reduce((a,b)=>a+b)
    split+=Number(new Set(g.s.stamps).size>1)
   }
  }
  times.sort((a,b)=>a-b)
  console.log({id,p50:times[49],p95:times[94],empty,stamps,split})
 }
}
async function browser(){
 const chrome=await require('playwright').chromium.launch({channel:'chrome'})
 try{
 const page=await chrome.newPage({hasTouch:true,viewport:{width:375,height:667}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(12000)
 const url='http://127.0.0.1:'+(process.env.PORT||3304)+'/sala?id=6'
 await page.goto(url)
 await page.fill('#name','Sol')
 for(const selector of ['form button[type=submit]','#fill','.start'])await page.tap(selector)
 const confirm=page.locator('.sa-send button:last-child')
 const start=await confirm.boundingBox()
 await page.tap('[data-a=pick][data-v="5"]')
 await page.waitForSelector('[data-a=bid][data-v="5"]')
 assert.match(await page.locator('.sa-reserve').innerText(),/Si ganas quedan 15/)
 assert.equal((await confirm.boundingBox()).y,start.y)
 await page.tap('[data-a=step][data-v="1"]')
 await page.waitForSelector('[data-a=bid][data-v="6"]')
 assert.match(await page.locator('.sa-reserve').innerText(),/Si ganas quedan 14/)
 await page.tap('[data-a=bid][data-v="6"]')
 await page.waitForSelector('.sa[data-phase=reveal]')
 console.log('Chrome',chrome.version(),'· sobre táctil real')
 await page.goto(url)
 await page.waitForSelector('#name')
 let checked=0
 for(const [width,height,tv] of [[320,568,false],[390,844,false],[740,360,false],[1280,720,true]]){
  await page.setViewportSize({width,height})
  const states=samples.map(([g,p])=>[snapshot(g,tv?-1:p),tv?-1:p])
  const issues=await page.evaluate(states=>{
   const out=[]
   for(const [g,p] of states){
    document.body.dataset.game=g.id
    document.body.dataset.kind=0
    document.body.dataset.phase='play'
    document.querySelector('#root').innerHTML='<div class="gamehead row"><strong>Subasta</strong><span class="clock">0:09</span></div><div class="game '+(p<0?'tv':'phone')+'">'+subastas.view(g,p)+'</div>'
    const nodes=p<0?[document.querySelector('.sa-teams')]:[...document.querySelectorAll('.sa button')]
    const boxes=nodes.map(b=>b.getBoundingClientRect())
    const bottom=Math.ceil(Math.max(0,...boxes.map(r=>r.bottom)))
    if(document.documentElement.scrollWidth>innerWidth||bottom>innerHeight||boxes.some(r=>r.width<44||r.height<44))out.push([g.id,g.s.stage,innerWidth,bottom,document.documentElement.scrollWidth,Math.min(...boxes.map(r=>r.height))])
   }
   return out
  },states)
  checked+=states.length
  errors.push(...issues)
 }
 console.log(checked,'vistas')
 assert.deepEqual(errors,[])
 }finally{await chrome.close()}
}
if(!process.argv.includes('--node'))browser().catch(e=>{console.error(e);process.exitCode=1})

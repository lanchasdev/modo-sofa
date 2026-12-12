'use strict'
// node tests/estudio-oro.cjs · Añadir --chrome con el servidor de ensayo en PORT.
const assert=require('node:assert/strict')
require('../oro.js')
require('../oro-vista.js')
const {init,act,tick,publicState,view}=oro
function table(n,groups){
 const g={id:56,t:0,names:Array.from({length:n},(_,i)=>'PostorLargo'+i),groups}
 init(g)
 g.s.deck=[0,5,11,8,7,9,10,3,6,1,2,4]
 g.s.lot=0
 g.s.next=5
 return g
}
function advance(g){g.t=g.s.end;tick(g)}
function project(g,p){return {...g,s:publicState(g,p)}}
function buy(g){
 const r=g.s.round
 act(g,0,(r%3===2?'bid':'raise')+r,r%3===2?'1':'1:0')
 advance(g)
}
function privateAdvice(){
 const g=table(6,2)
 const others=[-1,1,3,5,9]
 const snapshots=()=>JSON.stringify(others.map(p=>project(g,p)))
 const before=snapshots()
 act(g,0,'signal0','1')
 act(g,2,'signal0','2')
 assert.equal(snapshots(),before)
 assert.deepEqual(publicState(g,4).signals,[1,2,0])
 assert.match(view(project(g,4),4),/Pujemos · 1/)
 assert.equal(g.s.price,0)
 assert.equal(g.s.end,12)
 act(g,0,'signal0','0')
 for(const v of ['3','-1','1:0','01',null,1])act(g,0,'signal0',v)
 assert.deepEqual(publicState(g,0).signals,[0,2,0])
 buy(g)
 assert(!('signals' in publicState(g,0)))
 advance(g)
 act(g,0,'signal0','1')
 assert.deepEqual(publicState(g,0).signals,[0,0,0])
 assert.match(view(project(g,0),0),/Trío \+6 si ganas ahora/)
 buy(g);advance(g)
 const secret=snapshots()
 act(g,0,'signal2','2')
 assert.equal(snapshots(),secret)
 act(g,0,'bid2','7')
 act(g,2,'bid2','15')
 assert.match(view(project(g,0),0),/Equipo 15 · Quedarían 13/)
 assert.match(view(project(g,1),1),/Trío para Coral/)
 act(g,2,'bid2','0')
 assert.match(view(project(g,0),0),/Equipo 7 · Quedarían 21/)
 advance(g)
 assert.match(view(project(g,-1),-1),/\+13 pts · Trío \+6 incluido/)
 const single=table(4,0)
 act(single,0,'signal0','1')
 assert.deepEqual(single.s.signals,[0,0,0,0])
 assert(!view(project(single,0),0).includes('or-advice'))
}
privateAdvice()
function crewAttribution(){
 const g=table(6,2)
 act(g,0,'signal0','1')
 act(g,2,'signal0','2')
 const crew=view(project(g,4),4)
 assert.match(crew,/PostorLargo0<\/b> Pujemos/)
 assert.match(crew,/PostorLargo2<\/b> Déjalo/)
 assert(!view(project(g,-1),-1).includes('or-voice'))
 assert(!view(project(g,1),1).includes('PostorLargo0</b> Pujemos'))
 act(g,0,'raise0','2:0')
 act(g,3,'raise0','5:0')
 assert.equal(publicState(g,-1).raiser,0)
 act(g,3,'raise0','5:2')
 assert.match(view(project(g,-1),-1),/PostorLargo3 supera a Coral/)
 advance(g)
 assert.match(view(project(g,-1),-1),/PostorLargo3 gana el lote/)
 advance(g)
 assert(!('raiser' in publicState(g,-1)))
 buy(g);advance(g)
 act(g,2,'bid2','7')
 assert(!('raiser' in publicState(g,-1)))
 advance(g)
 assert(!('raiser' in publicState(g,-1)))
 assert(!view(project(g,-1),-1).includes('gana el lote'))
}
crewAttribution()
// Asegura que la proyección y la puntuación real coinciden para todas las bolsas posibles.
const sample=table(2,0)
let previews=0
for(let mask=0;mask<4096;mask++){
 const bag=sample.s.deck.filter(x=>mask&(1<<x))
 const n=[0,0,0]
 for(const x of bag)n[Math.floor(x/4)]++
 sample.s.teams[0].bag=bag
 for(const x of sample.s.deck){
  if(mask&(1<<x))continue
  sample.s.lot=x
  const after=n.slice()
  after[Math.floor(x/4)]++
  const pts=4+x%4+6*(Math.min(...after)-Math.min(...n))
  assert(view(project(sample,0),0).includes('Para ti +'+pts+' pts'))
  previews++
 }
}
console.log(previews+' previsiones de puntuación correctas')
const all=table(2,0)
for(let r=0;r<12;r++){
 buy(all)
 const html=view(project(all,-1),-1)
 assert.equal(html.match(/or-plot /g).length,2*(r+1))
 assert.equal(html.match(/or-new/g).length,2)
 assert(html.includes('or-p'+all.s.lot+' or-new'))
 advance(all)
}
assert.deepEqual(all.scores,[90,0])
console.log('Consejos privados, previsión de tríos, 12 parcelas y 90 puntos OK')

async function measure(page){
 const metrics=await page.evaluate(()=>{
  const rects=[...document.querySelectorAll('.or-pad button')].map(b=>b.getBoundingClientRect())
  return [document.documentElement.scrollWidth-innerWidth,Math.min(...rects.map(b=>Math.min(b.width,b.height))),Math.max(...rects.map(b=>b.bottom))-innerHeight]
 })
 assert(metrics[0]<=0&&metrics[1]>=44&&metrics[2]<=0,JSON.stringify([page.viewportSize(),metrics]))
}
async function browser(){
 const b=await require('playwright').chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const open=async(width,height,touch=true)=>{
   const page=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(20000)
   return page
  }
  const tv=await open(1366,768,false)
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3305)+'/sala?id=56')
  await tv.click('#tv')
  await tv.selectOption('#oroGroups','2')
  const phones=[]
  for(const [w,h] of [[320,568],[390,844],[740,360],[360,640]]){
   const phone=await open(w,h)
   await phone.goto(tv.url())
   await phone.fill('#name','PostorLargo'+phones.length)
   await phone.press('#name','Enter')
   await phone.waitForSelector('.people .me')
   phones.push(phone)
  }
  const [a,beta,c]=phones
  await tv.click('.start:enabled')
  await a.waitForSelector('[data-a=raise0]')
  await Promise.all(phones.map(measure))
  await tv.waitForSelector('.or-board')
  const mutations=await tv.evaluate(async()=>{
   const board=document.querySelector('.or-board')
   let writes=0
   const observer=new MutationObserver(records=>{writes+=records.length})
   observer.observe(board,{attributes:true,childList:true,subtree:true,characterData:true})
   const clock=document.querySelector('.or-time i')
   const start=clock.style.transform
   await new Promise(resolve=>setTimeout(resolve,650))
   observer.disconnect()
   return [writes,board===document.querySelector('.or-board'),start!==clock.style.transform]
  })
  assert.deepEqual(mutations,[0,true,true])
  await a.tap('[data-a=signal0][data-v="1"]')
  await c.waitForSelector('.or-advice:has-text("Pujemos · 1")')
  await c.waitForSelector('.or-voice:has-text("PostorLargo0"):has-text("Pujemos")')
  await c.tap('[data-a=signal0][data-v="2"]')
  await a.waitForSelector('.or-voice:has-text("PostorLargo2"):has-text("Déjalo")')
  assert(!await beta.locator('.or-advice:has-text("Pujemos · 1")').count())
  assert(!await tv.locator('.or-advice').count())
  await a.tap('[data-a=raise0][data-v="2:0"]')
  await c.waitForSelector('[data-a=raise0]:disabled')
  await beta.tap('[data-a=raise0][data-v="5:2"]')
  await a.waitForSelector('.or-pad:has-text("Quedan 22")')
  await tv.waitForSelector('.or-offer:has-text("PostorLargo1 supera a Coral")')
  await Promise.all(phones.map(measure))
  await tv.waitForSelector('.or-port .or-new')
  assert.match(await tv.locator('.or-offer').innerText(),/PostorLargo1 gana el lote/)
  await Promise.all(phones.map(measure))
  await c.tap('[data-a=react0][data-v="1"]')
  await tv.waitForSelector('.or-log:has-text("caro")')
  await a.waitForSelector('[data-a=raise1]')
  assert(!await a.locator('.or-advice:has-text("Pujemos · 1")').count())
  assert.equal(await tv.locator('.or-team .or-plot').count(),1)
  await a.waitForSelector('[data-a=bid2]',{timeout:24000})
  await Promise.all(phones.map(measure))
  await a.tap('[data-a=bid2][data-v="5"]')
  await c.waitForSelector('.or-pad:has-text("Equipo 5")')
  assert(!(await beta.locator('.or-pad').innerText()).includes('Equipo 5'))
  assert(!await tv.locator('.or-offer:has-text("PostorLargo")').count())
  assert.equal(await tv.locator('.or-offer strong').innerText(),'1 / 2 sobres')
  await a.tap('[data-a=bid2][data-v="4"]')
  await c.waitForSelector('.or-pad:has-text("Equipo 4")')
  assert.deepEqual(errors,[])
  console.log('Chrome · TV y cuatro mandos, señales, adjudicación, reacción, cambio de sobre y alcance táctil OK')
 }finally{await b.close()}
}
if(process.argv.includes('--chrome'))browser().catch(e=>{console.error(e);process.exitCode=1})

// PORT=3311 node server.cjs en otra terminal. Sin escrituras ni salas persistentes.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
for(const k of ['derbi','bingo','dados'])require('../'+k+'.js')
const init=(id,n=12)=>{
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Participante '+(i+1)),scores:Array(n).fill(0)}
 ;[derbi,bingo,dados][id-50].init(g)
 return g
}
const next=(g,mod)=>{g.t=g.s.end;mod.tick(g)}
for(let i=0;i<100;i++){
 const g=init(52)
 next(g,dados)
 for(const [p,x] of g.s.seats.entries()){
  const sums=[x.dice[0]+x.dice[1],x.fake,x.other]
  assert.equal(new Set(sums).size,3)
  assert(sums.every(n=>n>=2&&n<=12))
  dados.act(g,p,'say2',2)
  dados.act(g,p,'say2',0)
  assert.equal(x.claim,x.other)
  assert.equal(dados.publicState(g,x.target).seats[p].other,undefined)
 }
 next(g,dados)
 assert(g.s.record.every(s=>!s))
 next(g,dados)
 assert(g.s.record.every(s=>s==='F'))
}
function cards(){
 const g=init(51)
 const deck=Array.from({length:30},(_,i)=>i+1)
 g.s.drawn=[1];g.s.bag=deck.slice(1).reverse()
 for(const x of g.s.seats)x.card=deck.slice(0,12)
 next(g,bingo)
 for(let n=2;n<4;n++){
  bingo.act(g,0,'ok',String(n))
  next(g,bingo)
 }
 assert.deepEqual(g.s.seats[0].auto,[1])
 assert.equal(g.scores[0],5)
 return g
}
const port=process.env.PORT||3311
async function reconnect(id){
 const sockets=[]
 function connect(first){
  const ws=new (require('ws'))('ws://127.0.0.1:'+port+'/ws')
  sockets.push(ws)
  const state={}
  const send=data=>ws.send(JSON.stringify(data))
  ws.on('open',()=>send(first))
  ws.on('message',raw=>Object.assign(state,JSON.parse(raw)))
  const until=async predicate=>{
   for(let i=0;i<200;i++){
    assert(!state.error,state.error)
    if(predicate(state))return state
    await new Promise(resolve=>setTimeout(resolve,50))
   }
   throw Error('Sin respuesta para '+id+' en '+state.phase)
  }
  return {ws,send,until,state}
 }
 try{
  const a=connect({type:'create',id,name:'Sol'})
  const {code,key}=await a.until(m=>m.key)
  const b=connect({type:'join',code,name:'Luna'})
  await b.until(m=>m.ready)
  a.send({type:'start'})
  const active=m=>m.phase==='play'&&(id!==52||m.g.s.phase==='claim')
  await a.until(active);await b.until(active)
  if(id===50)a.send({type:'act',a:'pick1',v:'3'})
  if(id===52)a.send({type:'act',a:'say2',v:'2'})
  const seat=m=>m.g.s.seats[0]
  const accepted=m=>id===50?seat(m).pick===3:id===52?seat(m).claim===seat(m).other:seat(m).card.length===12
  await a.until(accepted)
  const snapshot=seat(a.state)
  a.ws.close()
  await new Promise(resolve=>setTimeout(resolve,3000))
  const again=connect({type:'join',code,key})
  const restored=await again.until(active)
  assert.equal(restored.p,0)
  assert(accepted(restored))
  for(const field of ['card','dice','pick','other']){
   assert.deepEqual(seat(restored)[field],snapshot[field])
   assert(!(field in seat(b.state)))
  }
  console.log(id,'reconexión OK')
 }finally{for(const socket of sockets)socket.close()}
}
async function run(){
 await Promise.all([50,51,52].map(reconnect))
 const browser=await chromium.launch({channel:'chrome'})
 console.log(browser.version())
 try{
 for(const [width,height] of [[320,568],[390,844],[740,360],[1366,768]]){
  const tv=width>800,p=tv?-1:0,reduce=width===320
  const page=await browser.newPage({viewport:{width,height},isMobile:!tv,hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{window.WebSocket=class{
   constructor(){window.mock=this;this.readyState=1}
   send(s){this.sent=JSON.parse(s)}
  }})
  await page.goto('http://127.0.0.1:'+(process.env.PORT||3311)+'/sala?id=50')
  await page.waitForFunction(()=>window.mock)
  let checks=0,maxBottom=0
  async function paint(g,mod){
   const {names,id}=g
   const frame={phase:'play',code:'TEST',id,p,admin:true,tv,players:names.map((name,avatar)=>({name,avatar,online:true})),g:{...g,s:mod.publicState(g,p)}}
   const m=await page.evaluate(frame=>{
    mock.onmessage({data:JSON.stringify(frame)})
    const errors=[]
    const buttons=[...document.querySelectorAll('.game button[data-a]')]
    let bottom=0
    for(const b of buttons){
     const r=b.getBoundingClientRect()
     bottom=Math.max(bottom,r.bottom)
     if(Math.min(r.width,r.height)<44||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<0)errors.push([b.textContent,r.toJSON()])
    }
    if(document.documentElement.scrollWidth>innerWidth)errors.push('overflow')
    if(frame.p<0&&buttons.length)errors.push('TV')
    return {errors,bottom,count:buttons.length}
   },frame)
   assert.deepEqual(m.errors,[],width+' '+id+' '+g.s.phase+' '+JSON.stringify(m.errors))
   checks+=m.count;maxBottom=Math.max(maxBottom,m.bottom)
  }
  async function tap(g,mod,a,v){
   if(!tv){
    await page.locator('.game [data-a="'+a+'"][data-v="'+v+'"]').tap()
    assert.deepEqual(await page.evaluate(()=>mock.sent),{type:'act',a,v:String(v)})
   }
   mod.act(g,0,a,String(v));await paint(g,mod)
  }
  const d=init(50)
  await paint(d,derbi)
  await tap(d,derbi,'pick1',2)
  await tap(d,derbi,'stake1',3)
  await tap(d,derbi,'lock1',0)
  next(d,derbi);await paint(d,derbi)
  await tap(d,derbi,'ticket2',1)
  // El mismo caballo pasa por los cuatro puestos sin cambiar de billete.
  for(let place=1;place<=4;place++){
   const order=[0,1,3]
   order.splice(place-1,0,2)
   const distance=[0,1,2,3].map(i=>100-10*order.indexOf(i))
   await paint({...d,s:{...d.s,order,distance}},derbi)
   if(tv)assert.match(await page.locator('.db-info').textContent(),/Top 2 .*10 m/)
   else assert.deepEqual(await page.locator('.db-now').allTextContents(),[
    place===1?'Si acaba así +9 ◆':'Si acaba así -3 ◆',place<=2?'Si acaba así +3 ◆':'Si acaba así -3 ◆'
   ])
  }
  if(!tv)assert(await page.locator('.db-now').evaluateAll(nodes=>nodes.every(n=>
   getComputedStyle(n).color===getComputedStyle(n.parentElement).color&&n.scrollWidth<=n.clientWidth)))
  await page.evaluate(()=>window.mount=document.querySelector('.db-horse'))
  for(let i=0;i<8;i++){d.t+=.1;derbi.tick(d);await paint(d,derbi);await page.waitForTimeout(80)}
  assert(await page.evaluate(()=>mount===document.querySelector('.db-horse')))
  assert.equal(await page.locator('.db-leg').first().evaluate(e=>!!e.getAnimations().length),!reduce)
  next(d,derbi);await paint(d,derbi)
  derbi.act(d,0,'ticket2',0)
  assert(d.s.seats[0].pair)
  next(d,derbi);await paint(d,derbi)
  assert.equal(d.s.atClose.length,4)
  const b=cards()
  await paint(b,bingo)
  assert.equal(await page.locator('.bg-turn').evaluate(e=>!!e.getAnimations().length),!reduce)
  await tap(b,bingo,'ok',4)
  if(!tv){
   assert.equal(await page.locator('.bg-due').count(),4)
   assert.equal(await page.locator('.bg-auto').count(),1)
  }
  const pending=structuredClone(b)
  next(pending,bingo)
  await paint(pending,bingo)
  if(!tv){
   assert.match(await page.locator('.bg-call').textContent(),/Toca el 5 .*Fila 1 lista/)
   assert(await page.locator('[data-v="5"][data-a="ok"]').isEnabled())
   assert(await page.locator('[data-v="0"][data-a="raise"]').isEnabled())
  }
  await paint(b,bingo)
  await tap(b,bingo,'raise',0)
  assert.equal(b.scores[0],14)
  while(b.s.phase==='play')next(b,bingo)
  await paint(b,bingo)
  await tap(b,bingo,'ok',12)
  assert.equal(await page.locator('.bg-ready').count(),1)
  if(tv)assert.match(await page.locator('.bg-call').textContent(),/Participante 1, ¡canta bingo!/)
  await tap(b,bingo,'raise','bingo')
  assert.equal(await page.locator('.bg-ready').count(),0)
  next(b,bingo);await paint(b,bingo)
  const f=init(52)
  await paint(f,dados)
  next(f,dados);await paint(f,dados)
  await tap(f,dados,'say2',2)
  next(f,dados);await paint(f,dados)
  // El asiento 12 juzga al 1 en la primera ronda. La TV debe ceder el foco al votar.
  if(tv)assert.match(await page.locator('.df-play h2').textContent(),/Participante 1 dice/)
  else assert.match(await page.locator('.df-cue').textContent(),/Puedes defender/)
  dados.act(f,11,'vote3',1)
  await paint(f,dados)
  if(tv)assert.match(await page.locator('.df-play h2').textContent(),/Participante 2 dice/)
  else assert.match(await page.locator('.df-cue').textContent(),/Participante 12 ya votó/)
  assert.equal(dados.publicState(f,p).seats[11].vote,undefined)
  await tap(f,dados,'stake3',3)
  await tap(f,dados,'vote3',0)
  next(f,dados);await paint(f,dados)
  assert.deepEqual(errors,[])
  console.log({width,checks,maxBottom})
  await page.close()
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

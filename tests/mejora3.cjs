// PORT=3230 node tests/mejora3.cjs, con server.cjs en el mismo puerto.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../accion.js')
const {init,act,tick,bot,view}=globalThis.accion
function match(n){
 const g={id:3,t:0,names:Array.from({length:n},(_,i)=>'Bot '+i),scores:Array(n).fill(0),done:false}
 init(g)
 return g
}
function advance(g,frames){
 for(let f=0;f<frames&&!g.done;f++){g.t+=.05;tick(g)}
}
function drills(){
 const g=match(2)
 g.t=2
 const s=g.s
 s.rules[0]=s.rule=0
 s.ball.owner=0
 Object.assign(s.pawns[0],{x:600,y:180})
 act(g,0,'stick','0')
 act(g,0,'kick','3')
 advance(g,4)
 assert.ok(s.pawns[0].x>630)
 assert.equal(s.ball.owner,0)
 act(g,0,'kick','3')
 assert.equal(s.stats[0].dribbles,1,'Recarga del regate')
 act(g,0,'kick','1')
 advance(g,14)
 assert.deepEqual(g.scores,[2,0])
 assert.equal(s.stats[0].shots,1)
 assert.equal(s.stats[0].goals,1)
 assert.doesNotMatch(view(g,-1),/NaN|undefined|Infinity/)
}
function teamwork(){
 const g=match(4),s=g.s
 g.t=2
 s.rules[0]=s.rule=2
 s.ball.owner=0
 Object.assign(s.pawns[0],{x:420,y:180})
 Object.assign(s.pawns[2],{x:610,y:180})
 act(g,0,'kick','0')
 for(let f=0;f<18&&s.ball.owner<0;f++){
  act(g,2,'kick','2')
  advance(g,1)
  if(s.stats[2].shots)break
 }
 assert.equal(s.stats[0].passes,1)
 assert.equal(s.stats[2].shots,1,'Remate antes de recibir')
 advance(g,15)
 assert.deepEqual(g.scores,[2,0,2,0])
 assert.equal(s.stats[0].assists,1)
 assert.equal(s.ball.owner%2,1,'Saca el equipo que recibió el gol')
}
function longShots(){
 for(const save of [true,false]){
  const g=match(2),s=g.s
  g.t=2
  s.rules[0]=s.rule=1
  s.ball.owner=0
  Object.assign(s.pawns[0],{x:375,y:180,power:g.t+.7})
  Object.assign(s.pawns[1],{x:704,y:save?145:278})
  act(g,0,'kick','1')
  advance(g,21)
  assert.equal(s.stats[1].saves,save?1:0)
  assert.deepEqual(g.scores,[save?0:2,0])
 }
}
function tournaments(){
 let seed=341
 const random=Math.random
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 try{
  for(const n of [2,4,6,8]){
   let results=[],rules=new Set()
   for(let round=0;round<6;round++){
    const g=match(n)
    for(let f=1;f<=g.limit*20&&!g.done;f++){
     g.t=f/20
     if(f%8===0)g.names.forEach((_,i)=>bot(g,i))
     tick(g)
     rules.add(g.s.rule)
     for(const m of [...g.s.pawns,g.s.ball]){
      assert.ok(m.x>=0&&m.x<=800&&m.y>=0&&m.y<=360)
     }
     if(f%333===0)assert.doesNotMatch(view(g,round%n),/NaN|undefined|Infinity/)
    }
    g.scores.forEach((v,i)=>assert.equal(v,g.scores[i%2]))
    results.push(g.scores.slice(0,2))
   }
   console.log(n+' jugadores',results.map(r=>r.join('-')).join(' '),'reglas',...rules)
   assert.ok(results.some(([a,b])=>a+b>0))
   assert.ok(rules.size>=2)
  }
 }finally{Math.random=random}
}
async function layout(page){
 const issues=await page.evaluate(()=>{
  const issues=[]
  if(document.documentElement.scrollWidth>innerWidth+1)issues.push('Ancho')
  for(const el of document.querySelectorAll('.ac-wrap button,#joystick,.ac-wrap .board')){
   const r=el.getBoundingClientRect()
   if(r.width<44||r.height<44||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)
    issues.push([el.textContent,r.toJSON(),el.scrollWidth-el.clientWidth])
  }
  return issues
 })
 assert.deepEqual(issues,[],JSON.stringify([page.viewportSize(),issues]))
}
async function chrome(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)})
 const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?'
 try{
  const tv=await browser.newPage({viewport:{width:1366,height:768}})
  const pad=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  const errors=[],sent=[],frames=[]
  for(const p of [pad,tv]){
   p.setDefaultTimeout(7500)
   p.on('pageerror',e=>errors.push(e.message))
  }
  pad.on('websocket',ws=>{
   ws.on('framesent',e=>{const m=JSON.parse(e.payload);if(m.type==='act')sent.push(m)})
   ws.on('framereceived',e=>{const m=JSON.parse(e.payload);if(m.phase==='play')frames.push(m.g)})
  })
  await tv.goto(base+'id=3')
  await tv.click('#tv')
  await pad.goto(base+'code='+await tv.locator('.invite strong').innerText())
  await pad.fill('#name','Sofá')
  await pad.tap('form button[type=submit]')
  await pad.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.click('.start:enabled')
  await pad.waitForSelector('#joystick')
  await layout(tv)
  await layout(pad)
  await pad.tap('#toggle-screen')
  await pad.waitForSelector('.board')
  await layout(pad)
  await pad.tap('#swap-stick')
  await pad.waitForSelector('.dual.reverse')
  for(const [width,height] of [[390,844],[640,320],[844,390]]){
   await pad.setViewportSize({width,height})
   await pad.waitForTimeout(140)
   await layout(pad)
  }
  const session=await pad.context().newCDPSession(pad)
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const point=async(selector,id)=>{
   const r=await pad.locator(selector).boundingBox()
   return {id,x:r.x+r.width*(id===1?.79:.5),y:r.y+r.height*.5}
  }
  const joy=await point('#joystick',1),dribble=await point('[data-a=kick][data-v="3"]',2)
  await touch('touchStart',joy)
  await pad.waitForTimeout(180)
  await touch('touchStart',joy,dribble)
  await pad.waitForTimeout(230)
  await touch('touchEnd')
  await pad.waitForTimeout(320)
  assert.ok(sent.filter(m=>m.a==='stick').length>=2)
  assert.equal(sent.filter(m=>m.a==='kick'&&m.v==='3').length,1)
  assert.equal(sent.at(-1).v,'360')
  assert.ok(frames.at(-1).s.pawns[0].x>frames[0].s.pawns[0].x)
  assert.ok(frames.at(-1).s.pawns[1].x!==frames[0].s.pawns[1].x)
  assert.deepEqual(errors,[])
  console.log('TV y mando · móvil vertical y horizontal · multitáctil con bot · OK')
 }finally{await browser.close()}
}
;(async()=>{drills();teamwork();longShots();tournaments();await chrome()})()

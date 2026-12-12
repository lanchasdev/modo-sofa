// Con el servidor ya iniciado: PORT=3230 node tests/mejora9.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../accion.js')
const {init,act,bot,tick,view}=globalThis.accion

function rescue(){
 const g={id:27,names:['A','B'],scores:[0,0],t:0,done:false}
 init(g)
 for(let frame=1;frame<=60&&!g.s.boost;frame++){
  g.t=frame/20
  act(g,g.s.rescue?1:0,'lift','0')
  tick(g)
 }
 assert.ok(g.s.boost>g.t&&g.s.crashes===0,'Fallo al salvar el flan')
 console.log('Rescate con turbo en '+g.t+' s')
}
function race(n,accident){
 const g={id:27,names:Array(n).fill('Bot'),scores:Array(n).fill(0),bots:Array(n).fill(true),t:0,done:false}
 init(g)
 const kinds=new Set()
 let crash=0,forcing=false
 for(let frame=1;frame<=20*g.limit&&!g.done;frame++){
  g.t=frame/20
  if(accident&&!crash&&g.s.walk>=24)forcing=true
  if(forcing){
   if(frame%2===0)for(let p=0;p<n;p+=2)act(g,p,'lift','0')
  }else if(frame%8===0)g.names.forEach((_,p)=>bot(g,p))
  tick(g)
  if(g.s.hit>=0)kinds.add(g.s.kind)
  if(forcing&&g.s.rest>g.t){
   crash=g.t
   forcing=false
   assert.ok(g.s.walk>=20,'Se perdió el primer punto de control')
  }
  assert.ok(Number.isFinite(g.s.tilt)&&Number.isFinite(g.s.walk))
  if(frame%10===0)assert.doesNotMatch(view(g,-1),/NaN|undefined|Infinity/)
 }
 if(accident)assert.ok(crash,'No hubo caída')
 else assert.equal(kinds.size,4,'Faltan obstáculos')
 assert.ok(g.done&&g.s.walk>=100,'Los bots no llegaron a la meta con '+n+' jugadores')
 assert.deepEqual(g.scores,Array(n).fill(100))
 console.log(n+' bots en '+g.t+' s'+(crash?' · caída a los '+crash+' s':''))
}
async function layout(page){
 const issues=await page.evaluate(()=>{
  const problems=[]
  if(document.documentElement.scrollWidth>innerWidth+1)problems.push('ancho')
  for(const el of document.querySelectorAll('.ac-wrap button,.ac-wrap .board')){
   const r=el.getBoundingClientRect()
   if(r.width<44||r.height<44||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)
    problems.push([el.tagName,r.toJSON()])
  }
  return problems
 })
 assert.deepEqual(issues,[])
}
async function browserTest(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)})
 const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?'
 try{
  const tv=await browser.newPage({viewport:{width:1366,height:768}})
  const pad=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  const errors=[],frames=[]
  for(const page of [tv,pad]){
   page.setDefaultTimeout(9000)
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  }
  tv.on('websocket',ws=>ws.on('framereceived',({payload})=>{
   const msg=JSON.parse(payload)
   if(msg.phase==='play')frames.push(msg.g)
  }))
  await tv.goto(base+'id=27')
  await tv.click('#tv')
  await pad.goto(base+'code='+await tv.locator('.invite strong').innerText())
  await pad.fill('#name','Azul')
  await pad.tap('form button[type=submit]')
  await pad.waitForSelector('.people .me')
  await tv.click('#bot')
  await tv.click('.start:enabled')
  await tv.waitForSelector('.tv .ac-wrap .board')
  const lift=pad.locator('button[data-a=lift]')
  await lift.waitFor()
  await layout(tv)
  const shots=process.env.SHOTS
  if(shots)await tv.screenshot({path:shots+'/tv27.png'})
  await layout(pad)
  await lift.tap()
  await tv.waitForTimeout(330)
  assert.ok(frames.some(g=>g.s.pressed[0]>g.t),'No se recibió el toque')
  await pad.tap('#tilt')
  await pad.waitForSelector('#center')
  const start=frames.length
  await pad.evaluate(()=>{
   for(const gamma of [0,30,30])window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:0,gamma}))
  })
  await tv.waitForTimeout(620)
  assert.ok(frames.slice(start).some(g=>g.s.pressed[0]>g.t),'No se recibió la inclinación')
  await pad.tap('#tilt')
  await pad.tap('#toggle-screen')
  await pad.waitForSelector('.phone .board')
  await layout(pad)
  if(shots)await pad.screenshot({path:shots+'/pad27.png'})
  await pad.setViewportSize({width:640,height:320})
  await pad.waitForTimeout(180)
  await layout(pad)
  if(shots)await pad.screenshot({path:shots+'/wide27.png'})
  await tv.waitForTimeout(3800)
  if(shots)await tv.screenshot({path:shots+'/play27.png'})
  assert.ok(frames.some(g=>g.s.bots[1]>0&&g.s.walk>0&&g.s.hit>=0),'No se detectó el primer obstáculo')
  assert.ok(new Set(frames.map(g=>g.s.tilt)).size>10)
  assert.deepEqual(errors,[])
  console.log('Chrome · TV y bot, mando táctil, inclinación simulada, vertical y horizontal · '+frames.length+' estados')
 }finally{await browser.close()}
}
rescue()
for(let n=2;n<=6;n++)race(n,n===2||n===6)
browserTest().catch(e=>{console.error(e);process.exitCode=1})

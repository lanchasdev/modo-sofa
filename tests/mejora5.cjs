// PORT=3230 node server.cjs y en otra terminal PORT=3230 node tests/mejora5.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../fiesta.js')
{
 const g={id:34,t:0,names:['A','B'],scores:[0,0]}
 fiesta.init(g)
 const at=t=>{g.t=t;fiesta.tick(g)}
 const s=g.s,[a,b]=s.riders
 fiesta.act(g,0,'aisle','2')
 fiesta.act(g,1,'brake','1')
 at(.05)
 assert(a.bump&&b.bump&&a.kick<0&&b.kick===0)
 for(let f=2;f<=20;f++)at(f/20)
 assert.equal(a.x,2)
 g.scores=[7,10]
 at(3)
 assert(a.coupon&&!b.coupon&&s.crate>=0)
 a.x=a.to=b.x=b.to=s.crate
 at(4.2)
 fiesta.act(g,1,'brake','1')
 at(4.3)
 assert(s.broken&&a.loot&&!b.loot)
 assert.deepEqual(g.scores,[8,10])
 a.x=a.to=b.x=b.to=s.target
 at(5.35)
 assert.deepEqual(g.scores,[10,11])
 at(9)
 const next=s.swap
 assert(next>=0&&next!==s.target)
 at(9.95)
 assert.equal(s.target,next)
 console.log('Choque, freno, cambio de pasillo, cupón, caja y susto OK')
}
for(const n of [2,6]){
 const g={id:34,t:0,names:Array.from({length:n},(_,i)=>'Carro '+(i+1)),scores:Array(n).fill(0),bots:Array(n).fill(true)}
 fiesta.init(g)
 for(let f=1;f<=20*g.limit&&!g.done;f++){
  g.t=f/20
  if(f%8===0)g.names.forEach((_,i)=>fiesta.bot(g,i))
  fiesta.tick(g)
  if(f%5===0){
   for(const p of [-1,0]){
    const html=fiesta.view(JSON.parse(JSON.stringify({...g,s:fiesta.publicState(g,p)})),p)
    assert(!/NaN|Infinity|undefined/.test(html),g.t+' s')
    assert.equal(html.includes('data-a='),p===0)
   }
  }
 }
 assert(g.done&&g.scores.every(Number.isFinite))
 console.log(n+' bots',g.t+' s',g.scores)
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true})
  const session=await p.context().newCDPSession(p)
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const sent=[],errors=[]
  let latest
  p.on('websocket',s=>{
   s.on('framesent',e=>{const m=JSON.parse(e.payload);if(m.type==='act')sent.push(m)})
   s.on('framereceived',e=>{const m=JSON.parse(e.payload);if(m.phase==='play')latest=m})
  })
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('attribute'))errors.push(m.text())})
  await p.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=34')
  await p.fill('#name','Sofá')
  await p.tap('form button[type=submit]')
  await p.tap('#fill')
  await p.tap('.start:enabled')
  await p.waitForSelector('#joystick')
  assert(latest.g.bots.some(Boolean))
  const point=async(selector,id)=>{
   const r=await p.locator(selector).boundingBox()
   assert(r.width>=44&&r.height>=44&&r.y+r.height<=p.viewportSize().height+1,JSON.stringify(r))
   return {x:r.x+r.width*(id===1?.78:.5),y:r.y+r.height*.5,id}
  }
  const joy=await point('#joystick',1),brake=await point('[data-a="brake"]',2)
  await touch('touchStart',joy)
  await p.waitForTimeout(140)
  await touch('touchStart',joy,brake)
  await p.waitForTimeout(620)
  await touch('touchCancel')
  await p.waitForTimeout(180)
  assert(sent.filter(m=>m.a==='aisle'&&+m.v===2).length>=2)
  assert(sent.filter(m=>m.a==='brake').length>=3)
  const count=sent.length
  await p.waitForTimeout(300)
  assert.equal(sent.length,count)
  await p.setViewportSize({width:360,height:680})
  await p.waitForTimeout(200)
  await point('#joystick',1)
  await point('[data-a="brake"]',2)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const round=latest.g.s.round
  await p.waitForTimeout(3800)
  assert(latest.g.s.round>round)
  await p.tap('#toggle-screen')
  await p.waitForSelector('svg.board',{state:'detached'})
  await point('#joystick',1)
  await point('[data-a="brake"]',2)
  assert.deepEqual(errors.slice(0,3),[])
  console.log('Chrome · sala con bots, palanca + freno, cancelación, cambio de ronda y solo mando OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

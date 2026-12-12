// Arrancar antes PORT=3230 node server.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../fiesta.js')

function race(n,held){
 const bots=Array.from({length:n},(_,i)=>!held||i>0)
 const g={id:31,names:bots.map((_,i)=>'Piloto '+i),bots,t:0,scores:Array(n).fill(0)}
 fiesta.init(g)
 for(let f=1;!g.done&&f<=20*g.limit;f++){
  g.t=f/20
  if(held&&f%2===0)fiesta.act(g,0,'gas','1')
  if(f%8===0)bots.forEach((bot,p)=>{if(bot)fiesta.bot(g,p)})
  fiesta.tick(g)
  assert(g.s.racers.every(r=>Number.isFinite(r.d)&&Number.isFinite(r.v)))
  if(f%80===0||g.done)for(const p of [-1,0,n-1]){
   const html=fiesta.view(JSON.parse(JSON.stringify({...g,s:fiesta.publicState(g,p)})),p)
   const invalid=html.match(/.{0,50}(NaN|undefined|Infinity).{0,50}/)
   assert(!invalid,[n,p,g.t,invalid?.[0]].join(' '))
   if(p<0)assert(!html.includes('data-a='))
  }
 }
 assert(g.done&&g.scores.every(Number.isFinite))
 const finish=g.s.racers.map(r=>r.finished||Infinity)
 const first=finish.indexOf(Math.min(...finish))
 assert(Number.isFinite(finish[first]),'Sin llegadas')
 assert.equal(g.scores[first],Math.max(...g.scores))
 if(held)assert(g.scores[0]<Math.max(...g.scores),'Acelerar sin soltar ha ganado')
 console.log(n,held?'gas fijo':'bots',g.t,g.scores)
}

async function live(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:360,height:680},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('attribute'))errors.push(m.text())})
  await page.addInitScript(()=>{
   window.gasEvents=0
   const send=WebSocket.prototype.send
   WebSocket.prototype.send=function(data){
    if(JSON.parse(data).a==='gas')window.gasEvents++
    return send.call(this,data)
   }
  })
  await page.goto('http://localhost:'+(process.env.PORT||3230)+'/sala?id=31')
  await page.fill('#name','Alberto')
  await page.tap('form button[type=submit]')
  await page.tap('#fill')
  await page.tap('.start')
  const gas=page.locator('[data-a="gas"]')
  await gas.waitFor({timeout:15000})
  const old=await page.locator('.board').innerHTML()
  const b=await gas.boundingBox(),cdp=await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
  await page.waitForFunction(()=>gasEvents>=4,null,{timeout:2500})
  const nitro=page.locator('[data-a="nitro"]'),nb=await nitro.boundingBox()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
   {x:b.x+b.width/2,y:b.y+b.height/2,id:0},{x:nb.x+nb.width/2,y:nb.y+nb.height/2,id:1}
  ]})
  await page.waitForSelector('[data-a="nitro"]:disabled',{timeout:1000})
  assert(await gas.evaluate(el=>el.classList.contains('pressed')))
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  assert.notEqual(await page.locator('.board').innerHTML(),old)
  await page.tap('#tilt')
  await page.waitForSelector('#tilt[aria-pressed="true"]',{timeout:1500})
  await page.evaluate(()=>{
   window.beforeTilt=gasEvents
   for(const beta of [0,-35,-35])dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta,gamma:0}))
  })
  await page.waitForFunction(()=>gasEvents>beforeTilt,null,{timeout:1800})
  await page.tap('#tilt')
  for(const [width,height] of [[360,680],[812,375]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(300)
   const result=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    clipped:[...document.querySelectorAll('.pad button')].filter(el=>{
     const r=el.getBoundingClientRect()
     return r.width<44||r.height<44||r.bottom>innerHeight+1||r.right>innerWidth+1
    }).map(el=>el.textContent)
   }))
   assert.deepEqual(result,{overflow:0,clipped:[]},String(width)+' px '+JSON.stringify(result))
  }
  await page.tap('#toggle-screen')
  await page.locator('svg.board').waitFor({state:'detached',timeout:2000})
  assert(await gas.isVisible())
  assert.deepEqual(errors.slice(0,3),[])
  console.log('Chrome · táctil, inclinación simulada, vertical, horizontal y solo mando')
 }finally{await browser.close()}
}
for(const n of [2,6])for(const held of [true,false])race(n,held)
live().catch(e=>{console.error(e);process.exitCode=1})

function mechanics(){
 const g={id:31,names:['A','B'],t:10,scores:[0,0]}
 fiesta.init(g)
 assert.deepEqual([...g.s.days].sort(),[0,1,2])
 g.s.training=false
 g.s.days=[1,0,2]
 const [a,b]=g.s.racers,half=390+126*Math.PI
 a.d=10;b.d=50
 fiesta.act(g,0,'gas',1)
 fiesta.tick(g)
 assert(a.draft)
 fiesta.act(g,0,'nitro',1)
 assert(!a.charge&&a.v>160)
 a.d=half-1;b.d=half+200
 fiesta.tick(g)
 assert(a.charge&&a.rescue>g.t)
 a.d=half+400
 fiesta.act(g,0,'grip',1)
 fiesta.tick(g)
 assert(a.shield>g.t&&!a.charge&&a.red===0)
 a.d=b.d=half*6-2
 a.shield=a.boost=0
 a.v=60;b.v=80;b.grip=40
 fiesta.tick(g)
 assert.equal(b.finished,Math.round((9.95+2/77.6)*1000)/1000)
 assert(b.finished<a.finished&&g.scores[1]>g.scores[0])
 console.log('Rebufo, nitro, remontada, agarre y foto en el mismo fotograma')
}
mechanics()

// PORT=3309 node server.cjs y, en otra terminal, node tests/estudio-ruleta.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../casino.js')
const {view,publicState,act,init,tick,bets,wheel}=ruleta
const names=['Luna','Ana','Paco','Mar']
function setup(){
 const g={id:46,t:0,names,scores:names.map(()=>0)}
 init(g)
 return g
}
const screen=g=>view({...g,s:publicState(g,0)},0)
const g=setup(),seen=[]
for(let t=0;t<7;t++){
 act(g,0,'type1',t)
 seen.push(...Array.from(screen(g).matchAll(/data-a="put1" data-v="([^"]+)"/g),m=>m[1]))
}
assert.deepEqual(seen.sort(),[...bets.keys()].sort())
assert.equal(seen.length,157)
for(const [i,number] of wheel.entries()){
 const svg=rueda({s:{phase:'result',number}})
 const [,x,y]=svg.match(/class="reu-ball" transform="translate\(([^ ]+) ([^)]+)\)/)
 const a=i*2*Math.PI/37
 assert(Math.hypot(+x-238*Math.sin(a),+y+238*Math.cos(a))<.001)
}
console.log('157 destinos únicos y 37 posiciones finales correctas')
async function test(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack||e.message))
 page.setDefaultTimeout(5000)
 // La sala real recibe instantáneas controladas para probar hasta el último botón sin reloj.
 await page.addInitScript(()=>{window.WebSocket=class{
  constructor(){window.mock=this;this.readyState=1}
  send(data){const m=JSON.parse(data);if(m.type==='act')window.actions.push(m)}
 };window.actions=[]})
 await page.goto('http://127.0.0.1:'+(process.env.PORT||3309)+'/sala?id=46')
 await page.waitForFunction(()=>window.mock)
 const game=setup()
 async function render(){
  const data=JSON.stringify({phase:'play',code:'TEST',id:46,p:0,admin:true,tv:true,players:names.map((name,avatar)=>({name,avatar,online:true})),g:{...game,s:publicState(game,0)}})
  await page.evaluate(data=>mock.onmessage({data}),data)
 }
 async function tap(a,v){
  const button=page.locator('[data-a="'+a+'1"]'+(v==null?'':'[data-v="'+v+'"]'))
  await button.tap()
  const actions=await page.evaluate(()=>window.actions.splice(0))
  assert.equal(actions.length,1)
  assert.equal(actions[0].a,a+'1')
  if(v!=null)assert.equal(actions[0].v,String(v))
  act(game,0,actions[0].a,actions[0].v)
  await render()
 }
 async function check(simple){
  const bad=await page.evaluate(simple=>{
   const bad=[]
   if(scrollY||document.documentElement.scrollWidth>innerWidth)bad.push('documento')
   const grid=document.querySelector('.rl-scroll').getBoundingClientRect()
   for(const e of document.querySelectorAll('.rl-console button')){
    const r=e.getBoundingClientRect()
    if(Math.min(r.width,r.height)<44||r.left<0||r.right>innerWidth||
      ((!e.closest('.rl-scroll')||simple&&e.closest('.rl-t0,.rl-t6'))&&
      (r.top<0||r.bottom>innerHeight||e.closest('.rl-scroll')&&r.bottom>grid.bottom+.5)))
     bad.push([e.textContent,r.width,r.height,r.bottom,grid.bottom])
   }
   return bad
  },simple)
  assert.deepEqual(bad,[],width+' × '+height+' '+JSON.stringify(bad))
 }
 await render();await check(true)
 await tap('chip',5);await tap('put','red')
 assert.match(await page.innerText('.rl-deck'),/45 fichas/)
 assert(await page.isDisabled('[data-a=lock1]'))
 await tap('undo');await tap('chip',50)
 await tap('put','black');await check(true)
 await tap('clear')
 await tap('type',6);await check(true)
 assert.match(await page.innerText('.rl-pays'),/×3/)
 assert.equal(await page.locator('.rl-t6 button').count(),6)
 assert.equal(await page.locator('.rl-t6 button span').last().innerText(),'3 · 6 · 9 … 36')
 await tap('put','d0');await tap('put','c2');await check(true)
 assert.deepEqual(game.s.seats[0].bets.map(b=>b.key),['d0','c2'])
 await tap('type',0);await check(true)
 await tap('undo');await tap('type',6)
 assert.equal(await page.innerText('.rl-t6 i'),'50')
 await tap('undo')
 for(const t of [5,1,2,3,4]){
  await tap('type',t);await check(false)
  const key=await page.locator('.rl-inside button').last().getAttribute('data-v')
  await tap('put',key)
  assert.equal(game.s.seats[0].bets.at(-1).key,key)
  await check(false);await tap('undo')
 }
 await tap('type',0);await check(true)
 await tap('put','red');await tap('lock')
 assert(game.s.seats[0].locked)
 await page.evaluate(()=>window.svg=document.querySelector('.rueda-eu'))
 game.t=30;tick(game);game.s.number=0;await render()
 assert.equal(await page.textContent('.reu-prize text'),'')
 game.t=35;tick(game);await render()
 assert.equal(await page.textContent('.reu-prize text'),'0')
 assert(await page.evaluate(()=>window.svg===document.querySelector('.rueda-eu')))
 game.t=41;tick(game);await render()
 await check(true)
 if(width===390){
  await page.emulateMedia({reducedMotion:'no-preference'})
  game.t=game.s.end;tick(game);game.s.number=17;await render()
  const stats=await page.evaluate(async()=>{
   const ball=document.querySelector('.reu-ball'),trail=document.querySelector('.reu-trail')
   const times=[],positions=new Set()
   let peak=0
   await new Promise(resolve=>{
    function sample(now){
     times.push(now);positions.add(ball.getAttribute('transform'))
     peak=Math.max(peak,+trail.getAttribute('opacity'))
     if(now-times[0]<5100)requestAnimationFrame(sample)
     else resolve()
    }
    requestAnimationFrame(sample)
   })
   const intervals=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
   return {frames:times.length,positions:positions.size,peak,p95:intervals[Math.floor(intervals.length*.95)]}
  })
  assert(stats.positions>2&&stats.peak>0)
  assert.equal(await page.textContent('.reu-prize text'),'17')
  assert.equal(await page.getAttribute('.reu-trail','opacity'),'0')
  console.log('Muestreo de animación',stats)
 }
 assert.deepEqual(errors,[])
 console.log(width+' × '+height+' · siete familias, edición, cierre, cero, SVG estable y segundo giro')
 await page.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 console.log('Chrome',b.version())
 try{
  for(const size of [[320,568],[390,844],[740,360],[568,320]])await test(b,...size)
 }finally{await b.close()}
})()

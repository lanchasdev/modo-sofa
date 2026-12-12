const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const games=require('../games.json')
require('../puzles.js')
const {init,act,tick,publicState,view}=puzles
let seed=9126
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function start(id,n){
 const names=Array.from({length:n},(_,i)=>'Luna'+i)
 const g={id,t:0,names,scores:names.map(()=>0),bots:names.map(()=>false)}
 init(g)
 return g
}
function send(g,p,a,v=0){act(g,p,a+g.s.seq,String(v))}
function samples(){
 const list=[]
 games.forEach(([kind,,players],id)=>{
  if(kind!==2)return
  for(const n of new Set([4,Number(players.split('–')[1])])){
   const g=start(id,n)
   const capture=()=>list.push({phase:'play',code:'TEST',id,p:0,admin:true,tv:true,analog:true,players:g.names.map((name,avatar)=>({name,avatar,online:true})),g:{...g,s:structuredClone(publicState(g,0))}})
   if(id===30&&n===4){for(let j=0;j<20&&g.s.d.shapes[0]===1;j++)init(g)}
   if(id===7){g.t=8;tick(g)}
   capture()
   function choose(){
    g.s.pr.forEach((q,i)=>{
     if(q.options)send(g,i,'pick',q.options.findIndex(x=>x!=null))
     if(q.more)send(g,i,'extra')
    })
    capture()
   }
   choose()
   if(id===2){g.s.pr[0].pick=(g.s.hidden.answer+1)%4;g.t=g.s.until;tick(g);capture();choose()}
   if(id===16||id===26){
    g.names.forEach((_,i)=>send(g,i,'ok'))
    tick(g)
    if(id===16){send(g,1,'pick',0);send(g,1,'ask',0)}
    capture()
    choose()
   }
  }
 })
 return list
}
function mechanics(){
 const screen=(g,p=-1)=>view({...g,s:publicState(g,p)},p)
 let g=start(2,4)
 send(g,0,'signal',2)
 assert.equal(g.s.pr[0].pick,-1)
 assert.equal(g.s.ready[0],false)
 assert.match(screen(g),/⚑1/)
 send(g,0,'signal',2)
 assert.equal(g.s.d.flags[0],-1)
 send(g,0,'signal',1)
 g.t=g.s.until
 tick(g)
 assert.equal(g.s.d.flags,undefined)
 act(g,0,'signal1',2)
 assert.equal(g.s.d.flags,undefined)
 g=start(22,4)
 send(g,0,'bet',1)
 assert.equal(g.s.pr[0].bet,undefined)
 const answer=g.s.hidden.answer
 send(g,0,'pick',answer)
 send(g,0,'pick',(answer+1)%4)
 send(g,0,'bet',0)
 send(g,0,'bet',1)
 assert.equal(g.s.pr[0].bet,1)
 assert.equal(g.s.pr[0].pick,answer)
 for(const i of [-1,1])assert.ok(!JSON.stringify(publicState(g,i)).includes('"bet"'))
 for(let i=1;i<4;i++)send(g,i,'pick',answer)
 tick(g)
 assert.deepEqual(g.scores,[3,3,3,3])
 assert.match(screen(g,0),/Buena predicción/)
 assert.doesNotMatch(screen(g),/predicción/)
 g=start(19,2)
 g.s.d.wheels[0]=g.s.hidden.key[0]
 send(g,0,'ok');send(g,1,'ok');tick(g)
 assert.equal(g.s.d.check,1)
 assert.equal(g.limit,170)
 assert.match(screen(g),/Revisad B/)
 g=start(30,6)
 g.names.forEach((_,p)=>{send(g,p,'pick',p===1?0:p);send(g,p,'ok')})
 tick(g)
 assert.deepEqual(g.s.d.conflicts,['A × B en 1'])
 assert.equal(g.scores[0],0)
 g=start(24,8)
 g.names.forEach((_,p)=>{send(g,p,'pick',g.s.hidden.route.at(-1));send(g,p,'ok')})
 tick(g)
 assert.doesNotMatch(screen(g),/Verbena a salvo/)
 for(let step=0;step<33;step++){
  const frame={...g,t:g.t+step/10}
  assert.doesNotMatch(screen(frame),/undefined|NaN/)
 }
 g.t+=3.4
 assert.match(screen(g),/Verbena a salvo/)
 console.log('Señales, privacidad, puntuación, rueda, cruce y recorrido correctos')
}
async function dial(page,state){
 const game=start(28,4)
 const frame=(p,t)=>({...state,p,g:{...game,t,s:publicState(game,p)}})
 const render=data=>page.evaluate(state=>mock.onmessage({data:JSON.stringify(state)}),data)
 const initial=frame(0,.1)
 await render(initial)
 const count=await page.locator('.dialTouch svg *').count()
 assert.ok(count>0&&count<230,'Presupuesto de nodos del dial')
 const needle=page.locator('.dialNeedle')
 const angle=()=>needle.evaluate(n=>{
  const c=getComputedStyle(n)
  return [c.opacity,Math.round(new DOMMatrix(c.transform).b*100),getComputedStyle(n.firstChild).fill]
 })
 assert.equal((await angle())[0],'0')
 assert.equal(await page.locator('.dialBeat').first().evaluate(n=>getComputedStyle(n).animationName),'none')
 await page.emulateMedia({reducedMotion:'no-preference'})
 assert.equal(await page.locator('.dialBeat').first().evaluate(n=>getComputedStyle(n).animationName),'pzBeat')
 const tvBefore=view(frame(-1,.1).g,-1)
 const peerBefore=view(frame(1,.1).g,1)
 for(const i of [0,5,10]){
  const button=page.locator('.pzpick [data-v="'+i+'"]')
  const b=await button.boundingBox()
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
  await page.mouse.down()
  assert.deepEqual(await angle(),['1',(i-5)*20,'rgb(112, 255, 242)'])
  await page.mouse.up()
  send(game,0,'pick',i)
  await render(frame(0,.2))
  assert.deepEqual(await angle(),['1',(i-5)*20,'rgb(255, 246, 189)'])
  assert.equal(await button.getAttribute('aria-pressed'),'true')
 }
 assert.equal(view(frame(-1,.1).g,-1),tvBefore)
 assert.equal(view(frame(1,.1).g,1),peerBefore)
 const stable=new Set(Array.from({length:20},(_,i)=>view(frame(0,i/20).g,0)))
 assert.equal(stable.size,1)
 for(const [p,n] of [10,10,9,0].entries()){send(game,p,'pick',n);send(game,p,'ok')}
 tick(game)
 await render(frame(-1,.5))
 assert.match(await page.locator('.pzscene').innerText(),/Plenos .*1.*A un punto .*1.*Más lejos · 0/)
 assert.deepEqual(game.scores,[0,2,1,0])
 console.log('Dial',count,'descendientes SVG, 1 vista en 20 instantes. Previsualización, privacidad y resultado correctos.')
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const list=samples()
 for(const [width,height] of [[320,568],[390,844],[740,360]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  await page.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
  await page.goto('http://127.0.0.1:'+(process.env.PORT||3303)+'/sala?id=2')
  await page.waitForFunction(()=>window.mock)
  const issues=await page.evaluate(list=>{
   let problems={}
   for(const state of list){
    mock.onmessage({data:JSON.stringify(state)})
    const root=document.querySelector('.pzremote')
    const buttons=[...root.querySelectorAll('[data-a]:enabled')].filter(e=>e.getClientRects().length)
    if(!buttons.length)throw Error('Mando vacío '+state.id)
    for(const el of buttons){
     const r=el.getBoundingClientRect()
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
     if(Math.min(r.width,r.height)<44||r.bottom>innerHeight+1||r.top<0||r.left<0||r.right>innerWidth+1||
        document.documentElement.scrollWidth>innerWidth||!el.contains(hit)){
      const label=[state.id,state.g.names.length,state.g.s.phase,el.dataset.a,el.dataset.v].join('/')
      problems[label]=[r.width,r.height,r.bottom,hit?.tagName]
     }
    }
   }
   return problems
  },list)
  assert.deepEqual(issues,{})
  console.log(width,height,list.length,'estados sin incidencias')
  if(width===390)await dial(page,list.find(s=>s.id===28&&s.g.names.length===4))
  await page.close()
 }
 mechanics()
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

// PORT=3314 node tests/estudio-podio.cjs con la sala local arrancada.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const games=require('../games.json'),{allowed}=require('../torneo.cjs')
const engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
for(const engine of new Set(engines))require('../'+engine+'.js')
require('../podio.js')
const {render,premios}=globalThis.podio
const players=Array.from({length:12},(_,avatar)=>({name:'AlejandraDelSol'+avatar,avatar,online:true}))
const round=(id,s,scores,p=-1)=>render({g:{id,s,scores,names:players.slice(0,scores.length).map(x=>x.name)},p})
const cup={points:[9,10,10],gain:[1,5,5],wins:[1,2,2],round:3,total:3,final:true,medals:[{kind:'streak',ids:[1,2],amount:2}]}
assert.match(premios({cup,players,p:1}),/Subes 1 puesto/)
assert.match(premios({cup,players,p:0}),/Bajas 2 puestos/)
assert.match(premios({cup,players,p:-1}),/2 líderes con 10 pts/)
assert.doesNotMatch(premios({cup,players,p:-1}),/Tú/)
assert.match(premios({cup:{...cup,points:[9,10,8]},players}),/Cambio de líder por 1 punto/)
assert.match(premios({cup:{...cup,points:[9,9,9]},players}),/Empate total/)
assert.match(round(31,{racers:[{finished:50.001},{finished:50.003}]},[3002,3001]),/0,002 s/)
assert.doesNotMatch(round(31,{racers:[{finished:50},{finished:50}]},[3002,3002]),/3002|Ventaja/)
assert.match(round(3,{stats:[{goals:2},{saves:3},{goals:2},{}]},[4,0,4,0],1),/Muro · 3 paradas/)
assert.match(round(3,{stats:[{goals:2},{goals:2}]},[2,2]),/empate\) · 2 goles/)
assert.doesNotMatch(round(3,{stats:[{},{}]},[0,0]),/Olfato|Muro/)
assert.equal(round(56,{teams:[{bag:[0,4,8],coins:1,name:'A'},{bag:[],coins:2,name:'B'}]},[18,0,18,0]).match(/trío/g).length,1)
assert.match(round(46,{seats:[{out:2},{out:3},{out:3},{out:0}],round:4},[0,0,0,100],0),/Tú · 4º/)
assert.doesNotMatch(round(15,{stage:'bid',wishes:[0,1],teams:[{bag:[{f:0}],coins:0},{bag:[],coins:2}]},[1,2]),/Deseo/)
assert.doesNotMatch(round(52,{phase:'claim',seats:[{delta:9},{}]},[1,2]),/\+9/)
assert.match(round(46,{seats:[{out:0},{out:1}],history:[4,2,7],round:3},[111,0]),/>7<.*>2<.*>4</)
assert.match(round(54,{stage:'dash',runners:[{hit:8,gain:40}]},[44,43]),/44 m · 1 m de ventaja/)
assert.match(round(49,{show:true,taps:[-30,0]},[200,210]),/30 ms antes/)
assert.doesNotMatch(round(49,{show:false,taps:[-30,0]},[200,210]),/30 ms antes/)
assert.match(round(4,{phase:'result',pr:{0:{earned:3},1:{earned:4}}},[9,11],0),/Última ronda · \+3/)
assert.doesNotMatch(round(4,{phase:'result',pr:{0:{earned:3},1:{earned:4}}},[9,11]),/Última ronda · \+/)
assert.match(round(56,{teams:[{bag:[],people:[0,1],name:'Verde',coins:1},{bag:[],people:[2,3],name:'Azul',coins:1}]},[14,14,9,9],1),/Tú · 1º · Verde/)
const galaCup={...cup,medals:[{kind:'solo',ids:[0],amount:1},...cup.medals]}
const original=JSON.stringify(galaCup)
const galaPhone=premios({cup:galaCup,players,p:2})
const galaTV=premios({cup:galaCup,players})
assert(galaPhone.indexOf('En llamas')<galaPhone.indexOf('Sin rival'))
assert(galaTV.indexOf('En llamas')>galaTV.indexOf('Sin rival'))
assert.match(galaPhone,/Tú · 1º compartido/)
assert.match(galaPhone,/Última ronda · 5 \+ 5 = 10 pts/)
assert.match(galaPhone,/Tu premio compartido/)
assert.doesNotMatch(galaTV,/pd-credit|pd-personal/)
assert.doesNotMatch(premios({cup,players,p:0}),/pd-credit/)
assert.equal(JSON.stringify(galaCup),original)
let seed=3314
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function simulate([k,title],id){
 const n=Array.from({length:11},(_,i)=>12-i).find(n=>allowed(id,n))
 const mod=globalThis[engines[k]],names=players.slice(0,n).map(x=>x.name)
 const g={id,t:0,limit:90,done:false,names,bots:names.map(()=>true),scores:names.map(()=>0),s:{}}
 mod.init(g)
 for(let tick=1;tick<=12001&&!g.done;tick++){
  g.t=tick/20
  if(tick%8===0)names.forEach((_,i)=>mod.bot(g,i))
  mod.tick(g)
  if(g.t>=g.limit)g.done=true
 }
 assert(g.done,title)
 const views=Array.from({length:n+1},(_,i)=>i-1).map(p=>{
  const msg={cup:null,phase:'result',code:'TEST',id,p,admin:true,tv:true,players:players.slice(0,n),g:{...g,s:mod.publicState(g,p)}}
  const before=JSON.stringify(msg),html=render(msg,title)
  assert.equal(render(msg,title),html)
  assert.equal(JSON.stringify(msg),before)
  assert.doesNotMatch(html,/undefined|NaN|Infinity/,title)
  assert.equal(html.includes(' · Tú'),p>=0,title)
  return msg
 })
 return [views[0],views[n]]
}
async function run(){
 const states=games.map(simulate)
 // Medición informativa del generador de texto en Node, sin DOM ni avatares.
 const times=[]
 for(let run=0;run<25;run++)for(const row of states)for(const view of row){
  const start=performance.now()
  render(view,games[view.id][1])
  if(run>=5)times.push(performance.now()-start)
 }
 times.sort((a,b)=>a-b)
 console.log('HTML en Node ·',times.length,'muestras · p95',times[Math.floor(times.length*.95)].toFixed(3),'ms')
 const b=await chromium.launch({channel:'chrome'})
 try{
  console.log('Chrome',b.version(),'·',states.length,'finales simulados')
  for(const [width,height] of [[320,568],[390,844],[740,360],[1366,768]]){
   const page=await b.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:true,reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
   await page.goto('http://127.0.0.1:'+(process.env.PORT||3314)+'/sala?id=56')
   await page.waitForFunction(()=>window.mock)
   const msgs=states.map(row=>row[width<1000?1:0])
   const last={...msgs[53],party:65,cup:{...cup,points:players.map(()=>6),gain:players.map(()=>2),wins:players.map(()=>0),medals:[{kind:'together',amount:3,ids:players.map((_,i)=>i)}]},players,p:width<1000?11:-1}
   const issues=await page.evaluate(messages=>{
    const issues=[]
    for(const msg of messages){
     mock.onmessage({data:JSON.stringify(msg)})
     const root=document.querySelector('.pd-round')
     if(!root?.classList.contains('pd-game-'+msg.id))throw Error('Falta '+msg.id)
     if(document.documentElement.scrollWidth>innerWidth)issues.push([msg.id,'documento'])
     for(const el of document.querySelectorAll('.pd-round,.pd-line,.pd-person,.pd-ticket,.pd-value,.pd-gala,.pd-laureates,.cup-final li,.pd-spins,.pd-top')){
      if(el.scrollWidth>el.clientWidth+1&&el.clientWidth)issues.push([msg.id,el.className,el.scrollWidth-el.clientWidth])
     }
     if(root.getAnimations({subtree:true}).length||document.querySelector('.pd-gala')?.getAnimations({subtree:true}).length)issues.push([msg.id,'movimiento reducido'])
     if(msg.cup&&document.querySelectorAll('.pd-laureates b').length!==12)issues.push(['premios'])
    }
    return issues
   },[...msgs,last])
   assert.deepEqual(issues,[],JSON.stringify(issues.slice(0,6)))
   if(width<1000){
    const firstView=await page.evaluate(()=>{
     const gala=document.querySelector('.pd-gala')
     const visible=selector=>{
      const rect=gala.querySelector(selector).getBoundingClientRect()
      return rect.top>=0&&rect.bottom<=innerHeight&&rect.height>0
     }
     return {ticket:visible('.pd-personal'),fact:visible('article p'),self:visible('.pd-self'),
      first:gala.querySelector('.pd-laureates span').classList.contains('pd-self')}
    })
    assert.deepEqual(firstView,{ticket:true,fact:true,self:true,first:true},'El último asiento debe ver su resultado, mérito y nombre sin desplazar a '+width)
   }
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.evaluate(msg=>mock.onmessage({data:JSON.stringify(msg)}),msgs[31])
   const motion=await page.evaluate(async msg=>{
    const root=document.querySelector('.pd-round'),first=root.querySelector('.pd-line')
    const animations=root.getAnimations({subtree:true})
    await Promise.all(animations.map(a=>a.ready))
    await new Promise(resolve=>setTimeout(resolve,120))
    const moving=animations.some(a=>a.currentTime>0)
    mock.onmessage({data:JSON.stringify(msg)})
    return [moving,first===root.querySelector('.pd-line'),animations.every(a=>a.effect.getComputedTiming().endTime<2200)]
   },msgs[31])
   assert.deepEqual(motion,[true,true,true])
   await page.evaluate(msg=>mock.onmessage({data:JSON.stringify(msg)}),last)
   const gala=await page.evaluate(async()=>{
    const aside=document.querySelector('.pd-gala')
    const animations=aside.getAnimations({subtree:true})
    await Promise.all(animations.map(a=>a.ready))
    return animations.map(a=>a.animationName)
   })
   assert(gala.includes('pd-crown')&&gala.includes('pd-ribbon'))
   const main=page.locator('.end-actions button').first()
   const box=await main.boundingBox()
   assert(box.height>=44)
   if(width===1366)assert(box.y+box.height<=height,'El botón de otra fiesta debe caber con doce participantes')
   await main.tap()
   assert.deepEqual(errors,[])
   console.log(width+'×'+height,'· sin desbordamientos · movimiento y reutilización OK')
   await page.close()
  }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

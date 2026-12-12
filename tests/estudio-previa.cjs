const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../previa.js')
const {init,act,tick,publicState,bot}=previa
function game(id,n=3){
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre'+i),scores:Array(n).fill(0),bots:Array(n).fill(false)}
 init(g)
 return g
}
for(const id of [43,44,45]){
 for(let n=3;n<=12;n++){
  const g=game(id,n),seen=new Set()
  for(let turn=0;turn<g.s.rounds;turn++){
   const snap=p=>publicState(g,p)
   assert(!snap(-1).chorus&&!snap(0).saludos)
   const allPass=structuredClone(g)
   allPass.names.forEach((_,i)=>act(allPass,i,'skip',0))
   for(const table of [g,allPass]){table.t=table.s.end;tick(table)}
   assert.deepEqual(snap(-1).chorus,publicState(allPass,-1).chorus)
   assert.equal(g.s.end-g.t,6)
   if(snap(-1).chorus){
    const pair=snap(-1).chorus.join('|')
    assert(!seen.has(pair));seen.add(pair)
    const render=p=>previa.view({...g,s:snap(p)},p)
    assert(!render(-1).includes('Tu parte'))
    assert.notEqual(render(0).match(/Tu parte · [12]/)[0],render(1).match(/Tu parte · [12]/)[0])
   }else assert(!g.s.double)
   g.t=g.s.end;tick(g)
  }
  assert.equal(seen.size,Math.ceil(g.s.rounds/2))
 }
}
for(const id of [43,44]){
 const g=game(id),s=g.s,p=s.actor,v=(p+1)%3,w=(p+2)%3
 const tv=()=>publicState(g,-1)
 act(g,v,'finish0',0)
 act(g,v,'vote0',1)
 assert.equal(s.votes[v],null)
 assert.equal(s.finish,false)
 act(g,v,'skip0',0)
 assert.equal(s.votes[v],-1)
 g.t=2
 act(g,p,'finish0',0)
 assert.equal(s.open,2)
 act(g,p,'finish0',0)
 assert.equal(s.end,11)
 act(g,v,'vote0',id===43?s.secret:1)
 act(g,w,'vote0',id===43?s.secret:0)
 if(id===44)for(let i=0;i<3;i++)act(g,i,'guess0',0)
 assert.equal(tv().vote,null)
 g.t=4;tick(g);assert.equal(s.stage,'live')
 g.t=5;tick(g);assert.equal(s.stage,'reveal')
 assert.deepEqual(g.scores,[2,2,2])
 g.t=s.end;tick(g)
 act(g,v,'skip0',0)
 assert.equal(s.votes[v],null)
 g.t=s.open;tick(g)
 const viewer=(s.actor+1)%3
 act(g,viewer,'vote2',0)
 assert.equal(s.votes[viewer],0)
 g.t=s.end-.1;act(g,s.actor,'standin2',0)
 assert(s.copy&&s.end>=g.t+8)
 act(g,viewer,'vote2',0)
 assert.equal(s.votes[viewer],null)
 act(g,viewer,'vote3',1)
 assert.equal(s.votes[viewer],1)
 assert.equal(tv().role,'')
}
{
 const base=game(45,4)
 const resolve=votes=>{
  const g=structuredClone(base)
  votes.forEach((v,i)=>{act(g,i,'confess0',v);act(g,i,'guess0',i)})
  assert.deepEqual(publicState(g,-1),publicState(base,-1))
  g.t=8;tick(g)
  return [g.scores,publicState(g,-1)]
 }
 const hidden=resolve([1,1,1,1])
 for(const votes of [[0,0,0,0],[1,1,1,-1],[0,1,-1,-1],[-1,-1,-1,-1]])assert.deepEqual(resolve(votes),hidden)
 assert.deepEqual(hidden[0],[0,0,0,0])
 assert.deepEqual(resolve([0,1,1,0]),resolve([1,0,0,1]))
 base.t=5;bot(base,0)
 assert.equal(base.s.votes[0],null)
}
for(const id of [43,44,45]){
 const times=[]
 for(let n=3;n<=12;n++){
  const g=game(id,n);g.bots.fill(true)
  for(let f=1;!g.done&&f<=6001;f++){
   g.t=f/20
   if(f%8===0)g.names.forEach((_,i)=>bot(g,i))
   tick(g)
  }
  assert(g.done&&g.s.round===g.s.rounds-1)
  assert(g.scores.every(Number.isFinite))
  times.push(g.t)
 }
 console.log(id,'bots 3–12',times)
}
async function chrome(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  console.log('Chrome',browser.version())
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.stack||String(e)))
  page.setDefaultTimeout(20000)
  const url='http://localhost:'+(process.env.PORT||3308)+'/sala?id='
  await page.addInitScript(()=>{window.WebSocket=class extends WebSocket{constructor(...a){super(...a);window.socket=this}}})
  await page.goto(url+45)
  await page.fill('#name','Alberto')
  await page.click('form button[type=submit]')
  await page.click('#fill')
  await page.click('.start')
  await page.waitForSelector('[data-a=skip0]')
  await page.evaluate(()=>{window.mascot=document.querySelector('.pv-mascot')})
  await page.tap('[data-a=skip0]')
  await page.waitForSelector('text=Pasado ✓')
  assert.equal(await page.locator('#toast:visible').count(),0)
  await page.tap('[data-a=confess0][data-v="1"]')
  await page.tap('[data-a=guess0][data-v="2"]')
  await page.waitForSelector('[data-a=guess0][aria-pressed=true]')
  assert(await page.evaluate(()=>mascot===document.querySelector('.pv-mascot')&&mascot.getAnimations().length>0))
  await page.tap('.pv-stage')
  await page.waitForSelector('.pv-burst i')
  for(const id of [43,44]){
   await page.goto(url+id)
   await page.fill('#name','Sofá')
   await page.click('form button[type=submit]')
   await page.click('#fill')
   await page.click('.start')
   await page.waitForSelector('.pv-stage')
   if(await page.locator('[data-a=finish0]').count()){
    await page.tap('[data-a=finish0]')
    await page.waitForSelector('text=Remate recibido')
    await page.tap('[data-a=standin0]')
   }
   await page.tap('[data-a=vote1]:enabled >> nth=0')
   await page.waitForSelector('text=/Guardado/')
   await page.tap('[data-a=skip1]')
   await page.waitForSelector('text=Pasado ✓')
   assert.equal(await page.locator('#toast:visible').count(),0)
  }
  await page.goto(url+43)
  await page.waitForSelector('#name')
  for(const [width,height] of [[320,568],[390,844],[740,360],[1280,800]]){
   await page.setViewportSize({width,height})
   await page.emulateMedia({reducedMotion:width===740?'reduce':'no-preference'})
   const result=await page.evaluate(()=>{
    let count=0,min=Infinity,bottom=0
    const problems=[]
    for(const id of [43,44,45]){
     const g={id,t:0,names:Array.from({length:12},(_,i)=>'Maximiliano'+i),scores:Array(12).fill(0)}
     previa.init(g)
     const draw=p=>{
      const state={phase:'play',id,p,players:g.names.map(name=>({name})),g:{...g,s:previa.publicState(g,p)},admin:true}
      socket.onmessage({data:JSON.stringify(state)})
      count++
      if(document.documentElement.scrollWidth>innerWidth)problems.push([id,p,'overflow'])
      for(const b of document.querySelectorAll('.pv-show button')){
       const box=b.getBoundingClientRect()
       min=Math.min(min,box.width,box.height)
       bottom=Math.max(bottom,box.bottom)
       if(box.bottom>innerHeight||box.top<0||box.left<0||box.right>innerWidth)problems.push([id,p,b.dataset.a,box.bottom])
      }
      if(p<0&&document.querySelector('.pv-show button'))throw Error('TV interactiva')
     }
     for(let round=0;round<g.s.rounds;round++){
      const actor=g.s.actor,viewer=(actor+1)%12
      draw(-1)
      if(actor>=0){
       draw(actor)
       if(matchMedia('(prefers-reduced-motion: reduce)').matches&&document.querySelector('.pv-mascot').getAnimations().length)throw Error('Movimiento')
      }
      draw(viewer)
      g.t=g.s.open;draw(viewer)
      if(actor>=0){previa.act(g,actor,'standin',0);draw(actor)}
      g.t=g.s.end;previa.tick(g);draw(viewer)
      if(document.querySelector('.pv-chorus')){
       const box=document.querySelector('.pv-chorus').getBoundingClientRect()
       if(box.bottom>innerHeight)problems.push([id,viewer,'coro',box.bottom])
       const first=document.querySelector('.pv-beat')
       g.t+=3;draw(viewer)
       if(!first.isConnected||first===document.querySelector('.pv-beat'))throw Error('Cambio de compás')
       draw(-1)
       const tv=document.querySelector('.pv-chorus').getBoundingClientRect()
       if(tv.bottom>innerHeight)problems.push([id,-1,'coro',tv.bottom])
      }
      g.t=g.s.end;previa.tick(g)
     }
    }
    return {count,min,bottom,problems:problems.slice(0,8)}
   })
   console.log(width,result)
   assert(result.min>=44)
   assert.deepEqual(result.problems,[])
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
chrome().catch(e=>{console.error(e);process.exitCode=1})

const assert=require('node:assert/strict')
require('../casino.js')
const {init,act,bot,tick,publicState,view}=casino
const room=(id,n=4)=>{
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Participante'+i),scores:Array(n).fill(0)}
 init(g)
 return g
}
const next=g=>{g.t=g.s.end;tick(g)}
const send=(g,p,key,v=0)=>act(g,p,key+g.s.seq,String(v))
const display=(g,p)=>view({...g,s:publicState(g,p)},p)
function check(){
 for(let n=2;n<=12;n++){
  const goal=Math.max(2,Math.ceil(n/2))
  for(let m=0;m<=n;m++){
   const g=room(47,n)
   next(g);next(g)
   g.s.first=[1,1,2]
   const tv=JSON.stringify(publicState(g,-1))
   for(let p=0;p<n;p++){
    send(g,p,'keep',0);send(g,p,'keep',1)
    if(p<m)send(g,p,'pact')
   }
   assert.equal(tv,JSON.stringify(publicState(g,-1)))
   assert(!display(g,-1).includes('cs-hit'))
   if(m)assert(display(g,0).includes(goal===2?'otra firma':(goal-1)+' firmas más'))
   assert(display(g,n-1).includes(m===n?'pacto secreto':'Pareja segura'))
   send(g,0,'lock');send(g,0,'pact')
   assert.equal(g.s.seats[0].pact,m>0)
   next(g)
   assert(publicState(g,-1).seats.every(x=>Object.keys(x).join()==='ready'))
   next(g)
   const delta=m<goal?-2:m===goal?4:1
   assert.equal(display(g,-1).includes('class="cs-hit"'),m>0)
   for(let p=0;p<n;p++){
    if(p<m)assert.equal(g.scores[p],8+delta)
    else assert([8,16].includes(g.scores[p]))
   }
   next(g)
   assert.equal(publicState(g,-1).history.filter(x=>x.move==='Pacto').length,m)
   act(g,0,'lock3','0')
   assert(!g.s.seats[0].ready)
  }
 }
 const offer=room(47)
 next(offer);next(offer)
 send(offer,0,'keep',0);send(offer,0,'pact');send(offer,0,'pact')
 assert.equal(offer.s.seats[0].hold,1)
 send(offer,0,'pact');send(offer,0,'keep',2)
 assert.equal(offer.s.seats[0].hold,4)
 assert(!offer.s.seats[0].pact)
 const g=room(48)
 const seats=g.s.seats
 seats[0].hand=[9,5];seats[1].hand=[0,5];seats[2].hand=[1,2];seats[3].hand=[0,11];seats[3].last='Natural'
 assert(display(g,0).includes('8 de 13'))
 assert(display(g,1).includes('0 de 13'))
 assert.equal((display(g,0).match(/cs-bust/g)||[]).length,8)
 assert(display(g,0).includes('5<b>21</b>'))
 assert(!display(g,1).includes('cs-bust'))
 assert(!display(g,-1).includes('cs-values'))
 const duel=room(48,2)
 duel.s.seats[0].hand=[9,7]
 duel.s.house=[9,7]
 send(duel,0,'card',0)
 assert(display(duel,0).includes('por debajo de 18'))
 next(duel)
 assert(!display(duel,0).includes('Empate · 0'))
 duel.t+=2.5
 assert(display(duel,0).includes('Empate · 0'))
 assert(publicState(g,-1).seats.every(x=>!x.ready))
 send(g,0,'card',3);send(g,1,'card',2)
 send(g,2,'card',1);send(g,2,'card',1)
 assert.equal(seats[2].hand.length,3)
 act(g,2,'card1-3','3');assert(!seats[2].ready)
 act(g,2,'card1-3','0');assert(seats[2].ready)
 send(g,3,'card',3);assert(!seats[3].ready)
 send(g,3,'card',0)
 assert(publicState(g,-1).seats.every(x=>Object.keys(x).join()==='ready'&&x.ready))
 g.s.house=[9,6]
 next(g);assert.equal(publicState(g,-1).house.length,1)
 next(g);assert.equal(g.scores[0],15)
 assert.deepEqual(g.s.history.map(x=>x.move),['Retirada','Dobló','Plantó','Natural'])
 next(g);g.s.seats[0].hand=[9,5]
 send(g,0,'card',3);assert(!g.s.seats[0].ready)
 assert(display(g,0).includes('Retirada usada'))
 next(g);next(g);assert.equal(g.s.history[0].move,'Tiempo')
 console.log('88 combinaciones de firmas y tamaño, privacidad, historial, ases, retirada, cierre y doble toque OK')
}
function simulate(){
 const original=Math.random
 let seed=470048
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 try{
  for(const id of [47,48])for(const n of [2,4,8,12]){
   const times=[],moves={},pacts=[0,0,0,0]
   for(let i=0;i<100;i++){
    const g=room(id,n)
    for(let frame=1;!g.done&&g.t<g.limit;frame++){
     g.t=frame/20
     if(frame%8===0)g.names.forEach((_,p)=>bot(g,p))
     const before=g.s.phase
     tick(g)
     if(before!=='result'&&g.s.phase==='result'){
      for(const {move} of g.s.history)moves[move]=(moves[move]||0)+1
      const m=g.s.history.filter(x=>x.move==='Pacto').length,goal=Math.max(2,Math.ceil(n/2))
      if(id===47)pacts[!m?0:m<goal?1:m===goal?2:3]++
     }
    }
    assert(g.done&&g.scores.every(x=>Number.isInteger(x)&&x>=0))
    times.push(g.t)
   }
   console.log(id,n,'mediana',times.sort((a,b)=>a-b)[50],moves,id===47?pacts:'')
  }
 }finally{Math.random=original}
}
const url='http://127.0.0.1:'+(process.env.PORT||3310)+'/sala?id='
async function visible(page){
 const stats=await page.evaluate(()=>({
  overflow:document.documentElement.scrollWidth-innerWidth,
  bounds:[...document.querySelectorAll('.cs-buttons button')].map(b=>{
   const {height,width,bottom,top}=b.getBoundingClientRect()
   return [height,width,innerHeight-bottom,top]
  })
 }))
 assert.equal(stats.overflow,0)
 assert(stats.bounds.length&&stats.bounds.every(([h,w,b,t])=>h>=44&&w>=44&&b>=0&&t>=0),JSON.stringify(stats))
}
async function live(browser,id,errors){
 const tv=await browser.newPage({viewport:{width:1280,height:720}})
 const phones=await Promise.all([320,390].map(width=>browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:width===320?568:844}})))
 for(const page of [tv,...phones]){
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(18000)
 }
 await tv.goto(url+id);await tv.click('#tv');await tv.waitForSelector('#fill')
 for(const [i,page] of phones.entries()){
  await page.goto(tv.url());await page.fill('#name',i?'Rosa':'Ana');await page.press('#name','Enter')
  await page.waitForSelector('.lobby')
 }
 await tv.evaluate(()=>{
  window.effects=[]
  document.addEventListener('animationstart',e=>window.effects.push(e.animationName))
 })
 await tv.click('.start')
 await tv.waitForSelector('.cs-'+id)
 assert.equal(await tv.locator('.cs-buttons button').count(),0)
 if(id===47){
  await Promise.all(phones.map(p=>p.tap('[data-a^=pull]')))
  const reel=tv.locator('.cs-reel').first()
  await reel.waitFor()
  const transform=()=>reel.evaluate(el=>getComputedStyle(el).transform)
  assert(await reel.locator('use').first().evaluate(el=>el.getBBox().width>0))
  const first=await transform();await tv.waitForTimeout(100);assert.notEqual(first,await transform())
  for(const p of phones){
   await p.waitForSelector('.cs-keep')
   await visible(p)
   await p.tap('[data-a^=keep][data-v="0"]')
   await p.waitForSelector('.cs-lock')
   await p.tap('[data-a^=pact]')
   await p.waitForSelector('.cs-pact[aria-pressed=true]')
   assert((await p.locator('.cs-help').innerText()).includes('otra firma'))
   await p.tap('[data-a^=lock]')
  }
  await tv.waitForSelector('.cs-result')
  assert.equal(await tv.locator('.cs-plus').count(),2)
  assert((await tv.locator('.cs-help').innerText()).includes('+4 por firmante'))
 }else{
  for(const [i,p] of phones.entries()){
   await p.waitForSelector('.cs-play')
   await visible(p)
   const special=p.locator('[data-v="'+(i?2:3)+'"][data-a^=card]')
   await (await special.count()?special:p.locator('[data-v="0"][data-a^=card]')).tap()
   if(!i)await tv.waitForSelector('.cs-ready')
  }
  await tv.waitForSelector('.cs-dealer')
  assert.equal(await tv.locator('.cs-ready').count(),0)
  await tv.waitForSelector('.cs-result')
  assert.equal(await tv.locator('.cs-seat strong').count(),2)
 }
 assert(await tv.evaluate(name=>window.effects.includes(name),id===47?'cs-wind':'cs-deal'))
 await tv.waitForSelector('.cs-prev')
 console.log(id,'sala real, TV y dos mandos, decisión y paso de ronda OK')
 await Promise.all([tv,...phones].map(p=>p.close()))
}
async function layout(browser){
 const page=await browser.newPage({isMobile:true,reducedMotion:'reduce'})
 await page.goto(url+47)
 await page.waitForSelector('#tv')
 for(const id of [47,48]){
  const g=room(id,12)
  if(id===47){next(g);next(g);g.s.first=[2,2,2]}
  else g.s.seats[0].hand=[5,9]
  for(const [width,height] of [[320,568],[390,844],[740,360]]){
   await page.setViewportSize({width,height})
   await page.evaluate(html=>{
    document.querySelector('#root').innerHTML='<div class="gamehead row"><strong>Slots de la suerte</strong><span class="clock">1:45</span><button class="tiny">Sala</button></div><div class="game phone">'+html+'</div>'
   },display(g,0))
   await visible(page)
   const bottom=await page.locator(id===47?'.cs-outcomes':'.cs-values').evaluate(el=>el.getBoundingClientRect().bottom)
   assert(bottom<=height,[id,width,height,bottom].join(' '))
   assert.equal(await page.locator('.cs-box').evaluate(el=>el.getAnimations({subtree:true}).length),0)
  }
 }
 await page.close()
 console.log('12 asientos, 320×568, 390×844 y 740×360, objetivos ≥44 y movimiento reducido OK')
}
async function run(){
 check();simulate()
 if(!process.argv.includes('--chrome'))return
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  await layout(browser)
  await Promise.all([47,48].map(id=>live(browser,id,errors)))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

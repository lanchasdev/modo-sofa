'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../anime.js')
const base='http://127.0.0.1:'+(process.env.PORT||3306)+'/sala?id='
function game(id,n){
 const names=Array.from({length:n},(_,i)=>'WWWWWWWWWWWW'+i)
 const g={id,t:0,names,scores:names.map(()=>0),done:false}
 anime.init(g)
 return g
}
function at(g,t){g.t=t;anime.tick(g)}
function state(g,p){
 return {phase:'play',id:g.id,p,code:'TEST',admin:true,tv:true,players:g.names.map((name,avatar)=>({name,avatar,online:true})),g:{...g,s:anime.publicState(g,p)}}
}
for(const n of [2,3,4,7,12]){
 const d=game(55,n),g=game(53,n)
 for(let r=0;r<6;r++){
  const t=r*12
  for(let p=0;p<n;p++){
   assert.notEqual(d.s.enemy[p],p)
   assert.equal(d.s.enemy.filter(x=>x===p).length,1)
   anime.act(d,p,'claim'+r,'2')
  }
  at(g,t+4);at(d,t+4)
  anime.act(g,0,'pose'+r,'0')
  anime.act(g,0,'undo'+r,'')
  if(r!==2)for(const v of g.s.seq)anime.act(g,0,'pose'+r,String(v))
  anime.act(d,0,'strike'+r,'2')
  anime.act(d,0,'strike'+r,'0')
  anime.act(d,d.s.enemy[0],'strike'+r,'1')
  for(let p=-1;p<n;p++){
   const ps=state(d,p).g.s
   assert(ps.hits.every((v,i)=>i===p||v===-1))
   assert.deepEqual(state(g,p).g.s.line,p===0?g.s.lines[0]:[])
  }
  at(g,t+9);at(d,t+9)
  assert.equal(g.s.streak[0],[1,2,0,1,2,3][r])
  assert.equal(g.s.gains[0],r===2?0:g.s.seq.length+2)
  assert.equal(d.s.gains[0],r?5:4)
  for(const match of [d,g]){
   const snapshot=JSON.parse(JSON.stringify(state(match,0).g))
   const html=anime.view(snapshot,0)
   assert.equal(state(match,-1).g.s.record,undefined)
   assert.equal(snapshot.s.record,match===d?(1<<(r+1))-1:[1,3,3,11,27,59][r])
   assert.equal(html.includes('Fin de racha'),match===g&&r===2)
   delete snapshot.s.record
   assert(!anime.view(snapshot,0).includes('an-combo'))
   assert.equal(html.includes('an-medal'),match.s.streak[0]>=2)
  }
  at(g,t+12);at(d,t+12)
 }
 assert(g.done&&d.done)
}
for(let a=-1;a<3;a++)for(let b=-1;b<3;b++){
 const d=game(55,3)
 at(d,4);anime.act(d,0,'strike0',String(a));anime.act(d,1,'strike0',String(b));at(d,9)
 assert.equal(d.s.gains[0],a<0?0:a===b?1:b<0||(a+1)%3===b?3:0)
}
console.log('Node · rachas, rotación, privacidad, 16 enfrentamientos OK')
async function layout(browser){
 const errors=[]
 const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
 await page.goto(base+53)
 await page.waitForFunction(()=>window.mock)
 for(const [width,height] of [[320,568],[390,844],[740,360],[1280,720],[1366,768]]){
  await page.setViewportSize({width,height})
  const frames=[]
  for(const id of [53,55]){
   const g=game(id,12),p=width>=900?-1:11
   for(let r=0;r<6;r++){
    const t=r*12
    if(id===55)anime.act(g,11,'claim'+r,'2')
    frames.push(structuredClone(state(g,p)))
    at(g,t+4)
    frames.push(structuredClone(state(g,p)))
    if(id===55){
     anime.act(g,11,'strike'+r,'0')
     anime.act(g,g.s.enemy[11],'strike'+r,'1')
    }else for(const v of g.s.seq)anime.act(g,11,'pose'+r,String(v))
    frames.push(structuredClone(state(g,p)))
    at(g,t+9);frames.push(structuredClone(state(g,p)))
    at(g,t+12)
   }
  }
  const found=await page.evaluate(frames=>{
   const issues=new Set(),positions=new Map()
   for(const frame of frames){
    const data=JSON.stringify(frame)
    mock.onmessage({data})
    const art=document.querySelector('.an-scene')
    mock.onmessage({data})
    const strip=document.querySelector('.an-combo')
    if(frame.p>=0){
     const {round,stage}=frame.g.s
     const hits=round+Number(stage==='reveal')
     if(strip?.querySelectorAll('i.hit').length!==hits)issues.add('historial '+hits)
     if(strip?.querySelectorAll('i.next').length!==Number(stage!=='reveal'))issues.add('ronda activa')
     if(strip.scrollWidth>strip.clientWidth+1||strip.offsetHeight>26)issues.add('desborde combo')
     if(frame.id===55&&round>0&&stage==='play'&&!strip.textContent.includes('Si ganas +1 extra'))issues.add('bonificación')
    }else if(strip)issues.add('historial en TV')
    if(!art?.isConnected)issues.add('viñeta reemplazada')
    if(document.documentElement.scrollWidth>innerWidth+1)issues.add('ancho')
    if(document.querySelector('.an-game').getAnimations({subtree:true}).length)issues.add('movimiento')
    const check=frame.p<0?'.an-card':'.an-game button'
    for(const el of document.querySelectorAll(check)){
     const r=el.getBoundingClientRect()
     if(frame.p>=0){
      const key=el.dataset.a+'-'+el.dataset.v
      if(positions.has(key)&&Math.abs(positions.get(key)-r.top)>1)issues.add('salto '+key)
      positions.set(key,r.top)
     }
     if(r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||frame.p>=0&&Math.min(r.width,r.height)<44)
      issues.add([frame.id,frame.g.s.stage,el.dataset.a||'TV',Math.round(r.bottom)].join(' '))
    }
   }
   return [...issues]
  },frames)
  if(found.length)errors.push([width,found])
 }
 await page.close()
 assert.deepEqual(errors,[])
 console.log('Chrome · 240 estados, 12 plazas, 5 tamaños, movimiento reducido OK')
}
async function live(browser,id){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+id)
 await page.fill('#name','Azul')
 await page.tap('form button[type=submit]')
 await page.waitForSelector('.people .me')
 await page.click('#bot')
 await page.click('#bot')
 await page.click('.start:enabled')
 await page.waitForSelector('.an-game')
 if(id===53){
  await page.tap('[data-a=pose0]')
  await page.waitForSelector('.an-undo button:enabled')
  const box=await page.locator('.an-seq').boundingBox()
  await page.mouse.move(box.x+180,box.y+12)
  await page.mouse.down()
  await page.mouse.move(box.x+65,box.y+12)
  await page.mouse.up()
  await page.waitForSelector('.an-undo button:disabled',{timeout:1500})
  for(const v of [1,2,0])await page.tap('[data-a=pose0][data-v="'+v+'"]')
  await page.waitForSelector('[data-a=pose0]:disabled')
 }else{
  await page.tap('[data-a=claim0][data-v="0"]')
  await page.waitForSelector('[data-a=claim0][aria-pressed=true]')
  await page.tap('[data-a=strike0][data-v="2"]')
  await page.tap('[data-a=strike0][data-v="1"]')
  await page.waitForSelector('[data-a=strike0][data-v="1"][aria-pressed=true]')
  assert.match(await page.innerText('.an-in'),/#3.*#2/)
 }
 await page.waitForSelector('.an-award')
 await page.waitForSelector('.an-combo .landed')
 if(id===55)assert.match(await page.innerText('.an-tip'),/Fuego.*Hoja/)
 assert.equal(await page.locator('.an-card').count(),3)
 assert.deepEqual(errors,[])
 await page.close()
 console.log('Sala real · '+id+' · 1 mando + 2 bots, entrada, corrección y resultado OK')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{await layout(b);await Promise.all([live(b,53),live(b,55)])}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

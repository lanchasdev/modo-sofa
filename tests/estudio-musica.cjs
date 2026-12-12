'use strict'
const assert=require('node:assert/strict')
const games=require('../games.json'),{allowed}=require('../torneo.cjs')
const engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
for(const engine of engines)require('../'+engine+'.js')
const controls={'#music':{value:'44'},'#track':{}}
global.document={hasFocus:()=>true,querySelector:key=>controls[key]}
global.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})
require('../sonido.js')
require('../musica.js')
assert.deepEqual(musica.pistas.flatMap(t=>t[3]).sort((a,b)=>a-b),games.map((_,i)=>i))

// Simulador del reloj de audio. Los nodos vivos incluyen los ataques futuros.
function audio(){
 const active=new Set(),events=[],levels=[],gains=[]
 const connect=()=>{}
 const param=()=>({
  value:0,ramps:[],cancelAndHoldAtTime:connect,cancelScheduledValues:connect,
  setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v},
  exponentialRampToValueAtTime(v,t){assert(v>0);this.setValueAtTime(v,t)},
  linearRampToValueAtTime(v,t){this.setValueAtTime(v,t);this.ramps.push([v,t]);if(!v)levels.push(v)},
  setTargetAtTime(v,t,d){assert(d>0);this.setValueAtTime(v,t);levels.push(v)}
 })
 function source(){
  return {connect,playbackRate:param(),frequency:param(),disconnect(){active.delete(this)},
   start(t=ctx.currentTime,offset=0){
    assert(Number.isFinite(t+offset))
    if(this.loop&&this.buffer?.duration>5)return
    events.push([ctx.currentTime,t,this.frequency.value,this.buffer?.duration])
    this.end=t+(this.buffer?.duration??Infinity)-offset
    active.add(this)
    assert(active.size<=12)
    ctx.max=Math.max(ctx.max,active.size)
   },stop(t=0){this.end=t}}
 }
 const ctx={state:'running',currentTime:0,sampleRate:44100,events,levels,max:0,active,buffers:0,
  decodeAudioData:async()=>({duration:60}),
  advance(t){ctx.currentTime=t;for(const n of active)if(n.end<=t)n.onended?.()},
  createBufferSource:source,createOscillator:source,
  createBuffer(n,length,rate){ctx.buffers++;const data=Array.from({length:n},()=>new Float32Array(length))
   return {duration:length/rate,getChannelData:i=>data[i]}},
  gains,createGain(){const gain=param();gains.push(gain);return {connect,disconnect:connect,gain}},
  createBiquadFilter:()=>({connect,disconnect:connect,frequency:param(),Q:{}}),
  createStereoPanner:()=>({connect,disconnect:connect,pan:{}})}
 return ctx
}
const pairs=[]
function simulate([k,title],id,p){
 let previous
 let seed=20261212+id
 const random=Math.random
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const n=[4,3,2,5,6].find(n=>allowed(id,n)),mod=globalThis[engines[k]]
 const names=['Luna','Inés','Teo','Alex','Hugo','Leo'].slice(0,n)
 const g={id,t:0,limit:90,done:false,names,bots:names.map(()=>true),scores:names.map(()=>0)}
 const ctx=audio()
 mod.init(g)
 for(let tick=1;tick<=12001&&!g.done;tick++){
  g.t=tick/20
  if(tick%8===0)names.forEach((_,i)=>mod.bot(g,i))
  mod.tick(g)
  if(g.t>=g.limit)g.done=true
  if(g.done||tick%2)continue
  const view={...g,s:mod.publicState(g,p)}
  ctx.advance(g.t)
  const saved=seed
  musica.update(ctx,{id,phase:'play',p,admin:true,tv:p<0,g:view},true)
  sonido.update(ctx,view,p,'play')
  if(p<0&&!pairs[id]){
   const snapshot=structuredClone({id,t:g.t,s:view.s,scores:g.scores,limit:g.limit})
   if(ctx.events.length&&previous)pairs[id]=[previous,snapshot]
   previous=snapshot
  }
  seed=saved
 }
 Math.random=random
 sonido.stop();musica.stop()
 assert.equal(ctx.active.size,0,title)
 assert(ctx.events.length,title)
 assert(ctx.buffers<=3,title)
 return ctx
}
const rows=games.map((game,id)=>{
 const tv=simulate(game,id,-1),host=simulate(game,id,0)
 assert.deepEqual(tv.levels,host.levels,game[1])
 if(id!==31)assert.deepEqual(tv.gains[1].ramps.map(r=>r[1]),host.gains[1].ramps.map(r=>r[1]),game[1])
 // Gran Premio usa la velocidad pública del coche propio en el móvil.
 if(id!==31)assert.deepEqual(tv.events,host.events,game[1])
 return [id,tv.events.length,tv.max,tv.buffers,tv.levels.length]
})
console.log('ID/fuentes/pico/búferes/cambios',rows.map(r=>r.join('/')).join(' '))
const ctx=audio()
musica.update(ctx,{id:56,p:-1,phase:'play',g:{s:{stage:'open',end:12},t:0}},true)
const accents=ctx.gains[1].ramps
function frame(id,t,s){
 ctx.advance(t)
 const g={id,t,s,limit:90}
 const before=ctx.events.length
 sonido.update(ctx,g,-1,'play')
 return ctx.events.length-before
}
frame(56,1,{stage:'open',price:1,round:0,end:12})
assert.equal(frame(56,1.1,{stage:'open',price:2,round:0,end:12}),2)
assert.deepEqual(accents.map(r=>r[0]),[.76,1])
assert.equal(frame(56,1.15,{stage:'sold',price:2,round:0,end:12}),9)
assert.deepEqual(accents.map(r=>r[0]),[.76,1,.52,1])
frame(56,2,{stage:'secret',price:0,round:1,end:14})
const previousRamps=accents.length
assert.equal(frame(56,3,{stage:'secret',price:7,round:1,end:14}),0)
assert.equal(accents.length,previousRamps)
sonido.setVolume(0)
assert.equal(ctx.active.size,0)
assert.equal(frame(56,4,{stage:'sold',price:2}),0)
assert.equal(accents.length,previousRamps)
musica.stop()
sonido.setVolume(1)
for(const id of [4,15,16,26,28,32,38,39,43,44,45,49,52]){
 const stage=({15:'bid',43:'live',44:'live',45:'live',52:'claim'})[id]||'play'
 for(const t of [0,1,3,6]){
  const s={stage,phase:stage,show:false}
  musica.update(ctx,{id,p:-1,phase:'play',g:{s,t,limit:90}},true)
  assert.equal(ctx.levels.at(-1),0)
  assert.equal(frame(id,t,s),0)
 }
 musica.stop();sonido.stop()
}
console.log('57 títulos × TV y móvil, cierres, secretos, voz y silencio OK')
if(!process.argv.includes('--node'))browser().catch(e=>{console.error(e);process.exitCode=1})
async function browser(){
 const b=await require('playwright').chromium.launch({channel:'chrome'})
 try{
  const page=await b.newPage(),errors=[]
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push(e.message))
  const base='http://127.0.0.1:'+(process.env.PORT||3312)
  await page.goto(base+'/sala?id=56')
  await page.click('#tv')
  await page.waitForSelector('#fill')
  const phone=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.goto(page.url())
  await phone.fill('#name','Sol')
  await phone.press('#name','Enter')
  await phone.waitForSelector('.people .me')
  await phone.tap('#audio')
  await phone.tap('#mezcla')
  assert(await phone.isDisabled('#music'))
  await phone.tap('#mixClose')
  await page.waitForSelector('.people span')
  await page.click('#fill')
  await page.click('#audio')
  await page.click('.start:enabled')
  await page.waitForSelector('body[data-phase=play] .game')
  await phone.tap('[data-a=raise0]:enabled')
  await page.waitForTimeout(1100)
  await page.click('#audio')
  // Aislar el medidor de la siguiente actualización del WebSocket.
  await page.route('**/sala.js',route=>route.fulfill({contentType:'text/javascript',body:''}))
  await page.reload()
  await page.click("#audio")
  // Un fragmento real por título, incluyendo ambientes. El adaptador
  // sitúa dos fotogramas a 600 ms de distancia antes de renderizar.
  const peaks=await page.evaluate(async pairs=>{
   const out=[]
   for(const [a,b] of pairs){
    const render=new OfflineAudioContext(2,44100,22050)
    const clock={state:'running',currentTime:0,sampleRate:render.sampleRate,destination:render.destination}
    for(const key of ['createOscillator','createBufferSource','createBuffer','createStereoPanner','createGain','createBiquadFilter'])
     clock[key]=render[key].bind(render)
    sonido.update(clock,a,-1,'play')
    clock.currentTime=.6
    sonido.update(clock,b,-1,'play')
    const audio=await render.startRendering()
    out.push(audio.getChannelData(0).reduce((max,n)=>Math.max(max,Math.abs(n)),0))
    sonido.stop()
   }
   return out
  },pairs)
  assert.equal(peaks.length,57)
  peaks.forEach((v,id)=>assert(v>0&&v<1,'Pico '+id+' = '+v))
  console.log('57 fragmentos PCM, extremos',Math.min(...peaks),Math.max(...peaks))
  const result=await page.evaluate(async()=>{
   const ctx=new AudioContext()
   await ctx.resume()
   const wait=ms=>new Promise(r=>setTimeout(r,ms))
   const original=ctx.createGain.bind(ctx),meter=ctx.createAnalyser()
   let first=true,loads=0
   ctx.createGain=()=>{
    const gain=original()
    if(first){first=false;gain.connect(meter)}
    return gain
   }
   const decode=ctx.decodeAudioData.bind(ctx)
   ctx.decodeAudioData=bytes=>{loads++;return decode(bytes)}
   const peak=()=>{
    const data=new Float32Array(2048)
    meter.getFloatTimeDomainData(data)
    return data.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
   }
   const update=(id,stage,t=1)=>musica.update(ctx,{id,p:-1,phase:'play',g:{t,limit:90,s:{stage}}},true)
   update(44,'reveal')
   for(let j=0;j<60&&!peak();j++)await wait(50)
   const audible=peak()
   update(44,'live');await wait(180)
   const silent=peak()
   update(44,'reveal');await wait(500)
   const back=peak()
   update(31,'play');update(44,'reveal')
   await wait(450)
   const switched=peak()
   musica.stop();await ctx.close()
   return {audible,silent,back,switched,loads}
  })
  console.log('Chrome',result)
  assert(result.audible>0&&result.silent===0&&result.back>0&&result.switched>0)
  assert.equal(result.loads,1)
  // Señal plana en lugar de la grabación para medir la envolvente sin
  // confundir la dinámica del tema con los cambios del mezclador.
  const curve=await page.evaluate(async()=>{
   const rate=24000,ctx=new OfflineAudioContext(1,rate*3,rate)
   let started
   const ready=new Promise(resolve=>{started=resolve})
   ctx.decodeAudioData=async()=>{
    const flat=ctx.createBuffer(1,rate,rate)
    flat.getChannelData(0).fill(.25)
    return flat
   }
   const make=ctx.createBufferSource.bind(ctx)
   ctx.createBufferSource=()=>{
    const source=make(),start=source.start.bind(source)
    source.start=(...args)=>{start(...args);started()}
    return source
   }
   musica.update(ctx,{id:3,p:-1,phase:'play',g:{s:{pause:0},t:1,limit:90}},true)
   await ready
   const events=[[1.6,false],[1.79,false],[1.96,true]]
   const pauses=events.map(([t])=>ctx.suspend(t))
   const rendering=ctx.startRendering()
   for(const [j,pause] of pauses.entries()){
    await pause
    musica.accent(ctx,3,events[j][1],1)
    await ctx.resume()
   }
   const data=(await rendering).getChannelData(0)
   const ref=data[Math.round(rate*1.55)]
   musica.stop()
   return [1.64,1.84,2.04,2.6].map(t=>data[Math.round(t*rate)]/ref)
  })
  console.log('Ganancias relativas en acción, ráfaga, cierre y recuperación',curve)
  assert(Math.abs(curve[0]-.76)<.01)
  assert(curve[1]>.9&&curve[1]<1)
  assert(Math.abs(curve[2]-.52)<.01)
  assert(Math.abs(curve[3]-1)<.01)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}

const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const errors=[]
 const page=async width=>{
  const p=await b.newPage({viewport:{width,height:width>500?800:760},isMobile:width<500,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7500)
  await p.addInitScript(()=>{
   window.tracks=[]
   const original=AudioContext.prototype.createBufferSource
   AudioContext.prototype.createBufferSource=function(){
    const node=original.call(this),start=node.start.bind(node)
    node.start=(...args)=>{
     if(node.loop){
      const analyser=this.createAnalyser()
      window.tracks.push(node)
      node.connect(analyser)
      window.peak=()=>{const v=new Float32Array(2048);analyser.getFloatTimeDomainData(v);return Math.max(...v)}
     }
     start(...args)
    }
    return node
   }
  })
  return p
 }
 const tv=await page(1280),phone=await page(320)
 const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id='
 await tv.goto(base+46);await tv.click('#tv');await tv.waitForSelector('#fill')
 await phone.goto(tv.url());await phone.fill('#name','Sofá');await phone.press('#name','Enter');await phone.waitForSelector('.lobby')
 for(const p of [tv,phone]){
  assert.equal(await p.evaluate(()=>tracks.length),0)
  await p.tap('#audio');await p.tap('#mezcla')
  assert.equal(await p.isDisabled('#music'),p===phone)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.screenshot({path:p===tv?'/tmp/audio-tv.png':'/tmp/audio-phone.png'})
  await p.click('#mixClose')
 }
 await tv.waitForFunction(()=>window.peak?.()>.01)
 assert.equal(await phone.evaluate(()=>tracks.length),0)
 await tv.click('#audio');await tv.waitForFunction(()=>peak()===0)
 await phone.goto(base+31);await phone.fill('#name','Sol');await phone.press('#name','Enter');await phone.waitForSelector('.lobby')
 await phone.click('#audio');await phone.waitForFunction(()=>window.peak?.()>.01)
 await phone.click('#mezcla');await phone.locator('#music').press('Home');await phone.waitForFunction(()=>peak()===0)
 const stats=await phone.evaluate(async()=>{
  const ctx=new AudioContext(),ids=musica.pistas.flatMap(t=>t[3])
  const levels=[]
  for(const [name] of musica.pistas){
   const buffer=await ctx.decodeAudioData(await (await fetch('/musica/'+name+'.mp3')).arrayBuffer())
   const data=buffer.getChannelData(0)
   levels.push([name,Math.round(buffer.duration),data.reduce((max,v)=>Math.max(max,Math.abs(v)),0).toFixed(2)])
  }
  return {ids,levels}
 })
 assert.deepEqual(stats.ids.sort((a,b)=>a-b),Array.from({length:require("../games.json").length},(_,i)=>i))
 assert(stats.levels.every(([,d,peak])=>d>50&&peak>.1&&peak<1))
 assert.deepEqual(errors,[])
 console.log('TV, mando y anfitrión móvil OK',stats.levels)
 }finally{await b.close()}
})()

const {chromium}=require('playwright')
const base='http://127.0.0.1:'+(process.env.PORT||3230)
const dest=process.env.DEST||'revision'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const ids=process.argv.length>2?process.argv.slice(2).map(Number):require('../games.json').map((_,i)=>i),issues=[]
 try{
 await Promise.all(Array.from({length:4},async()=>{while(ids.length){
  const id=ids.shift()
  const tv=await b.newPage({viewport:{width:1440,height:900}})
  const phone=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2})
  for(const p of [tv,phone]){
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>issues.push([id,String(e)]))
   p.on('response',r=>{if(r.status()>=400)issues.push([id,r.url()])})
  }
  try{
   await tv.goto(base+'/sala?id='+id)
   await tv.click('#tv')
   await tv.waitForSelector('#fill')
   await phone.goto(tv.url())
   await phone.fill('#name','Alberto')
   await phone.press('#name','Enter')
   await phone.waitForSelector('#fill')
   if(id===56){await tv.selectOption('#oroGroups','3');await tv.waitForSelector('.or-config:has-text("Dorado")')}
   await tv.click('#fill')
   await tv.click('.start')
   await Promise.all([tv,phone].map(p=>p.waitForSelector('.game')))
   // Enseña una vuelta en marcha y el piso amueblado, una vez pasada la introducción.
   if(id===56){
    await phone.tap('[data-a=raise0][data-v="2:0"]')
    await tv.waitForTimeout(3300)
   }
   if(id===53)await tv.waitForTimeout(4250)
   if(id===54)await phone.tap('[data-a^=route]')
   if(id===55)await phone.tap('[data-a^=claim]')
   if(id===46){
    await phone.tap('[data-v="red"]')
    await phone.tap('[data-a=type1][data-v="5"]')
    await phone.tap('[data-v="n17"]')
   }
   if(id===50){
    await phone.tap('[data-a^=pick][data-v="1"]')
    await phone.tap('[data-a^=lock]')
    await phone.waitForSelector('.db-live')
    await tv.waitForTimeout(1600)
   }
   if(id===52)await phone.waitForSelector('[data-a^=say]')
   if(id===47){
    await phone.tap('[data-a^=pull]')
    await phone.waitForSelector('[data-a^=keep]')
   }
   if(id===31){
    const gas=await phone.locator('[data-a=gas]').boundingBox()
    await phone.mouse.move(gas.x+20,gas.y+20)
    await phone.mouse.down()
    await tv.waitForTimeout(11300)
    await phone.mouse.up()
   }
   if(id===18){
    for(let i=0;i<3;i++){
     await phone.tap('[data-a=bid][data-v="3"]')
     await phone.waitForSelector('.sa[data-phase=reveal]')
    }
    await phone.tap('[data-a=design][data-v="2"]')
    await phone.waitForSelector('.sa[data-phase=bid]')
   }
   await tv.waitForTimeout(1370)
   await Promise.all([tv,phone].map(async p=>{
    const prefix=p===tv?'tv-':''
    const size=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight])
    if(size[0]>0)issues.push([id,prefix,'horizontal',size])
    await p.screenshot({path:dest+'/'+prefix+id+'.jpg',type:'jpeg',quality:94,fullPage:true})
   }))
   console.log(id)
  }catch(e){issues.push([id,String(e)])}finally{await tv.close();await phone.close()}
 }}))
 }finally{await b.close()}
 console.log(issues)
 if(issues.length)process.exitCode=1
})()

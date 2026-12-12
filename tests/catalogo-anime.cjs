const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base='http://127.0.0.1:'+(process.env.PORT||3230)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const url of [base+'/','file://'+process.cwd()+'/Modo-Sofa.html']){
   const p=await b.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   p.setDefaultTimeout(5000)
   await p.goto(url+'#anime')
   await p.waitForSelector('.night-65')
   assert.equal(await p.locator('.night-65 .tile').count(),3)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   for(let id=53;id<=55;id++){
    await p.tap('.night-65 [data-game="'+id+'"]')
    await p.tap('.mg-next');await p.tap('.mg-next')
    await p.tap('.mg-rules')
    await p.waitForSelector('#anime[open]')
    await p.keyboard.press('Escape')
   }
   await p.tap('.night-65 .night-panel button')
   await p.waitForSelector('#tv')
   assert.equal(new URL(p.url()).searchParams.get('party'),'65')
   assert.deepEqual(errors,[])
   console.log(url,'· fichas, reglas, torneo OK')
   await p.close()
  }
 }finally{await b.close()}
})()

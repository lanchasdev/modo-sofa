const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base='http://localhost:'+(process.env.PORT||3230)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const issues=[]
 try{
 for(const width of [1440,390]){
  const p=await b.newPage({viewport:{width,height:880},hasTouch:width===390})
  p.setDefaultTimeout(4500)
  p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
  p.on('pageerror',e=>issues.push(e.message))
  await p.goto(base)
  await p.click('#pause')
  await p.evaluate(()=>show(0,1))
  await p.waitForTimeout(800)
  await p.screenshot({path:'/tmp/hero'+width+'.jpg'})
  await p.click('#view')
  for(const name of ['Tele','Móvil']){
   await p.getByRole('button',{name,exact:true}).click()
   await p.waitForTimeout(500)
   await p.screenshot({path:'/tmp/ficha'+name+width+'.jpg'})
   await p.click('.mg-art')
   await p.locator('.mg-full img').evaluate(img=>img.decode())
   await p.click('.mg-full button')
  }
  await p.click('.mg-close')
  await p.goto(base+'/revision.html')
  assert.equal(await p.locator('article img').count(),require('../games.json').length*2)
  await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.screenshot({path:'/tmp/gal'+width+'.jpg'})
  await p.close()
 }
 assert.deepEqual(issues,[])
 console.log('Tele, móvil, ampliaciones y galería · OK')
 }finally{await b.close()}
})()

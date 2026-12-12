const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const tv=await b.newPage(),errors=[]
  const phones=await Promise.all([390,360].map(width=>b.newPage({viewport:{width,height:800},hasTouch:true,isMobile:true})))
  for(const p of [tv,...phones])p.on('pageerror',e=>errors.push(String(e)))
  await tv.goto('http://localhost:'+(process.env.PORT||3230)+'/sala?id=49')
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  for(const [i,p] of phones.entries()){
   await p.goto(tv.url())
   await p.fill('#name',['Luz','Sol'][i])
   await p.press('#name','Enter')
   await p.waitForSelector('.lobby')
  }
  await tv.click('.start')
  for(let n=1;n<=7;n++){
   await tv.getByText('HUEVO '+n+' / 7').waitFor()
   await Promise.all(phones.map(async(p,i)=>{
    await p.waitForFunction(()=>document.querySelector('[data-shell]')?.getAttribute('visibility')==='visible')
    await p.waitForFunction(()=>document.querySelector('[data-shell]').transform.baseVal[0].matrix.f>225)
    if(i)await p.waitForSelector('[data-splat][visibility=visible]')
    await p.tap('[data-a=egg]')
   }))
   await tv.getByText('Resultados').waitFor()
   const results=await tv.locator('.egg-row span').allTextContents()
   console.log(n,results)
   assert(results.every(x=>x.endsWith(' ms')))
  }
  await tv.waitForSelector('.pd-cup')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

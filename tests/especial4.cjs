const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url='http://localhost:3264/sala?id=43'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:360,height:720},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(10000)
  await page.goto(url)
  await page.fill('#name','Alberto')
  await page.click('form button[type=submit]')
  await page.click('#fill')
  await page.click('.start')
  await page.tap('.pv-stage')
  await page.waitForSelector('.pv-burst i')
  await page.goto('http://localhost:3264/previa.css')
  await page.setContent('<link rel="stylesheet" href="/sala.css"><link rel="stylesheet" href="/previa.css"><main id="root"></main>')
  await page.addScriptTag({url:'/previa.js'})
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:width===360?720:800})
   for(const id of [43,44,45]){
    const summary=await page.evaluate(({id,width})=>{
     const g={id,t:0,names:['Alberto','María','Paco','Ana'],scores:[0,0,0,0]}
     previa.init(g)
     const root=document.querySelector('#root')
     const draw=p=>{
      const s=previa.publicState(g,p)
      root.innerHTML='<div class="game '+(p<0?'tv':'phone')+'">'+previa.view({...g,s},p)+'</div>'
      return s
     }
     if(id===43){
      g.t=g.s.end;previa.tick(g)
      g.t=g.s.end;previa.tick(g)
      if(!draw(-1).audience||draw(-1).role)throw Error('Escena de grupo')
     }
     const actor=g.s.actor,p=width===360?Math.max(actor,0):-1
     if(id===44&&draw(-1).prompt!=='Un chiste en directo')throw Error('Chiste visible')
     const live=draw(p)
     if(id===43&&!live.audience)throw Error('Falta el reto')
     const overflow=document.documentElement.scrollWidth-innerWidth
     g.names.forEach((_,i)=>{
      previa.act(g,i,id===45?'confess':'vote',id===43?g.s.secret:1)
      previa.act(g,i,'guess',1)
     })
     g.t=g.s.end;previa.tick(g)
     const result=draw(p)
     return {overflow,result:result.result,live:live.prompt}
    },{id,width})
    assert.equal(summary.overflow,0)
    await page.waitForTimeout(650)
    const panel=await page.locator('.pv-finale').boundingBox()
    assert(panel&&panel.y+panel.height<720)
    assert.equal(await page.locator('.pv-rays').count(),1)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
    console.log(width,id,summary)
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

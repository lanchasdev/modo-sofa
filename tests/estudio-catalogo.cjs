const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const base='http://127.0.0.1:'+(process.env.PORT||3313)
const games=require('../games.json')

// Ejecutar el empaquetador real y capturar su única salida en memoria.
function portable(){
 return execFileSync('python3',['-c',`
from pathlib import Path
import runpy,sys
def emit(self, data, **kwargs):
    assert self.name == "Modo-Sofa.html"
    sys.stdout.write(data)
Path.write_text=emit
runpy.run_path("empaquetar.py")
`],{cwd:root,encoding:'utf8',maxBuffer:128*1024*1024})
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const p=await b.newPage({reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(5000)
  await p.goto(base)
  const expected=games.map(([,name,g,t])=>{
   const range=g.split('–').map(Number)
   const sizes=range.length===2?Array.from({length:range[1]-range[0]+1},(_,i)=>i+range[0]):g.split(',').map(Number)
   const seconds=t.includes('+')?110:parseInt(t.replace('Hasta ','').split('–').pop())*(t.includes('min')?60:1)
   return {name,sizes,seconds}
  })
  const matrix=await p.evaluate(expected=>{
   let count=0
   for(let p=2;p<=12;p++)for(const m of mode.options)for(const d of duration.options){
    players.value=p;mode.value=m.value;duration.value=d.value;render()
    const ids=expected.flatMap(({seconds,sizes},i)=>sizes.includes(p)&&(!d.value||seconds<=+d.value)&&(!m.value||games[i][6]===m.value)?[i]:[])
    const actual=[...document.querySelectorAll('#ideas .tile,main .tile')].map(e=>+e.dataset.game).sort((a,b)=>a-b)
    if(ids.join()!==actual.join()||ideas.childElementCount!==Math.min(ids.length,3))throw Error([p,m.value,d.value,ids,actual].join(' / '))
    count++
   }
   resetAll()
   return count
  },expected)
  await p.selectOption("#players","2")
  assert.match(await p.textContent('[data-game="3"] .gesture'),/1 contra 1/)

  console.log('Chrome',b.version())
  console.log('80 cambios de grupo, tiempos de JS en ms',await p.evaluate(async()=>{
   const elapsed=[]
   for(let i=0;i<80;i++){
    await new Promise(requestAnimationFrame)
    players.value=2+i%11
    const start=performance.now()
    render()
    elapsed.push(performance.now()-start)
   }
   elapsed.sort((a,b)=>a-b)
   return {median:elapsed[39],p95:elapsed[75],cache:cards.size}
  }))
  console.log(matrix,'combinaciones de grupo, mando y duración contrastadas con games.json')
  for(const width of [320,360,390,480,740,741,850,1024,1440]){
   await p.setViewportSize({width,height:width<=390?568:800})
   await p.click('.logo')
   for(const selector of ['.manga','.auctions','#players']){
    if(selector==='#players')await p.selectOption(selector,'8')
    else await p.click(selector)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     [players,mode,duration].every(el=>el.offsetWidth>=76&&el.offsetHeight>=44&&el.offsetTop===players.offsetTop)),width+' '+selector)
   }
  }
  await p.click('.logo')
  await p.selectOption('#players','8')
  assert.match(await p.textContent('[data-game="56"] .gesture'),/4 islas/)
  await p.selectOption('#players','6')
  assert.match(await p.textContent('[data-game="56"] .gesture'),/3 islas/)
  await p.selectOption('#players','4')
  const ids=()=>p.locator('#ideas .tile').evaluateAll(nodes=>nodes.map(e=>e.dataset.game))
  const first=await ids()
  const views=p.locator('#compare button')
  assert.equal(await p.locator('.compare-shot').count(),0)
  for(const width of [320,390,851,1440]){
   await p.setViewportSize({width,height:width<500?620:850})
   for(const scene of [1,2]){
    await views.nth(scene).click()
    assert.deepEqual(await ids(),first)
    assert.equal(await p.locator('.compare-shot').count(),3)
    await p.locator('.compare-shot').evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())))
    assert(await p.evaluate(scene=>document.documentElement.scrollWidth<=innerWidth&&
     [...document.querySelectorAll('#compare button')].every(b=>b.offsetHeight>=44)&&
     [...document.querySelectorAll('.compare-shot')].every(img=>
      img.src.endsWith('/'+capture(+img.parentNode.dataset.game,scene))&&
      (scene===1?img.clientWidth>img.clientHeight:img.clientHeight>img.clientWidth)),scene))
    await p.locator('.compare-shot').first().click()
    assert.equal(await p.textContent('.mg-tab[aria-current="true"]'),scene===1?'Tele':'Móvil')
    await p.click('.mg-art')
    await p.locator('.mg-full img').evaluate(img=>img.decode())
    await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
   }
  }
  await p.click('#shuffle')
  assert((await ids()).every(i=>!first.includes(i)))
  assert.equal(await p.locator('#ideas img[data-scene="2"]').count(),3)
  assert.equal(await p.locator('main .compare-shot').count(),0)
  await views.first().click()
  assert.equal(await p.locator('.compare-shot').count(),0)
  console.log('Comparación, ampliaciones y cambio de propuestas OK')
  await p.click('#wireless')
  assert.equal(await p.inputValue('#tvGame'),(await ids())[0])
  await p.keyboard.press('Escape')
  await p.fill('#search','barrio futbol')
  await p.waitForSelector('#ideas [data-game="3"]')
  await p.selectOption('#duration','90')
  await p.click('.empty button')
  assert.equal(await p.inputValue('#players'),'4')
  await p.fill('#search','')
  await p.selectOption('#duration','120')
  await p.waitForSelector('[data-game="3"]')
  await p.selectOption('#players','5')
  assert.equal(await p.locator('[data-game="3"]').count(),0)
  await p.selectOption('#players','12')
  await p.selectOption('#mode','Movimiento')
  await p.click('.empty button')
  assert.equal(await p.inputValue('#players'),'12')
  await p.setViewportSize({width:320,height:568})
  await p.locator('#ideas .tile').first().click()
  assert.match(await p.textContent('.mg-fit'),/12 jugadores/)
  assert(await p.locator('.mg-start').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight))
  await p.click('.mg-save')
  await p.keyboard.press('Escape')
  await p.click('#list')
  assert.equal(await p.locator('.tile').count(),1)
  await p.click('.logo')
  await p.click('.auctions')
  await p.click('.manga')
  await p.goBack()
  await p.waitForSelector('.oro-promo')
  assert.equal(await p.locator('#ideas .tile').count(),0)
  await p.click('.oro-promo button')
  await p.waitForSelector('#tv')
  assert.equal(new URL(p.url()).searchParams.get('id'),'56')
  console.log('Navegación, selección, filtros vacíos, fichas, lista, TV y sala de oro OK')
  await p.goto(base+'/#anime')
  await p.locator('.night-65 .tile').first().click()
  await p.click('.mg-next')
  await p.click('.mg-rules')
  await p.waitForSelector('#anime[open]')
  await p.keyboard.press('Escape')
  await p.click('.night-65 .night-panel button')
  await p.waitForSelector('#tv')
  assert.equal(new URL(p.url()).searchParams.get('party'),'65')
  await p.goto(pathToFileURL(path.join(root,'AGENTS.md')).href)
  await p.setContent(portable(),{waitUntil:'domcontentloaded',timeout:90000})
  await p.click('.manga')
  assert.equal(await p.locator('.night-65 .tile').count(),3)
  await p.selectOption('#players','12')
  await p.selectOption('#mode','Botones')
  assert.deepEqual((await ids()).sort(),['53','54'])
  await views.nth(2).click()
  await p.locator('.compare-shot').evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())))
  await views.first().click()
  await p.locator('#ideas .tile').first().click()
  await p.click('.mg-next')
  await p.click('.mg-art')
  await p.locator('.mg-full img').evaluate(img=>img.decode())
  assert.equal(await p.evaluate(()=>roomBase),'http://localhost:3230')
  assert.deepEqual(errors,[])
  console.log('Anime, torneo y portátil recién generado en memoria OK')
 }finally{await b.close()}
})()

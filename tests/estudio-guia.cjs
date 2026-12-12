const {chromium}=require('playwright')
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [390,1440]){
   const p=await b.newPage({viewport:{width,height:880}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(require.resolve('../revision/estudio/index.html')).href)
   await p.screenshot({path:'/tmp/sofa-guia'+width+'.jpg'})
   assert.equal(await p.locator('#pick option').count(),57)
   for(let i=0;i<16;i++){
    await p.selectOption('#mobile',{index:i},{force:true,timeout:1400}).catch(()=>p.locator('nav a').nth(i).click())
    await p.waitForFunction(i=>document.querySelectorAll('article')[i].hidden===false,i,{timeout:2000})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'ancho en '+i)
   }
   for(let i=0;i<57;i++){
    await p.selectOption('#pick',String(i))
    await p.waitForFunction(i=>document.querySelector('#play').href.endsWith('='+i),i,{timeout:2000})
    await p.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
   }
   await p.locator('summary').last().click()
   await p.selectOption('#group','4')
   await p.selectOption('#again','3')
   await p.fill('textarea','Revancha en equipo')
   await p.click('#save')
   await p.reload()
   assert.match(await p.locator('#ranking').textContent(),/3 de 4 votos/);assert.equal(await p.locator('#ranking meter').count(),1)
   assert.equal(await p.locator('#saved').textContent(),'Notas locales · 1')
   await p.locator('summary').last().click()
   const [file]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
   const [entry]=JSON.parse(require('node:fs').readFileSync(await file.path(),'utf8'))
   assert.equal(entry.juego,'La isla de oro')
   assert.equal(entry.repetirian,3)
   assert.deepEqual(errors,[])
   console.log(width,'16 informes · 57 fichas con imágenes OK')
  }
 }finally{await b.close()}
})()

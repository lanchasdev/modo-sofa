// Con el servidor local iniciado en PORT y Playwright disponible en NODE_PATH.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const games=require('../games.json')
const base='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?'
const errors=[]
async function verify(browser,id){
 const tv=await browser.newPage({viewport:{width:1366,height:768}})
 const pad=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
 for(const page of [tv,pad])page.on('pageerror',e=>errors.push([id,e.message]))
 try{
  await tv.goto(base+'id='+id)
  await tv.click('#tv')
  const code=await tv.locator('.invite strong').innerText()
  await pad.goto(base+'code='+code)
  await pad.fill('#name','Azul')
  await pad.tap('form button[type=submit]')
  await pad.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.click('.start:enabled')
  await Promise.all([tv.waitForSelector('.tv .ac-wrap .board'),pad.waitForSelector('.phone .ac-wrap')])
  assert.equal(await tv.locator('.pad button').count(),0)
  const check=async(page,mode)=>{
   const issues=await page.evaluate(()=>{
    let issues=[]
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push('ancho')
    for(const el of document.querySelectorAll('.ac-wrap button,#joystick,.ac-wrap .board')){
     const r=el.getBoundingClientRect()
     if(r.width<44||r.height<44||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)
       issues.push([el.dataset.a||el.tagName,Math.round(r.width),Math.round(r.height),Math.round(r.bottom),el.scrollWidth-el.clientWidth])
    }
    return issues
   })
   if(issues.length)errors.push([id,mode,issues])
  }
  await check(tv,'tv')
  if(process.env.SHOTS)await tv.locator('.board').screenshot({path:process.env.SHOTS+'/tv'+id+'.png'})
  if(await pad.locator('#toggle-screen').count()){
   await check(pad,'mando')
   await pad.tap('#toggle-screen')
  }
  await pad.waitForSelector('.ac-wrap .board')
  await check(pad,'vertical')
  if(process.env.SHOTS)await pad.screenshot({path:process.env.SHOTS+'/pad'+id+'.png'})
  await pad.setViewportSize({width:390,height:844})
  await check(pad,'vertical grande')
  const stick=await pad.locator('#joystick').boundingBox({timeout:300}).catch(()=>null)
  if(stick)await pad.touchscreen.tap(stick.x+stick.width*.8,stick.y+stick.height*.5)
  await pad.setViewportSize({width:640,height:320})
  await pad.waitForTimeout(140)
  await check(pad,'horizontal')
  if(process.env.SHOTS)await pad.screenshot({path:process.env.SHOTS+'/wide'+id+'.png'})
  await pad.setViewportSize({width:844,height:390})
  await pad.waitForTimeout(100)
  await check(pad,'horizontal grande')
  if(id===1){
   await pad.tap('button[data-a=add]')
   await pad.waitForSelector('button[data-a=add]:disabled',{timeout:2000})
   await pad.tap('button[data-a=slide]')
   await tv.waitForSelector('.ac-flash',{timeout:3000})
   return console.log(id,'Pedido servido desde el móvil')
  }
  const key=pad.locator('.pad button:enabled').first()
  if(await key.count())await key.tap({timeout:2500})
  console.log(id,games[id][1])
 }finally{await tv.close();await pad.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const ids=games.flatMap(([k],i)=>k===1?[i]:[])
  while(ids.length)await Promise.all(ids.splice(0,4).map(id=>verify(browser,id)))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

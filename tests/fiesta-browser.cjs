// PORT=39541 node server.cjs, luego PORT=39541 node tests/fiesta-browser.cjs con Playwright disponible
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url='http://localhost:'+(process.env.PORT||39541)+'/sala?id=31'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:375,height:720},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('attribute'))errors.push(m.text())})
  await page.addInitScript(()=>{window.WebSocket=class extends WebSocket {constructor(...a){super(...a);window.socket=this}}})
  await page.goto(url)
  await page.fill('#name','Alberto')
  await page.click('form button[type=submit]')
  await page.click('#fill')
  await page.click('.start')
  const gas=page.locator('[data-a="gas"]')
  await gas.waitFor({timeout:15000})
  const old=await page.locator('.board').innerHTML()
  const b=await gas.boundingBox()
  await page.mouse.move(b.x+15,b.y+15)
  await page.mouse.down()
  await page.waitForFunction(()=>document.querySelector('[data-a="gas"].fi-picked'))
  await page.waitForTimeout(600)
  await page.mouse.up()
  assert.notEqual(await page.locator('.board').innerHTML(),old)
  await page.tap('#toggle-screen')
  assert.equal(await page.locator('svg.board').count(),0)
  await page.goto(url)
  await page.waitForSelector('#name')
  // Segunda página sin sala. Capturamos la entrada y reproducimos estados públicos del motor.
  await page.evaluate(()=>{window.sent=[];socket.send=data=>sent.push(JSON.parse(data))})
  for(const [width,height] of [[360,680],[812,375],[1280,800]]){
   await page.setViewportSize({width,height})
   for(let id=31;id<=42;id++){
    const result=await page.evaluate(({id,tv,n})=>{
     const g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre '+(i+1)),scores:Array(n).fill(0)}
     fiesta.init(g)
     for(let i=1;i<=(id===39?190:id===41?113:45);i++){g.t=i/20;fiesta.tick(g)}
     const p=tv?-1:id===42?g.s.sender:id===41?(g.s.director+1)%n:0
     const state={phase:'play',id,p,players:g.names.map(name=>({name})),g:{...g,s:fiesta.publicState(g,p)},admin:true}
     socket.onmessage({data:JSON.stringify(state)})
     const buttons=[...document.querySelectorAll('.pad button')]
     return {count:buttons.length,small:buttons.filter(x=>x.offsetHeight<44||x.offsetWidth<44).length,
       right:document.documentElement.scrollWidth-innerWidth,bottom:Math.max(0,...buttons.map(x=>Math.ceil(x.getBoundingClientRect().bottom)-innerHeight))}
    },{id,tv:width>900,n:[31,34].includes(id)?6:8})
    if(result.bottom||result.small||result.right)console.log(width,id,result)
    assert.equal(result.bottom,0)
    assert.equal(result.right,0)
    assert.equal(result.small,0)
    if(width>900)assert.equal(result.count,0)
    else assert(result.count>0,String(id))
    if(width===360){
     if(id===34||id===36){
      const stick=await page.locator('#joystick').boundingBox()
      await page.touchscreen.tap(stick.x+stick.width*.85,stick.y+stick.height*.5)
      const msg=await page.evaluate(()=>sent.at(-1))
      assert.equal(msg.a,id===34?'aisle':'rudder')
      assert.equal(+msg.v,id===34?2:1)
     }
     const key=page.locator('.pad button[data-a]:enabled').first()
     const a=await key.getAttribute('data-a')
     await key.tap()
     assert.equal(await page.evaluate(()=>sent.at(-1).a),a)
    }
    if(process.env.PREVIEW&&width===360)await page.screenshot({path:process.env.PREVIEW+'/'+id+'.png'})
   }
  }
  assert.deepEqual(errors.slice(0,5),[])
  console.log('12 juegos · móvil vertical y horizontal, TV y aceleración en sala')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

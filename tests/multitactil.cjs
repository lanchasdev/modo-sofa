const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true})
 const session=await p.context().newCDPSession(p)
 const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 const sent=[]
 p.on('websocket',s=>s.on('framesent',e=>{let m=JSON.parse(e.payload);if(m.type==='act')sent.push(m)}))
 p.on('pageerror',e=>{throw e})
 const point=async(selector,id)=>{let r=await p.locator(selector).first().boundingBox();return {x:r.x+r.width*(id===1?.78:.5),y:r.y+r.height*.5,id}}
 for(let id of [3,31]){
 await p.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id='+id)
 await p.tap('#audio');await p.fill('#name','Sofá')
 await p.tap('form button[type=submit]');await p.tap('#fill');await p.tap('.start:enabled')
 await p.waitForSelector('.game')
 if(id===3){
 await p.tap('#swap-stick');await p.waitForSelector('.dual.reverse')
 const joy=await point('#joystick',1),pass=await point('.dual button',2)
 await touch('touchStart',joy);await p.waitForTimeout(170);await touch('touchStart',joy,pass);await p.waitForTimeout(140);await touch('touchEnd')
 // La notificación de WebSocket puede llegar después del evento táctil.
 for(let i=0;i<30&&sent.at(-1)?.v!=='360';i++)await p.waitForTimeout(20)
 assert(sent.filter(m=>m.a==='stick').length>1)
 assert.equal(sent.filter(m=>m.a!=='stick').length,1)
 assert.equal(sent.at(-1).v,'360')
 }else{
 const gas=await point('[data-hold]',2)
 await touch('touchStart',gas);await p.waitForTimeout(340);await touch('touchCancel');await p.waitForTimeout(120)
 const n=sent.length;await p.waitForTimeout(300)
 assert.equal(sent.length,n);assert(sent.filter(m=>m.a==='gas').length>=3)
 console.log('Multitáctil, cambio de mano y cancelación del acelerador · OK')
 }
 }
 }finally{await b.close()}
})()

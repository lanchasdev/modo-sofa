const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../casino.js')
const {init,act,tick,publicState,view}=ruleta
const g={id:46,t:0,names:['Ana','Luis','Max'],scores:[0,0,0]}
init(g)
const advance=()=>{g.t=g.s.end;tick(g)}
const screen=p=>view({...g,s:publicState(g,p)},p)
act(g,0,'chip1','0');act(g,0,'put1','red')
act(g,1,'chip1','5');act(g,1,'put1','black')
assert.match(screen(1),/45 fichas/)
advance()
assert.match(screen(1),/Automática · (Rojo|Negro) \(45\)/)
g.s.number=2;advance();advance()
const before=[...g.scores]
act(g,0,'put2','black');act(g,0,'predict1','green');act(g,0,'predict2','blue')
act(g,1,'predict2','red')
assert.equal(g.s.seats[0].pick,null)
assert.equal(g.s.seats[1].pick,null)
assert.equal(g.s.seats[0].bets.length,0)
act(g,0,'predict2','green')
assert.equal(publicState(g,-1).seats[0].pick,undefined)
assert.equal(publicState(g,2).seats[0].pick,undefined)
advance()
act(g,0,'predict2','red')
assert.deepEqual(g.scores,before)
g.s.number=0;advance()
assert.match(screen(0),/¡Acertaste!/)
assert.equal(g.scores[0],0)
advance()
assert.equal(g.s.seats[0].pick,null)
assert.match(screen(0),/Aciertos · 1 de 1/)
console.log('Importes, privacidad, cierre y aciertos verificados')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const tv=await browser.newPage()
  const phones=await Promise.all([320,390,375,360].map(width=>browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:640}})))
  const errors=[]
  for(const page of [tv,...phones]){
   page.setDefaultTimeout(18000)
   page.on('pageerror',e=>errors.push(e.message))
  }
  await tv.goto('http://127.0.0.1:'+(process.env.PORT||3265)+'/sala?id=46')
  await tv.click('#tv');await tv.waitForSelector('#fill')
  for(const [i,p] of phones.entries()){
   await p.goto(tv.url());await p.fill('#name','Jugador '+i);await p.press('#name','Enter')
   await p.waitForSelector('.lobby')
  }
  await tv.click('.start')
  await Promise.all(phones.map(async(p,i)=>{
   await p.tap('[data-a=chip1][data-v="5"]')
   await p.tap('[data-a=put1][data-v="red"]')
   await p.getByText('45 fichas').waitFor()
   await p.tap('[data-a=undo1]')
   await p.tap('[data-a=chip1][data-v="'+(i<2?'0':'50')+'"]')
   await p.tap('[data-a=put1][data-v="'+(i%2?'black':'red')+'"]')
   await p.tap('[data-a=lock1]')
  }))
  await tv.waitForSelector('.rl-wheel[data-key="1spin"]')
  const ball=tv.locator('.reu-ball'),a=await ball.getAttribute('transform')
  await tv.waitForTimeout(330)
  assert.notEqual(await ball.getAttribute('transform'),a)
  await tv.waitForSelector('.rl-wheel[data-key="2bet"]')
  const p=await Promise.any(phones.slice(0,2).map(async phone=>{await phone.waitForSelector('.rl-forecast');return phone}))
  const red=p.locator('[data-a=predict2][data-v=red]')
  for(const expected of ['true','false','true']){
   await red.tap()
   await p.waitForSelector('[data-v=red][aria-pressed='+expected+']')
  }
  for(const phone of phones)assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Botones de pronóstico',await red.boundingBox())
  for(const phone of phones)if(await phone.locator('[data-a=put2]').count()){
   await phone.tap('[data-a=put2][data-v=red]')
   await phone.tap('[data-a=lock2]:enabled')
  }
  console.log(await tv.locator('.rl-rank').innerText())
  await p.locator('.rl-forecast').filter({hasText:/Aciertos · [01] de 1/}).waitFor({timeout:42000})
  console.log(await p.locator('.rl-forecast').innerText())
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

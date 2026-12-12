// PORT=3230 node tests/mejora2.cjs (servidor de esta copia en marcha)
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../accion.js')
const {init,act,tick,bot,view,publicState}=globalThis.accion
function kitchen(n,auto=true){
  const g={id:1,names:Array.from({length:n},(_,i)=>'Chef '+(i+1)),scores:Array(n).fill(0),bots:Array(n).fill(auto),t:0,done:false}
  init(g)
  return g
}
function teamwork(){
  const g=kitchen(2,false)
  const wave=g.s.wave
  for(let i=0;i<2;i++){
    assert.equal(g.s.trays[0].hot,false)
    act(g,0,'add','0')
    act(g,1,'toss','0')
    g.t=g.s.next
    tick(g)
  }
  const station=g.s.trays.findIndex(Boolean)
  const tray=g.s.trays[station]
  assert.equal(tray.hot,true)
  act(g,station,'add','0')
  act(g,1-station,'toss',String(station))
  act(g,station,'grill','0')
  act(g,station,'flip','0')
  assert.deepEqual(g.scores,[2,2])
  g.t=tray.ready+.1
  tick(g)
  act(g,station,'flip','0')
  assert.equal(g.s.wave,wave+5)
  assert.equal(g.s.streak,3)

  const round=kitchen(2,false)
  const b=round.s.trays[0]
  b.hot=true
  act(round,0,'add','0')
  act(round,0,'walk','1')
  assert.equal(round.s.chefs[0].at,1)
  assert.equal(round.s.trays[0],b)
  act(round,0,'toss','0')
  act(round,0,'walk','-1')
  assert.deepEqual(b.made,[0,1])
  act(round,0,'grill','0')
  round.t=b.ready+3
  tick(round)
  assert.ok(b.burnt)
  assert.deepEqual(round.scores,[0,0])
  act(round,0,'rescue','0')
  assert.ok(!b.burnt)
  act(round,0,'grill','0')
  round.t=b.ready+.1
  tick(round)
  act(round,0,'flip','0')
  assert.deepEqual(round.scores,[1,1])

  const rush=kitchen(3,false)
  rush.s.total=5
  rush.scores.fill(5)
  rush.t=rush.s.wave
  tick(rush)
  assert.equal(rush.s.surge,rush.t)
  const target=rush.s.trays.findIndex(t=>t?.crab)
  assert.ok(target>=0)
  act(rush,target,'rescue','0')
  assert.ok(!rush.s.trays[target].crab)
}
function simulate(){
  teamwork()
  const g=kitchen(2,false)
  act(g,0,'add','0')
  act(g,0,'add','0')
  act(g,0,'slide','1')
  assert.deepEqual(g.scores,[0,0])
  act(g,1,'add','0')
  assert.deepEqual(g.scores,[1,1])
  const random=Math.random
  try{
    for(let n=2;n<=6;n++){
      const totals=[]
      for(let trial=1;trial<=6;trial++){
        let seed=n*100+trial
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
        const game=kitchen(n)
        for(let frame=1;frame<=game.limit*20&&!game.done;frame++){
          game.t=frame/20
          if(frame%8===0)game.names.forEach((_,i)=>bot(game,i))
          tick(game)
          assert.ok(game.scores.every(x=>x===game.s.total&&x>=0))
          if(trial===1&&frame%31===0){
            for(let i=-1;i<n;i++){
              const html=view({...game,s:publicState(game,i)},i)
              assert.doesNotMatch(html,/NaN|undefined|Infinity|\[object Object\]/)
              if(i<0)assert.doesNotMatch(html,/data-a=/)
            }
          }
        }
        totals.push(game.s.total)
      }
      console.log(n,'bots · pedidos',totals)
      assert.ok(totals.every(x=>x===8))
    }
  }finally{Math.random=random}
}
async function check(page){
  const issues=await page.evaluate(()=>{
    const problems=[]
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('desbordamiento horizontal')
    for(const node of document.querySelectorAll('.ac-wrap button,.board')){
      const r=node.getBoundingClientRect()
      if(r.width<44||r.height<44||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||node.scrollWidth>node.clientWidth+2)
        problems.push([node.dataset.a||node.tagName,r.toJSON(),node.scrollWidth-node.clientWidth])
    }
    return problems
  })
  assert.deepEqual(issues,[],JSON.stringify([page.viewportSize(),issues]))
}
async function play(browser){
  const url='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?'
  const tv=await browser.newPage({viewport:{width:1366,height:768}})
  const pad=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  const errors=[]
  for(const page of [tv,pad]){
    page.setDefaultTimeout(8000)
    page.on('pageerror',e=>errors.push(e.message))
  }
  let scores
  tv.on('websocket',socket=>socket.on('framereceived',({payload})=>{
    const {g}=JSON.parse(payload)
    if(g)scores=g.scores
  }))
  await tv.goto(url+'id=1')
  await tv.click('#tv')
  await pad.goto(url+'code='+await tv.innerText('.invite strong'))
  await pad.fill('#name','Azul')
  await pad.tap('form button[type=submit]')
  await pad.waitForSelector('.people .me')
  await tv.click('#fill')
  await tv.click('.start:enabled')
  await tv.waitForSelector('.tv .board')
  await pad.waitForSelector('.remote .ac-wrap')
  assert.equal(await tv.locator('.pad button').count(),0)
  const board=await tv.locator('.board').innerHTML()
  await check(tv)
  await check(pad)
  await pad.tap('#toggle-screen')
  await pad.waitForSelector('.combined .board')
  for(const [width,height] of [[320,568],[390,844],[640,320],[844,390]]){
    await pad.setViewportSize({width,height})
    await pad.waitForTimeout(140)
    await check(pad)
  }
  assert.notEqual(await tv.locator('.board').innerHTML(),board,'El escenario debe seguir animado')
  await pad.tap('button[data-a=add]')
  await pad.waitForSelector('button[data-a=add]:disabled')
  await pad.tap('button[data-a=slide][data-v="1"]')
  const deadline=Date.now()+3000
  while(!scores?.[0]&&Date.now()<deadline)await tv.waitForTimeout(50)
  await tv.waitForSelector('.ac-flash',{timeout:1000})
  assert.deepEqual(scores,[1,1])
  assert.deepEqual(errors,[])
  console.log('Chrome · pedido móvil + bot, TV y cuatro formatos correctos')
}
;(async()=>{
  simulate()
  const executablePath=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)
  const browser=await chromium.launch({executablePath})
  try{await play(browser)}finally{await browser.close()}
})()

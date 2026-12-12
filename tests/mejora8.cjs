// Con el servidor en el mismo puerto: PORT=3230 node tests/mejora8.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
require('../puzles.js')
const {init,act,publicState,tick}=globalThis.puzles
const url='http://127.0.0.1:'+(process.env.PORT||3230)+'/sala'

function rules(){
 const g={id:26,names:['Ana','Mía','Leo'],scores:[0,0,0],t:0}
 init(g)
 const s=g.s,q=s.pr[0],send=(i,a,v=0)=>act(g,i,a+s.seq,String(v))
 const unchanged=fn=>{const before=JSON.stringify(g);fn();assert.equal(JSON.stringify(g),before)}
 for(const a of ['tone','cameo','remix'])unchanged(()=>send(0,a,99))
 const visible=publicState(g,-1)
 send(0,'pick',1);send(0,'extra',1)
 send(0,'tone',2);send(0,'cameo',2)
 const old=q.more.slice()
 send(0,'remix')
 assert.notDeepEqual(q.more,old)
 assert.equal(q.pick,1)
 assert.equal(q.extra,-1)
 unchanged(()=>send(0,'remix'))
 unchanged(()=>send(0,'ok'))
 assert.deepEqual(publicState(g,-1),visible)
 for(const i of [0,1,2]){
  send(i,'pick',1);send(i,'extra',0);send(i,'ok')
  unchanged(()=>send(i,'tone',3))
 }
 tick(g)
 assert.equal(s.phase,'vote')
 assert.equal(publicState(g,-1).hidden,undefined)
 const order=s.hidden.order
 assert.ok(JSON.stringify(s.d.lines[order.indexOf(0)]).includes('Mía'))
 for(const i of [0,1,2]){
  unchanged(()=>send(i,'pick',order.indexOf(i)))
  send(i,'pick',order.indexOf((i+1)%3));send(i,'ok')
 }
 tick(g)
 assert.equal(s.phase,'result')
 assert.deepEqual(g.scores,[1,1,1])
 console.log('✓ Privacidad, cambio único, cierre, sin autovoto y triple empate')
}

async function check(page,label){
 const metrics=await page.evaluate(()=>({
  x:document.documentElement.scrollWidth-innerWidth,
  y:Math.round(document.querySelector('.pz').getBoundingClientRect().bottom-innerHeight),
  tiny:[...document.querySelectorAll('.pzhand button')].filter(el=>el.offsetWidth<44||el.offsetHeight<44).map(el=>el.textContent)
 }))
 console.log(label,metrics)
 if(process.env.DUB_SHOTS)console.log('IMAGE '+(await page.screenshot({fullPage:true,type:'jpeg',quality:65})).toString('base64'))
 assert.ok(metrics.x<=1,label+' desborda horizontalmente')
 assert.deepEqual(metrics.tiny,[])
}

async function run(){
 rules()
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const tv=await b.newPage({viewport:{width:1366,height:768}})
  const mobile=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  const errors=[]
  for(const page of [tv,mobile]){
   page.setDefaultTimeout(13000)
   page.on('pageerror',e=>errors.push(e.message))
  }
  await tv.goto(url+'?id=26')
  await tv.click('#tv')
  await mobile.goto(url+'?code='+await tv.innerText('.invite strong'))
  await mobile.fill('#name','Claudia')
  await mobile.press('#name','Enter')
  await tv.waitForSelector('.people span')
  for(let n=2;n<=10;n++){
   await tv.click('#bot')
   await tv.waitForSelector('.people span:nth-child('+n+')')
  }
  await tv.click('.start')
  await mobile.waitForSelector('.pzpick button')
  const tap=selector=>mobile.locator(selector).first().tap()
  await tap('.pzpick button')
  await tap('[data-a^=cameo][data-v="1"]')
  await tap('[data-a^=cameo][data-v="2"]')
  await tap('[data-a^=tone][data-v="1"]')
  await tap('[data-a^=tone][data-v="2"]')
  await tap('[data-a^=remix]')
  await mobile.waitForSelector('[data-a^=remix]:enabled',{state:'detached'})
  await tap('.pzextra button')
  await mobile.waitForSelector('.pzconfirm [data-a]')
  await check(mobile,'Edición')
  await tap('.pzconfirm [data-a]')
  await mobile.waitForSelector('[data-phase=vote]')
  assert.equal(await mobile.locator('.pzpick button').count(),9)
  await tv.waitForSelector('[data-phase=vote]')
  await check(tv,'TV voto')
  await check(mobile,'Móvil voto')
  await tap('.pzpick button')
  await tap('.pzconfirm [data-a]')
  await tv.waitForSelector('.pzresult')
  await check(tv,'TV resultado')
  await check(mobile,'Móvil resultado')
  assert.deepEqual(errors,[])
  console.log('✓ Chrome con mando táctil y nueve bots')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

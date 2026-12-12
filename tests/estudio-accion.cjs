// PORT=3301 node tests/estudio-accion.cjs  ·  --node para el motor aislado
const assert=require('node:assert/strict')
require('../accion.js')
const {init,act,tick,view,publicState}=globalThis.accion
function game(id,n=4){
  const g={id,t:0,names:Array.from({length:n},(_,i)=>'J'+i),scores:Array(n).fill(0)}
  init(g)
  return g
}
function seat(g,p){return view({...g,s:publicState(g,p)},p)}
{
  const g=game(1)
  assert.match(seat(g,-1),/Puesto 1 · Añadir/)
  act(g,0,'add',0)
  assert.match(seat(g,-1),/Pasar → al 2/)
  act(g,0,'slide',1)
  assert.match(seat(g,-1),/Puesto 2 · Añadir/)
  act(g,1,'add',0)
  assert.match(seat(g,-1),/Pasar ← al 1/)
  act(g,1,'slide',-1)
  assert.equal(g.s.total,1)
  assert.doesNotMatch(seat(g,-1),/Puesto 1 · Añadir/)
}
{
  const g=game(1)
  g.s.total=2
  g.s.trays[0].hot=true
  act(g,0,'add',0)
  assert.match(seat(g,1),/Dúo · 🧊 al 1/)
  assert.doesNotMatch(seat(g,0),/Dúo · 🧊 al 1/)
  act(g,1,'toss',0)
  assert.equal(g.s.trays[0].iced,true)
}
{
  const g=game(1)
  g.s.total=3
  g.s.trays[0].hot=true
  g.s.trays[2]={...g.s.trays[0],items:[2,3],made:[]}
  act(g,0,'add',0);act(g,2,'add',0)
  assert.match(seat(g,3),/Lanza 🥝 con #3/)
  assert.match(seat(g,3),/data-a="toss" data-v="2"[^>]*data-duo/)
  assert.match(seat(g,1),/Lanza 🧊 con #1/)
  g.t=3.1
  assert.doesNotMatch(seat(g,3),/data-duo/)
}
{
  const g=game(3,6)
  g.s.ball.owner=0
  act(g,4,'kick',0)
  assert.match(seat(g,0),/A #5/)
  act(g,0,'kick',0)
  assert.equal(g.s.ball.receiver,4)
  assert.match(seat(g,4),/ac-receive/)
  assert.doesNotMatch(seat(g,2),/ac-receive/)
  act(g,4,'kick',2)
  assert.match(seat(g,4),/Tiro bajo listo/)
  assert.doesNotMatch(seat(g,4),/¡Tira!/)
  assert.doesNotMatch(seat(game(3,2),-1),/pasa a/)
  Object.assign(g.s.ball,{x:680,y:80,vx:12,vy:0})
  g.t=.05;tick(g)
  assert.doesNotMatch(seat(g,4),/ac-receive/)
}
{
  const g=game(5)
  act(g,0,'guess',0)
  act(g,2,'guess',1)
  act(g,3,'guess',0)
  for(const p of [-1,0,1,2,3]){
    assert.deepEqual(publicState(g,p).picks,[-1,-1,p===2?1:-1,p===3?0:-1])
  }
  act(g,0,'zone',1);act(g,1,'zone',2);tick(g)
  act(g,2,'guess',2)
  assert.equal(g.s.picks[2],1)
  assert.doesNotMatch(seat(g,2),/Acertaste/)
  g.t=1;tick(g)
  assert.match(seat(g,2),/Acertaste! · Racha 1/)
  assert.deepEqual(publicState(g,-1).runs,[0,0,0,0])
  assert.deepEqual(g.scores,[1,0,1,0])
  g.t=2;tick(g)
  assert.ok(g.s.picks.every(v=>v===-1))
}
{
  const g=game(8)
  assert.match(seat(g,1),/Reserva plazas/)
  ;[g.s.safe,g.s.people[g.s.safe]-1,...g.s.gates].forEach((v,i)=>act(g,i,'pick',v))
  tick(g)
  assert.match(seat(g,1),/Ahora · Elige isla/)
  assert.equal(publicState(g,1).safe,-1)
}
{
  const g=game(11)
  g.t=g.s.end-1.6
  assert.match(seat(g,-1),/Faltan 4/)
  assert.equal(publicState(g,0).target.filter(v=>v>=0).length,1)
  act(g,0,'cue',0)
  assert.match(seat(g,-1),/Faltan 3/)
}
{
  const g=game(14)
  act(g,0,'road',g.s.have[0])
  assert.match(seat(g,0),/Une los bordes/)
  act(g,0,'road',g.s.want[0])
  assert.match(seat(g,0),/Encaja · Faltan 3/)
}
{
  const g=game(17)
  g.s.bikes[0].x=15.999
  assert.match(seat(g,0),/pasas a pedales/)
  tick(g)
  assert.match(seat(g,0),/Pedales · #2 dirige/)
  const before=g.s.bikes[0].lane
  act(g,0,'lane',0)
  assert.equal(g.s.bikes[0].lane,before)
}
{
  const g=game(20)
  assert.deepEqual(publicState(g,0).code,[])
  assert.match(seat(g,3),/Dicta el código/)
  assert.doesNotMatch(seat(g,2),/Dicta el código/)
}
for(const n of [2,3,4]){
  const g=game(23,n),grab=n>=3?2:0,send=n===4?3:1
  g.s.items.fill(-1);g.s.items[8]=g.s.items[16]=0
  act(g,grab,'grab',0)
  assert.match(seat(g,send),/¡Envía/)
  act(g,send,'send',0)
  g.t=1
  assert.match(seat(g,0),/Horizontal · → 2/)
  assert.match(seat(g,1),/Vertical · ↓ 1/)
  act(g,0,'axis',1);act(g,1,'axis',1);g.t+=.2;act(g,0,'axis',1)
  act(g,grab,'grab',0);act(g,send,'send',0)
  assert.equal(g.s.total,6)
}
{
  const g=game(25)
  Object.assign(g.s.fly,{end:g.s.players[0].x,duration:1})
  g.t=.56;act(g,0,'volley',0)
  assert.match(seat(g,0),/Preparado/)
  g.t=.66;tick(g)
  assert.match(seat(g,-1),/#3 · 2º toque/)
  g.t+=1.3;act(g,0,'volley',2)
  assert.equal(g.s.fly.pass,0)
  act(g,2,'volley',2)
  assert.equal(g.s.fly.height,225)
}
{
  const g=game(27,5)
  g.s.tilt=13
  assert.match(seat(g,1),/Derecha · ¡Levanta!/)
  assert.match(seat(g,0),/Izquierda · Espera/)
  g.s.velocity=-3
  assert.doesNotMatch(seat(g,1),/Derecha · ¡Levanta!/)
}
{
  const g=game(29)
  assert.match(seat(g,0),/↶ ↑ Izq/)
  assert.match(seat(g,1),/↶ ↓ Izq/)
  act(g,0,'turn',1);g.t=1.5;tick(g)
  assert.match(seat(g,0),/↶ → Izq/)
}
console.log('12 motores de acción · ayudas, relevos, privacidad y puntuación OK')

async function chrome(){
  const {chromium}=require('playwright')
  const browser=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)})
  const base='http://127.0.0.1:'+(process.env.PORT||3301)+'/sala?'
  const errors=[]
  try{
    const open=async(phone=false)=>{
      const page=await browser.newPage(phone?{viewport:{width:320,height:568},hasTouch:true,isMobile:true}:{viewport:{width:1366,height:768}})
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(20000)
      return page
    }
    // Vista de la grúa con reloj real de CSS. Los pasos de simulación se fijan
    // aquí para poder distinguir cambios de estado y movimiento decorativo.
    const demo=await open()
    await demo.goto(base+'id=23')
    await demo.waitForSelector('#tv')
    const report=await demo.evaluate(()=>{
      const g={id:23,names:['A','B','C','D'],scores:[0,0,0,0],t:0}
      accion.init(g)
      const mount=document.createElement('div')
      document.body.append(mount)
      const draw=()=>accion.view(g,-1)
      const changes=(start=1)=>{
        let count=0,prev=''
        for(let i=0;i<20;i++){
          g.t=start+i/20
          const next=draw()
          if(next!==prev)count++
          prev=next
        }
        return count
      }
      const idle=changes()
      mount.innerHTML=draw()
      const lamps=mount.querySelectorAll('.bulb23').length
      const boxes=mount.querySelectorAll('[href="#bay230"]').length
      const toy=mount.querySelector('use[href^="#plush23"]').getBBox().width
      g.t=2
      const before=draw()
      accion.act(g,0,'axis',1)
      const moved=draw()!==before && g.s.x===3
      accion.act(g,2,'grab',0)
      accion.act(g,3,'send',0)
      mount.innerHTML=draw()
      const rush=mount.querySelectorAll('.rush23').length
      const active=changes(3)
      return {idle,active,boxes,lamps,toy,moved,rush}
    })
    assert.equal(report.boxes,24)
    assert.equal(report.lamps,13)
    assert.equal(report.rush,3)
    assert.ok(report.toy>30&&report.moved)
    assert.equal(report.idle,1)
    assert.ok(report.active<=11&&report.active>=9)
    console.log('Chrome · grúa',report)
    await demo.close()
    const tv=await open()
    await tv.goto(base+'id=5')
    await tv.click('#tv')
    const code=await tv.locator('.invite strong').innerText()
    const pads=[],frames=[]
    for(let i=0;i<3;i++){
      const page=await open(true)
      frames[i]=[]
      page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
        const m=JSON.parse(payload)
        if(m.phase==='play')frames[i].push(m.g.s)
      }))
      await page.goto(base+'code='+code)
      await page.fill('#name','Silla '+(i+1))
      await page.tap('form button[type=submit]')
      await page.waitForSelector('.people .me')
      pads.push(page)
    }
    await tv.click('.start:enabled')
    const guess=pads[2].locator('[data-a=guess][data-v="1"]')
    await guess.tap()
    await pads[2].waitForSelector('[data-a=guess].ac-lit')
    const bounds=await guess.boundingBox()
    assert.ok(bounds.width>=44&&bounds.height>=44&&bounds.y+bounds.height<=568)
    await Promise.all([0,1].map(i=>pads[i].tap('[data-a=zone][data-v="'+(i+1)+'"]')))
    await pads[2].waitForFunction(()=>document.querySelector('.hint')?.textContent.includes('Racha 1'),null,{timeout:5000})
    assert.ok(frames[2].some(s=>s.picks[2]===1&&s.runs[2]===1))
    for(const list of frames.slice(0,2)){
      assert.ok(list.length>0&&list.every(s=>s.picks[2]===-1&&s.runs[2]===0))
    }
    assert.equal(await tv.locator('[data-a=guess]').count(),0)
    assert.deepEqual(errors,[])
    console.log('Chrome · TV y tres mandos · pronóstico táctil privado y resultado en directo OK')
  }finally{await browser.close()}
}
if(!process.argv.includes('--node'))chrome().catch(error=>{console.error(error);process.exitCode=1})

// PORT=3302 node server.cjs y, en otra terminal, node tests/estudio-carreras.cjs
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../fiesta.js')
const {init,act,tick,bot,publicState,view}=fiesta
function game(id,n=4){
  const g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre largo '+i),scores:Array(n).fill(0)}
  init(g)
  return g
}
function at(g,t){g.t=t;tick(g)}
const screen=(g,p=-1)=>view({...g,s:publicState(g,p)},p)
function mechanics(){
  let g=game(31,2)
  g.s.training=false
  const [a,b]=g.s.racers
  b.d=60
  for(let f=1;f<=11;f++){
    g.t=9+f/20
    act(g,0,'gas',1)
    act(g,1,'gas',1)
    tick(g)
  }
  assert(a.launch>g.t&&a.tow===1)
  b.d=a.d-5
  at(g,9.6)
  assert(a.pass>g.t&&a.place===1&&!a.draft)
  const paths=new Set(),times=[]
  for(let course=0;course<5;course++){
    for(const days of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
      g=game(31,2)
      Object.assign(g.s,{days,course})
      paths.add(screen(g).match(/id="gp31Route\d" d="([^"]+)"/)[1])
      for(let f=1;!g.done&&f<=1660;f++){
        g.t=f/20
        if(f%2===0)act(g,0,'gas',1)
        if(f%8===0)bot(g,1)
        tick(g)
      }
      assert(g.done&&g.s.racers[1].finished&&g.scores[1]>g.scores[0])
      times.push(g.t)
    }
  }
  assert.equal(paths.size,5)
  console.log('30 carreras, 5 trazados. Duración con gas fijo y bot',Math.min(...times),Math.max(...times))
  g=game(31,6)
  g.s.racers[1].d=550
  g.s.racers[1].v=175
  assert.match(screen(g,0),/gp-guide approach/)
  assert.match(screen(g,1),/gp-guide corner/)
  assert.equal(screen(g).match(/class="fi-pit-cell"/g).length,6)
  assert.match(screen(g,1),/>Suelta<\/span>/)
  g=game(32,8)
  at(g,23)
  g.s.lanes=[0,1,2]
  g.s.target=0
  const audience=screen(g),driver=screen(g,0)
  assert.match(screen(g,1),/Luego Centro/)
  g.s.target=1
  assert.equal(screen(g),audience)
  assert.equal(screen(g,0),driver)
  assert.match(screen(g,1),/Luego Abajo/)
  at(g,23.7)
  assert.match(screen(g,1),/Di «Abajo»/)
  act(g,0,'lane',2)
  assert.match(screen(g,1),/✓ ◆ Abajo/)
  g=game(32,8)
  at(g,35);at(g,40.6)
  assert.match(screen(g,0),/DI EL COLOR/)
  assert.match(screen(g,1),/ELIGE CARRIL/)
  assert.doesNotMatch(screen(g,0),/data-a=/)
  at(g,42)
  assert.equal(publicState(g,1).target,null)
  assert.equal(publicState(g,0).target,g.s.target)
  act(g,0,'lane',(g.s.teams[0].pos+1)%3)
  assert.equal(g.s.teams[0].pos,1)
  act(g,1,'lane',g.s.lanes.indexOf(g.s.target))
  at(g,42+g.s.gold+.25)
  act(g,0,'magnet',1)
  const score=g.scores[0]
  at(g,47.6)
  assert.equal(g.scores[1],score+3)
  g=game(33)
  g.s.boost=1
  act(g,0,'piece',2);at(g,4)
  assert.match(screen(g,0),/Rápida → Lenta/)
  assert.equal(g.s.need,0)
  g=game(34,2)
  at(g,6)
  for(let f=1;f<=6;f++){g.t=6+f/20;act(g,0,'brake',1);tick(g)}
  assert.equal(g.s.riders[0].charge,1)
  g=game(35)
  at(g,4.5);act(g,0,'pass',0)
  at(g,5.1);act(g,2,'catch',0)
  at(g,7.1)
  assert.match(screen(g,2),/600 ms/)
  at(g,9)
  assert.equal(g.s.team[0].launch,null)
  g=game(36)
  g.s.target=2
  at(g,3.35);at(g,4)
  assert.match(screen(g,0),/TÚ · 1/)
  at(g,5.3);assert.doesNotMatch(screen(g,0),/TÚ · 1/)
  g=game(37)
  Object.assign(g.s,{olive:120,progress:9.5})
  at(g,.05)
  assert.equal(g.s.progress,9.5)
  for(let f=2;f<=11;f++){g.s.angle=g.s.olive=0;at(g,f/20)}
  assert.equal(g.s.served,1)
  g=game(38,8)
  for(let j=0;j<6;j++){at(g,12*j);at(g,12*j+8)}
  at(g,72)
  assert.equal(publicState(g,-1).closures.length,3)
  assert(publicState(g,-1).avatar.every(x=>x===null))
  assert.match(screen(g),/Cierres/)
  g=game(39)
  at(g,4)
  assert.match(screen(g),/Otra vez al uno/)
  assert.equal(publicState(g,-1).line,'')
  g=game(40)
  g.s.place=[0,1,2,3];g.s.hidden=2
  act(g,0,'pose',1);act(g,1,'pose',1)
  assert.doesNotMatch(screen(g),/Se tapan/)
  at(g,6);assert.match(screen(g),/Se tapan · A/)
  g=game(41)
  const d=g.s.director,p=(d+1)%4
  act(g,d,'cue',0);at(g,2)
  act(g,p,'play',1);act(g,p,'play',0)
  act(g,d,'cue',1);act(g,d,'cue',0)
  assert.equal(publicState(g,p).changed,null)
  assert.equal(publicState(g,p).fake,-1)
  at(g,9);assert.equal(g.scores[p],2)
  g=game(42)
  const sender=g.s.sender,to=(sender+1)%4
  act(g,sender,'send',to);at(g,.35)
  assert.match(screen(g,to),/post-arrival/)
  assert.equal(publicState(g,-1).condition,-1)
  act(g,to,'answer',0);assert.equal(g.s.to,-1)
  g=game(49,12)
  for(let j=1;j<=7;j++){
    const t=(j-1)*5.5+g.s.impact/1000
    at(g,t);act(g,0,'egg',j*10000+g.s.impact)
    act(g,0,'egg',j*10000+g.s.impact+10)
    assert.equal(publicState(g,1).taps[0],null)
    at(g,t+.8);assert.equal(g.scores[0],500*(j-1))
    at(g,j*5.5)
  }
  assert(g.done)
  console.log('Reglas y privacidad de 13 títulos verificadas')
}
async function mobile(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('attribute'))errors.push(m.text())})
    await page.addInitScript(()=>{window.WebSocket=class extends WebSocket{constructor(...a){super(...a);window.socket=this}}})
    await page.goto('http://127.0.0.1:'+(process.env.PORT||3302)+'/sala?id=31')
    for(const [width,height] of [[320,568],[390,844],[740,360]]){
      await page.setViewportSize({width,height})
      const bad=await page.evaluate(()=>{
        const issues=[]
        for(const [id,t,p=0,tv=false] of [[31,1,0,true],[32,42,0,true],[32,42,1,true],[31,1],[32,23],[32,42],[32,42,1],[33,5],[34,6.4],[35,4],[36,10.6],[37,1],[38,73],[39,9],[40,4],[41,3],[42,1.5],[42,2,1],[49,1]]){
          const n=id===49?12:[31,34].includes(id)?6:8
          const g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre largo '+i),scores:Array(n).fill(0)}
          fiesta.init(g)
          if(id===38)g.s.guide=7
          if(id===41)g.s.director=7
          if(id===42)g.s.sender=0
          for(let f=1;f<=20*t;f++){
            g.t=f/20
            fiesta.tick(g)
            if(id===42&&p===1&&f===30)fiesta.act(g,0,'send',1)
          }
          socket.onmessage({data:JSON.stringify({phase:'play',id,p,tv,players:g.names.map(name=>({name})),g:{...g,s:fiesta.publicState(g,p)},admin:true})})
          const keys=[...document.querySelectorAll('.game button[data-a],.egg-game button,#joystick')]
          const rects=keys.map(el=>el.getBoundingClientRect())
          if(!keys.length||document.documentElement.scrollWidth>innerWidth||rects.some(r=>r.width<44||r.height<44||r.bottom>innerHeight+1||r.right>innerWidth+1))
            issues.push([id,t,p,tv,rects.map(r=>[r.width,r.height,r.bottom].map(Math.round))])
        }
        return issues
      })
      console.log(width,JSON.stringify(bad))
      errors.push(...bad)
    }
    for(const [width,height] of [[1280,720],[1920,1080]]){
      await page.setViewportSize({width,height})
      const bad=await page.evaluate(()=>{
        const issues=[]
        for(const id of [31,32]){
          const n=id===31?6:8
          const g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre largo '+i),scores:Array(n).fill(0)}
          fiesta.init(g)
          if(id===31){
            g.s.training=false
            g.s.racers.forEach((v,i)=>Object.assign(v,{v:178,d:i%2?555:12,place:i+1}))
          }
          socket.onmessage({data:JSON.stringify({phase:'play',id,p:-1,tv:true,players:g.names.map(name=>({name})),g:{...g,s:fiesta.publicState(g,-1)},admin:true})})
          const cells=[...document.querySelectorAll('.fi-pit-cell')]
          if(cells.length!==(id===31?6:4))issues.push([id,'dorsales'])
          for(const cell of cells){
            const r=cell.getBoundingClientRect()
            if(r.bottom>innerHeight||cell.scrollWidth>cell.clientWidth+1)issues.push([id,r.bottom,cell.scrollWidth,cell.clientWidth])
          }
        }
        return issues
      })
      console.log('TV',width,JSON.stringify(bad))
      errors.push(...bad)
    }
    const metrics=await page.evaluate(()=>{
      const half=390+126*Math.PI
      const g={id:31,t:0,names:['Ana','Bruno','Celia'],scores:[0,0,0]}
      fiesta.init(g)
      const root=document.createElement('div')
      let error=0,angle=0
      for(let course=0;course<5;course++){
        g.s.course=course
        root.innerHTML=fiesta.view(g,1)
        const [start,a,b]=root.querySelector('path[id^=gp31Route]').getAttribute('d').split('L')
        const paths=[start+'L'+a,'M'+a.split('C').at(-1).split(' ').slice(-2).join(' ')+'L'+b.slice(0,-1)]
        for(const [j,d] of paths.entries()){
          const ref=document.createElementNS('http://www.w3.org/2000/svg','path')
          ref.setAttribute('d',d)
          const length=ref.getTotalLength()
          for(let k=0;k<40;k++){
            g.s.racers[1].d=half*(j+k/40)
            const html=fiesta.view(g,1)
            const [x,y,rotation]=Array.from(html.matchAll(/translate\((-?\d+) (-?\d+)\) rotate\((-?\d+)\) scale\(0.97\)/g)).at(-1).slice(1).map(Number)
            const pos=k*length/40,q=ref.getPointAtLength(pos),r=ref.getPointAtLength(pos+1)
            error=Math.max(error,Math.hypot(q.x-x,q.y-y))
            angle=Math.max(angle,Math.acos(Math.cos(rotation*Math.PI/180-Math.atan2(r.y-q.y,r.x-q.x)))*180/Math.PI)
          }
        }
      }
      return {error,angle}
    })
    console.log('400 muestras geométricas',metrics)
    assert(metrics.error<1&&metrics.angle<3)
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
// Coste aislado del generador de vista. No incluye red, reconciliación ni pintura.
function measure(){
  for(const id of [31,32,38,39,49]){
    const g=game(id,id===31?6:id===49?12:8)
    if(id===31){g.s.days=[1,0,2];g.s.course=4}
    for(let f=1;f<=(id===38?1460:id===31?200:80);f++){
      g.t=f/20
      if(f%8===0)g.names.forEach((v,p)=>bot(g,p))
      tick(g)
    }
    const frame={...g,s:publicState(g,0)},runs=[]
    for(let i=0;i<350;i++){
      const start=performance.now()
      view(frame,0)
      if(i>=50)runs.push(performance.now()-start)
    }
    runs.sort((a,b)=>a-b)
    console.log(id,'p50/p95 de vista en ms',runs[150].toFixed(3),runs[285].toFixed(3))
  }
}
mechanics()
measure()
mobile().catch(e=>{console.error(e);process.exitCode=1})

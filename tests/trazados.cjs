// node tests/trazados.cjs · Chrome local, sin servidor.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
require('../fiesta.js')
const half=390+126*Math.PI
function race(seed,n){
  const g={id:31,t:0,names:Array.from({length:n},(_,i)=>'Piloto '+i),scores:Array(n).fill(0)}
  const random=Math.random
  try{Math.random=()=>seed;fiesta.init(g)}finally{Math.random=random}
  return g
}

async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    await page.addScriptTag({path:require.resolve('../fiesta.js')})
    const routes=new Set()
    for(const seed of [.05,.5,.95]){
      const g=race(seed,3)
      const route=g.s.course
      const result=await page.evaluate(({g,half})=>{
        // El segundo de tres pilotos va por el centro de la calzada.
        document.body.innerHTML=fiesta.view(g,1)
        const path=document.querySelector('path[id^=gp31Route]').getAttribute('d')
        const [start,first,second]=path.split('L')
        const sectors=[start+'L'+first,'M'+first.split('C').at(-1).split(' ').slice(-2).join(' ')+'L'+second.slice(0,-1)]
        let error=0,angle=0
        for(const [j,d] of sectors.entries()){
          const ref=document.createElementNS('http://www.w3.org/2000/svg','path')
          ref.setAttribute('d',d)
          const length=ref.getTotalLength()
          for(let i=0;i<80;i++){
            g.s.racers[1].d=half*(j+i/80)
            document.body.innerHTML=fiesta.view(g,1)
            const car=document.querySelector('svg').lastElementChild.transform.baseVal
            const {e:x,f:y}=car.getItem(0).matrix
            const pos=i*length/80,a=ref.getPointAtLength(pos),b=ref.getPointAtLength(pos+1)
            const delta=car.getItem(1).angle*Math.PI/180-Math.atan2(b.y-a.y,b.x-a.x)
            error=Math.max(error,Math.hypot(a.x-x,a.y-y))
            angle=Math.max(angle,Math.acos(Math.cos(delta))*180/Math.PI)
          }
        }
        return {path,error,angle}
      },{g,half})
      assert(result.error<1 && result.angle<3,JSON.stringify(result))
      routes.add(result.path)
      for(const days of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
        const game=race(seed,2)
        game.s.days=days
        for(let i=1;i<=game.limit*20&&!game.done;i++){
          game.t=i/20
          if(i%2===0)fiesta.act(game,0,'gas',1)
          if(i%8===0)fiesta.bot(game,1)
          fiesta.tick(game)
          assert.equal(game.s.course,route)
        }
        assert(game.s.racers[1].finished && game.scores[1]>game.scores[0],JSON.stringify({route,days,scores:game.scores}))
      }
      console.log('Circuito',route,'· error máximo',result.error.toFixed(2),'px /',result.angle.toFixed(2),'°')
    }
    assert.equal(routes.size,3)
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

const assert=require('node:assert/strict')
require('../accion.js')
const {init,act,bot,tick,view}=globalThis.accion
function start(id,bots){
  const g={id,bots,names:bots.map((_,i)=>'J'+i),scores:bots.map(()=>0),t:0}
  init(g)
  return g
}
function advance(g,to){
  for(let f=Math.round(g.t*20)+1;f<=to*20;f++){
    g.t=f/20
    if(f%8===0)g.bots.forEach((cpu,i)=>{if(cpu)bot(g,i)})
    tick(g)
  }
}
for(const p of [0,1]){
  const g=start(3,[0,1,2,3].map(i=>i!==p))
  assert.equal(g.s.ball.owner,p)
  act(g,p,'kick','0')
  advance(g,.45)
  assert.equal(g.s.stats[p].passes,1)
  act(g,p,'kick','1')
  advance(g,1.3)
  assert.equal(g.s.stats[p+2].passes,1)
  assert.equal(g.s.stats[p].shots,1)
}
assert.equal(start(3,[false,false]).s.ball.owner,-1)
for(const cpu of [true,false]){
  const g=start(1,[false,cpu])
  act(g,0,'add','0')
  assert.match(view(g,0),/✓ · 1\/2/)
  advance(g,1.9)
  assert.equal(g.s.total,0)
  advance(g,2.5)
  assert.equal(g.s.total,Number(cpu))
  if(!cpu)act(g,1,'toss','0')
  assert.deepEqual(g.scores,[1,1])
}
console.log('Pared inicial, remate y primer pedido OK')

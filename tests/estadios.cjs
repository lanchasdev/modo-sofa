const assert=require('node:assert/strict')
require('../accion.js')
const {init,act,tick,bot,view}=globalThis.accion
function start(id,n){
  const g={id,t:0,names:Array.from({length:n},(_,i)=>'J'+i),scores:Array(n).fill(0)}
  init(g)
  g.t=1
  return g
}
{
  const g=start(3,6),s=g.s
  s.ball.owner=0
  act(g,2,'kick',0)
  act(g,4,'kick',0)
  assert.match(view(g,0),/A #5/)
  assert.match(view(g,4),/¡Aquí!/)
  bot(g,0)
  tick(g)
  assert.equal(s.ball.owner,-1)
  assert.ok(s.ball.vy>0)
  assert.equal(s.pawns[4].call,0)
}
{
  const g=start(3,2),s=g.s,m=s.pawns[0]
  s.rules=[0,1,2]
  assert.match(view(g,-1),/id="street0"/)
  g.t=31
  Object.assign(m,{x:375,y:50})
  act(g,0,'kick',3)
  tick(g)
  assert.match(view(g,-1),/id="street1"/)
  assert.equal(m.reload,g.t)
  act(g,0,'kick',3)
  tick(g)
  assert.ok(m.reload>g.t)
  g.t=62
  tick(g)
  assert.match(view(g,-1),/id="street2"/)
}
{
  const g=start(3,4),s=g.s
  s.rules[0]=s.rule=2
  s.ball.owner=0
  act(g,0,'kick',0)
  for(let i=0;i<15&&s.ball.owner<0;i++){g.t+=.05;tick(g)}
  assert.equal(s.ball.owner,2)
  act(g,2,'kick',1)
  assert.ok(s.ball.double&&s.ball.power)
}
{
  const g=start(1,2),b=g.s.trays[0]
  b.hot=true
  act(g,0,'add',0)
  act(g,1,'toss',0)
  assert.ok(b.iced)
  act(g,0,'grill',0)
  g.t=b.ready+4
  tick(g)
  assert.ok(!b.burnt)
  g.t=b.ready+6
  tick(g)
  assert.ok(b.burnt)
  assert.match(view(g,1),/Agua a 1/)
  act(g,1,'splash',0)
  assert.ok(!b.burnt)
  b.crab=true
  act(g,1,'splash',0)
  assert.ok(!b.crab)
}
console.log('Peticiones, pistas, recarga, volea, hielo y agua OK')

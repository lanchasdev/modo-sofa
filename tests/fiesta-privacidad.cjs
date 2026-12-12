const assert=require('node:assert/strict')
require('../fiesta.js')
const game=id=>{
  const g={id,t:0,names:['Ana','Bruno','Celia','Diego'],scores:[0,0,0,0]}
  fiesta.init(g)
  return g
}
const state=(g,p=-1)=>JSON.parse(JSON.stringify(fiesta.publicState(g,p)))
const screen=(g,p=-1)=>fiesta.view({...g,s:state(g,p)},p)
let g=game(32)
assert.equal(state(g).target,null)
assert.equal(state(g,0).target,null)
assert.equal(state(g,1).target,g.s.target)

for(const [id,a,field] of [[33,'piece','votes'],[35,'route','vote'],[38,'walk','moves'],[40,'pose','pose']]){
  g=game(id)
  const before=screen(g)
  fiesta.act(g,0,a,1)
  assert.equal(state(g,0)[field][0],1)
  assert.equal(state(g,1)[field][0],null)
  assert.equal(state(g)[field][0],null)
  assert.equal(screen(g),before)
}
g=game(38)
assert.equal(state(g).guide,-2)
assert.equal(state(g).closed,-1)
assert.equal(state(g,g.s.guide).closed,g.s.closed)
assert(state(g).goals.every(x=>x===null))
assert(state(g).avatar.every(x=>x===null))
g=game(39)
assert.equal(state(g).line,'')
assert.equal(state(g).alt,-1)
assert.notEqual(state(g,g.s.alt).line,state(g,(g.s.alt+1)%4).line)

g=game(41)
const d=g.s.director,p=(d+1)%4
fiesta.act(g,d,'cue',1)
assert.equal(state(g,d).fake,1)
for(const [t,fake] of [[3,-1],[5.15,-1],[5.2,1],[6.4,1],[6.45,-1],[9,1]]){
  g.t=t
  fiesta.tick(g)
  if(t===5.2)fiesta.act(g,p,'play',1)
  assert.equal(state(g).fake,fake)
  assert.equal(state(g,p).fake,fake)
  assert.doesNotThrow(()=>screen(g))
  if(t<9)assert.equal(state(g).guess[p],null)
}
assert.equal(state(g).guess[p],1)
g=game(42)
const sender=g.s.sender,to=(sender+1)%4
assert.equal(state(g,to).condition,-1)
fiesta.act(g,sender,'send',to)
assert.equal(state(g,to).condition,g.s.condition)
assert.equal(state(g,(to+1)%4).condition,-1)
assert.equal(state(g).condition,-1)
g.t=6
fiesta.tick(g)
assert.equal(state(g,to).condition,-1)
console.log('Pistas, gestos y votos privados verificados')

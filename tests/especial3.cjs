const assert=require('node:assert/strict')
require('../subastas.js')
const {init,act,tick,view,publicState}=globalThis.subastas
const render=(g,p)=>view({...g,s:publicState(g,p)},p)
for(const id of [0,18]){
 const g={id,t:0,names:['Sol','Mar','Luz'],scores:[0,0,0]}
 init(g)
 const s=g.s,t=s.teams[0],lot=s.lots[0]
 if(id===0){
  t.bag.push(s.lots.find(l=>l.i===9))
  assert.match(render(g,0),/\+5 pts · Combo/)
  act(g,0,'raise',3)
  act(g,1,'raise',0)
  assert.equal(g.scores[0],5)
 }else{
  t.studio=lot.f
  const value=lot.val+2
  assert(render(g,0).includes('+'+value+' de valor ★'))
  for(let p=0;p<3;p++)act(g,p,'bid',3)
  tick(g)
  assert.match(render(g,-1),/Empate · gana por prioridad/)
  assert.equal(g.scores[0],value/100)
 }
 assert.equal(s.winner,0)
 assert.equal(t.coins,17)
 assert.equal(s.stage,'reveal')
 assert.match(render(g,-1),/Saldo 17/)
 act(g,0,'react',4)
 act(g,0,'react',0)
 act(g,0,'react',1)
 act(g,1,'react',2)
 assert.deepEqual(publicState(g,-1).emotes,[1,0,1])
 assert.deepEqual(publicState(g,1).reacts,[-1,2,-1])
 assert(!render(g,-1).includes('data-a='))
 assert.match(render(g,0),/aria-pressed="true" disabled/)
 g.t=s.end
 tick(g)
 act(g,2,'react',1)
 assert.equal(s.reacts,undefined)
}
console.log('Ganancias, desempate, privacidad y reacciones correctas')

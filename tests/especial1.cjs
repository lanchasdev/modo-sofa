const assert = require('node:assert/strict')
require('../fiesta.js')
function game(id){
  const g={id,t:0,names:['Ana','Bruno','Celia','Diego'],scores:[0,0,0,0]}
  fiesta.init(g)
  return g
}
function screen(g,p){
  const html=fiesta.view({...g,s:fiesta.publicState(g,p)},p)
  assert.doesNotMatch(html,/undefined|NaN|Infinity/)
  return html
}
for(let course=0;course<3;course++){
  const g=game(31)
  g.t=9
  g.s.training=false
  g.s.course=course
  const [a,b]=g.s.racers
  a.d=40
  b.d=44
  fiesta.tick(g)
  assert.equal(a.place,2)
  fiesta.act(g,0,'nitro',1)
  g.t+=.05
  fiesta.tick(g)
  assert.equal(a.place,1)
  assert.match(screen(g,0),/gp31-turbo/)
  assert.match(screen(g,-1),/¡ADELANTAS!/)
  for(let i=0;i<36;i++){
    g.t+=.05
    fiesta.tick(g)
    screen(g,0)
  }
  assert.doesNotMatch(screen(g,0),/gp31-turbo|¡ADELANTAS!/)
}
const g=game(32)
for(const round of [3,6,7,11]){
  g.t=round*7+2.7
  fiesta.tick(g)
  const pilot=round<6?0:1,mate=pilot^1
  assert.match(screen(g,pilot),/>PILOTO</)
  assert.match(screen(g,mate),/>COPILOTO</)
  assert.match(screen(g,mate),/Di «/)
  for(const p of [pilot,-1]){
    assert.equal(fiesta.publicState(g,p).target,null)
    assert.doesNotMatch(screen(g,p),/Di «|Busca |Rojo|Oro|Azul/)
  }
  if(g.s.turn)assert.match(screen(g,mate),/¡Cambio!/)
}
console.log('Tres circuitos, adelantamientos, nitro, roles y pistas verificadas')

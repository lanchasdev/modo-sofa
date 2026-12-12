const assert=require('node:assert/strict')
require('../puzles.js')
const {init,act,tick,view,publicState}=globalThis.puzles
function start(id){
 const g={id,t:0,names:['Ana','Leo','Luz'],scores:[0,0,0]}
 init(g)
 return g
}
const draw=(g,p=-1)=>view({...g,s:publicState(g,p)},p)
const send=(g,p,a,v=0)=>act(g,p,a+g.s.seq,v)
const flight=start(4)
assert.match(draw(flight,0),/Tu voto secreto/)
send(flight,0,'boost')
for(const [i,v] of [1,1,0].entries()){
 send(flight,i,'pick',v)
 send(flight,i,'extra',1)
 send(flight,i,'ok')
}
tick(flight)
assert.deepEqual(flight.scores,[4,2,1])
for(const p of [-1,0,1,2]){
 assert.match(draw(flight,p),/airCountdown/)
 assert.doesNotMatch(draw(flight,p),/airReceipt|pzresult|airStats/)
}
flight.t=1.7
assert.match(draw(flight),/2 SÍ/)
assert.doesNotMatch(draw(flight),/airReceipt/)
assert.match(draw(flight,0),/Sí de los demás<b>1/)
assert.match(draw(flight,2),/Sí de los demás<b>2/)
const vault=start(19)
assert.match(draw(vault,0),/gira A y D/)
assert.doesNotMatch(draw(vault),/Lee al grupo|vaultCode/)
for(const i of [0,1,2])send(vault,i,'ok')
tick(vault)
assert.equal(vault.limit,170)
assert.doesNotMatch(draw(vault),/vaultCode|vaultSeal/)
for(let i=0;i<4;i++){
 for(let j=0;j<6&&vault.s.d.wheels[i]!==vault.s.hidden.key[i];j++)send(vault,i%3,'turn',i)
}
for(const i of [0,1,2])send(vault,i,'ok')
tick(vault)
assert.deepEqual(vault.scores,[1,1,1])
assert.equal(draw(vault).match(/class="vaultSeal"/g).length,4)
assert.match(draw(vault),/vaultCode/)
console.log('✓ Recuento privado y apertura del museo')

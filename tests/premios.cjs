const assert=require('node:assert/strict')
const t=require('../torneo.cjs')
require('../podio.js')
const {premios}=globalThis.podio
function final(rounds){
 const n=rounds[0].length
 const r={party:3,phase:'result',seats:Array(n)}
 t.start(r)
 for(const [index,scores] of rounds.entries()){
  r.g={scores}
  t.settle(r,0)
  const snapshot=JSON.stringify(r.cup)
  t.settle(r,1)
  assert.equal(JSON.stringify(r.cup),snapshot)
  if(index<2){
   assert.equal(t.view(r,0).medals,undefined)
   assert(t.advance(r))
  }
 }
 const view=t.view(r,1)
 assert(view.final)
 assert.deepEqual(t.view(r,-1).medals,view.medals)
 assert(!('stats' in view))
 return view
}
const c=final([[0,1,2],[3,2,1],[3,2,1]])
assert.deepEqual(c.medals[0],{kind:'recovery',amount:3,ids:[0]})
assert.deepEqual(c.medals[1],{kind:'second',amount:3,ids:[1]})
const d=final([[0,0],[1,1],[2,2]])
assert.deepEqual(d.medals,[{kind:'together',amount:3,ids:[0,1]}])
const e=final([[2,2,0],[2,2,0],[2,2,0]])
assert.deepEqual(e.medals[0],{kind:'streak',amount:3,ids:[0,1]})
assert.equal(premios({}),"")
const h=premios({cup:d,players:[{name:'<a>'},{name:'Leo'}]})
assert(h.includes('&lt;a&gt;')&&!h.includes('<a>'))
console.log('Premios, empate, racha compartida, remontada y privacidad · OK')
const {render}=globalThis.podio
for(const [id,s,text] of [
 [53,{stage:'reveal',gains:[7,1],length:5},'Secuencia perfecta'],
 [54,{stage:'dash',runners:[{hit:8,gain:40}]},'Impulso perfecto'],
 [55,{stage:'reveal',claims:[1,0],hits:[0,1],streak:[3,0]},'Farol ganador']
]){
 const page=render({g:{id,s,names:['Ana','Pepe'],scores:[30,5]}})
 assert(page.includes(text)&&page.includes('pd-rain'))
}

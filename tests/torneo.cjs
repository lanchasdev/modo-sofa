const assert=require('node:assert/strict')
const t=require('../torneo.cjs')
for(let n=2;n<=12;n++)for(const party of t.lengths){
 const r={party,seats:Array(n),phase:'lobby'}
 t.start(r)
 for(let i=1;i<=(party===99?32:party);i++){
  assert(t.allowed(r.id,n))
  r.phase='result'
  r.g={scores:r.seats.fill(0).map((_,j)=>i===1?10:1000-j)}
  t.settle(r,100);t.settle(r,200)
  const c=t.view(r,0)
  assert.equal(c.round,i)
  assert.equal(c.points[0],2+5*(i-1))
  assert.equal(c.points[1],2+3*(i-1))
  if(i===party){assert(c.final);assert(!t.advance(r));break}
  assert.equal(new Set([r.id,...c.options]).size,3)
  assert(c.options.every(id=>t.allowed(id,n)))
  assert(!t.vote(r,-1,0))
  assert(t.vote(r,0,1))
  assert(t.vote(r,0,0))
  assert.equal(t.view(r,1).vote,-1)
  assert.deepEqual(t.view(r,0).counts,[1,0])
  assert(t.advance(r));assert.equal(r.id,c.options[0])
 }
}
console.log('44 combinaciones de torneos, votos, desempates y compatibilidad · OK')
const {packs,packIds,ready}=require('../sesiones.js')
for(const party of packIds){
 const pack=packs[party]
 for(let n=1;n<=12;n++){
  const r={party,seats:Array(n),phase:'lobby'}
  t.start(r)
  if(n<pack.min){assert(!r.cup&&!ready(party,n));continue}
  for(let i=1;i<=3;i++){
   assert(t.allowed(r.id,n))
   r.g={scores:Array(n).fill(0)};r.phase='result'
   t.settle(r,0)
   const c=t.view(r,0)
   assert.equal(c.total,3)
   if(i===3){assert(c.final);assert.deepEqual([...r.cup.history].sort(),pack.ids);break}
   assert.equal(c.options.length,3-i)
   assert.equal(t.vote(r,0,0),i===1)
   assert(t.advance(r));assert.equal(r.id,c.options[0])
  }
 }
}
console.log('Prefiesta y Casino · tres juegos distintos por sesión · OK')

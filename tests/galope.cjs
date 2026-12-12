const assert=require('node:assert/strict')
require('../galope.js')
const {init,tick,act,bot,publicState,view}=globalThis.galope
function setup(n){
 const g={id:54,t:0,scores:Array(n).fill(0),names:Array.from({length:n},(_,i)=>'Jugador '+i)}
 init(g)
 return g
}
const g=setup(4)
g.t=.8
for(let p=0;p<4;p++){
 act(g,p,'boost1','')
 assert.equal(g.s.choices[p].hit,null)
 act(g,p,'route1',String([0,1,2,0][p]))
 act(g,p,'boost1','')
}
assert.equal(publicState(g,-1).mine,null)
assert.equal(publicState(g,2).mine.route,2)
assert(publicState(g,1).runners.every(r=>r.route===null))
g.t=2;act(g,0,'boost1','')
g.t=8;act(g,0,'route1','1');tick(g)
assert.deepEqual(g.scores,[21,28,24,21])
g.t=12;tick(g)
act(g,2,'route1','2');act(g,2,'route2','-1')
assert.equal(g.s.choices[2].route,null)
act(g,2,'route2','0')
g.t=20;tick(g)
assert.deepEqual(g.scores,[26,33,63,26])
assert.equal(g.s.runners[2].aura,1)
for(let n=2;n<=12;n++){
 const a=setup(n)
 for(let t=1;t<=1440;t++){
  a.t=t/20
  if(t%8===0)a.names.forEach((_,i)=>bot(a,i))
  tick(a)
  if(t%100===0)for(let p=-1;p<n;p++){
   const html=view({...a,s:publicState(a,p)},p)
   assert(!/NaN|undefined/.test(html))
   if(p===-1)assert(!html.includes('data-a='))
  }
 }
 assert(a.done&&a.scores.every(v=>v>=78&&v<=240))
}
console.log('Galope estelar · 2–12, privacidad, impulsos, aura y colisiones OK')

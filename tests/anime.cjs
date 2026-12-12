const assert=require('node:assert/strict')
require('../anime.js')
function start(id,n){
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Jugador'+i),scores:Array(n).fill(0)}
 anime.init(g)
 return g
}
for(const id of [53,55])for(let n=2;n<=12;n++){
 const g=start(id,n)
 for(let tick=0;tick<=1440;tick++){
  g.t=tick/20
  anime.tick(g)
  if(tick%8===0)g.names.forEach((_,i)=>anime.bot(g,i))
  if(tick%20===0)for(let p=-1;p<n;p++){
   const s=anime.publicState(g,p)
   if(s.stage!=='reveal'){
    assert.equal(s.seq.length,0)
    assert(s.hits.every((v,i)=>i===p||v===-1))
   }
   const html=anime.view({...g,s},p)
   assert(!/NaN|undefined|\[object Object\]/.test(html))
   if(p<0)assert(!html.includes('data-a='))
  }
 }
 assert(g.done)
 assert(g.scores.every(v=>Number.isFinite(v)&&v>=0))
}
const g=start(53,2)
const step=(g,t)=>{g.t=t;anime.tick(g)}
step(g,4)
anime.act(g,0,'pose0','4')
anime.act(g,0,'pose1','0')
assert.deepEqual(g.s.lines[0],[])
anime.act(g,0,'pose0','1')
anime.act(g,0,'undo0','')
for(const v of g.s.seq)anime.act(g,0,'pose0',String(v))
step(g,9)
assert.deepEqual(g.scores,[5,0])
const d=start(55,2)
for(let i=0;i<2;i++){
 anime.act(d,0,'claim'+i,'2')
 step(d,i*12+4)
 anime.act(d,0,'strike'+i,'0')
 anime.act(d,1,'strike'+i,'1')
 step(d,i*12+9)
 assert.deepEqual(d.scores,[i===0?4:9,0])
 step(d,i*12+12)
}
console.log('Pose y duelo, 22 combinaciones, privacidad y puntuación OK')

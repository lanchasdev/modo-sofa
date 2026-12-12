const assert=require('node:assert/strict')
require('../casino.js')
function game(id,n=2){
 const g={id,t:0,done:false,names:Array.from({length:n},(_,i)=>'Jugador '+i),scores:Array(n).fill(0)}
 casino.init(g)
 return g
}
function next(g){g.t=g.s.end;casino.tick(g)}
for(const id of [47,48]){
 for(let n=2;n<=12;n++){
  const g=game(id,n)
  const phases=new Set()
  for(let f=0;!g.done&&g.t<g.limit;f++){
   g.t=f/20
   if(f%8===0)g.names.forEach((v,i)=>casino.bot(g,i))
   casino.tick(g)
   if(phases.has(g.s.phase))continue
   phases.add(g.s.phase)
   for(let p=-1;p<n;p++){
    const s=casino.publicState(g,p)
    if(s.phase!=='result')s.seats.forEach((x,i)=>{if(i!==p)assert.deepEqual(Object.keys(x),['ready'])})
    const html=casino.view({...g,s},p)
    assert(!/NaN|undefined|Infinity/.test(html))
    if(p===-1)assert(!html.includes('data-a='))
   }
  }
  assert(g.done&&g.t<g.limit&&g.s.round===g.s.rounds)
  assert(g.scores.every(x=>Number.isInteger(x)&&x>=0))
 }
 const idle=game(id)
 while(!idle.done&&idle.t<idle.limit)next(idle)
 assert(idle.done&&idle.t<idle.limit)
}
const h=game(47)
next(h);next(h)
h.s.first=[1,1,1]
for(let i=0;i<3;i++)casino.act(h,0,'keep'+h.s.seq,String(i))
next(h);assert.deepEqual(casino.publicState(h,0).seats[0].reels,[])
next(h);assert.equal(h.scores[0],16)
const b=game(48)
b.s.house=[0,5]
b.s.seats[0].hand=[0,13,8]
b.s.seats[1].hand=[5,10,7]
next(b);next(b)
assert.deepEqual(b.scores,[18,14])
console.log('Casino · 22 partidas con bots, 2 sin entradas, privacidad, pagos y turnos OK')

const assert=require('node:assert/strict')
require('../casino.js')
const {init,act,tick,publicState,bets,wheel}=ruleta
const setup=(n=2)=>{
 const g={id:46,t:0,done:false,names:Array.from({length:n},(_,i)=>'Jugador '+i),scores:Array(n).fill(0)}
 init(g)
 return g
}
const next=g=>{g.t=g.s.end;tick(g)}
const put=(g,p,key)=>act(g,p,'put'+g.s.round,key)
const lock=(g,p)=>act(g,p,'lock'+g.s.round,'')
assert.equal(new Set(wheel).size,37)
assert.equal(bets.get('red').nums.join(','),'1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36')
const g=setup()
put(g,0,'n17');put(g,0,'black');put(g,0,'__proto__')
assert.equal(publicState(g,0).seats[0].total,100)
assert.deepEqual(publicState(g,-1).seats[0].bets,[])
assert.deepEqual(publicState(g,1).seats[0].bets,[])
lock(g,0);put(g,0,'red');next(g);g.s.number=17;next(g)
assert.equal(g.scores[0],2800)
next(g);act(g,0,'put1','red');assert.equal(g.s.seats[0].bets.length,0)
for(const [key,b] of bets){
 assert.equal(b.nums.length*b.x,36)
 assert.equal(new Set(b.nums).size,b.nums.length)
 for(const i of wheel){
  const h=setup()
  put(h,0,key);next(h);h.s.number=i;next(h)
  assert.equal(h.scores[0],950+(b.nums.includes(i)?50*b.x:0))
 }
}
for(let n=2;n<=12;n++){
 for(const mode of ['idle','bots','wipe','tied']){
  const h=setup(n)
  while(!h.done&&h.t<600){
   if(h.s.phase==='bet'&&mode!=='idle'){
    for(let i=0;i<n;i++){
     act(h,i,'chip'+h.s.round,'0')
     put(h,i,mode==='bots'?['red','black','even'][i%3]:'red')
     put(h,i,'n0');lock(h,i)
    }
   }
   if(h.s.phase==='spin'&&!h.s.duel&&mode!=='idle')h.s.number=mode==='wipe'?0:1
   next(h)
   assert(h.scores.every(x=>Number.isSafeInteger(x)&&x>=0))
  }
  assert(h.done&&h.t<600)
  assert.equal(h.scores.filter(x=>x>0).length,1)
  assert.equal(h.s.seats.filter(x=>!x.out).length,1)
  assert(h.scores[h.s.champion]>0)
 }
}
console.log(bets.size,'apuestas × 37 resultados y 44 finales · OK')

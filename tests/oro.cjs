const assert=require('node:assert/strict')
require('../oro.js')
const {init,tick,act,bot,publicState}=oro
function table(n,groups){
 const g={id:56,groups,t:0,done:false,names:Array.from({length:n},(_,i)=>'Postor '+i),bots:Array(n).fill(true)}
 init(g)
 return g
}
function advance(g){
 g.t=g.s.end
 tick(g)
}
function reject(g,p,a,v){
 const copy=JSON.stringify(g)
 act(g,p,a,v)
 assert.equal(JSON.stringify(g),copy,JSON.stringify([p,a,v]))
}
// La latencia y la estrategia conjunta no suben la propia puja.
const g=table(6,3),s=g.s
assert.deepEqual(s.teams.map(t=>t.people),[[0,3],[1,4],[2,5]])
assert.equal(table(2,4).s.teams.length,2)
assert.equal(table(7,'3').s.teams.length,7)
for(const v of ['5','0:0','2:0 ','+1:0','1:00','1:NaN',5,{},['1:0'],'10:0','1:1','1:-1','5:0\n'])reject(g,0,'raise0',v)
for(const p of [-1,6,'0',.5,null,NaN])reject(g,p,'raise0','5:0')
for(const a of ['raise1','react0','bid0','raise','raise00'])reject(g,0,a,'5:0')
act(g,0,'raise0','5:0')
assert.equal(s.price,5)
reject(g,3,'raise0','2:5')
reject(g,1,'raise0','5:0')
act(g,1,'raise0','1:5')
act(g,2,'raise0','2:6')
act(g,3,'raise0','5:8')
assert.deepEqual(s.history,[{k:0,price:13},{k:2,price:8},{k:1,price:6}])
g.t=11.9
act(g,1,'raise0','5:13')
assert.equal(s.end,14.9)
g.t=14.75
act(g,3,'raise0','5:18')
assert.equal(s.end,17.75)
g.t=17.7
act(g,2,'raise0','5:23')
assert.equal(s.end,18)
reject(g,4,'raise0','5:28')
g.t=18
reject(g,4,'raise0','2:28')
tick(g)
assert.equal(s.stage,'sold')
assert.deepEqual(s.teams.map(t=>t.coins),[32,32,2])
assert.deepEqual(s.teams[2].bag,[s.lot])
assert.equal(g.scores[2],4+s.lot%4)
assert.equal(g.scores[5],g.scores[2])
act(g,1,'react0','2')
reject(g,1,'react0','0')
assert.deepEqual(s.reacts,[0,0,1])
assert.equal(publicState(g,-1).reaction,-1)
assert.equal(publicState(g,1).reaction,2)
advance(g)
reject(g,1,'raise0','1:0')
advance(g)
assert.equal(s.leader,-1)
assert.deepEqual(s.teams.map(t=>t.coins),[34,34,4])
advance(g)
assert.equal(s.stage,'secret')
for(const v of ['-1','35','0.5','2e1','009','2:0','1\n','NaN',{},3])reject(g,0,'bid2',v)
act(g,0,'bid2','8')
act(g,3,'bid2','30')
assert.equal(publicState(g,0).offers[0],30)
assert.equal(publicState(g,0).mine,8)
const hidden=JSON.stringify(publicState(g,-1))
act(g,3,'bid2','3')
assert.equal(publicState(g,3).offers[0],8)
assert.equal(publicState(g,3).mine,3)
assert.equal(JSON.stringify(publicState(g,-1)),hidden)
for(const p of [-1,1,2,4,5,6]){
 const out=publicState(g,p)
 assert.deepEqual(out.offers,[-2,-1,-1])
 assert.equal(out.mine,-1)
 assert.equal(out.price,0)
 assert.equal(out.leader,-1)
 assert.deepEqual(out.history,[])
 for(const k of ['bids','deck','votes','plans'])assert(!Object.hasOwn(out,k))
}
act(g,0,'bid2','4')
act(g,1,'bid2','4')
act(g,2,'bid2','4')
const priority=s.priority
advance(g)
assert.equal(s.leader,priority)
assert.equal(s.price,4)
assert.deepEqual(publicState(g,-1).offers,[4,4,4])
for(let i=0;i<5;i++)advance(g)
assert.equal(s.priority,(priority+1)%3)
for(let p=0;p<6;p++)act(g,p,'bid5','0')
advance(g)
assert.equal(s.leader,-1)
// Cuatro tríos completos a precio mínimo.
const h=table(2,0)
for(let i=0;i<12;i++){
 if(i%3===2)act(h,0,'bid'+i,'1')
 else act(h,0,'raise'+i,'1:0')
 advance(h)
 advance(h)
}
assert(h.done)
assert.equal(h.s.teams[0].coins,18)
assert.equal(h.s.teams[1].coins,54)
assert.deepEqual(h.scores,[90,0])
reject(h,1,'react11','0')
// Límite alcanzado al agotar todas las prórrogas.
const max=table(2)
for(let r=0;r<12;r++){
 if(r%3!==2){
  const start=max.t
  for(const [i,t] of [11,13,15].entries()){
   max.t=start+t
   act(max,i%2,'raise'+r,'1:'+i)
  }
  assert.equal(max.s.end,start+18)
 }
 advance(max)
 advance(max)
}
assert(max.done)
assert.equal(max.t,240)
assert.equal(max.limit,240)
// Grupos equilibrados, dinero y puntuaciones consistentes durante partidas completas.
let matches=0
for(let n=2;n<=12;n++)for(const groups of [0,2,3,4]){
 if(groups>n)continue
 const m=table(n,groups),s=m.s
 const sizes=s.teams.map(t=>t.people.length)
 assert(Math.max(...sizes)-Math.min(...sizes)<=1)
 const visited=new Set()
 let funds=30*s.teams.length
 for(let i=1;i<=4800&&!m.done;i++){
  m.t=i/20
  if(i%8===0)m.names.forEach((_,p)=>bot(m,p))
  const before=s.stage
  tick(m)
  if(before==='sold'||s.stage!=='sold')continue
  assert(!visited.has(s.lot))
  visited.add(s.lot)
  assert(s.leader>=0)
  funds+=2*(s.teams.length-1)-s.price
  assert.equal(s.teams.reduce((total,t)=>total+t.coins,0),funds)
  for(const t of s.teams){
   assert(t.coins>=0&&Number.isInteger(t.coins))
   const counts=[0,0,0]
   let total=0
   for(const j of t.bag){total+=4+j%4;counts[Math.floor(j/4)]++}
   assert.equal(t.points,total+6*Math.min(...counts))
   for(const p of t.people)assert.equal(m.scores[p],t.points)
  }
 }
 assert(m.done&&visited.size===12)
 matches++
}
console.log('La isla de oro · '+matches+' mesas, ofertas simultáneas, sobres, grupos, prórrogas y tríos OK')

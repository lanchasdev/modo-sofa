const assert=require('node:assert/strict')
const games=require('../games.json')
require('../puzles.js')
const {init,act,view,bot,tick,publicState}=globalThis.puzles
const range=n=>Array.from({length:n},(_,i)=>i)
function start(id,n){
 const g={id,t:0,limit:90,done:false,names:range(n).map(i=>'Persona '+i),scores:Array(n).fill(0)}
 init(g)
 return g
}
function draw(g,p){
 const s=JSON.parse(JSON.stringify(publicState(g,p)))
 assert.equal(s.hidden,undefined)
 assert.equal(s.secretDeck,undefined)
 assert.deepEqual(Object.keys(s.pr),p<0?[]:[String(p)])
 const board=view({...g,s},p)
 assert.ok(!board.includes('undefined')&&!board.includes('NaN'),g.id+' '+p+' '+g.s.phase)
 assert.ok(board.includes('<div'))
 if(p<0)assert.ok(!board.includes('data-a'))
 return board
}
function send(g,p,a,v=0){
 const action=a+g.s.seq
 const html=draw(g,p)
 assert.ok(html.includes('data-a="'+action+'" data-v="'+v+'"'),'Missing '+action+' '+v+' in '+g.id+' phase '+g.s.phase)
 act(g,p,action,String(v))
}
function run(id,n,withBots=true){
 const g=start(id,n)
 let seq=0
 for(let f=0;!g.done&&g.t<=g.limit;f++){
  g.t=f/20
  if(g.s.seq!==seq){
   seq=g.s.seq
   for(let p=-1;p<n;p++)draw(g,p)
   const prev=JSON.stringify(g)
   act(g,-1,'bad','1');act(g,0,'pick'+seq,'99');act(g,n,'ok'+seq,'0')
   assert.equal(JSON.stringify(g),prev)
  }
  if(withBots&&f%8===0)for(let p=0;p<n;p++)bot(g,p)
  tick(g)
 }
 assert.ok(g.done,'Game '+id+' unfinished at '+g.t+'/'+g.limit)
 assert.ok(g.scores.every(x=>Number.isFinite(x)&&x>=0))
 if(withBots&&[2,19,24,30].includes(id)){
   const points={2:10,19:3,24:5,30:5}[id]
   assert.deepEqual(g.scores,Array(n).fill(points))
 }
 if(!withBots)assert.ok(g.scores.every(x=>x===0),'Unanswered score '+id+' '+g.scores)
}
const all=games.flatMap(([k],i)=>k===2?[i]:[])
for(const id of all){
 const [min,max]=games[id][2].split('–').map(Number)
 for(let n=min;n<=max;n++)run(id,n)
 run(id,max,false)
 console.log('✓',id,games[id][1],min,max)
}
function group(g,choices,more){
 choices.forEach((v,p)=>{send(g,p,'pick',v);if(more)send(g,p,'extra',more[p]);if(g.id!==22)send(g,p,'ok')})
 tick(g);draw(g,-1)
}
let g=start(2,3)
group(g,[0,1,2])
assert.ok(g.s.d.retry)
group(g,Array(3).fill(g.s.hidden.answer))
assert.deepEqual(g.scores,[1,1,1])
g=start(4,3)
group(g,[1,0,1],[1,1,0])
assert.deepEqual(g.scores,[2,1,1])
g=start(7,2)
g.t=8;tick(g);send(g,0,'lens');assert.ok(g.s.pr[0].old)
assert.equal(publicState(g,1).pr[0],undefined)
group(g,[Math.floor(g.s.hidden.cell/4),0]);assert.equal(g.scores[0],1)
g=start(10,2)
group(g,[g.s.hidden.lost,(g.s.hidden.lost+1)%4]);assert.deepEqual(g.scores,[1,1])
g=start(13,2)
send(g,0,'boost');group(g,[g.s.hidden.answer,g.s.hidden.answer]);assert.deepEqual(g.scores,[2,1])
g=start(16,4)
group(g,[0,1,2,3],[0,1,2,3])
const spy=g.s.hidden.spy
group(g,range(4).map(i=>i===spy?(i+1)%4:spy))
assert.equal(g.scores[spy],0)
assert.equal(g.scores.reduce((a,b)=>a+b),3)
g=start(19,3)
for(let i=0;i<3;i++)send(g,i,'ok')
tick(g);assert.equal(g.limit,170)
for(let w=0;w<4;w++){
 for(let j=0;j<6&&g.s.d.wheels[w]!==g.s.hidden.key[w];j++)send(g,w%3,'turn',w)
}
for(let i=0;i<3;i++)send(g,i,'ok')
tick(g);assert.deepEqual(g.scores,[1,1,1])
g=start(22,3)
for(let i=0;i<3;i++){g.t=i*6;tick(g);send(g,i,'pick',g.s.hidden.answer)}
tick(g);assert.deepEqual(g.scores,[3,2,1])
g=start(24,4)
for(let i=0;i<4;i++)send(g,i,'wind')
assert.ok(g.s.d.arrows.every(Boolean))
group(g,Array(4).fill(g.s.hidden.route.at(-1)));assert.deepEqual(g.scores,[1,1,1,1])
g=start(26,3)
group(g,[1,0,2],[0,0,2])
const target=g.s.hidden.order.indexOf(1)
group(g,[target,(target+1)%3,target]);assert.equal(g.scores[1],2)
g=start(28,4)
group(g,[8,7,8,1]);assert.deepEqual(g.scores,[0,1,2,0])
g=start(30,6)
group(g,range(6));assert.deepEqual(g.scores,[1,1,1,1,1,1])
console.log('✓ Todos los mandos y las puntuaciones de referencia')

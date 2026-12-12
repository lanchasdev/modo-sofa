const assert=require('node:assert/strict')
require('../previa.js')
function setup(id,n=3){
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'Jugador'+i),scores:Array(n).fill(0),bots:Array(n).fill(true),done:false}
 previa.init(g)
 return g
}
function draw(g,p){
 const s=previa.publicState(g,p)
 for(const key of ['votes','deck','order','roles','secret','card','cues','cast','lastTap'])assert(!(key in s))
 const html=previa.view({...g,s},p)
 assert(!/NaN|undefined|\[object Object\]/.test(html))
 if(p<0)assert(!html.includes('data-a='))
 return html
}
for(const id of [43,44,45]){
 for(let n=3;n<=12;n++){
  const g=setup(id,n)
  assert.equal(new Set(g.s.deck).size,g.s.rounds)
  assert.equal(new Set(g.s.cues).size,12)
  assert(g.limit<=300&&g.limit>=180)
  for(let f=0;f<=g.limit*20&&!g.done;f++){
   g.t=f/20
   if(f%8===0)g.names.forEach((_,i)=>previa.bot(g,i))
   previa.tick(g)
   if(f%100===0){draw(g,-1);draw(g,f%n)}
  }
  assert(g.done)
  assert(g.scores.every(x=>Number.isFinite(x)&&x>=0))
 }
}
{
 const g=setup(43),p=g.s.actor,v=(p+1)%3
 assert(previa.publicState(g,p).role)
 assert.equal(previa.publicState(g,v).role,'')
 previa.act(g,v,'vote',g.s.secret)
 assert.equal(g.s.votes[v],null)
 g.t=g.s.open
 previa.act(g,v,'vote',g.s.secret)
 assert.equal(previa.publicState(g,-1).vote,null)
 g.t=g.s.end;previa.tick(g)
 assert.equal(g.scores[p],2);assert.equal(g.scores[v],2)
}
{
 const g=setup(44),p=g.s.actor,v=(p+1)%3
 assert.notEqual(previa.publicState(g,p).prompt,previa.publicState(g,v).prompt)
 previa.act(g,p,'pass',0)
 assert.equal(previa.publicState(g,v).copy,true)
 for(let i=0;i<3;i++){previa.act(g,i,'vote',1);previa.act(g,i,'guess',1)}
 g.t=13;previa.tick(g)
 assert.deepEqual(g.scores,[2,2,2])
}
{
 const g=setup(45)
 previa.act(g,0,'confess',1);previa.act(g,1,'confess',0);previa.act(g,2,'confess',-1)
 assert.equal(previa.publicState(g,2).vote,-1)
 assert.equal(previa.publicState(g,-1).vote,null)
 g.t=g.s.end;previa.tick(g)
 assert.match(g.s.result,/Secreto/)
}
for(const id of [43,44,45]){
 const g=setup(id,12),actor=g.s.actor,viewer=(actor+1)%12
 const tv=()=>previa.publicState(g,-1)
 const before=tv()
 assert.equal(before.cue,'')
 assert.equal(before.guess,null)
 if(id!==45){
  const own=previa.publicState(g,actor)
  assert(own.cue)
  assert.match(own.prompt,/Jugador\d+/)
  assert(!/@[12]/.test(own.prompt))
  assert(!g.s.cast.includes(actor))
  assert.equal(new Set(g.s.cast).size,2)
  assert.equal(previa.publicState(g,viewer).cue,'')
  if(id===44)assert.equal(before.prompt,'Un chiste en directo')
 }else assert(!before.prompt.includes('Jugador'))
 for(const [p,v] of [[viewer,1],[-1,0],[12,0],[viewer,-1],[viewer,'0x']])previa.act(g,p,'spark',v)
 assert.deepEqual(tv(),before)
 for(let i=0;i<3;i++){
  g.t=i
  previa.act(g,viewer,'spark',0)
  previa.act(g,viewer,'spark',0)
  assert.deepEqual(tv(),{...before,effects:i+1})
  assert(draw(g,-1).includes('pv-burst'))
 }
 assert.match(draw(g,viewer),/0\/3 → corona/)
 assert(g.s.votes.every(x=>x===null)&&g.s.guess.every(x=>x===null))
 previa.act(g,viewer,id===45?'confess':'vote',1)
 previa.act(g,viewer,'guess',0)
 assert.deepEqual(tv(),{...before,effects:3})
 if(id!==45){
  previa.act(g,actor,'pass',0)
  assert.equal(previa.publicState(g,actor).cue,'')
  if(id===43){
   assert(tv().script)
   assert(g.s.votes.every(x=>x===null))
  }else assert.match(tv().prompt,/Jugador/)
 }
 g.t=g.s.end;previa.tick(g)
 assert.equal(g.s.stage,'reveal')
 if(id===45)assert.match(tv().cue,/Jugador/)
 assert(g.scores.every(x=>x===0))
 g.t=g.s.end;previa.tick(g)
 previa.act(g,viewer,'spark',0)
 assert.equal(tv().effects,0)
}
// La animación y el chiste submarino no dependen de quién ha contestado.
{
 const g=setup(45),other=structuredClone(g)
 for(const game of [g,other]){
  game.s.double=true
  ;(game===g?[1,0,0]:[0,1,0]).forEach((v,i)=>{
   previa.act(game,i,'confess',v)
   previa.act(game,i,'guess',i+1)
  })
  game.t=12;previa.tick(game)
  assert.deepEqual(game.scores,[4,2,0])
 }
 assert.deepEqual(previa.publicState(g,-1),previa.publicState(other,-1))
}
// Empatar no es mayoría.
{
 const g=setup(44),p=g.s.actor
 g.t=g.s.open
 previa.act(g,(p+1)%3,'vote',1)
 previa.act(g,(p+2)%3,'vote',0)
 previa.act(g,p,'guess',0)
 g.t=g.s.end;previa.tick(g)
 assert.equal(g.scores[p],2)
}
for(const id of [43,44,45]){
 const g=setup(id)
 g.names.fill('<img src=x>')
 if(id===45){g.t=g.s.end;previa.tick(g)}
 const html=draw(g,id===45?-1:g.s.actor)
 assert(!html.includes('<img'))
 assert(html.includes('&lt;img src=x&gt;'))
}
console.log('La previa · 30 partidas, privacidad, reparto, suplencias, efectos, empate y puntos dobles correctos')

const assert=require('node:assert/strict')
require('../subastas.js')
const {init,act,publicState,tick,view}=globalThis.subastas
function game(id){
 const g={id,t:0,names:['Ana','Beto','Carmen','Daniel'],scores:[0,0,0,0]}
 init(g)
 return g
}
function html(g,p){
 return view({...g,s:JSON.parse(JSON.stringify(publicState(g,p)))},p)
}
for(const id of [6,9,12,15,18,21]){
 const g=game(id)
 if(g.s.open){
 g.t=g.s.end;tick(g)
 g.t=g.s.end;tick(g)
 g.t=g.s.end;tick(g)
 g.t=g.s.end;tick(g)
 g.t=g.s.end;tick(g)
 }
 const p=id===12?1:0
 assert(!g.s.open)
 act(g,p,'pick','8')
 act(g,p,'step','-1')
 assert.match(html(g,p),/Confirmar · 7/)
 act(g,p,'pick','21')
 act(g,p,'step','-2')
 assert.equal(publicState(g,p).drafts[p],7)
 assert(publicState(g,-1).drafts.every(x=>x===null))
 assert(!html(g,-1).includes('data-a='))
 act(g,p,'bid','7')
 act(g,p,'bid','20')
 assert.equal(publicState(g,p).offers[p],7)
 for(let i=-1;i<4;i++)if(i!==p){
 assert.equal(publicState(g,i).offers[p],0)
 assert.equal(publicState(g,i).drafts[p],null)
 }
}
const trip=game(15)
trip.s.wishes=[0,1,0,2]
act(trip,2,'tip','1')
assert.equal(publicState(trip,1).advice[2],null)
assert.equal(publicState(trip,0).advice[2],1)
assert.deepEqual(publicState(trip,-1).wishes,[null,null,null,null])
act(trip,0,'bid',1)
act(trip,1,'bid',0)
tick(trip)
const base=trip.s.lots[0].val
assert.equal(trip.scores[0],base)
trip.s.lots.length=1
trip.t=trip.s.end;tick(trip)
assert.equal(trip.scores[0],base+8)
assert.deepEqual(publicState(trip,-1).wishes,[0,1,0,2])
for(const id of [9,18]){
 const g=game(id)
 g.s.lots.length=1
 act(g,0,'bid',2)
 g.t=g.s.end;tick(g)
 g.t=g.s.end;tick(g)
 if(id===18){
 act(g,0,'vote',0)
 assert.equal(g.s.offers[0],-1)
 act(g,0,'vote',2)
 assert.equal(publicState(g,-1).offers[0],0)
 assert.match(html(g,0),/data-v="2" aria-pressed="true"/)
 }else{
 assert.match(html(g,1),/Sin locales libres/)
 act(g,0,'sell',0)
 tick(g)
 assert(g.s.teams[0].sale>0)
 assert.equal(g.s.stage,'end')
 }
}
console.log('Mandos, privacidad, ventas, votos y bonificaciones correctos')

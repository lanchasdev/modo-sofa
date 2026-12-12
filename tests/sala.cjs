const assert=require('node:assert/strict')
const games=require('../games.json')
const engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
for(const engine of engines)require('../'+engine+'.js')
function setup(id,n){
 const g={id,t:0,limit:90,done:false,names:Array.from({length:n},(_,i)=>'Jugador '+i),bots:Array(n).fill(true),scores:Array(n).fill(0)}
 globalThis[engines[games[id][0]]].init(g)
 return g
}
let cases=0
for(const [id,[k,name,allowed]] of games.entries()){
 const mod=globalThis[engines[k]]
 for(let n=2;n<=12;n++){
 const a=allowed.match(/\d+/g).map(Number)
 if(!(allowed.includes('–')?n>=a[0]&&n<=a[1]:a.includes(n)))continue
 const g=setup(id,n)
 for(let tick=1;tick<=12001&&!g.done;tick++){
 g.t=tick/20
 if(tick%8===0)g.names.forEach((_,i)=>mod.bot(g,i))
 mod.tick(g)
 if(tick===1||tick%200===0){
 for(let p=-1;p<n;p++){
 const state=JSON.parse(JSON.stringify({...g,s:mod.publicState(g,p)}))
 const html=mod.view(state,p)
 assert(!/NaN|undefined|\[object Object\]/.test(html),name+' broken view '+p)
 if(p<0)assert(!html.includes('data-a='),name+' TV buttons')
 }}
 if(g.t>=g.limit)g.done=true
 if(k===0)assert(g.s.teams.every(t=>t.coins>=0&&t.bag.length<=(id===56?12:5)))
 }
 assert(g.done&&g.scores.every(Number.isFinite),name)
 cases++
 }
}
const g=setup(0,2)
for(const [p,v] of [[0,3],[1,1],[0,0]])subastas.act(g,p,'raise',String(v))
assert.equal(g.s.teams[1].coins,16)
assert.equal(g.s.teams[1].bag[0].i,0)
const h=setup(6,3)
subastas.act(h,0,'bid','5')
assert.equal(subastas.publicState(h,-1).offers[0],0)
assert.equal(subastas.publicState(h,1).offers[0],0)
assert.equal(subastas.publicState(h,0).offers[0],5)
console.log(games.length+' juegos · '+cases+' combinaciones de jugadores · OK')

// Propuestas para partidas sueltas. Se conserva el orden de los asientos.
const games=require('./games.json'),{allowed}=require('./torneo.cjs')
const ids=games.map((_,i)=>i)
function prepare(r){
 const n=r.seats.length,current=r.id,prior=r.recent||[]
 // Las sesiones de previa y casino son de entrada voluntaria.
 const candidates=ids.filter(i=>i!==current&&allowed(i,n)&&(![5,6].includes(games[i][0])||games[i][0]===games[current][0]))
 const rank=i=>prior.includes(i)?prior.lastIndexOf(i)+1:0
 const choose=list=>list.sort((a,b)=>rank(a)-rank(b)||((a-current+ids.length)%ids.length)-((b-current+ids.length)%ids.length))[0]
 const near=choose(candidates.filter(i=>games[i][0]===games[current][0]))??choose(candidates.filter(i=>games[i][6]===games[current][6]))??choose(candidates)
 const other=candidates.filter(i=>i!==near&&games[i][0]!==games[current][0]&&games[i][0]!==games[near][0])
 const fresh=choose(other.filter(i=>games[i][6]!==games[current][6]&&games[i][6]!==games[near][6]))??choose(other)
 r.recent=[...prior,current,near,fresh].slice(-18)
 r.series=(r.series||0)+1
 r.poll={options:[current,near,fresh],votes:r.seats.map(()=>-1)}
}
function project(r,p){
 const {options,votes}=r.poll
 return {options,round:r.series,mine:votes[p]??-1,counts:options.map(id=>votes.filter(x=>x===id).length)}
}
function vote(r,p,m){
 if(r.phase!=='result'||!r.poll||p<0||r.seats[p]?.bot||m.round!==r.series||!r.poll.options.includes(m.id))return false
 const a=r.poll.votes
 a[p]=a[p]===m.id?-1:m.id
 return true
}
module.exports={prepare,project,vote}

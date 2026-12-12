// Cada sala conserva sus rondas en memoria. Las preferencias de voto son privadas.
const games=require('./games.json')
// El género viene del catálogo. Ritmo de decisión y gesto táctil dominante
// describen el juego real, también cuando el sensor está desactivado.
const profiles=[
 [31,'continuo','mantener'], [34,'continuo','palanca'], [3,'continuo','palanca'],
 [4,'social','escala'], [0,'turnos','puja'], [16,'social','voto'],
 [18,'turnos','puja'], [26,'social','voto'],
 [29,'continuo','dirección'], [25,'continuo','palanca'], [36,'continuo','palanca'],
 [32,'continuo','dirección'], [28,'social','escala'], [5,'simultáneo','zona'],
 [7,'observación','zona'], [22,'observación','respuesta'], [17,'continuo','dirección'],
 [35,'precisión','pulso'], [38,'simultáneo','zona'], [33,'turnos','escala'],
 [40,'simultáneo','respuesta'], [41,'precisión','pulso'], [13,'observación','respuesta'],
 [6,'turnos','puja'], [9,'turnos','puja'], [12,'turnos','puja'],
 [15,'turnos','puja'], [21,'turnos','puja'], [39,'social','voto'],
 [49,'precisión','pulso'], [53,'observación','secuencia'], [54,'precisión','pulso'],
 [55,'simultáneo','respuesta']
].filter(([id])=>games[id])
const competitive=profiles.map(([id])=>id)
const traits=new Map(profiles.map(([id,pace,control])=>[id,[games[id][0],pace,control]]))
function contrast(a,b){
 const [genre,pace,control]=traits.get(a)
 const other=traits.get(b)
 // Para contrastar las tarjetas pesa más el género, luego el gesto y el ritmo.
 return 4*(genre!==other[0])+2*(control!==other[2])+(pace!==other[1])
}
function allowed(id,n){
 const str=games[id][2],nums=str.match(/\d+/g).map(Number)
 return str.includes('–')?n>=nums[0]&&n<=nums[1]:nums.includes(n)
}
const {packs,packIds,ready}=require('./sesiones.js')
const lengths=[3,5,8,99],formats=[...lengths,...packIds]
// Se calcula una vez por tamaño de mesa. No se guarda ningún dato de la sala.
const pools=new Map()
function poolFor(n){
 if(!pools.has(n)){
  const ids=competitive.filter(id=>allowed(id,n))
  const links=new Map(ids.map(id=>[id,ids.filter(other=>contrast(id,other)===7)]))
  pools.set(n,links)
 }
 return pools.get(n)
}
function choices(r){
 if(packs[r.party])return packs[r.party].ids.filter(id=>!r.cup.history.includes(id))
 const {history}=r.cup
 const links=poolFor(r.seats.length)
 const pool=links.get(r.id)
 // Hay al menos dos salidas distintas en todos los títulos y tamaños admitidos.
 // Una pasada por el historial, incluso en modo infinito. Solo importa lo jugado.
 const last=new Map()
 for(let i=history.length-1;i>=0&&last.size<links.size;i--){
  if(!last.has(history[i]))last.set(history[i],i)
 }
 // Si quedan dos inéditos, valorar la pareja completa antes de reservar
 // plaza a un destacado. Una tarjeta descartada descansa una votación
 // siempre que exista otra pareja igual de variada.
 const fresh=pool.filter(id=>!last.has(id))
 if(fresh.length<2){
  const pair=pool.slice().sort((a,b)=>(last.get(a)??-1)-(last.get(b)??-1)).slice(0,2)
  return Math.random()<.5?pair:pair.reverse()
 }
 let best=-1
 const pairs=[]
 for(let i=0;i<fresh.length;i++){
  const a=fresh[i]
  for(let j=i+1;j<fresh.length;j++){
   const b=fresh[j]
   const unseen=a!==r.cup.skipped&&b!==r.cup.skipped
   const featured=competitive.indexOf(a)<8||competitive.indexOf(b)<8
   const score=contrast(a,b)*4+2*unseen+Number(featured)
   if(score>best){best=score;pairs.length=0}
   if(score===best)pairs.push([a,b])
  }
 }
 const pair=pairs[Math.floor(Math.random()*pairs.length)]
 return Math.random()<.5?pair:pair.reverse()
}
function start(r){
 if(!formats.includes(r.party)||!ready(r.party,r.seats.length))return
 const n=r.seats.length
 const openers=packs[r.party]?.ids||[31,34,3,4,7,22].filter(id=>allowed(id,n)&&id!==r.lastOpener)
 const previous=r.cup?.history.at(-1)??r.lastOpener
 let list=openers
 if(!packs[r.party]&&traits.has(previous)){
  const fresh=id=>id!==r.lastOpener&&allowed(id,n)&&contrast(id,previous)===7
  list=openers.filter(fresh)
  // Con once o doce personas todas las aperturas habituales son del mismo género.
  if(!list.length)list=competitive.filter(fresh)
  if(!list.length)list=openers
 }
 const id=list[Math.floor(Math.random()*list.length)]
 r.lastOpener=id
 r.cup={total:packs[r.party]?.ids.length||r.party,history:[id],points:Array(n).fill(0),wins:Array(n).fill(0)}
 r.id=id
}
// Solo se usan puntos públicos de la copa. Una ronda de empate total
// no cuenta como victoria, adelantamiento ni primer puesto en solitario.
function records(c,before){
 const best=Math.max(...c.points)
 const rank=(points,i)=>points.filter(x=>x>points[i]).length+1
 c.stats??=before.map(()=>({run:0,streak:0,climb:0,deficit:0,recovery:0,solo:0,second:0}))
 const sole=c.gain.filter(x=>x===5).length===1
 c.stats.forEach((s,i)=>{
  const win=c.gain[i]===5
  s.run=win?s.run+1:0
  s.streak=Math.max(s.streak,s.run)
  if(win&&sole)s.solo++
  if(c.gain[i]===3)s.second++
  const climb=rank(before,i)-rank(c.points,i)
  if(climb>s.climb){s.climb=climb;s.round=c.history.length}
  s.deficit=Math.max(s.deficit,best-c.points[i])
  if(c.points[i]===best)s.recovery=Math.max(s.recovery,s.deficit)
 })
 if(!c.final)return
 c.medals=[]
 const seen=new Set()
 function medal(kind,values,min=1){
  const amount=Math.max(...values)
  if(amount<min)return
  const ids=values.flatMap((v,i)=>v===amount?[i]:[])
  if(ids.every(i=>seen.has(i)))return
  ids.forEach(i=>seen.add(i))
  const entry={kind,amount,ids}
  if(kind==='climb'&&ids.length===1)entry.round=c.stats[ids[0]].round
  c.medals.push(entry)
 }
 for(const [key,min] of [['recovery',2],['streak',2],['climb',2],['solo',1],['second',2]]){
  if(c.medals.length===3)break
  medal(key,c.stats.map(s=>s[key]),min)
 }
 if(!c.medals.length)medal('wins',c.wins)
 if(!c.medals.length)medal('together',c.points.map(()=>c.history.length))
}
function settle(r,now){
 const c=r.cup
 // En eliminación el saldo de todos los derrotados es cero: ordena por último giro.
 const s=r.id===46&&r.g.s?.seats?r.g.s.seats.map(x=>x.out||Infinity):r.g.scores
 if(!c||c.gain)return
 // Reparto por posición, independiente de la escala del minijuego.
 const top=Math.max(...s),equal=s.every(x=>x===top)
 c.gain=s.map((x,i)=>{
  if(!equal&&x===top)c.wins[i]++
  return equal?2:([5,3,2][new Set(s.filter(y=>y>x)).size]??1)
 })
 const before=c.points
 c.points=c.points.map((x,i)=>x+c.gain[i])
 c.final=c.total!==99&&c.history.length>=c.total
 records(c,before)
 if(!c.final){
  c.options=choices(r)
  c.votes=s.map(()=>-1)
  c.until=now+(c.options.length===1?9500:18000)
 }
}
function vote(r,p,v){
 const c=r.cup
 if(r.phase!=='result'||c?.options?.length!==2||!Number.isInteger(p)||p<0||p>=c.votes.length||r.seats[p]?.bot||![0,1].includes(v)||c.votes[p]===v)return false
 c.votes[p]=v
 // Un asiento humano desconectado conserva su oportunidad de volver y votar.
 // Cambiar de idea no reinicia el reloj ni alarga el límite original.
 if(c.votes.every((choice,i)=>choice!==-1||r.seats[i]?.bot)){
  c.until=Math.min(c.until,Date.now()+3000)
 }
 return true
}
function counts(c){return [0,1].map(n=>c.votes.filter(v=>v===n).length)}
function advance(r){
 const c=r.cup
 if(!c?.options||r.phase!=='result')return false
 const [a,b]=counts(c)
 r.id=c.options[c.options.length===1?0:a===b?Math.floor(Math.random()*2):+(b>a)]
 if(!packs[r.party])c.skipped=c.options.find(id=>id!==r.id)
 c.history.push(r.id)
 for(const k of ['options','votes','until','gain','final'])delete c[k]
 return true
}
function view(r,p){
 const c=r.cup
 if(!c)return null
 const {points,wins,history,total,final,options,gain}=c
 const data={points,wins,round:history.length,total,final,options,gain}
 if(final)data.medals=c.medals
 if(options)Object.assign(data,{counts:counts(c),vote:c.votes[p]??-1,remaining:Math.max(0,c.until-Date.now())})
 return data
}
module.exports={allowed,formats,lengths,start,settle,vote,advance,view,competitive}

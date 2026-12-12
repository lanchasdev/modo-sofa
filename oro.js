// La isla de oro. La mesa y los móviles reciben solo la proyección de su asiento.
;(()=>{
 'use strict'
 const names=['Coral','Turquesa','Dorado','Violeta']
 const rand=n=>Math.floor(Math.random()*n)
 const value=i=>4+i%4
 function sets(bag){
  const count=[0,0,0]
  for(const i of bag)count[Math.floor(i/4)]++
  return Math.min(...count)
 }
 function init(g){
  const groups=[2,3,4].includes(g.groups)&&g.groups<=g.names.length?g.groups:0
  const n=groups||g.names.length
  const teams=Array.from({length:n},(_,k)=>({
   name:groups?names[k]:g.names[k],bag:[],people:[],coins:30,points:0
  }))
  g.names.forEach((_,i)=>teams[i%n].people.push(i))
  const deck=Array.from({length:12},(_,i)=>i)
  for(let i=11;i>0;i--){
   const j=rand(i+1)
   ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  g.groups=groups
  g.limit=240
  g.scores=g.names.map(()=>0)
  g.s={teams,deck,first:rand(n)}
  begin(g,0)
 }
 function begin(g,round){
  const s=g.s,lot=s.deck[round]
  // Avanza una posición por sobre cerrado, incluso si hay tres o seis equipos.
  Object.assign(s,{
   stage:round%3===2?'secret':'open',round,start:g.t,end:g.t+12,
   lot,next:s.deck[round+1]??-1,priority:(s.first+Math.floor(round/3))%s.teams.length,
   leader:-1,raiser:-1,price:0,offers:s.teams.map(()=>-1),history:[],
   signals:g.names.map(()=>0),bids:g.names.map(()=>-1),votes:g.names.map(()=>-1),reacts:[0,0,0]
  })
  // Los rivales automáticos valoran completar la colección y reservan para el final.
  s.plans=s.teams.map(t=>{
   const mixed=t.people.some(i=>!g.bots?.[i])
   const bonus=sets([...t.bag,lot])>sets(t.bag)?6:0
   const target=Math.round((value(lot)+bonus)*(.55+.16*s.teams.length))+rand(5)
   const budget=round===11?t.coins:Math.max(1,Math.floor(t.coins*(.45+round*.03)))
   return {when:g.t+(mixed?8.5:1)+Math.random()*1.8,mixed,cap:Math.min(t.coins,budget,mixed?3:round===11?budget:target)}
  })
 }
 function act(g,p,a,v){
  const s=g.s
  if(g.done||g.t>=s.end||!Number.isInteger(p)||p<0||p>=g.names.length||typeof v!=='string')return
  const k=s.teams.findIndex(t=>t.people.includes(p)),t=s.teams[k]
  // Consejo privado y reversible. Nunca crea una oferta ni modifica el reloj.
  if(a==='signal'+s.round&&s.stage!=='sold'&&t.people.length>1&&/^[012]$/.test(v)){
   s.signals[p]=Number(v)
  }else if(s.stage==='open'&&a==='raise'+s.round&&s.leader!==k){
   // La pareja incremento/precio evita pagar de más tras una puja simultánea.
   const inc=Number(v[0])
   if(![1,2,5].includes(inc)||v!==inc+':'+s.price||s.price+inc>t.coins)return
   s.leader=k
   s.raiser=p
   s.price+=inc
   s.offers[k]=s.price
   s.history.unshift({k,price:s.price})
   s.history.length=Math.min(3,s.history.length)
   s.end=Math.min(s.start+18,Math.max(s.end,g.t+3))
  }else if(s.stage==='secret'&&a==='bid'+s.round&&/^(0|[1-9][0-9]?)$/.test(v)&&Number(v)<=t.coins){
   s.bids[p]=Number(v)
   s.offers[k]=Math.max(...t.people.map(i=>s.bids[i]))
  }else if(s.stage==='sold'&&a==='react'+s.round&&/^[012]$/.test(v)&&s.votes[p]===-1){
   s.votes[p]=Number(v)
   s.reacts[Number(v)]++
  }
 }
 function close(g){
  const s=g.s,n=s.teams.length
  if(s.stage==='secret'){
   for(let j=0;j<n;j++){
    const k=(s.priority+j)%n
    if(s.offers[k]>s.price){s.price=s.offers[k];s.leader=k}
   }
  }
  s.teams.forEach((t,k)=>{
   if(k===s.leader){
    t.coins-=s.price
    t.bag.push(s.lot)
    t.points=t.bag.reduce((sum,i)=>sum+value(i),0)+6*sets(t.bag)
    for(const i of t.people)g.scores[i]=t.points
   }else t.coins+=2
  })
  s.stage='sold'
  s.end=g.t+4
 }
 function tick(g){
  if(g.done||g.t<g.s.end)return
  if(g.s.stage!=='sold')close(g)
  else if(g.s.round===11)g.done=true
  else begin(g,g.s.round+1)
 }
 function bot(g,p){
  const s=g.s,k=s.teams.findIndex(t=>t.people.includes(p)),plan=s.plans[k]
  if(g.done||g.t>=s.end)return
  if(s.stage==='sold'){
   if(g.t>s.end-3&&s.votes[p]<0&&rand(5)===0)act(g,p,'react'+s.round,String(rand(3)))
   return
  }
  if(g.t<plan.when||plan.mixed&&s.offers[k]>=0)return
  if(s.stage==='secret'){
   if(s.offers[k]<0)act(g,p,'bid'+s.round,String(plan.cap))
  }else if(s.leader!==k&&s.price<plan.cap){
   const room=plan.cap-s.price
   const inc=room>=5&&rand(3)===0?5:room>=2&&rand(2)===0?2:1
   act(g,p,'raise'+s.round,inc+':'+s.price)
   plan.when=g.t+1+Math.random()*2
  }
 }
 function publicState(g,p){
  const {stage,round,end,lot,next,teams,leader,price,priority,offers,bids,reacts,votes,history}=g.s
  const seat=Number.isInteger(p)&&p>=0&&p<g.names.length?p:-1
  const secret=stage==='secret',own=teams.findIndex(t=>t.people.includes(seat))
  const crew=teams[own]?.people
  const advice=crew?.length>1&&stage!=='sold'?{signals:crew.map(i=>g.s.signals[i])}:{}
  // Solo las subidas públicas tienen autor. Ni al vender se atribuye un sobre.
  const credit=g.s.raiser>=0&&teams[leader]?.people.length>1?{raiser:g.s.raiser}:{}
  return {...credit,stage,round,end,lot,next,teams,leader:secret?-1:leader,price:secret?0:price,priority,
   offers:offers.map((v,k)=>secret&&v>=0&&k!==own?-2:v),
   ...advice,mine:bids[seat]??-1,reacts,reaction:votes[seat]??-1,history}
 }
 globalThis.oro={init,act,bot,tick,publicState}
})()

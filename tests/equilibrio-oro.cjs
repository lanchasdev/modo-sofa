require('../oro.js')
let seed=124
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const n of [2,3,4,6,8,12]){
 let empty=0,one=0,trios=0,tie=0,decided=0,prices=0,close=0
 const runs=500
 for(let run=0;run<runs;run++){
  const g={id:56,t:0,names:Array.from({length:n},(_,i)=>'B'+i),bots:Array(n).fill(true)}
  oro.init(g)
  for(let i=1;i<=610&&!g.done;i++){
   g.t=i*.4
   for(let p=0;p<n;p++)oro.bot(g,p)
   const prev=g.s.stage
   oro.tick(g)
   if(prev!=='sold'&&g.s.stage==='sold'){
    prices+=g.s.price
    const sorted=[...g.scores].sort((a,b)=>b-a)
    if(g.s.round===10){
     if(sorted[0]-sorted[1]>7+6)decided++
     if(sorted[0]-sorted[1]<=4)close++
    }
   }
  }
  if(!g.done)throw Error('partida sin cerrar')
  for(const {bag} of g.s.teams){
   if(!bag.length)empty++
   if(bag.length<=1)one++
   if(new Set(bag.map(i=>Math.floor(i/4))).size===3)trios++
  }
  if(g.scores.filter(v=>v===Math.max(...g.scores)).length>1)tie++
 }
 const pct=x=>+(100*x/runs).toFixed(1)
 console.log({n,empty:pct(empty/n),one:pct(one/n),trios:pct(trios/n),tie:pct(tie),decided:pct(decided),close:pct(close),avg:+(prices/runs/12).toFixed(2)})
}

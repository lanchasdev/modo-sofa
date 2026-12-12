;(()=>{
 'use strict'
 const die=()=>1+Math.floor(Math.random()*6)
 const sum=x=>x.dice[0]+x.dice[1]
 const times={roll:2,claim:11,bet:12,show:6}
 function phase(g,key){
  const s=g.s
  s.phase=key;s.seq++;s.start=g.t;s.end=g.t+times[key]
 }
 // Muestreo sin reemplazo, ponderado por las combinaciones de dos dados.
 function alternative(...used){
  const pool=[]
  for(let n=2;n<=12;n++)if(!used.includes(n))
   for(let j=6-Math.abs(7-n);j>0;j--)pool.push(n)
  return pool[Math.floor(Math.random()*pool.length)]
 }
 function round(g){
  const s=g.s,n=g.names.length
  s.round++
  const step=1+(s.round-1)%(n-1)
  s.seats=g.names.map((_,i)=>{
   const dice=[die(),die()],real=dice[0]+dice[1],fake=alternative(real)
   return {dice,fake,other:alternative(real,fake),target:(i+step)%n,
    claim:0,stake:1,vote:null,bonus:0,delta:0}
  })
  phase(g,'roll')
 }
 function init(g){
  g.s={round:0,rounds:5,seq:0,record:g.names.map(()=>'')}
  g.scores.fill(15);g.limit=156
  round(g)
 }
 function act(g,p,a,v){
  const s=g.s,x=s.seats[p]
  if(g.done||!Number.isInteger(p)||!x||g.t>=s.end||
    !['string','number'].includes(typeof v)||!/^\d$/.test(String(v)))return
  const k=+v
  if(s.phase==='claim'&&!x.claim&&a==='say'+s.seq&&k<=2)x.claim=[sum(x),x.fake,x.other][k]
  if(s.phase==='bet'&&x.vote===null){
   if(a==='stake'+s.seq&&k>=1&&k<=3&&k<=g.scores[p])x.stake=k
   if(a==='vote'+s.seq&&k<=1)x.vote=k
  }
 }
 function bot(g,p){
  const s=g.s,x=s.seats[p]
  if(!x||g.t-s.start<2+(p%5)*.45)return
  if(s.phase==='claim'&&!x.claim)act(g,p,'say'+s.seq,Math.random()<.48?1+Math.floor(Math.random()*2):0)
  if(s.phase==='bet'&&x.vote===null){
   const odd=Math.abs(s.seats[x.target].claim-7)>=4
   act(g,p,'stake'+s.seq,Math.ceil(die()/2))
   act(g,p,'vote'+s.seq,Math.random()<(odd?.68:.45)?1:0)
  }
 }
 const bluff=x=>x.claim!==sum(x)
 function tick(g){
  const s=g.s
  if(g.done)return
  const ready=s.phase==='claim'?s.seats.every(x=>x.claim):s.phase==='bet'&&s.seats.every(x=>x.vote!==null)
  if(g.t+1e-6<s.end&&!(ready&&g.t-s.start>=3))return
  switch(s.phase){
   case 'roll':phase(g,'claim');break
   case 'claim':
    for(const x of s.seats)if(!x.claim)x.claim=sum(x)
    phase(g,'bet');break
   case 'bet':
    for(const x of s.seats){
     if(x.vote===null){x.stake=0;continue}
     const rival=s.seats[x.target],hit=x.vote===Number(bluff(rival))
     x.delta=hit?x.stake:-x.stake
     if(!hit)rival.bonus=2
    }
    s.seats.forEach((x,i)=>{x.delta+=x.bonus;g.scores[i]+=x.delta;s.record[i]+=bluff(x)?'F':'V'})
    phase(g,'show');break
   case 'show':
    if(s.round===s.rounds)g.done=true
    else round(g)
  }
 }
 function publicState(g,p){
  const s=g.s
  return {...s,seats:s.seats.map((x,i)=>{
   if(s.phase==='show'||(p===i&&s.phase!=='roll')){
    const {fake,other,...hand}=x
    return {...hand,dice:[...x.dice],...(s.phase==='claim'?{fake,other}:{})}
   }
   return {target:x.target,claim:s.phase==='bet'?x.claim:0,said:!!x.claim,voted:x.vote!==null}
  })}
 }
 const dots=['','5','19','159','1379','13579','134679']
 function cube(v){
  return '<span role="img" class="df-cube" aria-label="'+(v||'oculto')+'">'+(v?[...dots[v]].map(k=>'<i style="grid-area:'+Math.ceil(k/3)+'/'+((k-1)%3+1)+'"></i>').join(''):'<b>?</b>')+'</span>'
 }
 const signed=n=>n>0?'+'+n:String(n)
 function view(g,p){
  const s=g.s,all=s.seats,x=all[p],show=s.phase==='show',bet=s.phase==='bet',say=s.phase==='claim'
  const name=i=>String(g.names[i]).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  // La TV da voz primero a las personas y después destaca los duelos con más fichas en juego.
  const order=all.map((_,i)=>(i+s.round-1)%all.length)
  const judges=[]
  all.forEach((seat,i)=>{judges[seat.target]=i})
  const judge=i=>judges[i]
  const decided=t=>t.voted??(t.vote!=null)
  // Rotar sobre los asientos originales para no saltar al siguiente al votar otra pareja.
  const turn=Math.floor((g.t-s.start)/3)%all.length
  let focus=order[turn]
  if(bet&&!x){
   const queue=order.slice(turn).concat(order.slice(0,turn))
   const open=queue.filter(i=>!decided(all[judge(i)]))
   focus=open.find(i=>!g.bots?.[i]&&!g.bots?.[judge(i)])??
    open.find(i=>!g.bots?.[judge(i)])??open[0]??focus
  }
  if(show&&!x){
   const impact=all.map(t=>Number(bluff(t))+t.bonus)
   for(const t of all)impact[t.target]+=t.stake
   order.sort((a,b)=>impact[b]-impact[a])
  }
  const target=x?x.target:bet?focus:order[turn]
  const y=all[target],seen=show?y:say?x:null
  const ready=t=>say?!!(t.claim||t.said):bet?decided(t):false
  const btn=(a,k,label,cls='')=>'<button class="'+cls+'" '+(a==='stake'?'aria-pressed="'+(k===x.stake)+'" ':'')+'data-a="'+a+s.seq+'" data-v="'+k+'">'+label+'</button>'
  let title='¡A rodar!',help='Cada persona recibe dos dados secretos.',actions=''
  if(say){
   title=x?'Tu suma es '+sum(x):'¿Quién va de farol?'
   help=x?name(judge(p))+' te juzga. Si se equivoca, ganas 2 ◆. Si no eliges, dices la verdad.':
    'Anunciad una suma en el móvil. Si vuestro rival se equivoca al juzgaros, ganáis 2 fichas.'
   if(x)actions=x.claim?'Dijiste «'+x.claim+'» · '+(bluff(x)?'Farol':'Verdad'):
    btn('say',0,'Verdad · '+sum(x))+btn('say',1,'Farol · '+x.fake,'df-red')+btn('say',2,'Farol · '+x.other,'df-red')
  }
  if(bet){
   title=name(target)+' dice «'+y.claim+'»'
   help=decided(all[judge(target)])?'Votos cerrados · ¡Que hablen los dados!':
    g.bots?.[target]||g.bots?.[judge(target)]?'¿Se fía '+name(judge(target))+' de esa suma?':
     name(target)+', defiende tu suma ante '+name(judge(target))+' si quieres. El resto puede votar.'
   if(x){
    const locked=x.vote!==null
    help=locked?'Voto cerrado · '+all.filter(ready).length+'/'+all.length+' listos':
     'Saldo sin bonus · Acierto '+(g.scores[p]+x.stake)+' ◆ · Fallo '+(g.scores[p]-x.stake)+' ◆ y tu rival suma 2. Sin voto, pasas.'
    const j=judge(p)
    const cue=decided(all[j])?name(j)+' ya votó sobre tu «'+x.claim+'».':
     g.bots?.[j]?name(j)+' está valorando tu «'+x.claim+'».':
     'Puedes defender tu «'+x.claim+'» ante '+name(j)+'.'
    help+='<br><span class="df-cue">'+cue+'</span>'
    actions=locked?(x.vote?'¡Farol!':'Te creo')+' · '+x.stake+' ◆ en juego':
     '<div>Apuesta '+[1,2,3].map(k=>btn('stake',k,k+' ◆',k===x.stake?'df-on':'')).join('')+'</div>'+
     btn('vote',0,'Te creo')+btn('vote',1,'¡Farol!','df-red')
   }
  }
  if(show){
   const j=judge(target),v=all[j]
   title=name(target)+' dijo «'+y.claim+'»'
   help=name(j)+(v.vote===null?' pasó':(v.vote?' gritó «¡Farol!»':' le creyó')+' · '+signed(v.delta-v.bonus)+' ◆')
   if(x){
    actions=(x.vote===null?'Pasaste':x.delta-x.bonus>0?'Acertaste +'+x.stake:'Fallaste −'+x.stake)+(x.bonus?' · Engañaste +2':'')+' · Total '+signed(x.delta)+' ◆'
    const who=all[judge(p)]
    help='Dijiste «'+x.claim+'» · '+name(judge(p))+(who.vote===null?' pasó':who.vote?' cantó farol':' te creyó')
   }
  }
  const history=s.record[target]
  const memory=bet?'<div class="df-memory">Faroles previos · '+(history?history.split('F').length-1+' de '+history.length:'Primera ronda')+'</div>':''
  const verdict=show?'<div class="df-verdict">'+(bluff(y)?'¡Farol!':'Verdad')+' · Suma '+sum(y)+'</div>':''
  const scores=all.map((_,i)=>i).sort((a,b)=>g.scores[b]-g.scores[a]).map(i=>{
   const t=all[i]
   const detail=show?'<span class="df-proof '+(bluff(t)?'df-lie':'')+'">'+(bluff(t)?'Farol ':'Verdad ')+t.claim+(bluff(t)?' → '+sum(t):'')+'</span>':bet?'«'+t.claim+'»':''
   return '<div class="'+(p===i?'df-me ':'')+((show||bet)&&i===target?'df-focus':'')+'"><b>'+name(i)+'</b><span>'+detail+'</span><strong class="'+(show&&t.delta<0?'df-loss':'')+'">'+(show?signed(t.delta):ready(t)?'✓':'')+'</strong><em>'+g.scores[i]+' ◆</em></div>'
  }).join('')
  const left=Math.max(0,s.end-g.t)
  return `<section class="df-table df-${s.phase} ${x?'df-private':''}">
  <div class="df-head"><b>Ronda ${s.round}/5</b><span>${x?g.scores[p]+' ◆':show?'Faroles · '+all.filter(bluff).length+' / '+all.length:all.filter(ready).length+' / '+all.length+' listos'}</span><b>${Math.ceil(left)} s</b></div>
  <div class="df-time"><i style="width:${100*left/times[s.phase]}%"></i></div>
  <div class="df-body"><div class="df-play">
  <h2 role="status">${title}</h2><div class="df-ring ${show&&bluff(y)?'df-bluff':''}" ${show?'id="df-reveal-'+s.seq+'-'+target+'"':''}><div class="df-pair">${(seen?seen.dice:[0,0]).map(cube).join('')}</div>${verdict}${memory}</div>
  ${actions?'<div class="df-act" aria-live="polite">'+actions+'</div>':''}
  <div class="df-help">${help}</div></div><div class="df-rank">${scores}</div></div>
  <div class="df-foot">Gana quien reúna más fichas · Sin valor real</div></section>`
 }
 globalThis.dados={init,act,bot,tick,publicState,view}
})()

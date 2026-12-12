// Derbi de sofá · las fichas solo cuentan para esta partida.
;(()=>{
 'use strict'
 const horses=['Chispa','Nube','Trueno','Menta']
 const silk=['#ff7064','#79ccff','#efabff','#65ecc0']
 const coat=['#a04a27','#fff0d6','#423248','#d68839']
 const ids=[0,1,2,3], random=n=>Math.floor(Math.random()*n)
 const finish=1400
 function phase(g,name,duration){
  Object.assign(g.s,{phase:name,start:g.t,end:g.t+duration,seq:g.s.seq+1})
 }
 function start(g){
  const s=g.s
  s.round++
  s.atClose=null
  s.seats=g.names.map(()=>({pick:-1,stake:1,ready:false,pair:false,delta:0}))
  s.distance=ids.map(()=>0)
  s.order=ids.slice()
  phase(g,'bet',14)
 }
 function init(g){
  g.s={round:0,rounds:4,seq:0}
  g.scores.fill(12)
  g.limit=155
  start(g)
 }
 function act(g,p,a,v){
  const s=g.s,x=s.seats[p]
  if(g.done||!Number.isInteger(p)||!x||g.t>=s.end||!['string','number'].includes(typeof v)||!/^\d$/.test(String(v)))return
  const n=+v
  if(s.phase==='bet'&&!x.ready){
   if(a==='pick'+s.seq&&n<4)x.pick=n
   if(a==='stake'+s.seq&&n>=1&&n<=3&&n<=g.scores[p])x.stake=n
   if(a==='lock'+s.seq&&n===0&&x.pick>=0)x.ready=true
  }
  if(s.phase==='run'&&x.ready&&a==='ticket'+s.seq&&n<=1)x.pair=!!n
 }
 function bot(g,p){
  const s=g.s,x=s.seats[p],elapsed=g.t-s.start
  if(!x||elapsed<2+p%4*.45)return
  const choose=(a,n)=>act(g,p,a+s.seq,String(n))
  if(s.phase==='bet'&&!x.ready){
   choose('pick',random(4));choose('stake',1+random(3));choose('lock',0)
  }
  if(s.phase==='run'&&elapsed>6)choose('ticket',s.order[0]===x.pick?0:1)
 }
 // El recibo provisional y el cobro usan los mismos puestos (desde 1).
 const net=(stake,place,pair)=>stake*(pair?(place<=2?1:-1):(place===1?3:-1))
 function settle(g){
  const s=g.s
  for(const [p,x] of s.seats.entries()){
   if(!x.ready)continue
   x.delta=net(x.stake,s.order.indexOf(x.pick)+1,x.pair)
   g.scores[p]+=x.delta
  }
  phase(g,'result',5)
 }
 function tick(g){
  if(g.done)return
  const s=g.s,expired=g.t+1e-6>=s.end
  if(s.phase==='bet'){
   if(!expired&&!(g.t-s.start>=3&&s.seats.every(x=>x.ready)))return
   for(const x of s.seats)if(!x.ready){x.pick=-1;x.stake=0}
   phase(g,'run',9)
   s.step=0;s.gun=g.t
  }else if(s.phase==='result'){
   if(!expired)return
   if(s.round===s.rounds)g.done=true
   else start(g)
  }else{
   // Simula décimas completas aunque el reloj se salte algún fotograma.
   const target=Math.floor(10*(Math.min(g.t,s.end)-s.gun)+1e-6)
   while(s.step<target){
    if(s.step%10===0)s.pace=ids.map(()=>75+Math.random()*50)
    for(const i of ids)s.distance[i]+=s.pace[i]/10
    s.step++
    s.order.sort((a,b)=>s.distance[b]-s.distance[a])
    if(s.distance[s.order[0]]>=finish){settle(g);return}
   }
   if(expired){
    if(s.phase==='run'){s.atClose=s.order.slice();phase(g,'sprint',10)}
    else settle(g)
   }
  }
 }
 function publicState(g,p){
  const {pace,step,...s}=g.s
  return {...s,seats:s.seats.map((x,i)=>i===p||s.phase==='result'?{...x}:{ready:x.ready})}
 }

 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const group=(x,y,art)=>`<g transform="translate(${x} ${y})">${art}</g>`
 const label=(x,y,title,size,color='#ffefb5')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="900">${title}</text>`
 const hills=`<defs><linearGradient id="dbSky" x2="0" y2="1"><stop stop-color="#df7886"/><stop offset="1" stop-color="#ffda87"/></linearGradient>
 <pattern id="dbCheck" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="ivory"/><path d="M0 0h9v9H0M9 9h9v9H9" fill="#241b32"/></pattern></defs>
 <rect width="760" height="105" fill="url(#dbSky)"/><circle cx="545" cy="58" r="44" fill="#ffefae"/>
 <path fill="#fff1bc88" d="M320 30q20-16 34-7q13-25 34 0l44 7M589 22l33-6q20-21 45 2l30 4"/>
 <path fill="#b76468" d="M0 77Q150 4 327 59T625 58L760 25V110H0"/>
 <path fill="#593e59" d="M0 79Q252 93 396 60T630 67L760 45V110H0"/>
 <path fill="#243844" d="${repeat(27,i=>`M${4+i*28} 96v-${24+i*17%30}a8 17 0 0 1 16 0V96Z`)}"/>
 <g id="db-stand" transform="translate(24 24)"><path stroke="#473249" stroke-width="3" d="M55 0V-21"/><path fill="#c33848" d="M56-21l24 5-24 6"/>
 <path fill="#392941" d="M3 32H107V73H3Z"/><path fill="#ffce91" d="M-5 34L55 0L115 34Z"/><path fill="#d55046" d="M12 34L55 0L32 34H12M78 34L55 0L98 34Z"/>
 ${['#e99968','#fdde93','#8ab7bd','#fff6db','#cf5c67'].map((c,k)=>`<path stroke="${c}" stroke-width="6" stroke-linecap="round" d="${repeat(45,j=>(j*j+j%7)%5===k?`M${9+j%15*6.5} ${44+Math.floor(j/15)*10+j%3}h.1`:'')}"/>`).join('')}</g>
 <use href="#db-stand" x="111"/><use href="#db-stand" x="222"/>
 <path stroke="#fff1bf" stroke-width="6" d="M0 93H760"/><rect y="96" width="760" height="336" fill="#296854"/>
 ${repeat(4,i=>group(0,96+i*84,`<rect width="760" height="84" fill="${i%2?'#0001':'#fff1'}"/>
 <path stroke="#ceecaf55" stroke-dasharray="14 12" stroke-width="2" d="M0 83H760"/>
 <path fill="#b1d97455" d="${repeat(25,k=>`M${k*31} ${12+(k*37+i*41)%64}l-3-6 6 5 5-6-3 7Z`)}"/>`))}
 <rect x="724" y="95" width="18" height="337" fill="url(#dbCheck)"/>
 <rect x="663" y="57" width="91" height="34" rx="6" fill="#34223a"/>${label(709,81,'META',21)}`
 function horse(i,d,selected){
  const legs=repeat(4,j=>group(j%2?22:-18,1,`<g class="db-leg db-l${j}" stroke="${j<2?'#321e2d':coat[i]}" stroke-width="7" stroke-linecap="round" fill="none"><path d="${j%2?'M0 0L6 15L2 26':'M0 0L-7 15L-16 26'}"/><path stroke="#241a2c" d="M${j%2?2:-16} 26h3"/></g>`))
  return `<g class="db-horse" style="transform:translate(${166+501*Math.min(1.02,d/finish)}px,${145+i*84}px);--delay:-${i*113}ms">
  <g class="db-pointer" opacity="${selected?1:0}"><path d="M-65 -15h14v-7l15 15-15 15v-7h-14Z" fill="#ffdf87" stroke="#29172f" stroke-width="2"/></g>
  <ellipse cy="28" rx="49" ry="6" fill="#081f2c66"/>
  <g class="db-dust" fill="#ffe99799"><circle cx="-51" cy="24" r="4"/><circle cx="-65" cy="21" r="2"/><circle cx="-55" cy="15" r="3"/></g>
  ${legs}<g class="db-body">
  <path fill="#302032" d="M-22-9Q-41-22-58 2Q-45-4-46 6L-24-5M8-7Q24-37 44-27L30-6"/>
  <path fill="${coat[i]}" d="M-26 10Q-43-13-17-13L12-10 33-27 36-36 41-29 48-32 47-25 57-12Q58-3 48-7L38-12Q31 12 20 12Q8 16-10 8Z"/>
  <circle cx="44" cy="-21" r="2.4"/><path stroke="${silk[i]}" stroke-width="4" fill="none" d="M52-18L46-9Q19-5 8-20"/>
  <path fill="${silk[i]}" d="M-19-12H7V7H-19Z"/>${label(-6,4,i+1,17,'#201934')}
  <path stroke="#fff8d5" stroke-width="7" fill="none" d="M-9-14L9-13 6 2"/><path stroke="#271e32" stroke-width="6" d="M6 2h7"/>
  <path stroke="${silk[i]}" stroke-width="10" d="M-11-16L7-27 18-16" fill="none"/><circle cx="11" cy="-30" r="8" fill="#f3a86e"/>
  <path fill="${silk[i]}" d="M0-30A10 10 0 0 1 20-30H24V-28H0Z"/><path stroke="#2b2132" stroke-width="4" d="M12-28h8"/>
  </g></g>`
 }
 function track(s,x){
  const racing=s.phase!=='bet'&&s.distance[s.order[0]]>0
  const order=s.order.map(i=>horses[i]).join(', ')
  return `<svg class="db-art" role="img" aria-label="Hipódromo · ${racing?'Orden actual: '+order:'Salida'}" viewBox="0 0 760 432">${hills}
  ${ids.map(i=>group(6,105+i*84,`<rect width="99" height="66" rx="9" fill="#102730" stroke="${x?.pick===i?'#ffdf87':'none'}" stroke-width="3"/>${label(50,25,horses[i],23,silk[i])}${label(50,55,racing?(s.order.indexOf(i)+1)+'.º':'#'+(i+1),26)}`)+horse(i,s.distance[i],x?.pick===i)).join('')}</svg>
  <div class="db-rail" aria-hidden="true"><i style="transform:scaleX(${Math.min(1,s.distance[s.order[0]]/finish)})"></i></div>`
 }
 const signed=n=>n>0?'+'+n:String(n)
 function controls(s,x,balance){
  if(!x)return ''
  const btn=(a,n,title,active=false,color='#ffdc87')=>`<button data-a="${a+s.seq}" data-v="${n}" aria-pressed="${active}" style="--ink:${color}">${active?'✓ ':''}${title}</button>`
  const stake=x.stake,horse=horses[x.pick],ticket=horse+' · '+stake+' ◆'
  if(s.phase==='bet'&&!x.ready)return `<div class="db-controls">
   <div>${ids.map(i=>btn('pick',i,(i+1)+' · '+horses[i],x.pick===i,silk[i])).join('')}</div>
   <div>${[1,2,3].map(n=>btn('stake',n,n+(n===1?' ficha':' fichas'),stake===n)).join('')}</div>
   <button class="db-lock" data-a="lock${s.seq}" data-v="0" ${x.pick<0?'disabled':''}>${x.pick<0?'Elige caballo':'Fijar '+ticket+' · Gana ×4'}</button></div>`
  if(!x.ready)return 'Sin apuesta'
  const place=s.order.indexOf(x.pick)+1
  const slip=`<div class="db-slip" role="status">${ticket} · ${s.phase==='bet'?'Confirmado':(s.phase==='result'?signed(x.delta)+' ◆ · Saldo '+balance:('Fijo · '+(s.distance[x.pick]?place+'.º':'Salida')))}</div>`
  if(s.phase==='run'){
   const option=pair=>{
    const change=net(stake,place,pair)
    const preview=s.distance[x.pick]?'Si acaba así '+signed(change)+' ◆':'En salida'
    return btn('ticket',Number(pair),(pair?'Top 2 · +'+stake:'Gana · +'+3*stake)+
     '<small class="db-now">'+preview+'</small>',pair===x.pair)
   }
   return `<div class="db-controls">${slip}<div class="db-options">${option(false)}${option(true)}</div></div>`
  }
  return slip+' '+(x.pair?'Top 2':'Gana')+(s.phase==='result'?' · '+((s.atClose||s.order).indexOf(x.pick)+1)+'.º al cierre → '+place+'.º en meta':s.phase==='bet'?' · Podrás cambiar a Top 2':' · Cerrado')
 }
 function view(g,p){
  const s=g.s,x=s.seats[p],result=s.phase==='result',bet=s.phase==='bet',run=s.phase==='run'
  const left=Math.max(0,Math.ceil(s.end-g.t-1e-6))
  const leader=s.order[0],margin=Math.floor(s.distance[leader]-s.distance[s.order[1]])
  const heading=bet?'¿Quién ganará?':result?'1.º '+horses[leader]+' · 2.º '+horses[s.order[1]]:run?'Cambia hasta el cierre':'¡Recta final!'
  const status=bet?s.seats.filter(y=>y.ready).length+'/'+g.names.length+' listos':result?'Llegada':s.distance[leader]?'Lidera '+horses[leader]:'Salida'
  const rows=s.seats.map((y,i)=>i).sort((a,b)=>g.scores[b]-g.scores[a]).map(i=>{
   const y=s.seats[i]
   const detail=result?y.ready?horses[y.pick]+(y.pair?' ② ':' ① ')+signed(y.delta):'Pasó':y.ready?'✓':'…'
   const name=String(g.names[i]).replaceAll('&','&amp;').replaceAll('<','&lt;')
   return `<div class="${i===p?'db-me':''}"><b>${name}</b><span>${detail}</span><strong>${g.scores[i]} ◆</strong></div>`
  }).join('')
  const wins=s.seats.filter(y=>y.delta>0).length
  const partners=result&&x?.ready?s.seats.flatMap((y,i)=>i!==p&&y.pick===x.pick?[String(g.names[i]).replaceAll('&','&amp;').replaceAll('<','&lt;')]:[]):[]
  const shared=partners.length?'También eligió '+horses[x.pick]+' · '+partners[0]+(partners.length>1?' y '+(partners.length-1)+' más':''):''
  const second=s.order[1],third=s.order[2]
  const gap=Math.floor(s.distance[second]-s.distance[third])
  const duel='Top 2 · '+horses[second]+' supera a '+horses[third]+' por '+(gap||'&lt;1')+' m'
  const info=bet?'Solo cambia el pronóstico en carrera · Gana ×4 o Top 2 ×2. Sin confirmar, pasas.':
   run&&x?.ready?'Saldo al acertar '+(g.scores[p]+x.stake*(x.pair?1:3))+' ◆. Si fallas, '+(g.scores[p]-x.stake)+' ◆.':
   s.phase==='sprint'&&x?.ready?'Si acaba así · '+signed(net(x.stake,s.order.indexOf(x.pick)+1,x.pair))+' ◆':
   (run||s.phase==='sprint')&&s.distance[leader]?duel:
   result&&shared?shared:result?'Ventaja '+(margin||'&lt;1')+' m · Aciertos '+wins+'/'+s.seats.filter(y=>y.ready).length+' · ① Gana · ② Top 2':
   '① Gana devuelve ×4 · ② Primero o segundo devuelve ×2'
  return `<section class="db-box db-${s.phase}${x?' db-private':''}${run||s.phase==='sprint'?' db-live':''}">
   <div class="db-head"><b>Carrera ${s.round}/4</b><span>${x?g.scores[p]+' ◆':status}</span><b>${s.phase==='sprint'?Math.ceil(finish-s.distance[leader])+' m':left+' s'}</b></div>
   <div class="db-grid"><div class="db-main"><h2>${heading}</h2><div class="db-course">${track(s,x)}</div>
   <div class="db-window">${controls(s,x,g.scores[p])}
   <div class="db-info">${info}</div></div></div>
   <div class="db-rank">${rows}</div></div>
   <div class="db-foot">Gana quien acumule más fichas · Sin valor real</div></section>`
 }
 globalThis.derbi={init,act,bot,tick,publicState,view}
})()

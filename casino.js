// Partidas cerradas. Las fichas son únicamente la puntuación de esta partida.
;(()=>{
 'use strict'
 const random=n=>Math.floor(Math.random()*n)
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const repeat=(n,f)=>list(n,f).join('')
 const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
 const suits=['♥','♣','♦','♠']
 const symbols=['Cerezas','Limón','Diamante','Siete','Estrella']
 const draw=()=>random(52)
 function total(hand){
  let n=0,ace=false
  for(const card of hand){n+=Math.min(10,card%13+1);if(card%13===0)ace=true}
  return ace&&n<=11?n+10:n
 }
 const target=s=>Math.max(2,Math.ceil(s.seats.length/2))
 const pledged=s=>s.seats.filter(x=>x.pact).length
 const award=s=>pledged(s)<target(s)?-2:pledged(s)===target(s)?4:1
 // La orden de pedir caduca al recibir otra carta, incluso dentro de la misma fase.
 const actionId=(s,x,k)=>k+s.seq+(k==='card'&&x.hand.length>2?'-'+x.hand.length:'')
 const bustCount=hand=>list(13,i=>total([...hand,i])).filter(v=>v>21).length
 const duration={pull:7,rolling:1.6,keep:10,respin:2.2,play:17,dealer:3.2,result:5}
 function phase(g,name){
  const s=g.s
  s.phase=name;s.start=g.t;s.end=g.t+duration[name];s.seq++
 }
 function start(g){
  const s=g.s
  s.round++;s.number=0;s.first=[];s.house=g.id===48?[draw()]:[]
  s.seats=g.names.map((_,i)=>{
   const hand=g.id===48?[draw(),draw()]:[]
   const base={stake:2,ready:false,delta:0}
   return g.id===47?{...base,hold:0,reels:[],pact:false}:
    {...base,hand,escape:s.seats?.[i].escape??true,last:total(hand)===21?'Natural':'Tiempo'}
  })
  phase(g,{47:'pull',48:'play'}[g.id])
 }
 function init(g){
  g.s={round:0,rounds:4,seq:0,history:[]}
  g.scores.fill({47:8,48:16}[g.id])
  g.limit={47:110,48:105}[g.id]
  start(g)
 }
 function act(g,p,a,v){
  const s=g.s,x=s.seats[p]
  if(g.done||!Number.isInteger(p)||!x||x.ready||g.t>=s.end||typeof a!=='string'||!/^\d{1,2}$/.test(String(v)))return
  const n=+v,action=k=>a===actionId(s,x,k)
  if(s.phase==='pull'&&action('pull')&&n===0)x.ready=true
  else if(s.phase==='keep'){
   if(action('keep')&&n<3){x.hold=x.pact?1<<n:x.hold^(1<<n);x.pact=false}
   if(action('pact')&&n===0)x.pact=!x.pact
   if(action('lock')&&n===0)x.ready=true
  }else if(s.phase==='play'&&action('card')&&n<=3){
   if(total(x.hand)===21){if(!n)x.ready=true;return}
   if(n===3){
    if(!x.escape||x.hand.length!==2)return
    x.escape=false;x.last='Retirada';x.ready=true;return
   }
   if(n===2){
    if(x.hand.length!==2||g.scores[p]<4)return
    x.stake=4
   }
   x.last=['Plantó','Pidió','Dobló'][n]
   if(n!==0)x.hand.push(draw())
   if(n!==1||total(x.hand)>=21)x.ready=true
  }
 }
 function bot(g,p){
  const s=g.s,x=s.seats[p]
  if(!x||x.ready||g.t-s.start<1.6+(p%4)*.35)return
  const doIt=(k,v=0)=>act(g,p,actionId(s,x,k),String(v))
  if(s.phase==='pull')doIt('pull')
  else if(s.phase==='keep'){
   s.first.forEach((v,i)=>{if(s.first.indexOf(v)!==s.first.lastIndexOf(v)&&!(x.hold&1<<i))doIt('keep',i)})
   // Solo información pública y la propia selección. Los tríos se conservan.
   const partners=s.history.filter(y=>y.move==='Pacto').length
   const pairChance=Math.min(.36,.15+.04*Math.max(0,s.seats.length-4))
   const chance=(x.hold?pairChance:.52)+(partners===target(s) ? .1 : 0)
   if(x.hold!==7&&Math.random()<chance)doIt('pact')
   doIt('lock')
  }else if(s.phase==='play'){
   const n=total(x.hand)
   const face=Math.min(10,s.house[0]%13+1),open=x.hand.length===2
   const weak=face>=2&&face<=6
   if(open&&x.escape&&n===16&&!weak&&bustCount(x.hand)>0&&g.scores[p]>=Math.max(...g.scores)-2)doIt('card',3)
   else if(open&&n>=9&&n<=11&&g.scores[p]>=4&&(weak||n===11))doIt('card',2)
   else doIt('card',n<(weak?13:17)||n===17&&!bustCount(x.hand)?1:0)
  }
 }
 function settle(g){
  const s=g.s
  const bonus=g.id===47?award(s):0
  s.seats.forEach((x,i)=>{
   let multiplier=0
   if(g.id===47){
    multiplier=[0,5,1,0][new Set(x.reels).size]
   }else{
    const me=total(x.hand),dealer=total(s.house)
    multiplier=me>21?0:dealer>21||me>dealer?2:me===dealer?1:0
   }
   x.delta=x.pact?bonus:x.last==='Retirada'?-1:x.stake*(multiplier-1)
   g.scores[i]+=x.delta
  })

  s.history=s.seats.map(x=>({move:g.id===48?x.last:x.pact?'Pacto':'Giro',delta:x.delta}))
  phase(g,'result')
 }
 function tick(g){
  const s=g.s
  if(g.done)return
  const early=['pull','keep','play'].includes(s.phase)&&g.t-s.start>=1.8&&s.seats.every(x=>x.ready)
  if(g.t+1e-6<s.end&&!early)return
  switch(s.phase){
   case 'pull':
    s.first=list(3,()=>random(5));phase(g,'rolling');break
   case 'rolling':
    s.seats.forEach(x=>x.ready=false);phase(g,'keep');break
   case 'keep':
    for(const x of s.seats)if(!x.pact)x.reels=s.first.map((v,i)=>x.hold&1<<i?v:random(5))
    phase(g,'respin');break
   case 'play':
    for(const x of s.seats)if(!x.ready&&total(x.hand)<21)x.last='Tiempo'
    while(total(s.house)<17)s.house.push(draw())
    phase(g,'dealer');break
   case 'result':
    if(s.round===s.rounds)g.done=true
    else start(g)
    break
   default:settle(g)
  }
 }
 function publicState(g,p){
  const s=g.s,reveal=s.phase==='result'
  const n=s.phase==='dealer'?1+Math.floor((g.t-s.start)/2.4*(s.house.length-1)):s.house.length
  return {...s,house:s.house.slice(0,n),first:s.phase==='rolling'?[]:s.first,
   seats:s.seats.map((x,i)=>reveal||i===p?{...x,...(g.id===47&&!reveal?{reels:[]}:{})}:{ready:x.ready})}
 }
 const gold='#ffdc85',dark='#160f20',cream='#fffae0',red='#c52f46'
 const disk=(r,c)=>`<circle r="${r}" fill="${c}"/>`
 const group=(x,y,r,art)=>`<g transform="translate(${x} ${y}) rotate(${r})">${art}</g>`
 const txt=(x,y,t,z,c=cream)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="900" font-size="${z}">${t}</text>`
 const gradient=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const svg=(art,label)=>`<svg class="cs-art" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 300"><defs>${gradient('csGold','#fff2a3','#b66521')+gradient('csCherry','#ff6b73','#940b2b')+gradient('csBack','#512262','#230830')}</defs>${art}</svg>`
 const chip=(x,y,c)=>group(x,y,0,disk(22,dark)+disk(20,c)+'<circle r="16" stroke="#fff5df" stroke-width="7" stroke-dasharray="7 6" fill="none"/>'+txt(0,6,'✦',17))
 const fruit=[
  '<path d="M-15 9Q-14 -7 5 -27Q4 -8 17 10" stroke="#3b712c" fill="none" stroke-width="5"/><path d="M5 -26Q28 -34 29 -15Q10 -12 5 -26" fill="#53b946"/>'+[-14,14].map(x=>group(x,11,0,disk(15,'url(#csCherry)')+'<circle cx="-5" cy="-6" r="4" fill="#ffb5a2"/>')).join(''),
  '<path d="M-29 10Q-21 -23 17 -18L27 -22L29 -12Q28 23 -18 23L-31 25Z" fill="#ffcd1b" stroke="#f59a17" stroke-width="3"/><path d="M-12 -6Q-3 -13 10 -11" stroke="white" fill="none" stroke-width="4"/><path d="M24 -15Q27 -40 2 -29Q3 -15 24 -15" fill="#3ba36a"/>',
  '<path d="M-32 -9L-19 -25H19L32 -9L0 28Z" fill="#29c9ef" stroke="#3864c8" stroke-width="3"/><path d="M-31 -9H31L0 28Z" fill="#5174fe"/><path d="M-13 -9L0 -25L13 -9L0 28Z" fill="#8ef9fa"/><path d="M-12 -9L0 -25L13 -9Z" fill="white"/>',
  '<path d="M-24 -24H23V-12Q2 4 4 26H-16Q-15 5 5 -9H-10V-3H-24Z" fill="url(#csCherry)" stroke="#971a43" stroke-width="3"/>',
  '<path d="M0 -30L9 -11L31 -9L15 6L20 27L0 17L-20 27L-15 6L-31 -9L-9 -11Z" fill="#ffd451" stroke="#e08714" stroke-width="3"/><path d="M0 -26L0 1L-14 6L-28 -8L-8 -10Z" fill="#fff1a1"/>'
 ]
 // Una tira precalculada por ventana. El movimiento vive en CSS.
 const icons=repeat(5,i=>`<g id="csFruit${i}">${fruit[i]}</g>`)
 const strips=list(3,i=>`<svg x="-44" y="-53" width="88" height="106" overflow="hidden"><g class="cs-reel" style="--spin:${.27+i*.05}s">${repeat(6,j=>`<use href="#csFruit${(j+i)%5}" x="44" y="${53-90*j}"/>`)}</g></svg>`)
 const bulbs=repeat(17,i=>group(101+i*20,255,0,`<g class="cs-lamp" style="animation-delay:-${i*.095}s">${disk(5,i%2?'#ff8baf':cream)}</g>`))
 function slots(g,p){
  const s=g.s,result=s.phase==='result',x=s.seats[p]||(result&&s.seats[g.scores.indexOf(Math.max(...g.scores))]),spinning=s.phase==='rolling'||s.phase==='respin'
  const reels=result&&x&&!x.pact?x.reels:s.first
  const pact=x?.pact&&(result||s.phase==='respin')
  const card=repeat(3,i=>{
   const held=x&&!x.pact&&(x.hold&1<<i)&&s.phase!=='rolling'
   const active=spinning&&!held&&!pact
   const icon=pact?txt(0,14,result?['✦',signed(award(s)),'✦'][i]:'✦',43,dark):
    active?strips[i]:reels.length?group(0,0,0,fruit[reels[i]]):txt(0,19,'?',56,'#ac2265')
   return group(149+111*i,155,0,`<rect x="-51" y="-62" width="102" height="124" rx="14" fill="${held?'#ffde82':pact?'#95fff4':'url(#csIvory)'}" stroke="#692347" stroke-width="4"/><g class="${active?'':held?'cs-lock':reels.length?'cs-stop':''}" style="--delay:${i*55}ms">${icon}${held?txt(0,52,'FIJO',14,dark):''}</g>`)
  })
  const title=result?'PACTO  '+pledged(s)+' / '+target(s):'✦  PACTO DE '+target(s)+'  ✦'
  return svg(`<defs>${gradient('csIvory','#e1bfca','#fff6db')}${spinning&&!pact?icons:''}</defs><rect x="65" y="12" width="390" height="273" rx="45" fill="url(#csGold)"/><rect x="72" y="19" width="376" height="259" rx="40" fill="url(#csBack)"/>
   <rect x="90" y="33" width="340" height="46" rx="23" fill="#260927" stroke="#d88a9d"/>
   <path d="M455 172H488V80" stroke="#ebbf82" stroke-width="14" fill="none"/><g class="${spinning?'cs-lever':''}">`+group(488,80,0,disk(24,'url(#csCherry)')+'<circle cx="-6" cy="-8" r="7" fill="#ffc2be"/>')+'</g>'+
   txt(260,66,title,29,gold)+card+bulbs+
   '<path d="M75 143L92 155L75 167ZM447 143L430 155L447 167Z" fill="#ffdd91"/>',pact?title:reels.map(i=>symbols[i]).join(', ')||'Tres rodillos')
 }
 function cards(hand,y,hidden=false){
  const n=hand.length+Number(hidden),step=Math.min(75,425/n)
  return repeat(n,i=>{
   const v=hand[i],suit=Math.floor(v/13),c=suit%2?dark:red
   return group(265+(i-(n-1)/2)*step,y,(i-(n-1)/2)*Math.min(3,10/n),`<g class="${v==null?'cs-back':'cs-face'}"><rect x="-33" y="-43" width="66" height="90" rx="8" fill="#04191066"/>
    <rect x="-33" y="-46" width="66" height="89" rx="8" fill="${v==null?'#733949':cream}" stroke="#f4cc88" stroke-width="2"/>`+
    (v==null?repeat(4,j=>txt(0,-22+19*j,'✦ ✦ ✦',13,gold)):txt(-15,-18,ranks[v%13],23,c)+txt(2,25,suits[suit],44,c))+'</g>')
  })
 }
 function table(g,p){
  const s=g.s,x=s.seats[p],playing=s.phase==='play',own=x||s.phase==='result'&&s.seats[g.scores.indexOf(Math.max(...g.scores))]
  return svg('<defs><radialGradient id="csFelt"><stop stop-color="#237964"/><stop offset="1" stop-color="#073b36"/></radialGradient></defs><ellipse cx="265" cy="147" rx="260" ry="140" fill="url(#csFelt)" stroke="#dab87e" stroke-width="3"/><ellipse cx="265" cy="147" rx="251" ry="131" stroke="#ffffff44" fill="none" stroke-dasharray="5 6"/>'+
    txt(265,39,'BANCA  ·  '+total(s.house),21,gold)+cards(s.house,94,playing)+
    (own?cards(own.hand,201)+txt(265,271,(x?'TU MANO':'LÍDER')+'  ·  '+total(own.hand),21,gold):txt(265,214,s.seats.filter(v=>v.ready).length+' / '+s.seats.length,48,cream)+txt(265,245,'MANOS CERRADAS',17,gold))+
    chip(70,164,red)+chip(85,183,dark)+chip(453,152,red),'Banca '+total(s.house)+(own?', mano '+total(own.hand):''))
 }
 const signed=n=>n>0?'+'+n:String(n)
 function controls(g,p){
  const s=g.s,x=s.seats[p]
  const btn=(a,v,label,cls='',active=null,disabled=false)=>`<button data-a="${actionId(s,x,a)}" data-v="${v}" class="${cls}"${active===null?'':' aria-pressed="'+active+'"'}${disabled?' disabled':''}>${label}</button>`
  if(!x||s.phase==='result')return ''
  const locked='✓ Confirmado · '+s.seats.filter(y=>y.ready).length+' de '+s.seats.length
  switch(s.phase){
   case 'pull':return x.ready?locked:btn('pull',0,'Bajar la palanca ↓','cs-main')
   case 'keep':{
    const goal=target(s)
    if(x.ready)return (x.pact?'Pacto':'Giro')+' · '+locked
    const keys=s.first.map((v,i)=>btn('keep',i,symbols[v],'',!x.pact&&!!(x.hold&1<<i))).join('')
    const play=x.pact?'Sellar pacto':x.hold===7?'Guardar todo':x.hold?'Girar libres':'Girar todo'
    return '<div class="cs-three">'+keys+'</div><div class="cs-two">'+btn('pact',0,x.pact?'Salir del pacto':'Pacto de '+goal,'cs-pact',x.pact)+btn('lock',0,play,'cs-main')+'</div>'
   }
   case 'play':{
    const n=total(x.hand)
    if(x.ready)return (n>21?'Te pasaste':n===21?'¡Veintiuno!':x.last==='Plantó'?'Te plantas':x.last==='Dobló'?'Doblas':x.last)+' · '+locked
    if(n===21)return btn('card',0,'¡21! Cerrar mano','cs-main')
    const open=x.hand.length===2
    return '<div class="cs-two">'+btn('card',1,'Pedir','cs-main')+btn('card',0,'Plantarse')+
     (open?btn('card',2,'Doblar · ±4','',null,g.scores[p]<4)+btn('card',3,x.escape?'Retirarse · −1':'Retirada usada','',null,!x.escape):'')+'</div>'
   }
   default:return ''
  }
 }
 const headings={pull:'Un giro en común',rolling:'¡Giran los tres!',keep:'Fija símbolos o pacta',respin:'Último giro',play:'Acércate a 21',dealer:'Juega la banca'}
 const signedDelta=n=>`<strong class="${n>0?'cs-plus':n===0?'cs-even':''}">${signed(n)}</strong>`
 // Vista previa privada. Las firmas de la mesa solo se cuentan en el resultado.
 function pactGuide(s,x){
  const n=s.seats.length,goal=target(s),final=s.phase==='result'
  const count=final?pledged(s):0
  const range=(a,b)=>a===b?a:a+'–'+b
  const cell=(label,points)=>`<span class="${count&&award(s)===points?'cs-hit':''}">${label} <b>${signed(points)}</b></span>`
  const scale='<div class="cs-outcomes">'+cell(range(1,goal-1),-2)+cell(goal,4)+(n>goal?cell(range(goal+1,n),1):'')+'</div>'
  if(final)return count?scale+'Pacto · '+count+' de '+goal+' · '+signed(award(s))+' por firmante':'Nadie firmó el pacto'
  if(x?.pact){
   const partners=goal===2?'otra firma':(goal-1)+' firmas más'
   return '<b>Para +4, tu firma y '+partners+'.</b>'+scale+
    (s.phase==='respin'?'Firmas aún secretas':x.ready?'Pacto sellado · sin segundo giro':'Al vencer el tiempo se sella tu pacto.')
  }
  return 'Firmas totales · fichas por firmante'+scale+'Giro · trío +8 · pareja 0 · distintos −2. '+
   (s.phase==='keep'?'Al vencer el tiempo giran los libres.':'Cada símbolo tiene 1 posibilidad entre 5.')
 }
 function drawGuide(hand){
  const row=ranks.map((rank,i)=>{
   const n=total([...hand,i])
   return `<span class="${n>21?'cs-bust':n===21?'cs-hit':''}">${rank}<b>${n>21?'×':n}</b></span>`
  }).join('')
  return '<div class="cs-draw">Si pides · total por carta · × te pasas<div class="cs-values">'+row+'</div></div>'
 }
 function explain(g,x){
  const s=g.s
  if(g.id===47)return pactGuide(s,x)
  const dealer=total(s.house)
  if(s.phase==='result')return 'Banca '+(dealer>21?'pasada':'en '+dealer)+' · ×2 indica mano doblada.'
  if(x&&(x.ready||s.phase==='dealer')){
   const n=total(x.hand)
   if(x.last==='Retirada')return 'Retirada · pierdes 1 ficha, juegue lo que juegue la banca.'
   if(n>21)return 'Te pasaste · −'+x.stake+' aunque se pase la banca.'
   const settled=s.phase==='dealer'&&dealer>=17
   const wins=dealer>21||dealer<n
   const message=settled?(wins?'Ganas +'+x.stake:dealer===n?'Empate · 0':'Pierdes −'+x.stake):
    n<=17?'Ganas si la banca se pasa':'Ganas si la banca se queda por debajo de '+n+' o se pasa'
   return '<div class="cs-watch">'+message+'</div>'+(!settled&&n>=17?'Con '+n+' de la banca, empatas.':'')
  }
  if(s.phase==='dealer')return '<div class="cs-watch">'+(dealer<17?'La banca pide otra carta':dealer>21?'¡La banca se pasa!':'La banca se planta en '+dealer)+'</div>'
  const guide=x&&total(x.hand)<21?drawGuide(x.hand):''
  return guide+'Banca hasta 17 · mano ±2 · empate 0. Doblar da una carta. Una retirada por partida. Al vencer el tiempo te plantas.<br>As 1 u 11 · figuras 10 · cada rango 1/13 con reposición.'
 }
 function selection(s,x){
  if(x.pact)return 'Sin giro · pacto secreto de '+target(s)
  const fixed=s.first.filter((_,i)=>x.hold&1<<i)
  if(fixed.length===3)return ['','Trío fijo · +8','Pareja fija · 0','Sin pareja · −2'][new Set(fixed).size]
  if(fixed.length===2)return fixed[0]===fixed[1]?'Pareja segura · trío 1 de 5':'Dos distintos · trío imposible'
  return fixed.length?'Uno fijo · trío 1 de 25':'Toca para fijar · trío 1 de 25'
 }
 function title(g,x){
  const s=g.s
  if(x&&(s.phase==='play'||s.phase==='dealer'))return 'Tú '+total(x.hand)+' · Banca '+total(s.house)
  if(s.phase!=='result')return headings[s.phase]
  if(!x)return 'Líder · '+g.names[g.scores.indexOf(Math.max(...g.scores))]
  if(g.id===48)return x.last+' · '+signed(x.delta)
  return x.pact?'Pacto '+signed(x.delta):['','¡Trío!','Pareja','Sin pareja'][new Set(x.reels).size]
 }
 function view(g,p){
  const s=g.s,x=s.seats[p],reveal=s.phase==='result',slotsGame=g.id===47
  const active=['keep','play','pull'].includes(s.phase)
  const left=Math.max(0,Math.ceil(s.end-g.t-1e-6))
  const heading=title(g,x)
  const detail=y=>slotsGame?(y.pact?'✦ Pacto':y.reels.map(v=>['🍒','🍋','💎','7','⭐'][v]).join('')):
   y.last+' '+total(y.hand)+(total(y.hand)>21?' ✕':'')+(y.stake===4?' ×2':'')
  const best=Math.max(...g.scores),tie=best===Math.min(...g.scores)
  const scores=s.seats.map((y,i)=>{
   const prev=s.history[i]
   const past=prev&&!reveal?'<span class="cs-prev">'+prev.move+' '+signed(prev.delta)+'</span>':''
   const state=reveal?detail(y):active?(y.ready?'✓ Listo':slotsGame?'Elige':'En juego'):s.phase==='dealer'?'✓ Cerró':''
   return `<div class="cs-seat${p===i?' cs-me':''}${active&&y.ready?' cs-ready':''}"><b>${g.names[i]}</b>${past}<span>${state}</span>${reveal?signedDelta(y.delta):''}<em>${g.scores[i]===best&&!tie?'♛ ':''}${g.scores[i]}</em></div>`
  }).join('')
  const choices=controls(g,p)
  const art=slotsGame?slots(g,p):table(g,p)
  const status=x?'◆ '+g.scores[p]+' fichas'+(reveal?' · '+signed(x.delta):''):active?s.seats.filter(y=>y.ready).length+' / '+s.seats.length+' listos':'◆ '+g.names.length+' en mesa'
  const insight=x&&!x.ready?(s.phase==='keep'?selection(s,x):s.phase==='play'&&total(x.hand)<21?
   'Te pasas con '+bustCount(x.hand)+' de 13 valores':''):''
  const hint=insight?'<div class="cs-risk" role="status">'+insight+'</div>':''
  return `<section class="cs-box cs-${g.id} cs-${s.phase}"><div class="cs-head"><b>${slotsGame?'Ronda':'Mano'} ${s.round}/${s.rounds}</b><span>${status}</span><b>${left} s</b></div>
  <div class="cs-track"><i style="transform:scaleX(${Math.max(0,Math.min(1,(s.end-g.t)/duration[s.phase]))})"></i></div>
  <div class="cs-grid"><div class="cs-stage"><h2>${heading}</h2>${art}
  ${choices?'<div class="cs-buttons">'+hint+choices+'</div>':''}
  <div class="cs-help">${explain(g,x)}</div></div>
  <div class="cs-rank">${s.history.length&&!reveal?'<div class="cs-past">Anterior · Estado actual · Fichas</div>':''}${scores}</div></div><div class="cs-foot">Fichas sin valor real · Gana quien más conserve</div></section>`
 }
 if(typeof module!=='undefined'){
  for(const name of ['rueda','ruleta','derbi','bingo','dados'])require('./'+name+'.js')
 }
 const base={init,act,bot,tick,publicState,view}
 const tables={46:globalThis.ruleta,50:globalThis.derbi,51:globalThis.bingo,52:globalThis.dados}
 globalThis.casino=Object.fromEntries(Object.keys(base).map(k=>[k,(g,...args)=>(tables[g.id]||base)[k](g,...args)]))
})()

// Ruleta europea de un cero. El servidor valida y liquida una cartera por asiento.
;(()=>{
 const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
 const color=n=>n===0?'green':wheel.indexOf(n)%2?'red':'black'
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const bets=new Map()
 const add=(code,label,nums)=>bets.set(code,{label,nums,x:36/nums.length})
 const numbers=seq(36,i=>i+1)
 for(const n of wheel)add('n'+n,String(n),[n])
 for(const [code,label,match] of [
  ['red','Rojo',n=>color(n)==='red'],['black','Negro',n=>color(n)==='black'],
  ['even','Par',n=>n%2===0],['odd','Impar',n=>n%2],['low','1–18',n=>n<=18],['high','19–36',n=>n>18]
 ])add(code,label,numbers.filter(match))
 for(let i=0;i<3;i++){
  add('d'+i,(12*i+1)+'–'+(12*i+12),numbers.slice(i*12,i*12+12))
  add('c'+i,'Col. '+(i+1),numbers.filter(n=>(n-1)%3===i))
 }
 const types=['Simples','Caballo','Trío','Cuadro','Seisena','Pleno','Docenas y columnas']
 const inside=(type,nums)=>add('i'+type+'-'+nums.join('-'),nums.join('·'),nums)
 for(let n=1;n<=36;n++){
  if(n<=3)inside(1,[0,n])
  if(n%3)inside(1,[n,n+1])
  if(n<=33)inside(1,[n,n+3])
  if(n%3===1)inside(2,[n,n+1,n+2])
  if(n%3&&n<=33)inside(3,[n,n+1,n+3,n+4])
  if(n%3===1&&n<=31)inside(4,seq(6,i=>i+n))
 }
 inside(2,[0,1,2]);inside(2,[0,2,3]);inside(3,[0,1,2,3])
 const random=n=>Math.floor(Math.random()*n)
 const sum=x=>x.bets.reduce((a,b)=>a+b.value,0)
 const alive=s=>s.seats.filter(x=>!x.out)
 const predictions=new Map([['red','Rojo'],['green','Cero'],['black','Negro']])
 const missing=(x,total=sum(x))=>Math.max(0,x.required-total)
 const chips=[5,25,50,100,500]
 function phase(g,name,duration){
  Object.assign(g.s,{phase:name,start:g.t,end:g.t+duration})
 }
 function next(g){
  const s=g.s
  s.round++;s.number=null
  s.all=s.round>=6
  s.min=s.all?0:50*2**(s.round-1)
  s.seats.forEach((x,i)=>{
   x.bets=[];x.locked=false;x.chip=s.all?0:s.min>=100?100:50;x.type=0;x.auto=false;x.pick=null
   x.required=s.all?g.scores[i]:Math.min(g.scores[i],s.min)
  })
  phase(g,'bet',s.all?18:30)
 }
 function init(g){
  g.limit=600
  g.scores.fill(1000)
  g.s={round:0,history:[],seats:g.names.map(()=>({out:0,correct:0,attempts:0,peak:1000,hits:0,delta:0})),duel:false,champion:-1}
  next(g)
 }
 function act(g,p,a,v){
  const s=g.s,x=s.seats[p]
  if(!Number.isInteger(p)||!x||g.done||s.phase!=='bet'||g.t>=s.end||typeof a!=='string')return
  const is=k=>a===k+s.round
  if(x.out){
   if(is('predict')&&predictions.has(v))x.pick=x.pick===v?null:v
   return
  }
  if(x.locked)return
  const available=g.scores[p]-sum(x)
  if(is('chip')&&!s.all&&[0,...chips].includes(+v))x.chip=+v
  if(is('type')&&Number.isInteger(+v)&&types[+v])x.type=+v
  if(is('put')&&bets.has(v)&&available>0&&x.bets.length<80){
   x.bets.push({key:v,value:Math.min(available,x.chip||available)})
  }
  if(is('undo'))x.bets.pop()
  if(is('clear'))x.bets=[]
  if(is('lock')&&sum(x)>=x.required)x.locked=true
 }
 function bot(g,p){
  const s=g.s,x=s.seats[p]
  if(!x||x.out||x.locked||s.phase!=='bet'||g.t-s.start<2+p*.18)return
  if(missing(x)){
   const key=['red','black','even','odd','low','high','d0','c2'][random(8)]
   x.bets.push({key,value:missing(x)})
  }
  x.locked=true
 }
 function spin(g){
  const s=g.s
  for(const x of alive(s)){
   if(missing(x)){
    x.auto=true
    x.bets.push({key:random(2)?'red':'black',value:missing(x)})
   }
   x.locked=true
  }
  s.number=random(37)
  phase(g,'spin',5)
 }
 function settle(g){
  const s=g.s,active=alive(s)
  s.history.unshift(s.number);s.history.length=Math.min(10,s.history.length)
  if(s.duel){
   // La casilla bajo la bola, o la primera asignada en sentido horario.
   const win=seq(37,i=>wheel[(wheel.indexOf(s.number)+i)%37]).map(n=>active.find(x=>x.ticket===n)).find(Boolean)
   const pot=g.scores.reduce((a,b)=>a+b,0)||1
   s.seats.forEach((x,i)=>{
    if(x.out)return
    const final=x===win?pot:0
    x.delta=final-g.scores[i];g.scores[i]=final;x.peak=Math.max(x.peak,final)
    if(!final)x.out=s.round
   })
  }else{
   s.seats.forEach((x,i)=>{
    if(x.out){
     if(x.pick){
      x.attempts++
      if(x.pick===color(s.number))x.correct++
     }
     return
    }
    let pay=0
    for(const {key,value} of x.bets){
     const b=bets.get(key)
     if(b.nums.includes(s.number))pay+=b.x*value
    }
    x.delta=pay-sum(x);g.scores[i]+=x.delta
    if(x.delta>0)x.hits++
    x.peak=Math.max(x.peak,g.scores[i])
   })
   const wipe=g.scores.every(n=>n===0)
   if(!wipe)s.seats.forEach((x,i)=>{if(!g.scores[i]&&!x.out)x.out=s.round})
   // El desempate solo reúne a quienes seguían jugando en el giro anterior.
   s.playoff=wipe||(s.all&&active.length===alive(s).length)||Math.max(...g.scores)>1e9
  }
  if(alive(s).length===1)s.champion=s.seats.findIndex(x=>!x.out)
  phase(g,'result',6)
 }
 function tick(g){
  const s=g.s
  if(g.done)return
  if(s.phase==='bet'&&alive(s).every(x=>x.locked)&&g.t-s.start>=1.5)return spin(g)
  if(g.t+1e-6<s.end)return
  if(s.phase==='bet')spin(g)
  else if(s.phase==='spin')settle(g)
  else if(s.champion!==-1)g.done=true
  else if(s.playoff&&!s.duel){
   s.duel=true;s.round++;s.number=random(37)
   s.seats.forEach(x=>x.pick=null)
   const group=alive(s),start=random(37)
   for(let i=group.length-1;i>0;i--){const j=random(i+1);[group[i],group[j]]=[group[j],group[i]]}
   group.forEach((x,i)=>x.ticket=wheel[(start+Math.floor(i*37/group.length))%37])
   phase(g,'spin',5)
  }else next(g)
 }
 function publicState(g,p){
  const s=g.s
  return {...s,seats:s.seats.map((x,i)=>{
   const {bets,chip,type,pick,attempts,correct,...same}=x
   return i===p?{...x,total:sum(x)}:{...same,total:sum(x),bets:s.phase==='bet'?[]:bets}
  })}
 }
 const fmt=n=>n.toLocaleString('de-DE')
 const signed=n=>(n>0?'+':'')+fmt(n)
 const ball=n=>`<b class="rl-num ${color(n)}">${n}</b>`
 const groups=[
  ['low','even','red','high','odd','black'],
  ...[1,2,3,4].map(t=>[...bets.keys()].filter(k=>k.startsWith('i'+t+'-'))),
  ['n0',...numbers.map(n=>'n'+n)],
  ['d0','d1','d2','c0','c1','c2']
 ]
 function table(g,x,remain){
  const {round}=g.s,t=x.type,byKey={}
  for(const b of x.bets)byKey[b.key]=(byKey[b.key]||0)+b.value
  const disabled=!remain||x.bets.length>=80?'disabled':''
  function key(k){
   const b=bets.get(k),amount=byKey[k],c=k[0]==='n'?color(+k.slice(1)):k
   const column=k[0]==='c'
   const hint=column?'<span>'+b.nums.slice(0,3).join(' · ')+' … '+b.nums.at(-1)+'</span>':''
   return `<button data-a="put${round}" data-v="${k}" class="${c}" ${disabled} aria-label="${b.label}${column?', '+b.nums.join(', '):''} · devuelve ×${b.x}${amount?', '+amount+' en juego':''}">${b.label}${hint}${amount?'<i>'+fmt(amount)+'</i>':''}</button>`
  }
  const tabs=[0,6,5,1,2,3,4].map(j=>`<button data-a="type${round}" data-v="${j}" aria-pressed="${t===j}">${types[j]}</button>`).join('')
  return `<div class="rl-bets">
   <div class="rl-types">${tabs}</div>
   <div class="rl-pays">Devuelve ×${bets.get(groups[t][0]).x} · incluye ficha${groups[t].length>6?'<span>'+groups[t].length+' opciones ↓</span>':''}</div>
   <div class="rl-scroll" id="rl-grid-${round}-${t}">
    <div class="rl-inside rl-t${t}">${groups[t].map(key).join('')}</div>
   </div>
  </div>`
 }
 function controls(g,p){
  const s=g.s,x=s.seats[p],remain=g.scores[p]-x.total,last=x.bets.at(-1)
  const amounts=s.all?'<p>Todo a una apuesta · '+fmt(g.scores[p])+'</p>':`<div class="rl-chips">${[...chips,0].map(v=>`<button data-a="chip${s.round}" data-v="${v}" aria-pressed="${x.chip===v}" ${remain?'':'disabled'}>${v||'Todo'}</button>`).join('')}</div>`
  const extra=missing(x,x.total)
  const msg=extra?'Faltan '+fmt(extra):'Confirmar '+fmt(x.total)
  const closing=extra?`Al cierre, <b>${fmt(extra)} fichas</b> más a rojo o negro al azar`:'Al cierre se juega lo que hay en mesa'
  const note=x.bets.length>=80?'Límite de 80 · Deshaz para cambiar':last?'Última · '+bets.get(last.key).label+' · '+fmt(last.value):'Toca una casilla · '+fmt(Math.min(remain,x.chip||remain))+' fichas'
  return `<div class="rl-deck">
   <div class="rl-wallet"><span>Saldo<b>${fmt(remain)}</b></span><span>En mesa<b>${fmt(x.total)}</b></span><span>Mínimo<b>${fmt(x.required)}</b></span></div>
   ${amounts}<div class="rl-note" role="status">${note}</div>
   <div class="rl-actions"><button data-a="undo${s.round}" ${x.total?'':'disabled'}>↶ Deshacer</button><button data-a="clear${s.round}" ${x.total?'':'disabled'}>Borrar</button><button data-a="lock${s.round}" ${extra?'disabled':''}>${msg}</button></div>
   <small>${closing}</small></div>
   ${table(g,x,remain)}`
 }
 function forecast(s,x,left){
  const choice=predictions.get(x.pick)
  const score=x.attempts?`<small>Aciertos · ${x.correct} de ${x.attempts}</small>`:''
  if(s.phase==='bet'){
   const buttons=[...predictions].map(([key,label])=>`<button class="${key}" data-a="predict${s.round}" data-v="${key}" aria-pressed="${x.pick===key}">${x.pick===key?'✓ ':''}${label}</button>`).join('')
   return `<div class="rl-forecast"><b>Pronóstico opcional · ${left} s</b>
    <div class="rl-outer">${buttons}</div>
    <small>Sin fichas · ${choice?'Toca de nuevo para cancelar':'¿Dónde caerá la bola?'}</small>${score}</div>`
  }
  if(!choice)return ''
  const verdict=s.phase==='spin'?'':x.pick===color(s.number)?'¡Acertaste! · ':'Fallaste · '
  return `<div class="rl-forecast"><b>${verdict}Tu pronóstico · ${choice}</b>${score}</div>`
 }
 function felt(s){
  const marks=new Set()
  if(!s.duel&&s.phase!=='bet'){
   for(const seat of s.seats)for(const b of seat.bets)marks.add(b.key)
  }
  function box(key,label,cls=''){
   const win=s.phase==='result'&&bets.get(key).nums.includes(s.number)
   return `<span class="${cls} ${win?'rl-hit':''} ${marks.has(key)?'rl-mark':''}">${label}</span>`
  }
  const lines=seq(3,row=>seq(12,col=>{
   const n=col*3+3-row
   return box('n'+n,n,color(n))
  }).join('')+box('c'+(2-row),'2:1')).join('')
  return `<div class="rl-felt">${box('n0',0,'green')}${lines}
   ${seq(3,j=>box('d'+j,bets.get('d'+j).label,'rl-dozen')).join('')}
   ${['low','even','red','black','odd','high'].map(k=>box(k,bets.get(k).label,k+' rl-even')).join('')}</div>`
 }
 function view(g,p){
  const s=g.s,me=s.seats[p],bet=s.phase==='bet',paid=s.phase==='result',playing=bet&&me&&!me.out&&!me.locked
  const left=Math.max(0,Math.ceil(s.end-g.t)),n=alive(s).length
  const stats=s.seats.map((x,i)=>({...x,i,cash:g.scores[i]})).sort((a,b)=>b.cash-a.cash||b.out-a.out)
  const rows=stats.map(x=>{
   const note=x.out?'Fuera · '+x.out:s.duel?'Casilla '+x.ticket:paid?signed(x.delta):x.locked?'✓ '+fmt(x.total):x.total?fmt(x.total)+' en mesa':'Eligiendo'
   return `<div class="rl-line ${x.i===p?'rl-you':''} ${x.out?'rl-out':''}"><span>${x.i+1}</span><b>${g.names[x.i]}</b><small class="${paid&&x.delta>0?'rl-plus':''}">${note}</small><strong>${fmt(x.cash)}</strong></div>`
  }).join('')
  const title=paid?ball(s.number)+' '+predictions.get(color(s.number)):s.duel?'Desempate':bet?'Hagan juego':'No va más'
  const explanation=s.champion!==-1?g.names[s.champion]+' gana la mesa':s.duel?'Gana la primera casilla asignada desde la bola en sentido horario.':s.playoff?'Desempate · una casilla por persona. Gana la primera desde la bola en sentido horario.':paid?n+' siguen en la mesa':bet?(s.all?'Todo a una apuesta':'Mínimo '+fmt(s.min)+' · el cero solo paga si lo cubres'):'Apuestas cerradas'
  const banner=`<div class="rl-title"><span>Giro ${s.round} · ${n} en juego</span><h2>${title}</h2><p>${explanation}</p></div>`
  const receipt=me&&!s.duel&&me.bets.length?`<p class="rl-receipt">${me.bets.map((b,i)=>{
   const label=bets.get(b.key).label
   return me.auto&&i===me.bets.length-1?`<b>Automática · ${label} (${fmt(b.value)})</b>`:label+' ('+fmt(b.value)+')'
  }).join(' · ')}</p>`:''
  const prediction=me?.out?forecast(s,me,left):''
  const wheelArt=playing?'':`<div class="rl-wheel" id="rl-wheel">${typeof document==="undefined"?globalThis.rueda(g):""}</div>`
  const hint=me?.out?'Fuera desde el giro '+me.out+(prediction?'':' · Mira quién gana'):me?.locked&&bet?'Apuesta confirmada · '+left+' s':paid&&me?'Tu giro · '+signed(me.delta):''
  return `<section class="rl ${n>7?'rl-crowd':''} ${playing?'rl-open':''}"><div class="rl-main">${wheelArt}<div class="rl-info">${banner}${hint?'<strong>'+hint+'</strong>':''}
    ${playing?'<div class="rl-console">'+controls(g,p)+'</div>':''}${receipt}${prediction}
    <div class="rl-history">${s.history.map(ball).join('')}</div></div></div>
    <aside>${p<0?felt(s):''}<div class="rl-rank"><h3>Marcador <small>Saldo ficticio</small></h3>${rows}</div>
    <div class="rl-guide"><b>Última persona en pie</b>${playing?'<p>El cero solo paga si lo cubres. Las columnas empiezan en 1, 2 y 3 y avanzan de tres en tres.</p>':''}<p>1.000 fichas iniciales. Mínimo de 50, 100, 200, 400 y 800. Desde el sexto giro, todo a una apuesta. A cero quedas fuera.</p><p>Desempate si todos caen, si nadie sale al ir con todo o si se superan mil millones de fichas.</p></div></aside></section>`
 }
 globalThis.ruleta={init,act,bot,tick,publicState,view,bets,wheel}
})()

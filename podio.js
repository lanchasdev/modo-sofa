// El podio solo usa la puntuación y los datos públicos del tablero.
;(()=>{
 const escape=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
 const formatter=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2})
 const num=n=>formatter.format(n)
 const count=(n,one,many)=>num(n)+' '+(n===1?one:many)
 const signed=n=>(n>0?'+':'')+num(n)
 const seconds=n=>n.toFixed(3).replace('.',',')+' s'
 function goal({id,names,s,scores}){
  const n=scores[0]
  // Cantidad, referencia, unidad, celebración, marca opcional (sin mínimo para ganar).
  switch(id){
   case 1:return [s.total,8,'pedidos','¡Servicio completo!']
   case 2:return [n,2*s.rounds,'puntos','¡Viaje perfecto!',true]
   case 8:return [n,12,'pasajeros a salvo','¡Todos a bordo!']
   case 10:return [n,2*names.length,'raciones','¡Comida para todos!']
   case 11:return [n,6,'escenas','¡Que siga la fiesta!']
   case 14:return [n,5,'paradas','¡Fin de trayecto!']
   case 19:return [n,s.rounds,'vitrinas abiertas','¡Museo desbloqueado!']
   case 20:return [n,20,'paquetes','¡Aduana despejada!']
   case 23:return [s.count.reduce((a,b)=>a+b,0),24,'peluches rescatados','¡Máquina vacía!',true]
   case 24:return [n,s.rounds,'pronósticos','¡Ni una gota!',true]
   case 27:return [n,100,'metros','¡Postre servido!']
   case 30:return [n,s.rounds,'cargas completas','¡Mudanza impecable!',true]
   case 37:return [n,3,'vasos servidos','¡A brindar!']
   case 42:return [n,8,'entregas','¡Todo repartido!']
  }
 }
 function ranking(g,roulette){
  // La salida simultánea comparte puesto, sin desempatar por saldo histórico.
  const exit=t=>g.s.seats[t.members[0]].out
  const pairs=[17,32].includes(g.id),sides=[0,3,5,15,25,29,35].includes(g.id)
  const teams=[]
  g.names.forEach((name,i)=>{
   const island=g.id===56?g.s.teams.findIndex(t=>t.people?.includes(i)):-1
   const k=g.id===56?(island>=0?island:i%g.s.teams.length):pairs?Math.floor(i/2):sides?i%2:i
   if(!teams[k]){
    const label=g.id===56?g.s.teams[k].name:pairs?'Pareja '+(k+1):sides?g.s.teams?.[k]?.name||([29,35].includes(g.id)?'Equipo '+(k+1):['Rojo','Azul'][k]):name
    teams[k]={k,label,members:[],score:g.scores[i]}
   }
   teams[k].members.push(i)
  })
  for(const t of teams)if(t.members.length===1)t.label=g.names[t.members[0]]
  for(const t of teams)t.rankKey=roulette?(exit(t)||Infinity):t.score
  return teams.sort((a,b)=>b.rankKey-a.rankKey)
 }
 const titles={56:'Magnates de la isla',53:'Portada del año',54:'Leyenda del cañón',55:'Aura suprema',43:'Estrella de la improvisación',44:'Premio de comedia',45:'Radar de confesiones',46:'Corona de la ruleta',49:'Pulso de oro',50:'Galope de oro',51:'Voz de oro',52:'As del farol',47:'As de los rodillos',48:'As de la mesa',0:'Reyes de la isla',3:'Botas de oro',4:'Radar del grupo',5:'Sangre fría',6:'Cartel estelar',7:'Ojo de lince',9:'Caja de oro',12:'Colección de oro',13:'Memoria de oro',15:'Viaje estrella',16:'Estrella de la mesa',17:'Dúo de oro',18:'Piso estrella',21:'Fichajes de oro',22:'Vista de águila',25:'Reyes de la azotea',26:'Premio del público',28:'En sintonía',29:'Dueños de la pista',31:'Bandera a cuadros',32:'Dúo de oro',33:'Volante de oro',34:'Carrito de oro',35:'Relevo de oro',36:'Estela de oro',38:'Maestro del disfraz',39:'Disco de oro',40:'Estrella del álbum',41:'Batuta de oro'}
 const trophy=`<svg class="pd-cup" aria-hidden="true" viewBox="0 0 96 96">
 <path stroke="#ffcd56" stroke-width="7" stroke-linejoin="round" fill="none" d="M25 25H9Q9 51 35 51M71 25H87Q87 51 61 51M48 51V74"/>
 <path fill="#ed873d" d="M23 15h50v16q0 26-25 34Q23 57 23 31ZM31 73h34l6 10H25Z"/>
 <path fill="#ffd455" d="M23 15h44v18q0 20-23 27Q23 51 23 31ZM27 80h42v5H27Z"/>
 <path fill="#fff5c8" d="M20 12h56v7H20ZM29 23h5v15h-5Z"/>
 <path fill="#bf5828" d="m48 24 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/>
 </svg>`
 const reds=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
 function spins(history){
  const balls=history?.filter(n=>Number.isInteger(n)&&n>=0&&n<=36).slice(0,10).reverse()
  if(!balls?.length)return ''
  return '<div class="pd-spins"><span>Últimos giros · el más reciente al final</span><div>'+balls.map((n,j)=>
   `<b class="${!n?'pd-zero':reds.has(n)?'pd-red':''}" style="--pd-step:${j}">${n}</b>`).join('')+'</div></div>'
 }
 // Solo se concede una estrella por una marca positiva y comprobable.
 function distinction(g,i,roulette){
  const {s,id}=g,seat=s.seats?.[i]
  function record(rows,fields){
   const valid=fields.filter(([key])=>rows?.[i]?.[key]>0)
   const top=valid.find(([key])=>rows.length===g.names.length&&rows.every(r=>(r?.[key]??0)<=rows[i][key]))
   if(!valid.length)return ''
   const [key,title,unit]=top||valid[0],value=rows[i][key]
   return (top?'★ '+title+(rows.some((r,j)=>i!==j&&r?.[key]===value)?' (empate)':'')+' · ':'')+num(value)+' '+unit[value===1?0:1]
  }
  if(roulette){
   const hits=seat.hits,peak=seat.peak
   if(!Number.isFinite(hits)||!Number.isFinite(peak))return ''
   const star=hits>0&&s.seats.every(r=>r.hits<=hits)?'★ Puntería · ':
    peak>1000&&s.seats.every(r=>r.peak<=peak)?'★ Cima · ':''
   return star+num(hits)+(hits===1?' acierto':' aciertos')+' · Máx. '+num(peak)
  }
  if(id===49&&s.show&&Number.isFinite(s.taps?.[i])){
   const delta=s.taps[i]
   return delta===0?'★ Último toque exacto':'Último toque · '+num(Math.abs(delta))+' ms '+(delta<0?'antes':'después')
  }
  if(id===33&&s.show&&s.need>=0&&s.gear?.[i]===s.need)return s.gold?.[i]?'★ Marcha dorada · +2':'Última marcha · +1'
  if(id===34&&s.show){
   const hit=s.riders?.[i]?.hit
   if(hit==='✓')return 'Escudo en el último cruce'
   if(/^\+[1-3]$/.test(hit))return 'Último cruce · '+hit
  }
  if(id===38&&s.reveal&&s.guide===i&&s.caught===false)return 'Guía sin detectar · +2'
  if(id===39&&s.show&&s.alt===i&&s.found===false)return 'Último coro sin detectar · +2'
  if(id===40&&s.show&&s.win?.[i])return 'En la última foto · +1'
  if(id===41&&s.show){
   if(s.director===i&&s.won===false)return 'Batuta final · +2'
   if(s.director!==i&&s.fake>=0&&s.guess?.[i]===s.fake)return s.early?.[i]?'Anticipación final · +2':'Último compás · +1'
  }
  if(id===5&&s.show&&s.kicker===i&&s.goal)return 'Gol en el último tiro'
  if(id===5&&s.show&&s.keeper===i&&s.choice?.[0]>=0&&s.goal===false)return 'Parada en el último tiro'
  if(id===1&&s.sent?.p===i&&s.total>0)return s.sent.fast?'Última entrega exprés':'Última entrega'
  if(id===15&&s.stage==='end'&&Number.isInteger(s.wishes?.[i])&&s.teams?.[i%2]?.bag?.some(l=>l.f===s.wishes[i]))return 'Deseo cumplido · +4'
  if(id===42&&s.delivered>0&&s.previous===i)return 'Última entrega · envío'
  if(id===42&&s.delivered>0&&s.sender===i)return 'Última entrega · recepción'
  if(id===51&&seat?.count>0)return seat.bingo?'★ ¡Bingo!':seat.count+' de 12 marcas'
  if((id===50&&s.phase==='result'&&seat?.ready||id===52&&s.phase==='show')&&Number.isFinite(seat?.delta))
   return (id===50?'Última carrera':'Última ronda')+' · '+signed(seat.delta)
  if(id===53&&s.stage==='reveal'&&s.gains?.[i]>0)
   return (s.gains[i]===s.length+2?'★ Secuencia perfecta':'Última pose')+' · +'+s.gains[i]
  if(id===54&&s.stage==='dash'&&Number.isFinite(s.runners?.[i]?.gain)){
   const r=s.runners[i]
   return (r.base===32?'★ Atajo en solitario':r.hit===8?'★ Impulso perfecto':'Último tramo')+' · +'+num(r.gain)+' m'
  }
  if(id===55&&s.stage==='reveal'&&s.streak?.[i]>0&&s.hits?.[i]>=0){
   const bluff=s.claims?.[i]>=0&&s.claims[i]!==s.hits[i]
   return (bluff?'★ Farol ganador':'Victoria final')+(s.streak[i]>1?' · Racha de '+s.streak[i]:'')
  }
  if(id===3)return record(s.stats,[
   ['goals','Olfato de gol',['gol','goles']],['saves','Muro',['parada','paradas']],
   ['assists','Abre juego',['asistencia','asistencias']],['steals','Imán',['robo','robos']],
   ['passes','Conexión',['pase','pases']],['dribbles','Regate',['regate','regates']],['shots','Al arco',['tiro','tiros']]])
  if(id===31)return record(s.racers,[['clean','Trazada fina',['tramo limpio','tramos limpios']],['passes','Remontada',['puesto ganado','puestos ganados']]])
  if(id===36)return record(s.riders,[['streak','En racha',['acierto seguido','aciertos seguidos']]])
  if([43,44,45].includes(id)&&s.stage==='reveal'&&s.points?.[i]>0)
   return (s.points[i]===Math.max(...s.points)?'★ Gran cierre':'Última ronda')+' · +'+num(s.points[i])
  if([47,48].includes(id)&&s.phase==='result'&&Number.isFinite(seat?.delta)){
   const triple=id===47&&seat.reels?.length===3&&new Set(seat.reels).size===1
   return (triple?'★ Trío final':id===47?'Último giro':'Última mano')+' · '+(seat.delta>0?'+':'')+num(seat.delta)
  }
  return ''
 }
 function highlights(g){
  const s=g.s
  if(g.id===38&&s.reveal&&s.caught)return '¡Guía descubierto!'
  if(g.id===39&&s.show&&s.found)return 'Último coro · Voz infiltrada descubierta'
  if(g.id===4&&s.phase==='result'&&s.d?.exact>0)return 'Última ronda · '+count(s.d.exact,'predicción exacta','predicciones exactas')
  if([7,13,22].includes(g.id)&&s.phase==='result'&&s.d?.hits>0)return 'Última ronda · '+count(s.d.hits,'acierto','aciertos')
  if(g.id===8&&s.streak>1)return 'Cierre con '+s.streak+' travesías seguidas a salvo'
  if(g.id===11&&s.streak>1)return 'Cierre con '+s.streak+' escenas perfectas seguidas'
  if(g.id===1&&s.best>0)return 'Mejor racha exprés · ×'+s.best
  if(g.id===27&&typeof s.crashes==='number')return s.crashes?'Caídas del flan · '+s.crashes:'¡Ni una caída!'
  if(g.id===23&&s.count){
   const pairs=s.count.reduce((n,x)=>n+Math.floor(x/2),0)
   if(pairs)return count(pairs,'pareja completa','parejas completas')
  }
  if(g.id===42&&s.streak>1)return 'Cierre con '+s.streak+' entregas seguidas'
  if(g.id===0&&s.last?.startsWith('Desempate por saldo'))return 'El saldo decidió el desempate · +1'
  if(g.id===31&&s.racers?.some(v=>v.finished)){
   const times=s.racers.filter(v=>v.finished).map(v=>v.finished).sort((a,b)=>a-b)
   return times[1]>times[0]?'Ventaja en meta · '+seconds(times[1]-times[0]):''
  }
  return ''
 }
 // Una sola ficha por equipo, también cuando juega una persona sola.
 function teamDetail({id,s},{k}){
  const t=s.teams?.[k]
  if(id===17&&s.bikes?.[k]?.chain>1)return s.bikes[k].chain+' aciertos seguidos al cierre'
  if(id===32&&s.show&&t?.hit)return (t.hit===3?'★ Imán perfecto':'Último acierto')+' · +'+t.hit
  if(id===35&&s.team?.[k]?.streak>1)return s.team[k].streak+' recepciones seguidas al cierre'
  if(!t?.bag)return ''
  const lots=count(t.bag.length,'lote','lotes')
  if(id===56){
   const trios=Math.min(...[0,1,2].map(f=>t.bag.filter(l=>Math.floor(l/4)===f).length))
   return lots+(trios?' · ★ '+count(trios,'trío','tríos')+' (+'+6*trios+')':'')+' · '+count(t.coins,'moneda','monedas')
  }
  if(id===18)return count(t.votes,'voto','votos')+' · '+lots
  if(id===9)return count(t.bag.filter(l=>l.used).length,'venta','ventas')+' · '+lots
  if(id===6)return lots+' · '+t.bag.filter(l=>l.f===s.weather).length+' con valor doble'
  if(id===21)return lots+' · '+count(new Set(t.bag.map(l=>l.f)).size,'familia','familias')
  if(id===0||id===12||id===15)return lots+' · '+count(t.coins,'moneda','monedas')
  return ''
 }
 // Reconstruir únicamente la clasificación inmediatamente anterior.
 const rank=(points,i)=>1+points.filter(x=>x>points[i]).length
 function finale({points,gain,wins,round},players,p){
  if(!points?.length||gain?.length!==points.length)return ''
  const before=points.map((v,i)=>v-gain[i]),top=Math.max(...points)
  const leaders=points.flatMap((v,i)=>v===top?[i]:[])
  const gap=leaders.length===1&&points.length>1?top-Math.max(...points.filter(v=>v<top)):0
  const result=leaders.length>1?leaders.length===points.length?'Empate total':count(leaders.length,'líder','líderes')+' con '+num(top)+' pts':
   (rank(before,leaders[0])>1?'Cambio de líder':'Victoria')+(gap>0?' por '+count(gap,'punto','puntos'):'')
  const last=leaders.length===points.length?count(points.length,'participante','participantes')+' · '+count(top,'punto','puntos')+' por persona':
   leaders.length===1&&players[leaders[0]]?escape(players[leaders[0]].name)+' · '+num(before[leaders[0]])+' + '+num(gain[leaders[0]])+' = '+num(top)+' pts':
   leaders.map(i=>escape(players[i]?.name??'')).join(' · ')
  let personal=''
  if(Number.isFinite(points[p])){
   const pos=rank(points,p),change=rank(before,p)-pos
   const movement=change? ' · '+(change>0?'Subes ':'Bajas ')+count(Math.abs(change),'puesto','puestos'):''
   const shared=points.some((v,i)=>i!==p&&v===points[p])
   const label='Tú · '+pos+'º'+(shared?' compartido':'')
   const record=Number.isFinite(wins?.[p])?' · '+count(wins[p],'victoria','victorias'):''
   personal=`<div class="pd-ticket pd-personal">
    <b>${label}${movement}</b><span>${num(points[p])} pts${record}</span>
    <span class="pd-note">Última ronda · ${num(before[p])} + ${num(gain[p])} = ${num(points[p])} pts</span>
   </div>`
  }
  return '<div class="pd-finish'+(leaders.length>1?' pd-shared':'')+'"><small>Última ronda'+(round?' · '+num(round):'')+'</small><strong>'+result+'</strong><span>'+last+'</span></div>'+personal
 }
 // Las piezas siguen arcos fijos para que el marcador no cambie cada vez que se repinta.
 const burst='<div class="pd-rain" aria-hidden="true">'+Array.from({length:28},(_,i)=>{
  const x=(i%2?-1:1)*(9+(i*17)%40),h=40+(i*37)%95
  return `<i style="left:${50+x}%;--pd-dx:${-x*2}px;--pd-h:${h}px;--pd-delay:${i*67%380}ms"></i>`
 }).join('')+'</div>'
 const ribbons={
  recovery:['La remontada',n=>'Recuperó '+n+' puntos de desventaja y alcanzó el liderato.','M4 20 12 12 16 16 28 4M19 4H28V13'],
  streak:['En llamas',n=>n+' victorias seguidas.','M15 3C18 11 8 10 10 17L6 13C0 30 25 35 26 19Q26 13 22 10L21 15Q22 8 15 3Z'],
  climb:['El adelantamiento',(n,r)=>'Subió '+n+' puestos '+(r?'en la ronda '+r:'en una ronda')+'.','M5 24 16 13 27 24M5 15 16 4 27 15'],
  solo:['Sin rival',n=>n===1?'Una victoria en solitario.':n+' victorias en solitario.','M4 24 2 9 10 15 16 4 22 15 30 9 28 24ZM7 28H25'],
  second:['Pisando los talones',n=>'Segunda mejor puntuación en '+n+' rondas.','M3 16H11M7 10H13M7 22H13M17 7 26 16 17 25'],
  wins:['A lo grande',n=>n===1?'Una victoria.':n+' victorias.','M16 3 20 12 30 13 22 20 24 29 16 24 8 29 10 20 2 13 12 12Z'],
  together:['En perfecta sintonía',n=>'Empate de todo el grupo en las '+n+' rondas.','M5 15H27M5 21H27']
 }
 function premios({cup,players=[],p=-1}){
  if(!cup?.final||!cup.medals?.length)return ''
  // La tele conserva el orden de la gala. En cada mando se lee primero
  // el mérito propio, sin alterar los premios ni su orden en el estado.
  const mine=medal=>medal.ids.includes(p)
  const awards=p<0?cup.medals:[...cup.medals.filter(mine),...cup.medals.filter(m=>!mine(m))]
  return `<aside class="pd-gala" aria-label="Premios de la fiesta">${burst}<h2><svg aria-hidden="true" viewBox="0 0 56 40"><path fill="#ffce72" d="M28 0l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1Z"/><path fill="#fff1ba" d="M28 0v15L13 11l11-1ZM28 15l10 14-10-6Z"/><path fill="none" stroke="#ffd076" stroke-width="3" stroke-linecap="round" d="M3 15Q4 32 23 37M53 15Q52 32 33 37M8 28l-6-2m46 2 6-2M11 30l-1-8m35 8 1-8"/></svg>Premios de la fiesta</h2>`+finale(cup,players,p)+
   awards.map(({kind,amount,ids,round},j)=>{
    const [label,detail,path]=ribbons[kind]
    const own=ids.includes(p)
    const recipients=own?[p,...ids.filter(i=>i!==p)]:ids
    const names=recipients.map(i=>`<span class="${p===i?'pd-self':''}">${globalThis.avatares?.icon(players[i]?.avatar??i%12,28)||''}<b>${escape(players[i].name)}${p===i?' · Tú':''}</b></span>`).join('')
    const fact=detail(amount,round)
    const credit=own?'<small class="pd-credit">'+(kind==='together'?'Premio de grupo':ids.length>1?'Tu premio compartido':'Tu premio')+'</small>':''
    return `<article style="--pd-step:${j}"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="${path}"/></svg><div>${credit}<strong>${label}</strong><p>${ids.length>1&&kind!=='together'?'Por persona · '+fact:fact}</p><div class="pd-laureates">${names}</div></div></article>`
   }).join('')+'</aside>'
 }
 function render({g,players=[],p=-1,cup},gameName='Resultado de la ronda'){
  const {id,s}=g
  const roulette=id===46&&g.names.every((_,i)=>Number.isFinite(s.seats?.[i]?.out))
  const avatar=i=>globalThis.avatares?.icon(players[i]?.avatar??i%12,34)||''
  // La ficha y las filas comparten el cálculo de méritos de esta vista.
  const badges=g.names.map((_,i)=>distinction(g,i,roulette))
  const member=(i,badge=badges[i])=>`<span class="pd-person${i===p?' pd-self':''}">${avatar(i)}<span><b>${escape(g.names[i])}${p===i?' · Tú':''}</b>${badge?'<span class="pd-badge">'+escape(badge)+'</span>':''}</span></span>`
  const goalData=goal(g)
  let title,award,caption,body,ticket='',celebrate=true
  if(goalData){
   const [value,target,unit,win,optional]=goalData
   const complete=value>=target
   celebrate=complete
   title=complete?win:optional?'¡Buen equipo!':value>=target*.75?'¡Por muy poco!':'Reto pendiente'
   award=complete?'Misión cumplida':'En equipo'
   caption=`${num(value)} / ${target} ${unit}${id===23?' · '+num(g.scores[0])+' pts':''}`
   body=`<div class="pd-meter"><i style="width:${Math.min(100,value/target*100)}%"></i></div><div class="pd-crew">${g.names.map((_,i)=>member(i)).join('')}</div>`
  }else{
   const list=ranking(g,roulette),best=list[0],wins=list.filter(t=>t.rankKey===best.rankKey)
   for(const team of list)team.detail=teamDetail(g,team)
   const gap=Number((best.score-(list[1]?.score??0)).toFixed(2))
   title=wins.length===1?best.label:wins.length===list.length?'Empate total':'Primer puesto compartido'
   award=wins.length===1?titles[id]||'Primer puesto':'Empate'
   caption=wins.length>1?`${num(best.score)} puntos · ${wins.length} ${best.members.length>1?'equipos':'participantes'} en cabeza`:
     gap===1?'¡Victoria por un punto!':`${num(best.score)} pts · ${num(gap)} de ventaja`
   const chips=id>=46&&id<=52&&id!==49
   if(chips)caption=num(best.score)+' fichas de juego · '+(wins.length>1?'Empate':num(gap)+' de ventaja')
   if(id===54)caption=num(best.score)+' m · '+(wins.length>1?'Empate':num(gap)+' m de ventaja')
   if(roulette){
    award='Corona de la mesa'
    const delta=s.seats[best.members[0]].delta
    caption=num(best.score)+' fichas de juego · '+num(s.round)+(s.round===1?' giro':' giros')
    if(delta>0)caption+=' · +'+num(delta)+' en el último giro'
   }

   const race=id===31&&s.racers?.length===g.names.length
   // El motor cronometra desde el inicio de los ocho segundos de ensayo.
   const valueOf=t=>{
    if(!race)return num(t.score)
    const finish=s.racers[t.members[0]].finished
    return finish?seconds(finish-8):'Sin meta'
   }
   if(race)caption=s.racers[best.members[0]].finished?'Tiempo en meta · '+valueOf(best):'Clasificación por distancia'
   if([3,5,25].includes(id)&&list[1])caption=num(best.score)+' – '+num(list[1].score)+(wins.length>1?' · Empate':' · '+count(gap,'punto de ventaja','puntos de ventaja'))
   const me=list.find(t=>t.members.includes(p))
   if(me){
    const place=1+list.filter(t=>t.rankKey>me.rankKey).length
    const gain=cup?.gain?.[p],badge=badges[p]
    const earned=s.phase==='result'&&s.pr?.[p]?.earned
    const detail=badge||me.detail||(earned>0?'Última ronda · +'+num(earned):'')
    ticket='<div class="pd-ticket"><b>Tú · '+place+'º'+(me.members.length>1?' · '+escape(me.label):'')+'</b><span>'+
     (roulette&&s.seats[p].out?'Fuera en R'+num(s.seats[p].out):valueOf(me)+(race?'':id===54?' m':chips?' fichas':' pts'))+
     (Number.isFinite(gain)?' · +'+num(gain)+' en la copa':'')+'</span>'+(detail?'<span class="pd-note">'+escape(detail)+'</span>':'')+'</div>'
   }
   let place=1
   body=`<ol class="pd-list${list.length>4?' pd-columns':''}">${list.map((team,j)=>{
    const {score,members,label,rankKey,detail}=team
    if(j&&rankKey!==list[j-1].rankKey)place=j+1
    const out=roulette?s.seats[members[0]].out:0
    const personal=i=>{
     if(id<50||id>52)return member(i)
     const medal=['','Medalla de oro','Medalla de plata','Medalla de bronce'][place]
     const extra=badges[i]
     return member(i,(medal?'★ '+medal+(list.filter(t=>t.score===score).length>1?' compartida':''):
      'A '+num(best.score-score)+' del primer puesto')+(extra?' · '+extra:''))
    }
    return `<li class="pd-line${place===1?' pd-win':''}" style="--pd-step:${j}">
     <b class="pd-rank">${place}º</b>
     <div>${members.length>1?'<strong>'+escape(label)+'</strong>':''}<div class="pd-members">${members.map(personal).join('')}</div>${detail?'<div class="pd-badge">'+escape(detail)+'</div>':''}</div>
     <b class="pd-value">${out?'<span class="pd-out">Fuera <span>R'+num(out)+'</span></span>':valueOf(team)}</b></li>`
   }).join('')}</ol>`
  }
  const extras=highlights(g)
  return `<section class="pd-round pd-game-${Number(id)}" aria-label="Resultado de la ronda">${celebrate&&!cup?burst:''}<div class="pd-top">
   ${celebrate?'<div class="pd-prize">'+trophy+'</div>':''}<div><div class="pd-game">${escape(gameName)} · ${award}</div>
   <h1>${escape(title)}</h1><p>${caption}</p></div></div>${ticket}${body}${roulette?spins(s.history):''}${extras?'<div class="pd-extra">★ '+extras+'</div>':''}</section>`
 }
 globalThis.podio={render,premios}
})()

;(()=>{
const lots=['Fruta infinita','Sushi de autor','Burger doble','Copa tropical','Hidroavión','Yate privado','Buggy de playa','Submarino','Cabaña balinesa','Casa del árbol','Villa con piscina','Castillo de coral']
const fam=['Comida','Viaje','Hogar']
const colors=['#ff8b79','#52efd6','#ffce53','#bb9bff','#91c9ff','#ff9ed6','#b0e47d','#fab77c','#78e0ff','#e8a7ff','#f4e980','#bdd5ed']
const zone=['Coral','Turquesa','Dorado','Violeta']
const family=i=>Math.floor(i/4)
function counts(bag){
 const n=[0,0,0]
 for(const l of bag)n[family(l)]++
 return n
}
// Solo hay premio si la familia del lote es el único mínimo de las tres.
function gain(n,l){
 const f=family(l)
 return 4+l%4+(n[f]<n[(f+1)%3]&&n[f]<n[(f+2)%3]?6:0)
}
const price=n=>'<span class="or-money"><i></i>'+n+'</span>'
// Ventanas independientes para respetar los márgenes de cada pieza del atlas.
const boxes=[[5,64,304,329],[318,67,311,317],[647,68,263,316],[943,66,300,326],
 [5,450,318,320],[324,447,305,311],[631,463,302,300],[939,444,311,321],
 [4,832,310,331],[321,815,296,354],[625,834,310,339],[943,810,309,353]]
function art(i){
 const [x,y,w,h]=boxes[i]
 return '<span role="img" aria-label="'+lots[i]+'" class="or-art" style="--w:'+w+';--h:'+h+';background-size:'+125400/w+'% '+125400/h+'%;background-position:'+100*x/(1254-w)+'% '+100*y/(1254-h)+'%"></span>'
}
function options({players,groups,admin,p}){
 const n=groups||0
 return '<div class="or-config"><b>Presupuesto '+(n?'por equipo':'individual')+' · 30 monedas</b>'+
 (admin?'<select id="oroGroups" aria-label="Equipos de subasta">'+[0,2,3,4].map(v=>'<option value="'+v+'" '+(n===v?'selected':'')+'>'+(v?v+' equipos · desde '+v*2+' personas':'Todos contra todos')+'</option>').join('')+'</select>':'')+
 (n?zone.slice(0,n).map((z,k)=>'<div style="color:'+colors[k]+'"><b>'+z+'</b> · '+(players.map((x,j)=>j%n===k?x.name+(p===j?' (tú)':''):'').filter(Boolean).join(', ')||'Sin integrantes')+'</div>').join('')+'<small>Cualquier integrante puede subir la puja. Todos gastáis del mismo saldo.</small>':'<small>Cada persona puja por su propia isla.</small>')+'</div>'
}
// Cada lote ocupa una parcela fija. La misma costa sirve de miniatura y de escena al cerrar.
function island(u,newLot=-1){
 const pieces=u.bag.map(l=>'<i class="or-plot or-p'+l+(l===newLot?' or-new':'')+'"></i>').join('')
 return '<div class="or-island" role="img" aria-label="Isla de '+u.name+' · '+(u.bag.map(l=>lots[l]).join(', ')||'Sin compras')+'">'+pieces+'</div>'
}
// El voto propio ya aparece marcado en los botones. Reservamos una plaza por compañero.
function crewAdvice(g,t,p){
 const labels=['Sin señal','Pujemos','Déjalo']
 const others=t.people.map((a,j)=>{
  if(a===p)return ''
  const vote=g.s.signals[j],name=g.names[a]
  // Conserva el final para distinguir apodos que comparten prefijo en mesas grandes.
  const text=t.people.length>3&&name.length>7?'<span>'+name.slice(0,-2)+'</span>'+name.slice(-2):name
  return '<span class="or-voice" data-vote="'+vote+'"><b>'+text+'</b> '+labels[vote]+'</span>'
 }).join('')
 return '<div class="or-voices" aria-live="polite" style="--cols:'+Math.min(3,t.people.length-1)+'">'+others+'</div>'
}
function view(g,p){
 const s=g.s,{lot:i,leader:k,price:v,round:r,teams,stage}=s
 const me=teams.findIndex(t=>t.people.includes(p)),t=teams[me],top=teams[k],sold=stage==='sold',secret=stage==='secret'
 const left=Math.max(0,s.end-g.t),base=i%4+4
 const inventory=teams.map(u=>counts(u.bag))
 const points=inventory.map((n,j)=>gain(sold&&k===j?counts(top.bag.filter(l=>l!==i)):n,i))
 const reacts=['¡Chollo!','¡Qué caro!','¡Bravo!']
 const action=(a,x,label,disabled=false,sel=false)=>'<button data-a="'+a+r+'" data-v="'+x+'" '+(disabled?'disabled':'')+' aria-pressed="'+sel+'">'+label+'</button>'
 const rank=teams.map((u,j)=>j).sort((a,b)=>teams[b].points-teams[a].points)
 const bids=s.offers.filter(o=>o!==-1).length
 const contender=top?top.name:'Sin pujas'
 const stamp=sold?(top?'¡Adjudicado!':'Desierto'):secret?'Sobre cerrado':'Puja en vivo'
 const tied=sold&&r%3===2&&v>0&&s.offers.filter(o=>o===v).length>1
 const award=sold&&top?'+'+points[k]+' pts'+(points[k]>base?' · Trío +6 incluido':''):''
 const author=Number.isInteger(s.raiser)&&top?.people.includes(s.raiser)&&r%3!==2?g.names[s.raiser]:''
 const previous=s.history[1]
 let ribbon=tied?'Empate · gana por prioridad':secret?'Desempate desde '+teams[s.priority].name:!top?sold?'Todos recuperan 2 monedas':'Abre la puja con una moneda':sold?'El resto recupera 2 monedas':'Última oferta'
 if(author)ribbon=author+(sold?' gana el lote':previous?' supera a '+teams[previous.k].name:' abre la puja')
 const log=secret?(t?'Se envía al tocar · Puedes bajar':'Cuenta la mayor oferta de cada isla'):sold?reacts.map((z,j)=>s.reacts[j]?z+' ×'+s.reacts[j]:'').filter(Boolean).join(' · ')||'¿Qué opina la mesa?':s.history.slice(0,2).reverse().map(o=>'<span style="color:'+colors[o.k]+'">'+teams[o.k].name+' '+o.price+'</span>').join(' → ')||'Solo paga quien gana'
 let pad=''
 if(t){
  const wallet='<div class="or-line"><b style="color:'+colors[me]+'">'+t.name+'</b><span>Saldo '+price(t.coins)+'</span><b>'+t.points+' pts</b></div>'
  let controls,tip,advice='',intel=''
  if(sold){
   controls=reacts.map((z,j)=>action('react',j,z,s.reaction>=0,j===s.reaction)).join('')
   tip=k===me?'Pagas '+v+' · '+award:'Recuperas 2 monedas'
  }else if(secret){
   const current=Math.max(0,s.mine)
   controls=[-5,-1,1,5].map(x=>action('bid',current+x,(x>0?'+':'')+x,current+x<0||current+x>t.coins)).join('')+action('bid',0,'Paso',false,s.mine===0)
   tip='Tú '+(s.mine<0?'—':s.mine)+(t.people.length>1?' · Equipo '+Math.max(0,s.offers[me]):'')+' · Quedarían '+(t.coins-Math.max(0,s.offers[me]))
  }else{
   controls=[1,2,5].map(x=>action('raise',x+':'+v,'+'+x+'<small>Ofrecer '+(v+x)+'</small><small>'+(v+x>t.coins?'Sin saldo':'Quedan '+(t.coins-v-x))+'</small>',me===k||v+x>t.coins)).join('')
   tip=me===k?'Tu isla lidera · Quedarían '+(t.coins-v):v>=t.coins?'Sin saldo para subir · Recuperas 2':v?(s.offers[me]>0?'Te superaron':'Precio actual '+v)+' · '+(v+1)+' para liderar':'Toca para pujar · Solo pagas si ganas'
  }
  if(!sold){
   const rivals=rank.filter(j=>j!==me&&points[j]>base)
   const threat=rivals.length?'Trío para '+teams[rivals[0]].name+(rivals.length>1?' y '+(rivals.length-1)+' más':''):''
   intel='<div class="or-intel"><b>Para ti +'+points[me]+' pts'+(points[me]>base?' ★ trío':'')+'</b><span>'+(threat||(secret?(s.signals?'Cuenta el máximo':'Gana el mayor sobre'):'Si pierdes, +2 monedas'))+'</span></div>'
   if(s.signals&&t.people.length>1){
    const mine=s.signals[t.people.indexOf(p)]
    advice='<div class="or-advice"><span>Solo equipo</span>'+['Pujemos','Déjalo'].map((z,j)=>{
     const n=s.signals.filter(a=>a===j+1).length
     return action('signal',mine===j+1?0:j+1,z+(n?' · '+n:''),false,mine===j+1)
    }).join('')+'</div>'+crewAdvice(g,t,p)
   }
  }
  pad='<section class="or-pad">'+wallet+intel+'<strong role="status">'+tip+'</strong><div class="or-buttons dual">'+controls+'</div>'+advice+'</section>'
 }
 let next='<b>Último lote</b>'
 if(s.next>=0){
  const nextBase=4+s.next%4
  const ifLost=t&&gain(inventory[me],s.next)>nextBase
  const ifWon=t&&!sold&&gain(counts([...t.bag,i]),s.next)>nextBase
  const extra=ifLost&&(sold||ifWon)?'Trío +6':ifWon?'Trío +6 si ganas ahora':ifLost?'Trío +6 si pierdes ahora':''
  next=art(s.next)+'<div><small>'+((r+1)%3===2?'Después · Sobre':'Después · En vivo')+'</small><b>'+lots[s.next]+' · +'+nextBase+'</b>'+(extra?'<em>'+extra+'</em>':'')+'</div>'
 }
 const scene=sold&&top?island(top,i):art(i)
 return `<div class="oro" data-phase="${stage}">
 <div class="or-bar"><b>Lote ${r+1} / 12</b><strong>${stamp}</strong><b class="${left<=3?'or-red':''}">${Math.ceil(left)} s</b></div>
 <div class="or-time"><i style="transform:scaleX(${Math.min(1,left/(sold?4:12))})"></i></div>
 <div class="or-main">
 <section class="or-show">
 <div class="or-podium ${sold&&top?'or-port':''}" style="--team:${colors[k]||colors[0]}" id="oro-lot-${r}">${scene}</div>
 <div class="or-text"><small>${award||fam[family(i)]+' · +'+base+' pts'}</small><h2>${lots[i]}</h2>
 <div class="or-offer" id="oro-bid-${r}-${k}-${v}-${stage}"><span>${ribbon}</span><strong style="color:${colors[k]||'#fff5ce'}">${secret?bids+' / '+teams.length+' sobres':contender+' '+(top?price(v):'')}</strong></div>
 <div class="or-log">${log}</div></div></section>
 ${pad}
 <div class="or-next">${next}<span>Comida + viaje + hogar <b>Trío · +6 pts</b></span></div>
 </div>
 <section class="or-board"><div class="or-line"><small>Islas</small><small>Saldo · Puntos</small></div>
 <div class="or-list ${teams.length>6?'or-many':''} ${teams.length<=3?'or-few':''}">${rank.map(j=>{
  const u=teams[j],place=1+teams.filter(z=>z.points>u.points).length
  const group=u.people.length>1?'<div class="or-crew">'+u.people.map(a=>author&&a===s.raiser?'<b>'+g.names[a]+'</b>':g.names[a]).join(' · ')+'</div>':''
  const trios=Math.min(...inventory[j])
  let note=trios?'★ ×'+trios:''
  if(!sold&&points[j]>base)note='+6 trío'
  if(k===j)note=sold?'+'+points[j]+' pts':'Puja '+v
  if(secret&&s.offers[j]!==-1)note=points[j]>base?'✓ +6 trío':'✓ Sobre'
  if(sold&&r%3===2)note=s.offers[j]>0?'Ofreció '+s.offers[j]:'Pasó'
  const summary=fam.map((f,idx)=>'<span title="'+f+'">'+f[0]+' '+inventory[j][idx]+'</span>').join('')
  return '<div id="oro-team-'+j+'" class="or-team '+(k===j?'or-winning':'')+'" style="--team:'+colors[j]+'">'+island(u,sold?i:-1)+'<div><div class="or-line"><b>'+place+'º · '+u.name+(j===me?' (tú)':'')+'</b>'+price(u.coins)+'<strong>'+u.points+' pts</strong></div>'+
  group+'<div class="or-bag">'+summary+'<b>'+note+'</b></div></div></div>'
 }).join('')}</div></section></div>`
}
globalThis.oro.view=view
globalThis.oro.options=options
})()

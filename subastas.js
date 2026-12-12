;(()=>{
// Cada lote contiene icono, nombre, valor y familia de colección.
const packs={
0:['🌴','Primera necesidad de cada tipo +3, segunda +1, tercera +0. Chef con comida o panel con desaladora dan 2 extra. Cada tres lotes hay un reto.',
'🍇 Comida infinita|💧 Desaladora|🛖 Cabaña elevada|🐔 Gallinas|⛲ Manantial|🏨 Hotel de lujo|🍍 Huerto tropical|🌧️ Agua de lluvia|🔆 Panel solar|🧑‍🍳 Chef'],
6:['🎪','Monta un festival. La previsión se revisa cada tres lotes. El último parte duplica el valor de su familia.',
'🎸 Banda indie|⛱️ Zona de sombra|🎤 Cabeza de cartel|🎹 Dúo de jazz|🚰 Fuentes|🍟 Puesto de patatas|🎧 DJ sorpresa|🎪 Carpa cubierta|🚻 Baños extra|🥁 Batucada|🌳 Jardín|🚍 Lanzadera'],
9:['🏖️','Cada local abre una vez. Reserva para otra oleada o vende ahora. La especialidad del día vale el triple.',
'🥗 Ensaladas|🧋 Batidos|🦞 Marisquería|🌮 Taquería|🍵 Cafetería|🦪 Ostras|🍕 Pizzería|🥥 Coco fresco|🍣 Sushi|🍔 Hamburguesas|🍊 Zumos|🍤 Gambas'],
12:['🖼️','Cada compra y cada sello cuentan para la popularidad. Las familias líderes dan +3 por pieza. Tienes un sello para una compra ajena.',
'🦆 Pato de oro|👁️ Ojo de bronce|🌵 Cactus con bigote|🦙 Llama real|🦷 Diente de plata|🥔 Patata triste|🦄 Unicornio|👃 Nariz romana|🍌 Plátano azul|🐸 Rana pop|🦶 Pie perdido|🍋 Limón de mármol'],
15:['✈️','Cada viajero tiene una preferencia privada. Explicadla sin nombrar el tipo. Cada deseo cubierto suma 4.',
'🏝️ Isla tropical|🏔️ Alpes|🎡 Parque de feria|⛵ Velero|🚡 Teleférico|🚆 Tren nocturno|🏨 Hotel costero|🏕️ Camping|🏙️ Ático urbano|🤿 Buceo|⛷️ Esquí|🎭 Teatro'],
18:['🏡','Cada voto ajeno vale 5 puntos. Desempata el valor del piso. Tras el tercer lujo eliges una estancia gratis.',
'🎥 Cine sin sofá|🛝 Piscina sin salón|🌿 Jardín sin sol|📺 Pantalla sin mando|🛁 Jacuzzi sin ducha|🌴 Terraza sin techo|🎮 Arcade sin wifi|🏊 Piscina sin agua|🪴 Selva con mosquitos|🎙️ Karaoke sin micro|🧖 Sauna sin puerta|🏖️ Playa con arena'],
21:['🏆','Ficha talentos. Cada pareja de posiciones distintas forma una jugada que suma 3 al valor de tu plantilla.',
'🦒 Jirafa portera|🦥 Perezoso creativo|🐆 Guepardo veloz|🐙 Pulpo guardameta|🐬 Delfín pasador|🐇 Liebre al ataque|🦍 Muro gorila|🦊 Zorro táctico|🦅 Águila goleadora|🐻 Oso defensa|🦜 Loro asistente|🐯 Tigre punta']}
const types={0:['Comida','Agua','Refugio','Combinación'],6:['Música','Sombra','Servicios'],9:['Comida','Bebida','Marisco'],12:['Fauna','Cuerpo','Plantas'],15:['Playa','Montaña','Ciudad'],18:['Ocio','Agua','Exterior'],21:['Defensa','Medio','Ataque']}
const rand=n=>Math.floor(Math.random()*n),range=n=>Array.from({length:n},(_,i)=>i)
function init(g){
 const duo=g.id===0||g.id===15,n=duo?2:g.names.length
 const lots=packs[g.id][2].split('|').map((x,i)=>({name:x.slice(x.indexOf(' ')+1),icon:x.split(' ')[0],i,f:g.id===0&&i>=8?3:i%3,val:2+rand(5)}))
 const fixed=[0,15].includes(g.id)?1:0
 for(let i=lots.length-1;i>fixed;i--){const j=fixed+rand(i+1-fixed);[lots[i],lots[j]]=[lots[j],lots[i]]}
 const teams=range(n).map(k=>({name:duo?['Azul','Coral'][k]:g.names[k],bag:[],coins:20,people:range(g.names.length).filter(i=>i%n===k),sale:0,votes:0}))
 g.s={lots,teams,n,round:0,wishes:g.names.map(()=>rand(3)),weather:rand(3),stage:'bid',last:'',advice:[]}
 if(g.id===0){
  const first=rand(3),step=1+rand(2)
  g.s.forecast=range(3).map(i=>(first+i*step)%3)
  teams.forEach(t=>t.rescue=0)
 }
 if(g.id===12){
  g.s.seals=teams.map(()=>-1)
  g.s.stamps=[0,0,0]
 }
 if(g.id===9)teams.forEach(t=>t.receipts=[])
 g.limit=600;next(g)
}
function cap(s,k){const ps=s.teams[k].people;return ps[s.round%ps.length]}
// Cada tripulante tiene voz, incluso con la isla llena o sin saldo.
const hazards=[['🦀','¡Cangrejos en la despensa!'],['☀️','¡Se seca el pozo!'],['🌪️','¡Ciclón a la vista!']]
function protection(s,t){return t.bag.some(l=>l.f===s.danger)?3:1}
function stormResult(g){
 const s=g.s
 const raid=s.teams.map((t,k)=>{
  const votes=t.people.map(i=>s.plans[i]).filter(x=>x>=0)
  const yes=votes.filter(Boolean).length
  return yes*2===votes.length?s.plans[cap(s,k)]===1:yes*2>votes.length
 })
 s.teams.forEach((t,k)=>{
  const points=raid[k]?(raid[1-k]?0:4):protection(s,t)
  t.expedition={raid:raid[k],points}
  t.rescue+=points
  if(raid[k])t.coins+=2
  t.report=raid[k]?'Botín · +'+points+' pts · +2 🪙':'Campamento · +'+points+' pts'
 })
 s.last=raid.every(Boolean)?'¡Choque de balsas! Solo rescatáis monedas':raid.some(Boolean)?'¡Una balsa se lleva el tesoro!':'Las dos islas se ponen a salvo'
 delete s.plans
 s.stage='report';s.end=g.t+4;score(g)
}
const studios=[
 ['🪩','Discoteca','El alquiler incluye tapones.'],
 ['🫧','Spa','Agua caliente los martes.'],
 ['🌵','Patio','El cactus también paga alquiler.']
]
function homeValue(t){return t.bag.reduce((sum,l)=>sum+l.val+(l.f===t.studio?2:0),0)}
function islandValue(bag){
 const counts=range(3).map(f=>bag.filter(l=>l.f===f).length)
 const has=i=>bag.some(l=>l.i===i)
 return counts.reduce((sum,n)=>sum+(n?3+(n>1):0),0)+2*(has(8)&&has(1))+2*(has(9)&&counts[0]>0)
}
const reactions=[['👏','¡Bravo!'],['😱','¡Qué caro!'],['😏','¡Chollo!']]
function gain(id,t,l){
 if(id===18)return '+'+(l.val+(l.f===t.studio?2:0))+' de valor'+(l.f===t.studio?' ★':'')
 const diff=islandValue([...t.bag,l])-islandValue(t.bag)
 return '+'+diff+' pts'+(diff===2||diff>=5?' · Combo':l.f===3?' · Sin pareja':diff===0?' · Ya cubierto':'')
}
function visit(g,host){
 const s=g.s
 s.host=host;s.claps=[]
 s.stage=host<s.n?'tour':'vote'
 s.end=g.t+(host<s.n?5:12)
 s.offers=s.teams.map(()=>-1)
}
function afterLot(g){
 const s=g.s
 if(g.id===12&&s.reacts){
  const n=s.seals.filter(r=>r===s.round).length
  if(n){
   const f=s.lots[s.round].f
   s.stamps[f]+=n
   s.last=types[12][f]+' · +'+n+' de popularidad por el público'
   score(g)
  }
 }
 delete s.reacts
 s.round++
 if(g.id===0&&s.round%3===0&&s.round<s.lots.length){
  s.danger=s.forecast[s.round/3-1]
  s.stage='storm';s.end=g.t+10;s.plans=g.names.map(()=>-1);s.advice=[]
  return
 }
 if(g.id===18&&s.round===3){
  s.stage='design';s.end=g.t+11;s.offers=s.teams.map(()=>-1);s.revealed=null
  return
 }
 next(g)
}
function next(g){
 const s=g.s
 if(g.id===0&&s.round<s.lots.length&&!s.teams.some(t=>t.coins&&t.bag.length<5)){
  s.teams.filter(t=>t.bag.length<5).forEach(t=>t.coins+=2)
  s.last='¡Llega el barco de ayuda! +2 monedas por isla con espacio'
 }
 if(s.round===s.lots.length||!s.teams.some(t=>t.coins&&t.bag.length<5)){
 if(g.id===18&&s.round>=3){s.revealed=null;visit(g,0);return}
 if(g.id===18||g.id===9){s.revealed=null;s.stage=g.id===18?'vote':'sell';s.offers=s.teams.map(t=>g.id===9&&!t.bag.length?0:-1);s.end=g.t+12;s.market=0;s.weather=rand(3);return}
 finish(g);return
 }
 s.nextFamily=s.lots[s.round+1]?.f??-1
 s.winner=-1;s.revealed=null;s.bids=[]
 s.drafts=s.teams.map(t=>Math.min(3,t.coins))
 s.stage='bid';s.open=g.id===0||(g.id===12&&s.round%2===0);s.price=0;s.high=-1;s.turn=s.round%s.n;s.advice=[]
 s.offers=s.teams.map(t=>t.coins&&t.bag.length<5?-1:0)
 if(g.id===6&&s.round%3===0){
  s.weather=s.upcoming??s.weather
  s.upcoming=s.round<9?(s.weather+1+rand(2))%3:null
  score(g)
 }
 s.end=g.t+(s.open?6:9)
 if(s.open)rotate(g,s.turn)
}
function popularity(s){
 return s.stamps.map((n,f)=>n+s.teams.reduce((sum,t)=>sum+t.bag.filter(l=>l.f===f).length,0))
}
function score(g){
 const s=g.s,counts=s.teams.map(t=>range(3).map(k=>t.bag.filter(l=>l.f===k).length)),totals=g.id===12?popularity(s):null
 s.teams.forEach((t,k)=>{
 const c=counts[k]
 let v=t.bag.reduce((sum,l)=>sum+l.val,0)
 if(g.id===0)v=t.rescue+islandValue(t.bag)
 if(g.id===6)v+=t.bag.filter(l=>l.f===s.weather).reduce((a,l)=>a+l.val,0)
 if(g.id===9)v=t.sale
 if(g.id===12)v+=3*c.reduce((a,x,j)=>a+(totals[j]===Math.max(...totals)?x:0),0)
 if(g.id===15&&s.stage==='end')v+=4*t.people.filter(i=>c[s.wishes[i]]).length
 if(g.id===18)v=t.votes*5+homeValue(t)/100
 if(g.id===21)v+=3*(c[0]*c[1]+c[1]*c[2]+c[0]*c[2])
 t.people.forEach(p=>g.scores[p]=+v.toFixed(2))
 })
}
function finish(g){
 g.s.stage='end'
 score(g)
 const s=g.s
 if(g.id===0&&g.scores[0]===g.scores[1]&&s.teams[0].coins!==s.teams[1].coins){
 const team=s.teams[0].coins>s.teams[1].coins?0:1;s.teams[team].people.forEach(i=>g.scores[i]+=1);s.last='Desempate por saldo · +1 para '+s.teams[team].name
 }
 s.end=g.t+(g.id===15?8:5)
}
function settle(g,w,amount){
 const s=g.s,l=s.lots[s.round]
 s.winner=w;s.revealed=s.open?null:s.offers.map(x=>Math.max(0,x))
 if(w>=0){const t=s.teams[w];t.coins-=amount;t.bag.push(l);s.last=t.name+' paga '+amount+' 🪙 por '+l.name}
 else s.last=l.name+' · Sin ofertas'
 if(w>=0)s.reacts=g.names.map(()=>-1)
 const before=g.scores.slice()
 s.stage='reveal';s.end=g.t+(s.reacts?4:3);score(g)
 s.changes=s.teams.map(t=>+(g.scores[t.people[0]]-before[t.people[0]]).toFixed(2))
}
function rotate(g,from){
 const s=g.s
 for(let i=0;i<s.n;i++){
 const k=(i+from)%s.n
 if(k!==s.high&&s.offers[k]!==0&&s.teams[k].coins>s.price){s.turn=k;s.end=g.t+6;return}
 }
 settle(g,s.high,s.price)
}
function act(g,p,a,v){
 const s=g.s,k=p%s.n,t=s.teams[k]
 if(g.done||!Number.isInteger(p)||p<0||p>=g.names.length)return
 // Las subidas del mando incluyen el lote y el precio vistos.
 if(a==='raise'&&typeof v==='string'&&v.includes(':')){
  const [step]=v.split(':')
  if(v!==step+':'+s.round+':'+s.price)return
  v=step
 }
 if(!['number','string'].includes(typeof v)||!/^(-1|0|[1-9]\d*)$/.test(v))return
 const x=Number(v)
 if(g.id===12&&a==='seal'&&s.reacts&&x===s.round&&s.winner!==p&&s.seals[p]===-1){
  s.seals[p]=x
  return
 }
 if(g.id===18&&s.stage==='tour'&&p===s.host){
  if(a==='next'&&x===p)visit(g,p+1)
  if(a==='feature'&&t.bag[x])t.feature=x
  return
 }
 if(s.stage==='reveal'&&a==='react'&&s.reacts?.[p]===-1&&reactions[x]){s.reacts[p]=x;return}
 if(g.id===0&&s.stage==='storm'&&a==='plan'&&[0,1].includes(x)){s.plans[p]=x;return}
 if(g.id===18&&s.stage==='design'&&a==='design'&&studios[x]){s.offers[p]=x;return}
 if(g.id===18&&s.stage==='tour'&&a==='clap'&&x===s.host&&p!==x){s.claps[p]=true;return}
 if(s.stage==='vote'&&a==='vote'&&x>=0&&x<s.n&&x!==p){s.offers[p]=x;return}
 if(s.stage==='sell'&&a==='sell'&&((x===5&&s.market<2&&t.bag.some(l=>!l.used))||(t.bag[x]&&!t.bag[x].used))){s.offers[p]=x;return}
 if(s.stage!=='bid'||s.offers[k]!==-1)return
 if(p!==cap(s,k)){if(a==='tip'&&(x===1||x===0))s.advice[p]=x;return}
 if(s.open){
 if(k!==s.turn||a!=='raise'||![0,1,3].includes(x)||s.price+x>t.coins)return
 if(x===0)s.offers[k]=0
 else{s.price+=x;s.high=k;s.bids=[...s.bids.slice(-2),{k,price:s.price}]}
 rotate(g,k+1)
 }else if(a==='pick'&&x>0&&x<=t.coins)s.drafts[k]=x
 else if(a==='step'&&Math.abs(x)===1)s.drafts[k]=Math.max(1,Math.min(t.coins,s.drafts[k]+x))
 else if(a==='bid'&&x>=0&&x<=t.coins)s.offers[k]=x
}
function tick(g){
 const s=g.s;if(g.done)return
 const expired=g.t>=s.end
 if(s.stage==='end'){if(expired)g.done=true;return}
 if(s.stage==='reveal'){if(expired)afterLot(g);return}
 if(g.id===0&&s.stage==='storm'){if(expired||!s.plans.includes(-1))stormResult(g);return}
 if(g.id===0&&s.stage==='report'){if(expired)next(g);return}
 if(g.id===18&&s.stage==='tour'){if(expired)visit(g,s.host+1);return}
 if(s.stage==='bid'&&s.open){if(expired)act(g,cap(s,s.turn),'raise','0');return}
 if(!expired&&s.offers.includes(-1))return
 if(g.id===18&&s.stage==='design'){
  s.teams.forEach((t,i)=>t.studio=s.offers[i]<0?i%3:s.offers[i])
  s.last='¡Reforma lista! Cada lujo a juego vale 2 más'
  score(g);next(g);return
 }
 if(s.stage==='vote'){s.offers.forEach(k=>{if(k>=0)s.teams[k].votes++});finish(g);return}
 if(s.stage==='sell'){
 s.teams.forEach((t,i)=>{
  const l=t.bag[s.offers[i]]
  const amount=l&&!l.used?l.val*(l.f===s.weather?3:1):0
  t.receipts.push({amount,icon:amount?l.icon:'–'})
  if(amount){t.sale+=amount;l.used=true}
 })
 score(g)
 if(++s.market>=3||s.teams.every(t=>t.bag.every(l=>l.used)))finish(g)
 else{s.end=g.t+9;s.weather=(s.weather+1)%3;s.offers=s.teams.map(t=>t.bag.some(l=>!l.used)?-1:0)}
 return
 }
 const price=Math.max(0,...s.offers)
 const winner=range(s.n).map(i=>(i+s.round)%s.n).find(i=>s.offers[i]===price)
 settle(g,price?winner:-1,price)
}
// Escenarios simétricos. Las luces siguen el parte o la posición en juego.
function showScene(id,l,s){
 const music=id===6, role=l?.f??1
 const [hot,cold,sky]=music?
  [['#ff4fbf','#66faff','#682cba'],['#ffb14f','#ff6dd6','#c93e77'],['#59f9d1','#8caaff','#305ac8']][s.weather]:
  [['#55dcff','#368eff'],['#75ffd6','#1cc8af'],['#ffce57','#ff7640']][role]
 const mirror=art=>art+'<g transform="translate(640 0) scale(-1 1)">'+art+'</g>'
 const bars=range(16).map(i=>'M'+(42+i*10)+' 169v-'+(6+(i*19+role*7)%41)).join('')
 const dots=range(24).map(i=>'M'+(i*101%640)+' '+(i*37%100)+'l2 -2').join('')
 const heads=range(21).map(i=>'M'+(i*33)+' '+(218+(i*7)%13)+'v31').join('')
 const scene=music?`
 <defs>
  <linearGradient id="sa-dusk" x2="0" y2="1"><stop stop-color="#150835"/><stop offset=".68" stop-color="${sky}"/><stop offset="1" stop-color="${hot}"/></linearGradient>
  <linearGradient id="sa-las" x2="0" y2="1"><stop stop-color="${cold}" stop-opacity="0"/><stop offset="1" stop-color="${cold}" stop-opacity=".7"/></linearGradient>
  <pattern id="sa-rig" width="16" height="32" patternUnits="userSpaceOnUse"><path d="M1 0v32M15 0v32M1 0l14 16L1 32" stroke="#29194b" stroke-width="3" fill="none"/></pattern>
 </defs>
 <path fill="url(#sa-dusk)" d="M0 0h640v180H0z"/>
 <path class="sa-pulse" stroke="#ffe0ef" stroke-width="2" d="${dots}"/>
 <path fill="#210d4e" d="M0 120l63 17 42-16 74 31 200-12 83 11 109-36 69 14v64H0z"/>
 <path fill="#110d31" d="M0 174h640v66H0z"/>
 ${mirror(`
 <path fill="url(#sa-las)" d="M189 177L5 0h121l68 177zM102 177L210 0h98L109 177z"/>
 <path class="sa-pulse" d="M113 173L357 -15M198 171L0 83" stroke="${hot}" stroke-width="2"/>
 <path d="M32 175V22L210 47V175" fill="none" stroke="#100f34" stroke-width="10"/>
 <path d="M32 22L211 47" stroke="${cold}" stroke-width="3" stroke-dasharray="9 3"/>
 <path fill="url(#sa-rig)" d="M16 14h16v165H16zM208 40h16v139h-16z"/>
 <path d="M51 25l-3 15 148 21 3-16" fill="#1e1745"/>
 <path d="M60 36L191 55" stroke="#fff8d6" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 25"/>
 <path d="${bars}" stroke="${hot}" stroke-width="7" stroke-dasharray="4 2" class="sa-pulse"/>
 <g transform="translate(119 86)">
  <rect x="-28" width="56" height="97" rx="6" fill="#17132c" stroke="#635290" stroke-width="3"/>
  <circle cy="25" r="15" fill="#32255c" stroke="${cold}" stroke-width="2"/>
  <circle cy="25" r="7" fill="#120c30"/>
  <circle cy="68" r="22" fill="#352552" stroke="${hot}" stroke-width="3"/>
  <circle cy="68" r="14" fill="#191233" stroke="#685482" stroke-width="3"/>
 </g>
 <path d="M0 185H220l26 11H0" fill="#372252"/>
 <path d="M0 188H218l38 16H0" fill="none" stroke="${cold}" stroke-width="2"/>
 <path d="M36 232l-9-33 -12-18m12 18 2-17m124 47 15-24 6-25m-6 25 14-13m30 43-12-29" fill="none" stroke="#090824" stroke-width="8" stroke-linecap="round"/>
 <path d="M22 193l10 -3m137 9 10 5" stroke="${hot}" stroke-width="5"/>`)}
 <ellipse cx="320" cy="199" rx="102" ry="12" fill="#2c1e56" stroke="${hot}" stroke-width="3"/>
 <path d="${heads}" stroke="#0a0924" stroke-width="30" stroke-linecap="round"/>
 `:`
 <defs>
  <linearGradient id="sa-night" x2="0" y2="1"><stop stop-color="#06102a"/><stop offset="1" stop-color="#32629b"/></linearGradient>
  <linearGradient id="sa-grass" x2="0" y2="1"><stop stop-color="#28b47f"/><stop offset="1" stop-color="#07483c"/></linearGradient>
  <pattern id="sa-stand" width="31" height="13" patternUnits="userSpaceOnUse">
   <path d="M0 1h31M0 8h31" stroke="#627ba3" stroke-width="3" stroke-dasharray="3 3 2 4"/>
   <path d="M0 8h31M5 1h26" stroke="${hot}" stroke-width="3" stroke-dasharray="4 11 2 8"/>
  </pattern>
  <pattern id="sa-net" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7V0H7" stroke="#ecfffd" opacity=".8" fill="none"/></pattern>
  <radialGradient id="sa-glare"><stop stop-color="white"/><stop offset="1" stop-color="#94d5ff" stop-opacity="0"/></radialGradient>
 </defs>
 <path d="M0 0h640v149H0z" fill="url(#sa-night)"/>
 <path d="M0 16Q320 106 640 16V149H0Z" fill="#0c1a34"/>
 <path d="M0 40Q320 122 640 40V141H0Z" fill="url(#sa-stand)"/>
 <path d="M0 81Q320 124 640 81M0 30Q320 120 640 30" fill="none" stroke="#122341" stroke-width="11"/>
 <path d="M0 81Q320 124 640 81M0 30Q320 120 640 30" fill="none" stroke="${cold}" stroke-width="3"/>
 <path d="M0 137h640v103H0z" fill="url(#sa-grass)"/>
 ${mirror(`
 <path d="M47 137l-86 104h104l50-104zM183 137l-41 104h87l22-104z" fill="#04382a" opacity=".23"/>
 <path d="M0 133H320" stroke="${hot}" stroke-width="6" stroke-dasharray="50 4"/>
 <path d="M0 151H320M0 229H320M0 164H147l-36 51H0M0 176h67L40 202H0M134 182q39 7-14 20" fill="none" stroke="#e1fff5" stroke-width="2"/>
 <path d="M10 158l55 5-24 36-39-5z" fill="url(#sa-net)" stroke="#effdff" stroke-width="3"/>
 <path d="M65 163v17l-24 37v-18zm-24 36v18L1 209v-15z" fill="url(#sa-net)" stroke="#effdff" stroke-width="3"/>
 <path d="M86 29l129 138h90L165 39" fill="#b9f4ff" opacity=".12"/>
 <g transform="translate(126 35) rotate(11)">
  <ellipse rx="87" ry="48" fill="url(#sa-glare)" opacity=".8" class="sa-pulse"/>
  <path d="M-42 -9h84m-84 9h84m-84 9h84" stroke="white" stroke-width="7" stroke-dasharray="7 3"/>
 </g>
 <path d="M166 99V61l42 9-42 9" fill="${hot}" stroke="#fff" stroke-width="2"/>
 `)}
 <path d="M320 151v78" stroke="#fff" stroke-width="2"/>
 <ellipse cx="320" cy="191" rx="76" ry="20" fill="none" stroke="#fff" stroke-width="2"/>
 <ellipse cx="${[161,320,479][role]}" cy="191" rx="24" ry="7" fill="${hot}" stroke="#fff" stroke-width="2" class="sa-pulse"/>
 <path d="${dots}" stroke="${hot}" stroke-width="4" class="sa-float"/>
 `
 return '<svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+scene+'</svg>'
}
function bot(g,p){
 const s=g.s,k=p%s.n,t=s.teams[k]
 if(rand(4))return
 if(g.id===12&&s.reacts&&s.seals[p]===-1&&p!==s.winner&&t.bag.some(l=>l.f===s.lots[s.round].f)&&rand(5)===0)
  return act(g,p,'seal',s.round)
 if(s.reacts&&s.reacts[p]===-1&&s.end-g.t<3.4&&rand(4)===0)
  return act(g,p,'react',k===s.winner?0:rand(3))
 if(g.id===0&&s.stage==='storm'&&s.plans[p]<0)return act(g,p,'plan',rand(4)>=protection(s,t)?1:0)
 if(g.id===18){
  if(s.stage==='design'&&s.offers[p]<0)return act(g,p,'design',t.bag[0]?.f??rand(3))
  if(s.stage==='tour'&&rand(3)===0)return act(g,p,'clap',s.host)
  if(s.stage==='vote'&&s.offers[p]<0){
   const choices=s.teams.map((o,i)=>({i,appeal:homeValue(o)+rand(14)})).filter(o=>o.i!==p)
   return act(g,p,'vote',choices.sort((a,b)=>b.appeal-a.appeal)[0].i)
  }
  if(s.stage==='vote')return
 }
 if(s.stage==='vote')return act(g,p,'vote',(p+1)%s.n)
 if(s.stage==='sell'){
  if(s.offers[p]!==-1)return
  const options=t.bag.map((l,i)=>({l,i})).filter(o=>!o.l.used).sort((a,b)=>b.l.val-a.l.val)
  const best=options.find(o=>o.l.f===s.weather)
  const spare=options.find(o=>o.l.f===(s.weather+2)%3&&s.market>0)
  return act(g,p,'sell',best?.i??spare?.i??(options.length<3-s.market?5:options[0]?.i))
 }
 if(s.stage!=='bid')return
 if(s.offers[k]!==-1)return
 // Cada rival estima su propio beneficio y reserva monedas para las plazas libres.
 // No consulta las pujas ocultas ni los deseos de otros viajeros.
 const l=s.lots[s.round],same=t.bag.filter(o=>o.f===l.f).length
 let appeal=l.val
 if(g.id===0)appeal=islandValue([...t.bag,l])-islandValue(t.bag)+(l.f===s.forecast[Math.floor(s.round/3)]?2:0)
 if(g.id===6&&l.f===(s.upcoming??s.weather))appeal+=2
 if(g.id===9&&same===0)appeal++
 if(g.id===12&&same)appeal++
 if(g.id===15&&l.f===s.wishes[p]&&!same)appeal+=4
 if(g.id===18&&l.f===t.studio)appeal+=2
 if(g.id===21)appeal+=t.bag.length-same
 if(p!==cap(s,k))return act(g,p,'tip',Number(appeal>=3))
 const slots=Math.min(5-t.bag.length,s.lots.length-s.round)
 const budget=t.coins/slots
 const support=s.advice.filter((v,i)=>i%s.n===k&&v===1).length
 const limit=Math.min(t.coins,Math.max(1,Math.round((budget+appeal)/2)+rand(3)-1+Math.min(support,1)))
 if(s.open)act(g,p,'raise',s.price>=limit?0:s.price+3<=limit&&rand(3)===0?3:1)
 else act(g,p,'bid',limit)
}
// Escenarios panorámicos de la galería y el ático.
function interiorScene(id,l,s){
 const svg='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice">'
 const gradient=(name,a,b)=>`<linearGradient id="${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const mirror=name=>`<use href="#${name}" transform="translate(640 0) scale(-1 1)"/>`
 if(id===12){
  const accent=['#ffbd68','#7ee5ef','#afeb92'][l?.f]||'#fff3bf'
  return svg+`<defs>
   ${gradient('saWall','#071324','#236060')}${gradient('saBrass','#fff3ad','#b67435')}${gradient('saMarble','#2c444d','#071320')}${gradient('saRed','#b52f44','#4b102f')}
   <linearGradient id="saBeam" x2="0" y2="1"><stop stop-color="${accent}" stop-opacity=".5"/><stop offset="1" stop-color="${accent}" stop-opacity=".04"/></linearGradient>
   <pattern id="saFan" width="36" height="32" patternUnits="userSpaceOnUse"><path d="M0 16 18 0l18 16-18 16ZM18 0v32M9 8l9 24 9-24" fill="none" stroke="#adcdab" opacity=".11"/></pattern>
   <g id="saPost"><ellipse rx="11" ry="3" fill="#030f18"/><path d="M-9 0q8-5 7-16v-24h4v24Q1-5 9 0Z" fill="url(#saBrass)"/><circle cy="-40" r="6" fill="url(#saBrass)"/><path d="M-5-32h10" stroke="#ffde8a" stroke-width="2"/></g>
  </defs>
  <path fill="url(#saWall)" d="M0 0h640v177H0z"/><path fill="url(#saFan)" d="M0 0h640v177H0z"/>
  <path fill="#061825" stroke="#ae833d" stroke-width="3" d="M220 175V92a100 100 0 0 1 200 0v83Z"/>
  <path fill="none" stroke="#eac17a" opacity=".62" d="M227 175V92a93 93 0 0 1 186 0v83M0 155h640M0 160h640"/>
  <path fill="url(#saMarble)" d="M0 174h640v66H0z"/>
  <path fill="none" stroke="#b3d5c6" opacity=".16" d="M0 185h640M0 203h640M0 231h640${range(11).map(i=>'M'+(70+i*50)+' 174l'+((i-5)*43)+' 66').join('')}"/>
  <path fill="url(#saRed)" d="M234 174h172l68 66H166Z"/><path stroke="#e5b05c" d="M242 174l-64 66m220-66 64 66"/>
  <g id="saGallery">
   <path fill="#0b1821" d="M32 36h121v108H32zM174 0h35v174h-35Z"/>
   <path fill="none" stroke="url(#saBrass)" stroke-width="6" d="M38 40h108v96H38zM175 26h33m-37-6h41m-41 149h41m-37-7h33"/>
   <path stroke="#a88651" d="M181 32v124m7-124v124m7-124v124m7-124v124M44 46h96v84H44z" fill="#164458"/>
   <path fill="url(#saBrass)" d="M75 145h34v6H75zM89 0h6v19h-6zM64 17h56v6H64z"/>
  </g>${mirror('saGallery')}
  <circle cx="105" cy="71" r="19" fill="#f3b755"/><path fill="#b84837" d="M45 118 79 65l29 39 15-24 16 25v24H45z"/><path fill="#5bc3b2" d="M45 99 72 85l44 37 23-10v17H45z"/><path fill="#172944" d="M45 117q29-18 94 6v6H45z"/>
  <path fill="#d86e52" d="M501 47h48l-48 82z"/><circle cx="550" cy="89" r="36" fill="#e2b569"/><path fill="#122945" d="M554 53q44 40-7 72l18-34-16-2Z"/><path stroke="#121832" stroke-width="3" fill="none" d="M519 78q10-8 22 0m-16 5h10m-3 21 14 2"/>
  <g id="saLight"><path d="M65 23h54l48 118H17z" fill="url(#saBeam)"/><path stroke="#fff4ba" stroke-width="3" d="M67 24h50"/></g>${mirror('saLight')}
  <path d="M275 0h90l51 175H224z" fill="url(#saBeam)"/>
  <g class="sa-pulse" fill="${accent}">${range(19).map(i=>`<circle cx="${247+i*47%146}" cy="${20+i*37%145}" r="${i%3*.45+.45}"/>`).join('')}</g>
  <ellipse cx="320" cy="213" rx="84" ry="10" fill="#280e26" opacity=".6"/>
  <path fill="url(#saMarble)" stroke="#d7a353" stroke-width="2" d="M265 172h110v32l10 8H255l10-8z"/><path stroke="#b08750" d="M265 202h110m-110-4h110"/>
  <ellipse cx="320" cy="172" rx="66" ry="10" fill="url(#saBrass)"/><ellipse cx="320" cy="169" rx="65" ry="9" fill="${accent}"/>
  <g id="saRope"><path d="M-12 180Q42 219 106 151q48 65 108 25" stroke="#470f25" stroke-width="9" fill="none"/><path d="M-12 177Q42 216 106 148q48 65 108 25" stroke="#d85050" stroke-width="4" fill="none"/><use href="#saPost" x="106" y="188"/><use href="#saPost" x="214" y="214"/></g>${mirror('saRope')}</svg>`
 }
 const skyline=range(22).map(i=>{
  const y=76+i*37%54
  return `<path d="M${i*30} 180V${y}h27V180Z" fill="url(#saWindows)"/>`
 }).join('')
 return svg+`<defs>
  ${gradient('saDusk','#53438a','#ffac75')}${gradient('saRoom','#211934','#67405b')}${gradient('saFloor','#75485a','#331f3c')}${gradient('saSeat','#ffc36e','#c95d43')}${gradient('saLeaves','#74d4b0','#145060')}
  <pattern id="saWindows" width="18" height="24" patternUnits="userSpaceOnUse"><rect width="18" height="24" fill="#393157"/><path stroke="#ffbc86" stroke-width="3" d="M3 4h4m4 8h4M3 20h4"/><path stroke="#59517a" stroke-width="3" d="M11 4h4M3 12h4m4 8h4"/></pattern>
  <pattern id="saSlats" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#623749"/><path d="M1 0v8" stroke="#341f39" stroke-width="3"/><path d="M4 0v8" stroke="#c37558"/></pattern>
  <radialGradient id="saGlow"><stop stop-color="#ffe4a0" stop-opacity=".68"/><stop offset="1" stop-color="#ffb571" stop-opacity="0"/></radialGradient>
 </defs>
 <path fill="url(#saRoom)" d="M0 0h640v240H0z"/><path fill="url(#saDusk)" d="M60 0h520v171H60z"/>
 <circle fill="url(#saGlow)" cx="160" cy="63" r="93"/><circle fill="#ffe2a4" cx="160" cy="63" r="28"/>
 <path class="sa-drift" fill="#ffd7cc" opacity=".43" d="M95 47q31-3 43-11t40 1q8-4 23 5l49 5Zm266 30 55-5 17 2 49-9 65 12Z"/>
 <path fill="#655081" d="M60 93 151 64l60 36 44-12 60 22 71-25 34 8 62-22 98 18v81H60z"/>
 ${skyline}
 <path fill="#241f3d" d="M0 0h94v173H0zM546 0h94v173h-94zM94 14h452v6H94zM206 0h8v171h-8zM465 0h8v171h-8zM94 157h452v14H94z"/>
 <path fill="url(#saSlats)" d="M0 0h85v170H0zM555 0h85v170h-85z"/>
 <path fill="url(#saFloor)" d="M0 170h640v70H0z"/><path stroke="#ecad93" opacity=".24" d="M0 179h640M0 194h640M0 217h640M311 170l-28 70m202-70 111 70"/>
 <ellipse cx="330" cy="220" rx="208" ry="29" fill="#e9b291"/><ellipse cx="330" cy="220" rx="188" ry="23" fill="none" stroke="#a55c63" stroke-width="3"/>
 <path stroke="#352034" stroke-width="6" d="M39 184l-6 28m158-28 7 28"/>
 <rect x="17" y="113" width="185" height="79" rx="16" fill="url(#saSeat)"/><path stroke="#a34e43" d="M110 114v45"/>
 <rect x="16" y="160" width="188" height="34" rx="8" fill="url(#saSeat)"/><path stroke="#a84b45" d="M25 181h169m-86-20v20"/>
 <path fill="#23636b" d="M43 136q19 1 37-8l9 29-34 5z"/><path fill="#f4d8aa" d="M134 130q20 9 38 6l-7 27-35-6z"/><path stroke="#ba695d" fill="none" d="M142 134l-5 23m11-21-5 22m11-21-5 22"/>
 <rect x="0" y="143" width="34" height="54" rx="10" fill="url(#saSeat)"/><rect x="178" y="143" width="34" height="54" rx="10" fill="url(#saSeat)"/>
 <ellipse cx="320" cy="213" rx="91" ry="8" fill="#844657" opacity=".45"/><path d="M282 180v30q38 8 76 0v-30z" fill="url(#saSlats)"/><ellipse cx="320" cy="181" rx="86" ry="12" fill="#7e4151"/><ellipse cx="320" cy="177" rx="86" ry="12" fill="#ffdeb4"/>
 <path d="M497 193V68a36 36 0 0 0-72 0" fill="none" stroke="#e7ad6c" stroke-width="4"/><ellipse cx="497" cy="193" rx="26" ry="5" fill="#d29965"/>
 <circle class="sa-pulse" cx="425" cy="81" r="60" fill="url(#saGlow)"/><path fill="#df8160" d="M396 78a29 25 0 0 1 58 0Z"/><ellipse fill="#fff5c3" cx="425" cy="78" rx="29" ry="5"/>
 <ellipse cx="554" cy="215" rx="55" ry="7" fill="#211935" opacity=".6"/>
 <g transform="translate(553 172)">${[-65,-47,-26,-10,13,39,65].map((r,i)=>`<g transform="rotate(${r}) scale(1 ${1-Math.abs(r)/160})"><path d="M0 0v-89" stroke="#82b995" stroke-width="3"/><path d="M0-29Q-35-60 0-106Q${i%2?40:27}-64 0-29Z" fill="url(#saLeaves)"/><path d="M0-30v-63" stroke="#a8dbc0" opacity=".5"/></g>`).join('')}</g>
 <path fill="#eed1af" d="M522 164h62l-8 48q-23 7-46 0z"/><path fill="#c87964" d="M524 174h58l-2 12h-54z"/>
 </svg>`
}
function publicState(g,p){
 const s=g.s
 const visible={...s}
 if(g.id===12){
  delete visible.seals
  visible.mySeal=s.seals[p]??null
 }
 if(s.reacts){
  visible.emotes=reactions.map((_,i)=>s.reacts.filter(x=>x===i).length)
  visible.reacts=s.reacts.map((x,i)=>i===p?x:-1)
 }
 const hidden=(g.id===0&&['storm','report'].includes(s.stage))||(g.id===18&&s.stage==='design')
 if(g.id===0&&s.plans)visible.plans=s.plans.map((x,i)=>i===p?x:x<0?-1:null)
 if(g.id===18&&s.claps){visible.applause=s.claps.filter(Boolean).length;visible.claps=g.names.map((_,i)=>i===p&&!!s.claps[i])}
 return {...visible,drafts:s.drafts.map((v,i)=>p===cap(s,i)?v:null),lots:s.lots.map((l,i)=>i<=s.round-(hidden?1:0)?l:null),offers:s.offers.map((x,i)=>p===cap(s,i)?x:x<0?-1:0),wishes:s.wishes.map((x,i)=>p===i||s.stage==='end'?x:null),advice:g.id===0?g.names.map((_,i)=>i%s.n===p%s.n?s.advice[i]??null:null):s.advice.map((x,i)=>i%s.n===p%s.n?x:null)}
}
function button(a,v,label,selected,disabled=false){
 const pressed=selected==null?'':' aria-pressed="'+selected+'"'
 return '<button data-a="'+a+'" data-v="'+v+'"'+pressed+(disabled?' disabled':'')+'>'+label+'</button>'
}
// Tres postales de costa. Los cambios de paisaje solo dependen del lote público.
function coastScene(id,l,s){
 const travel=id===15,bar=id===9
 const [sky,haze,sea,deep]=travel?
  [['#286ebe','#fcdab3','#4891b2','#1b3969'],['#31528d','#facb96','#547cb0','#182e5c'],['#463477','#ff9e84','#784d89','#292455']][l?.f??2]:
  bar?['#cb5779','#ffc781','#458eaa','#345e87']:['#189ad3','#abf8ed','#21ccc1','#066d91']
 const repeat=(n,fn)=>range(n).map(fn).join('')
 const prefix='coast'+id+'-'+(travel?l?.f??2:0)
 const gradient=(key,a,b)=>`<linearGradient id="${prefix}${key}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const group=(x,y,k,body)=>`<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
 const palm=(x,y,k,flip=1)=>group(x,y,k,`<g transform="scale(${flip} 1)">
 <path fill="#72403b" d="M-9 0Q-16-60 22-111Q-4-55 7 0Z"/><path fill="#d98955" d="M2 0Q-9-53 22-111Q-4-55 7 0Z"/>
 <g transform="translate(21 -105)">${[-166,-140,-115,-65,-29,6,36,142].map((a,j)=>`<path transform="rotate(${a}) scale(1 ${j<3||j===7?-1:1})" fill="${['#0b5a56','#0d8270','#36ae67'][j%3]}" d="M0 0Q27-33 59 13Q44-2 37 0L32-9L33 1L24-1L18-8L19-2Z"/>`).join('')}
 <circle fill="#87432c" r="6"/><circle fill="#b56634" cx="-7" cy="5" r="5"/></g></g>`)
 let art=`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice">
 <defs>${gradient('Air',sky,haze)}${gradient('Sea',sea,deep)}</defs>
 <path fill="url(#${prefix}Air)" d="M0 0H640V140H0Z"/>
 <g transform="translate(${travel?458:bar?193:425} 85)" fill="#fff5bb"><circle r="65" opacity=".12"/><circle r="49" opacity=".24"/><circle r="36"/></g>
 <g class="sa-drift" fill="#fff" opacity=".54">${[[23,79,1],[144,49,.55],[378,96,.72],[534,41,1.3]].map(([x,y,k])=>group(x,y,k,'<path d="M0 0Q5-9 18-7Q25-30 47-15Q62-18 65-6L96 0Z"/>')).join('')}</g>
 <path fill="url(#${prefix}Sea)" d="M0 133H640V240H0Z"/>
 <g stroke="#fffad4" stroke-linecap="round" opacity=".53">${repeat(27,i=>`<path stroke-width="${1+i%3}" d="M${i*137%637} ${137+i*17%94}h${7+i%6*4}"/>`)}</g>`
 if(travel){
  const peak=(x,y,k)=>group(x,y,k,'<path fill="#5779a7" d="M-120 0L-61-59L-48-55L0-127L93 0Z"/><path fill="#364b81" d="M0-127L93 0H-35L-6-53L-16-55Z"/><path fill="#fff3df" d="M-42-64L0-127L48-61L16-81L23-56L-4-88L-25-67L-19-83Z"/>')
  art+=peak(204,147,.61)+peak(41,147,.79)+peak(121,147,1)+`
  <path fill="#213966" d="M0 129L51 111L99 126L141 117L236 155L0 169Z"/>
  <path stroke="#283353" fill="none" stroke-width="2" d="M-5 41Q141 87 234 95"/>
  <g class="sa-float">${group(166,86,.88,'<path fill="none" stroke="#273455" stroke-width="4" d="M0-5V15"/><rect x="-22" y="12" width="44" height="33" rx="8" fill="#ff6753"/><path fill="#303e69" d="M-18 17H-2V30H-18ZM2 17H18V30H2Z"/><path stroke="#ffda91" stroke-width="3" d="M-20 35H20"/>')}</g>
  ${repeat(11,i=>group(396+i*24,149,.75+i%3*.13,`<path fill="${i%2?'#344473':'#443e72'}" d="M0 0V-${42+i*41%54}H28V0Z"/><path fill="#ffdc99" d="M6-35h5v6H6ZM16-21h5v6h-5ZM6-12h5v6H6Z"/>`))}
  <path fill="#23264d" d="M383 156L397 145H640V162Z"/>
  <path fill="#23264d" d="M482 155L506 70L527 155H516Q506 122 494 155Z"/><path stroke="#23264d" stroke-width="4" d="M506 71V30M493 103H519M485 127H527"/>
  <path d="M211 62Q307-20 415 48" stroke="#fff7df" stroke-dasharray="5 6" stroke-width="2" fill="none"/>
  <g class="sa-drift"><path transform="translate(417 45) rotate(23)" fill="#fffde7" d="M-14 3L-21-9L-16-9L-8-4H3L-6-22H0L16-4Q36-4 30 3L16 4L-1 22H-6L2 4Z"/></g>
  <path fill="#182143" d="M0 179H640V193H0Z${repeat(8,i=>`M${i*80} 192h80v48h-6a34 42 0 0 0-68 0h-6Z`)}"/>
  <g class="sa-drift">${group(443,177,1,`<path fill="#fff0d6" d="M-27 0Q-14-26 9-26H215V0Z"/><path stroke="#ef5859" stroke-width="5" d="M-21-4H215"/><path fill="#274466" d="M-14-10L-1-21H17V-10Z${repeat(10,i=>`M${23+i*19}-20h13v9h-13Z`)}"/>`)}</g>`
 }else if(bar){
  const stall=(x,color)=>group(x,175,1,`<path fill="#412f50" d="M0 0V-97H120V0Z"/><path fill="#ffb965" d="M6-4V-84H114V-4Z"/><path fill="#47324d" d="M12-37V-80H108V-37Z"/>
  ${repeat(8,i=>`<path fill="${i%2?'#ffcd79':'#55b9ac'}" d="M${17+i*11}-39v-10l2-3v-6h3v6l2 3v10Z"/>`)}
  <path stroke="#773b45" stroke-width="7" d="M-4-34H124"/><path fill="${color}" d="M10-113H110L130-84H-10Z"/>
  ${repeat(10,i=>`<path fill="${i%2?'#ffeac7':color}" d="M${10+i*10}-113h10L${4+i*14}-84q-7 14-14 0Z"/>`)}
  <path fill="#873850" d="M-6 0H126V7H-6Z"/>`)
  art+=`<path fill="#94495a" d="M0 161H640V240H0Z"/><path stroke="#eb935e" stroke-width="12" d="M0 169H640M0 184H640M0 200H640M0 217H640M0 235H640"/>
  <path stroke="#833f52" stroke-width="2" d="${repeat(11,i=>`M${120+i*40} 162L${i*64} 240`)}"/>
  ${stall(20,'#d94b55')}${stall(498,'#168891')}
  <path fill="none" stroke="#633545" stroke-width="2" d="M0 0Q160 81 320 0Q480 81 640 0"/>
  <g class="sa-pulse">${repeat(20,i=>{const t=(i%10+.5)/10;return group(16+i*32,162*t*(1-t),1,'<path stroke="#633545" stroke-width="2" d="M0 0V6"/><circle cy="10" r="10" fill="#ffce78" opacity=".26"/><circle cy="10" r="4" fill="#fff5be"/>')})}</g>
  ${[167,472].map((x,i)=>group(x,194,.86,`<ellipse rx="39" ry="6" fill="#71364c" opacity=".65"/><path stroke="#563052" stroke-width="5" d="M0 0V-101"/><path fill="${i?'#fb684f':'#26a9b5'}" d="M-49-75Q0-135 49-75Z"/><path fill="#fff4cc" d="M-32-75Q0-135 32-75H14L0-105L-14-75Z"/><path stroke="#fff4cc" stroke-width="6" d="M-22-32H22M-10 0L10-32M10 0L-10-32"/>`)).join('')}`
 }else{
  art+=`<path fill="#389694" d="M0 133V90L75 48L95 73L133 51L200 124L254 133Z"/><path fill="#227e74" d="M0 136L57 92L123 97L151 78L179 131L233 136Z"/>
  <path fill="#89f5ec" d="M139 92L150 88L162 133H135Z"/><path fill="#d9ffff" d="M147 90L150 132H140Z"/><ellipse class="sa-pulse" fill="#ddffff" cx="148" cy="135" rx="25" ry="4"/>
  <g class="sa-float">${group(464,149,.85,'<path fill="#fff6c1" d="M-34-10L0-63V-10Z"/><path fill="#ff6a42" d="M4-49L29-10H4Z"/><path fill="#904443" d="M-42-6H37L28 5H-29Z"/>')}</g>
  <path fill="#97f5dc" d="M0 155Q117 163 162 188T364 201Q438 207 489 178T640 149V240H0Z"/>
  <path fill="#ffe4a0" d="M0 161Q117 169 162 194T364 207Q438 213 489 184T640 155V240H0Z"/>
  <path fill="#edb471" d="M0 175Q99 175 187 222Q111 203 32 220L0 240ZM640 160L447 222L640 199Z"/>
  ${palm(59,194,1.34)}${palm(562,189,1.22,-1)}${palm(610,177,.79)}
  ${[0,640].map((x,i)=>`<g transform="translate(${x} 240) scale(${i?-1:1} 1)">${repeat(7,j=>`<path transform="translate(${j*18} 0) rotate(${j*13-18})" fill="${j%2?'#14775b':'#064f51'}" d="M-20 8Q-21-57 14-74Q27-33 0 11Z"/>`)}</g>`).join('')}`
 }
 return art+'</svg>'
}
function island(t,k){
 const colors=['#48daff','#ff856b']
 const slots=[[89,77],[124,53],[159,87],[195,54],[227,77]]
 return `<svg class="island" viewBox="0 0 310 126" aria-label="Isla ${t.name}">
 <defs><radialGradient id="reef${k}"><stop stop-color="#20d9c3"/><stop offset="1" stop-color="#105174"/></radialGradient></defs>
 <rect width="310" height="126" fill="url(#reef${k})" rx="18"/>
 <path class="sa-drift" d="${range(27).map(i=>'M'+(12+(i*79)%274)+' '+(10+(i*41)%108)+'h'+(5+i%11)).join('')}" stroke="#bceffb" opacity=".58" stroke-width="2" stroke-linecap="round"/>
 <path fill="#f3bf76" stroke="#66e5d6" stroke-width="5" d="M37 67Q50 39 100 44Q122 13 158 35Q209 20 227 43Q269 40 277 72Q267 100 209 98Q164 124 117 101Q34 104 37 67Z"/>
 <path fill="#ffe5a0" d="M38 66Q58 35 103 43Q123 16 160 36Q207 22 230 44Q276 44 274 69Q259 91 206 90Q156 115 118 92Q43 93 38 66Z"/>
 <path fill="#68b65a" d="M59 66Q64 41 110 47Q122 26 162 44Q207 24 217 49Q255 49 252 70Q228 88 199 81Q161 107 124 81Q76 86 59 66Z"/>
 <path stroke="#b3d559" stroke-width="6" fill="none" d="M78 68Q145 55 171 63T234 59"/>
 <path d="M51 71V15l31 10-31 10" fill="${colors[k]}" stroke="#fff" stroke-width="3"/>
 <path d="M258 64q10-24 0-35" stroke="#8c5430" stroke-width="6" fill="none"/>
 <path d="M259 30q-23-21-28 4l21-4q-18 2-16 15l23-12 21 9q-1-12-16-13l18-6q-15-11-23 7" fill="#6fe78b"/>
 ${slots.map(([x,y],j)=>t.bag[j]?`<g><title>${t.bag[j].name}</title><ellipse cx="${x}" cy="${y}" rx="16" ry="5" fill="#19462866"/><circle cx="${x}" cy="${y-15}" r="22" fill="#102432" stroke="#ffeda0" stroke-width="1.5"/><svg x="${x-21}" y="${y-36}" width="42" height="42" viewBox="${t.bag[j].i%4*100} ${Math.floor(t.bag[j].i/4)*100} 100 100" overflow="hidden"><image href="/visuales/lotes/0.webp" width="400" height="300" preserveAspectRatio="none" style="mix-blend-mode:screen"/></svg></g>`:`<circle cx="${x}" cy="${y-6}" r="8" fill="#12473555" stroke="#e0ffc3" stroke-dasharray="4 3"/>`).join('')}</svg>`
}
// Sección transversal del ático. Las seis crujías se iluminan al amueblarlas.
function flat(t,i){
 const trim=['#ffa982','#76e4dd','#f8cb6a','#c1a6ff'][i%4]
 const rooms=[t.studio==null?null:{icon:studios[t.studio][0],name:studios[t.studio][1],f:t.studio},...t.bag]
 return `<svg class="sa-flat" viewBox="0 0 320 88" role="img" aria-label="${rooms.filter(Boolean).map(l=>l.name).join(' · ')||'En obras'}">
 <path fill="#141728" d="M1 22 38 7H244V2h32v5h12l31 15v64H1Z"/>
 <path stroke="${trim}" fill="none" stroke-width="3" d="M1 22 38 7h250l31 15M2 84h316"/>
 <path stroke="#8195ab" d="M55 8V0m-6 3h12M260 3h12"/>
 ${range(6).map(j=>{
 const o=rooms[j],light=o?['#ea7bb8','#58dcff','#b3ed78'][o.f]:'#697b96'
 return `<g transform="translate(${5+j*52} 22)">
 <title>${o?.name||'En obras'}</title>
 ${j===t.feature+1?'<rect x="1" y="-1" width="47" height="59" rx="4" stroke="#fff299" stroke-width="3" fill="#ffce6244"/>':''}
 <path fill="${light}" opacity="${o ? .24 : .08}" d="M0 0h49v58H0Z"/>
 <path fill="#090f21" d="M0 0h49L44 5H5L0 0M0 58l5-8h39l5 8"/>
 <path fill="${light}" opacity=".28" d="M6 9h6v15H6zm8 0h6v15h-6zM6 26h6v9H6zm8 0h6v9h-6z"/>
 <path fill="${light}" opacity="${o ? .75 : .18}" d="M0 58l5-8h39l5 8"/>
 ${o?`<path fill="#ffefba" d="M17 0h15v3H17Z"/><path fill="#fff3ba22" d="M17 3h15L49 50H0Z"/>
 ${j===0?`<text x="24" y="41" font-size="31" text-anchor="middle">${o.icon}</text>`:`<svg x="1" y="6" width="47" height="47" overflow="hidden" viewBox="${o.i%4*100} ${Math.floor(o.i/4)*100} 100 100"><image href="/visuales/lotes/18.webp" width="400" height="300" preserveAspectRatio="none" style="mix-blend-mode:screen"/></svg>`}
 ${j&&o.f===t.studio?'<path fill="#ffe783" d="M41 3l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5Z"/>':''}`:'<path stroke="#ffffff40" stroke-dasharray="3" d="M24 24v14m-7-7h14"/>'}
 </g>`
 }).join('')}</svg>`
}
const lotNames={0:'Suministro',6:'Cartel',9:'Local',12:'Pieza',15:'Escala',18:'Lujo',21:'Fichaje'}
// El coste de oportunidad se calcula en el mando. Nunca se publica el borrador.
function reserve(s,k,p){
 const t=s.teams[k]
 if(s.stage!=='bid'||!t.coins||t.bag.length>=5||cap(s,k)!==p||s.offers[k]===0)return ''
 const leading=s.open&&s.high===k
 const amount=s.open?s.price+Number(!leading):s.offers[k]>0?s.offers[k]:s.drafts[k]
 if(amount>t.coins)return ''
 const balance=t.coins-amount,remaining=s.lots.length-s.round-1
 const horizon=!remaining?'Último lote':t.bag.length===4?'Última plaza':remaining===1?'Queda 1 lote':'Quedan '+remaining+' lotes'
 const label=s.open&&!leading?'Con '+amount:'Si ganas'
 return '<div class="sa-reserve'+(!balance?' sa-empty':'')+'"><b>'+label+' quedan '+balance+' 🪙</b><i aria-hidden="true" style="--saved:'+balance/t.coins+'"></i><span>'+horizon+'</span></div>'
}
function paddle(g,p){
 const s=g.s,k=p%s.n,t=s.teams[k],captain=cap(s,k),chosen=s.offers[k]
 let controls='',info=''
 if(s.reacts){
 const mine=s.reacts[p]
 info=mine>=0?'¡Enviado!':s.winner===k?'¡Es tuyo!':'Reacciona'
 controls=reactions.map(([icon,label],i)=>button('react',i,icon+'<span>'+label+'</span>',mine===i,mine>=0)).join('')
 if(g.id===12&&s.winner!==p&&(s.mySeal===-1||s.mySeal===s.round))
  controls+=button('seal',s.round,s.mySeal===-1?'Sellar<span>+1 '+types[12][s.lots[s.round].f]+' · único uso</span>':'Sellado ✓',s.mySeal===s.round,s.mySeal===s.round)
 }else if(g.id===0&&s.stage==='storm'){
 info=s.plans[p]<0?'Voto secreto · mayoría':'Voto guardado'
 controls=button('plan',0,'Proteger<span>+'+protection(s,t)+' pts seguros</span>',s.plans[p]===0)+button('plan',1,'Ir al botín<span>+2 🪙 y +4 pts si vais solos</span>',s.plans[p]===1)
 }else if(g.id===0&&s.stage==='report')info=t.report
 else if(g.id===18&&s.stage==='design'){
 info=chosen<0?'Elige gratis':'Elección guardada'
 controls=studios.map(([icon,name],i)=>button('design',i,icon+' '+name+'<span>'+types[18][i]+' · +'+2*t.bag.filter(l=>l.f===i).length+'</span>',chosen===i)).join('')
 }else if(g.id===18&&s.stage==='tour'){
 info=s.host===p?(t.bag.length?'Toca tu lujo favorito':'¡Presenta tu sala!'):'Visita guiada'
 if(p===s.host)controls=t.bag.map((l,j)=>button('feature',j,l.icon+'<span>'+l.name+'</span>',t.feature===j)).join('')+button('next',p,'Siguiente →')
 if(p!==s.host)controls=button('clap',s.host,s.claps[p]?'👏 ¡Bravo!':'👏 Aplaudir',!!s.claps[p])
 }else if(s.stage==='vote'){
 controls=s.teams.map((o,i)=>p===i?'':button('vote',i,o.name+'<span>'+(studios[o.studio]?.[0]||'')+o.bag.map(l=>l.icon).join('')+'</span>',chosen===i)).join('')
 info=chosen<0?'Vota por otro piso':'Voto privado guardado'
 }else if(s.stage==='sell'){
 controls=t.bag.map((o,i)=>o.used?'':button('sell',i,o.icon+' '+o.name+'<span>+'+o.val*(o.f===s.weather?3:1)+' pts</span>',chosen===i)).join('')
 if(controls&&s.market<2)controls+=button('sell',5,'Reservar<span>Sin venta ahora</span>',chosen===5)
 info=controls?(chosen===5?'Reservado':chosen<0?'Elige un local':'Venta elegida'):'Sin locales libres'
 }else if(s.stage==='bid'){
 if(!t.coins||t.bag.length===5)info=t.coins?'Colección completa':'Sin monedas'
 else if(chosen!==-1)info=s.open?'Has pasado':'Puja cerrada'+(captain===p?' · '+(chosen?chosen+' 🪙':'Pasas'):'')
 else if(captain!==p){
 info='Aconseja a '+g.names[captain]
 controls=button('tip',1,'¡A por ello!',s.advice[p]===1)+button('tip',0,'Ahorra',s.advice[p]===0)
 }else if(s.open){
 if(s.turn===k){
 info=s.bids?.at(-2)?.k===k?'¡Te han superado!':'Tu turno'
 controls=[1,3].filter(x=>s.price+x<=t.coins).map(x=>button('raise',x+':'+s.round+':'+s.price,'Pujar '+(s.price+x)+'<span>+'+x+' · Saldo '+(t.coins-s.price-x)+'</span>')).join('')+button('raise',0,'Pasar')
 }else info=s.high===k?'Tu oferta va en cabeza':t.coins<=s.price?'Precio fuera de alcance':'Espera tu turno'
 }else{
 const v=s.drafts[k]
 info=t.people.length>1?'Te toca pujar':'Elige y confirma'
 controls='<div class="sa-quick">'+[...new Set([1,3,5,8,t.coins])].filter(x=>x<=t.coins).sort((a,b)=>a-b).map(x=>button('pick',x,x===t.coins?'Todo':x,x===v)).join('')+'</div>'+
 '<div class="sa-step">'+button('step',-1,'−')+'<strong>'+v+' 🪙<span>'+(v===t.coins?'Todo el saldo':'Tu oferta')+'</span></strong>'+button('step',1,'+')+'</div>'+
 '<div class="sa-send">'+button('bid',0,'Pasar')+button('bid',v,'Confirmar · '+v+' 🪙')+'</div>'
 }
 }
 const advice=s.stage==='bid'&&captain===p?s.advice.map((v,i)=>v==null?'':g.names[i]+(v?' 👍':' ✋')).filter(Boolean).join(' · '):''
 return `<section class="sa-console"><div class="sa-bank"><b>${t.name} · ${t.coins} 🪙</b><strong>${info}</strong></div>
 ${reserve(s,k,p)}
 ${g.id===15?'<div>Tu deseo · <b>'+types[15][s.wishes[p]]+'</b> · '+(t.bag.some(l=>l.f===s.wishes[p])?'✓ Cumplido':(['«Llevo crema solar»','«Traigo botas»','«Quiero ver luces»'][s.wishes[p]]))+'</div>':''}
 ${controls?'<div class="sa-actions">'+controls+'</div>':''}
 ${advice?'<div class="sa-advice">'+advice+'</div>':''}</section>`
}
// Una lámina por temática. Los índices pertenecen al mazo original, no al orden barajado.
function sprite(l){
 return '<i class="sa-art" style="background-position:'+((l.i%4)*100/3)+'% '+(Math.floor(l.i/4)*50)+'%" aria-hidden="true"></i>'
}
function lotHint(g,l){
 const id=g.id,s=g.s
 if(id===0)return l.f===0?'Con chef · +2 extra':l.i===8?'Con desaladora · +2':l.i===9?'Con cualquier comida · +2':l.i===1?'Con panel solar · +2 extra':'Proteger con '+types[0][l.f].toLowerCase()+' en su reto da 3 puntos'
 if(id===6)return ['Escenario principal','Alerta de calor','Aforo completo'][s.weather]
 if(id===9)return 'Venta ideal · '+l.val*3+' puntos'
 if(id===12)return 'Compra o sello · +1 de popularidad. Liderar da +3 por pieza.'
 if(id===15)return 'Cada deseo cumplido · +4'
 if(id===18)return s.round<3?'Elige una sala gratis tras el tercer lote':'★ +2 de valor si coincide con tu sala'
 return 'Cada pareja distinta · +3'
}
const bidderColors=['#6edcff','#ff937e','#90f4b2','#ffcf69','#eaa0ff','#b3acff','#f4e691','#ff9fbf']
function bids(g){
 const s=g.s
 if(s.stage!=='bid')return ''
 if(!s.open){
  return '<div class="sa-envelopes" aria-hidden="true">'+s.teams.map((_,i)=>'<i class="'+(s.offers[i]===-1?'':'sa-locked')+'" style="--ink:'+bidderColors[i]+'"></i>').join('')+'</div>'
 }
 const trail=(s.bids||[]).map(({k,price})=>'<div class="sa-bid" id="sa-offer-'+s.round+'-'+price+'" style="--ink:'+bidderColors[k]+'"><span>'+s.teams[k].name+'</span><b>'+price+'</b></div>').join('')
 return '<div class="sa-history">'+(trail||'<div class="sa-first">Salida <b>1</b></div>')+'</div>'
}
function liveValue(g,t){
 if(g.id===18&&g.s.stage!=='end')return homeValue(t)
 return g.scores[t.people[0]]
}
// Fondos finitos sin nombres ni datos privados. Se reutilizan entre sobres y tics.
const backdrops=new Map()
function backdrop(id,l,s){
 const key=id+':'+(id===6?s.weather:l?.f??-1)
 if(!backdrops.has(key)){
  const draw=[0,9,15].includes(id)?coastScene:[6,21].includes(id)?showScene:interiorScene
  backdrops.set(key,draw(id,l,s))
 }
 return backdrops.get(key)
}
function pairs(t,l){return t.bag.filter(o=>o.f!==l.f)}
// Las dos balsas se revelan a la vez. No se dibuja ninguna durante la votación.
function crossing(s){
 return '<div class="sa-crossing" aria-hidden="true">'+s.teams.map((t,i)=>{
  const {raid}=t.expedition
  const boat='<path fill="#fff3c9" d="M37 5v38H9Zm5 10 18 28H42Z"/><path fill="currentColor" d="M4 47h68L59 61H17ZM35 5h4v42h-4zM39 6l24 5-24 6Z"/>'
  const hut='<path fill="#ffd47a" d="M12 32h52v29H12z"/><path fill="currentColor" d="M2 36 38 6l36 30Z"/><path fill="#442744" d="M31 43h14v18H31Z"/>'
  return '<svg class="'+(raid?'sa-sail':'')+'" style="color:'+bidderColors[i]+'" viewBox="0 0 76 72"><ellipse cx="38" cy="62" rx="37" ry="6" fill="#04274399"/>'+(raid?boat:hut)+'</svg>'
 }).join('')+'</div>'
}
function contextBar(g,k,l){
 const {id,s}=g,labels=types[id],t=s.teams[k]
 if(id===0&&s.stage==='report')return s.teams.map(o=>{
  const e=o.expedition
  return '<b>'+o.name+' '+(e.raid?'⛵ Botín':'🛡 Refugio')+' · +'+e.points+' pts · +'+(e.raid?2:0)+' 🪙</b>'
 }).join('')
 if(id===6){
  const next=s.upcoming
  return '<b>×2 '+labels[s.weather]+'</b>'+(next==null||s.stage==='end'?'Parte definitivo':'Desde el lote '+(4+3*Math.floor(s.round/3))+' → ×2 '+labels[next])
 }
 if(id===9&&s.stage==='sell')return range(3).map(j=>'<b class="'+(s.market===j?'sa-now':'')+'">'+(j<s.market?'✓ ':j===s.market?'×3 ':'')+labels[(s.weather+3+j-s.market)%3]+'</b>').join('')
 if(id===12){
  const totals=popularity(s)
  return totals.map((n,f)=>'<b class="'+(n&&n===Math.max(...totals)?'sa-now':'')+'">'+labels[f]+' '+n+'</b>').join('')
 }
 if(id===21&&l&&s.stage==='bid'&&t){
  const n=pairs(t,l).length
  return '<b>+'+(l.val+3*n)+' pts</b>'+n+(n===1?' pareja nueva':' parejas nuevas')+' · +'+n*3
 }
 if(id===15&&t&&l)return labels.map((name,f)=>'<b class="'+(t.bag.some(o=>o.f===f)?'sa-now':'')+'">'+(t.bag.some(o=>o.f===f)?'✓ ':'')+name+'</b>').join('')
 return ''
}
function shelf(g,t,slots,i){
 const {id,s}=g
 if(id===0)return island(t,i)
 if(id===18)return flat(t,i)
 if(id===21){
  const last=s.stage==='reveal'&&s.winner===i?t.bag.at(-1):null
  return '<div class="sa-field">'+types[id].map((name,f)=>{
   const line=t.bag.filter(o=>o.f===f)
   return '<div class="'+(last&&line.length&&last.f!==f?'sa-link':'')+'"><small>'+name+'</small><div>'+line.map(o=>'<i class="'+(o===last?'sa-sign':'')+'" title="'+o.name+'">'+sprite(o)+'</i>').join('')+'</div></div>'
  }).join('')+'</div>'
 }
 if(id===15&&s.stage==='end')return '<div class="sa-itinerary">'+t.people.map(j=>{
  const f=s.wishes[j],o=t.bag.find(l=>l.f===f)
  return '<div><b>'+g.names[j]+'</b><i></i><span>'+types[id][f]+'</span><strong>'+(o?o.icon+' +4':'–')+'</strong></div>'
 }).join('')+'</div>'
 const ticket=id===9?'<div class="sa-ticket">'+range(3).map(j=>{
  const r=t.receipts[j]
  return '<b>'+(r?r.icon+' '+r.amount:'Turno '+(j+1))+'</b>'
 }).join('')+'</div>':''
 return '<div class="sa-shelf">'+slots+'</div>'+ticket
}
function collection(g,t,i,k){
 const s=g.s,score=g.scores[t.people[0]],active=s.stage==='bid'&&s.open&&s.turn===i
 const slots=[0,18,21].includes(g.id)?'':range(5).map(j=>{
 const o=t.bag[j]
 const active=o&&(g.id===6||g.id===9&&s.stage==='sell')&&o.f===s.weather&&!o.used
 const stamp=active?(g.id===6?'×2':'×3'):o&&g.id===9&&!o.used?o.val:''
 return o?'<span class="sa-item '+(o.used?'sa-used':active?'sa-hit':'')+'" title="'+o.name+'" aria-label="'+o.name+'">'+sprite(o)+(stamp?'<small>'+stamp+'</small>':'')+'</span>':'<span></span>'
 }).join('')
 const tally=types[g.id].map((label,f)=>[label,t.bag.filter(o=>o.f===f).length]).filter(([,n])=>n).map(([label,n])=>label+' '+n).join(' · ')
 let detail=s.stage==='reveal'&&s.revealed?(s.revealed[i]?'Oferta · '+s.revealed[i]:'Pasó'):g.id===18&&s.stage==='end'?t.votes+' votos':g.id===9?'Ventas · '+t.sale:tally
 if(g.id===0&&s.stage==='report')detail='Rescate total · '+t.rescue
 if(g.id===0&&s.stage==='storm')detail='Proteger · +'+protection(s,t)+' pts'
 if(g.id===6&&s.stage==='bid'){
  const extra=f=>t.bag.reduce((n,o)=>n+(o.f===f?o.val:0),0)
  detail='Extra +'+extra(s.weather)+(s.upcoming==null?'':' → +'+extra(s.upcoming))
 }
 if(g.id===9&&s.stage!=='reveal')detail=t.bag.filter(o=>!o.used).length+' disponibles'
 if(g.id===15&&s.stage==='end')detail='Deseos · +'+4*t.people.filter(j=>t.bag.some(o=>o.f===s.wishes[j])).length
 if(g.id===18&&t.studio!=null&&!['bid','reveal','end'].includes(s.stage))detail=studios[t.studio][1]+' · '+t.bag.length+'/5'
 if(s.stage==='bid'&&(g.id===0||g.id===18)){
  const bonus=gain(g.id,t,s.lots[s.round])
  detail=t.bag.length===5?'Completo':!t.coins?'Sin saldo':t.studio!=null?studios[t.studio][0]+' '+bonus:bonus
 }
 const value=liveValue(g,t)
 const rank=1+s.teams.filter(x=>liveValue(g,x)>value).length
 const leader=rank===1&&s.teams.some(x=>liveValue(g,x)<value)
 const bid=s.stage==='bid',closed=s.offers[i]!==-1
 const tag=!bid?'':t.bag.length===5?'Completo':!t.coins?'Sin saldo':s.open?
  active?'Turno':i===s.high?'Líder · '+s.price:closed?'Pasó':t.coins<=s.price?'Fuera':'':closed?'✓ Listo':''
 const card=tag?'<em class="sa-state">'+tag+'</em>':''
 const ranked=s.teams.some(x=>liveValue(g,x)>0)
 const rankTag='<i class="sa-rank'+(leader?' sa-top':'')+'">'+(ranked?rank+'º':String(i+1).padStart(2,'0'))+'</i>'
 if(bid&&g.id===21&&t.bag.length<5&&t.coins){
  const l=s.lots[s.round],bonus=pairs(t,l).length*3
  detail='+'+(l.val+bonus)+' pts'+(bonus?' · '+bonus/3+(bonus===3?' pareja':' parejas'):'')
 }

 if(s.stage==='reveal'&&s.open)detail=s.winner===i?'Oferta · '+s.price:'Pasó'
 const crew=t.people.length>1?t.people.map(j=>'<span class="'+(bid&&j===cap(s,i)?'sa-captain':'')+'" title="'+g.names[j]+'">'+(bid&&j===cap(s,i)?'♛ ':'')+g.names[j]+'</span>').join(''):''
 const points=g.id===18&&s.stage!=='end'?homeValue(t)+' de valor':score+' pts'
 return `<article style="--ink:${bidderColors[i]}" class="sa-team ${s.stage==='reveal'&&s.winner===i?'sa-won':''} ${i===k?'sa-mine':''} ${active?'sa-active':''}">
 <div><b class="sa-identity">${rankTag}<span>${t.name}</span></b>${card}<strong>${t.coins} 🪙</strong></div>
 ${crew?'<div class="sa-crew">'+crew+'</div>':''}
 ${shelf(g,t,slots,i)}
 <div><span>${detail||t.bag.length+' / 5'}</span><b>${points}</b></div></article>`
}
function view(g,p){
 const s=g.s,k=p<0?-1:p%s.n,labels=types[g.id],left=Math.ceil(Math.max(0,s.end-g.t))
 const bid=s.stage==='bid',reveal=s.stage==='reveal',l=bid||reveal?s.lots[s.round]:null
 const bar=contextBar(g,k,l)
 const ready=s.offers.filter(x=>x>=0).length+' / '+s.n+' listos'
 let heading='Final',title='Colecciones finales',detail='',status=s.last
 if(l){
 heading=lotNames[g.id]+' '+(s.round+1)+' / '+s.lots.length
 title=l.name
 detail=labels[l.f]+(g.id===0?'':' · '+l.val+(g.id===18?' de valor':' pts'))+(g.id===6&&l.f===s.weather?' → '+l.val*2+' pts':'')
 if(bid){
 status=s.open?(s.high>=0?s.teams[s.high].name+' · '+s.price+' 🪙 &nbsp; ':'')+'Turno de '+g.names[cap(s,s.turn)]:'Puja secreta · '+ready
 if(g.id===0&&s.round<9){
 const f=s.forecast[Math.floor(s.round/3)]
 detail+=' <span>'+hazards[f][0]+' Reto tras el lote '+(3+3*Math.floor(s.round/3))+' · '+labels[f]+'</span>'
 }
 if((g.id===0||g.id===18)&&k>=0){
 const t=s.teams[k]
 if(t.coins&&t.bag.length<5)detail='<b class="sa-gain">'+gain(g.id,t,l)+'</b> '+(g.id===18?labels[l.f]:detail)
 }
 if(!s.open)detail+=' <span>Prioridad en empate · '+s.teams[s.round%s.n].name+'</span>'
 }else if(s.reacts){
 const t=s.teams[s.winner],price=s.revealed?s.revealed[s.winner]:s.price
 const tie=s.revealed?.filter(x=>x===price).length>1
 const second=s.open?s.bids?.at(-2)?.price:Math.max(...s.revealed.filter((_,i)=>i!==s.winner))
 title=t.name+' · '+price+' 🪙'
 detail=l.name+(tie?' <span>Empate · gana por prioridad</span>':second?' <span>Por '+(price-second)+(price-second===1?' moneda':' monedas')+' de diferencia</span>':' <span>Sin competencia</span>')
 const delta=s.changes?.[s.winner]??0
 const benefit=g.id===0||g.id===18?gain(g.id,{...t,bag:t.bag.slice(0,-1)},l):g.id===9?'Abre por hasta '+(3*l.val)+' pts':(delta>0?'+':'')+delta+' pts'
 status=benefit+' · Saldo '+t.coins+' 🪙'
 if(g.id===21){
  const mate=pairs(t,l)[0]
  if(mate)detail=mate.icon+' '+mate.name+' → '+l.icon+' '+l.name+' · +'+pairs(t,l).length*3+' en jugadas'
 }
 if(g.id===12&&p<0)status+=' · ¿Quién sella '+labels[l.f]+'?'
 }else status=s.last
 }else if(g.id===0&&s.stage==='storm'){
 heading='Reto · '+labels[s.danger];title=hazards[s.danger][1]
 detail='Proteger da 3 puntos con '+labels[s.danger].toLowerCase()+' o 1 sin ello. Si salen dos balsas, nadie puntúa.'
 status='Votos · '+s.plans.filter(v=>v!==-1).length+' / '+g.names.length+' · En empate decide '+(p<0?'cada capitán':g.names[cap(s,k)])
 }else if(g.id===0&&s.stage==='report'){
 heading='Parte de supervivencia';title=s.last;status='Rescate acumulado · '+s.teams.map(t=>t.name+' '+t.rescue).join(' / ')
 }else if(g.id===18&&s.stage==='design'){
 heading='Reforma exprés';title='¡Una sala de regalo!'
 detail='Cada lujo de la misma familia suma 2 de valor extra, incluso si ya lo tienes.'
 status=ready
 }else if(g.id===18&&s.stage==='tour'){
 const t=s.teams[s.host]
 heading='Puertas abiertas · '+(s.host+1)+' / '+s.n;title=t.name+' · '+studios[t.studio][1]
 const star=t.bag[t.feature]
 detail=star?'★ '+star.name+' · ¿Por qué es imprescindible?':t.bag.map(l=>l.name).join(' · ')||'Espacio para bailar'
 status='«'+studios[t.studio][2]+'» 👏 '+(s.applause??s.claps.filter(Boolean).length)
 }else if(s.stage==='vote'){
 heading='Votación privada';title='¿En qué otro piso vivirías?';status=ready;detail='Cada voto suma 5. Desempata el valor.'
 }else if(s.stage==='sell'){
 heading='Oleada '+(s.market+1)+' / 3';title='Abre un local';detail=labels[s.weather]+' vale el triple';status=ready
 }else if(g.id===15){title='Los billetes de vuelta';status='Cada deseo cumplido aporta 4 puntos'}
 else if(g.id===9){title='Cierre de caja';status='Ingresos de las tres oleadas'}
 else if(g.id===12){
  title='Premio del público'
  detail='Sellos · '+labels.map((name,f)=>name+' '+s.stamps[f]).join(' / ')
  status='Cada pieza líder suma 3 puntos'
 }
 else if(g.id===21){title='Plantillas definitivas';status='Cada pareja distinta suma 3 puntos'}
 else if(g.id===6){title='Último bis';status='Valor doble en '+labels[s.weather]}
 else if(g.id===18){title='¡Se firma el contrato!';status='5 puntos por voto + valor del piso ÷ 100'}
 const count=s.teams.length
 const tour=g.id===18&&s.stage==='tour'
 const emblem=g.id===0&&['storm','report'].includes(s.stage)?hazards[s.danger][0]:packs[g.id][0]
 const counts=s.emotes||reactions.map((_,i)=>s.reacts?.filter(x=>x===i).length)
 const cheers=s.reacts?'<div class="sa-cheers">'+counts.map((n,i)=>n?'<span id="sa-emote-'+i+'-'+n+'">'+reactions[i][0]+' '+n+'</span>':'').join('')+'</div>':''
 const duration=({reveal:s.reacts?4:3,storm:10,report:4,design:11,tour:5,end:g.id===15?8:5})[s.stage]
 return `<div class="sa" style="--atlas:url(/visuales/lotes/${g.id}.webp)" data-phase="${s.stage}">
 <section class="sa-lot${bid&&left<=3?' sa-closing':''}">
 <div class="sa-scene">${backdrop(g.id,l,s)}${tour?flat(s.teams[s.host],s.host):''}<div class="sa-icon ${l?'sa-medallion':''}" aria-hidden="true">${tour?'':l?sprite(l):emblem}</div>
 ${bid?'<div class="sa-count"><span>'+(s.open?'Turno':'Sobres')+'</span><b>'+left+' s</b></div>':''}
 ${g.id===0&&s.stage==='report'?crossing(s):''}
 ${bids(g)}
 ${bid&&s.nextFamily>=0?'<span class="sa-next">Después · '+labels[s.nextFamily]+'</span>':''}
 ${s.reacts?'<div class="sa-sparks" aria-hidden="true">'+range(12).map(i=>'<i style="--ray:'+i*30+'deg"></i>').join('')+'</div>'+cheers:''}
 ${reveal&&s.winner>=0?'<div class="sa-sold">¡Adjudicado!</div>':''}</div>
 <div class="sa-copy"><small>${heading}</small><h2>${title}</h2><div class="sa-detail">${detail}</div>${bid?'<div class="sa-tip">'+lotHint(g,l)+'</div>':''}${bar?'<div class="sa-bar">'+bar+'</div>':''}<strong class="sa-status">${status}</strong></div>
 <div class="sa-time ${left<=2?'sa-urgent':''}" style="width:${Math.min(100,Math.max(0,s.end-g.t)*100/(duration||(bid?s.open?6:9:s.stage==='end'?5:s.stage==='sell'&&s.market?9:12)))}%"></div></section>
 ${p>=0?paddle(g,p):''}
 <div class="sa-teams" style="--cols:${count<=4?count:Math.ceil(count/2)}">${s.teams.map((t,i)=>collection(g,t,i,k)).join('')}</div>
 <div class="sa-rules">${packs[g.id][1]}${bid&&s.last?' <b>'+s.last+'</b>':''}</div></div>`
}
if(typeof module!=='undefined'&&module.exports){require('./oro.js');require('./oro-vista.js')}
globalThis.subastas={}
for(const [key,fn] of Object.entries({init,act,tick,view,bot,publicState})){
 globalThis.subastas[key]=(g,...args)=>g.id===56?globalThis.oro[key](g,...args):fn(g,...args)
}
})()

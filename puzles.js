/* Una partida se resuelve en el servidor. La pantalla y cada mando reciben
   únicamente sus fichas. Ninguna decisión de puntuación se toma en view(). */
;(() => {
'use strict'
const range=n=>Array.from({length:n},(_,i)=>i)
const int=n=>Math.floor(Math.random()*n)
const pick=a=>a[int(a.length)]
function shuffle(list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const ids=g=>range(g.names.length)
const team=(g,points=1)=>ids(g).forEach(i=>g.scores[i]+=points)
const abc='ABCDEFGHIJKL'
const colors=['#68edc4','#ffcb79','#95c7ff','#f589b6','#c3abff','#fb9480','#eef79c','#7bd6e9']
const pad=(...x)=>'<div class="pad pzpad">'+x.join('')+'</div>'
const text=(x,y,str,size=24,color='#fff',weight=750)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'" font-weight="'+weight+'">'+str+'</text>'
const box=(x,y,w,h,fill='#142b44',r=14)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
const line=(x,y,a,b,c='#eee',w=3)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const svg=(content,h=250)=>'<svg class="pzboard" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 '+h+'">'+content+'</svg>'
const title=x=>'<div class="pzquestion">'+x+'</div>'
const note=x=>'<div class="pzsub">'+x+'</div>'
const panel=x=>'<div class="pzcards">'+x+'</div>'
const ticket=(name,body)=>'<div class="pzticket"><b>'+name+'</b> '+body+'</div>'
const button=(s,a,v,label,sel=false)=>'<button data-a="'+a+s.seq+'" data-v="'+v+'" class="'+(sel?'pzhigh':'')+'"'+(['pick','extra','boost','bet','signal','story'].includes(a)?' aria-pressed="'+sel+'"':'')+'>'+label+'</button>'
const gameData={
 2:['Estación Central','#ffca73',5,30],4:['Puerta de embarque','#77defb',6,32],7:['Mercado de abastos','#ffc078',6,8],
 10:['Archipiélago','#56ebca',3,53],13:['La cinta del tiempo','#e9a1f2',8,23],16:['Mesa reservada','#edb988',4,28],
 19:['Cámara de antigüedades','#fcd484',3,180],22:['Galería digital','#b5ff84',7,18],24:['Observatorio','#84dffa',5,36],
 26:['Estudio de doblaje','#ffd863',4,37],28:['Noche de karaoke','#fea1bf',0,22],30:['Muelle de carga','#8aecb2',5,41]
}
function init(g){
 const [, ,rounds,seconds]=gameData[g.id]
 g.s={r:0,rounds:rounds||g.names.length,seq:0,powers:ids(g).map(()=>true),total:0,secretDeck:shuffle(range(({4:12,13:21,16:7,22:10,26:6,28:14})[g.id]||1))}
 g.limit=g.id===19?180:g.s.rounds*(seconds+({2:10,7:17,16:42,26:36}[g.id]||0)+8)+3
 g.done=false
 newRound(g)
}
function phase(g,label,duration){
 const s=g.s
 s.phase=label;s.seq++;s.start=g.t;s.until=g.t+duration;s.duration=duration
 s.ready=ids(g).map(()=>false);s.reports=ids(g).map(()=>null)
 s.pr.forEach(q=>{q.pick=-1;q.extra=-1;q.power=false;q.autoAt=g.t+1.6+Math.random()*2.2})
}
function newRound(g){
 const s=g.s
 s.r++;s.d={};s.hidden={previous:g.scores.slice()};s.pr=ids(g).map(()=>({}));s.result=''
 phase(g,'play',gameData[g.id][3])
 modules[g.id].setup(g)
}
function end(g,msg){
 const s=g.s
 s.pr.forEach((q,i)=>q.earned=g.scores[i]-s.hidden.previous[i]);s.seq++;s.result=msg;s.phase='result';s.start=g.t;s.duration=5;s.until=g.t+s.duration
}
function publicState(g,p){
 const {pr,hidden,secretDeck,powers,...visible}=g.s
 const mine=p>=0&&pr[p]?{...pr[p],available:powers[p]}:null
 if(mine)delete mine.autoAt
 return {...visible,pr:mine?{[p]:mine}:{}}
}
function act(g,p,a,v){
 const s=g.s
 if(g.done||s.phase==='result'||!Number.isInteger(p)||p<0||p>=g.names.length||(s.ready[p]&&!(g.id===22&&a==='bet'+s.seq))||g.t>=s.until||typeof a!=='string')return
 const q=s.pr[p],n=Number(v),m=modules[g.id]
 if(!Number.isInteger(n)||n<0||n>99)return
 if(g.id===24&&a==='ok'+s.seq&&complete(q))s.d.arrows[p]=q.wind
 if(a==='pick'+s.seq&&q.options&&n<q.options.length&&q.options[n]!=null){
   q.pick=n
   if(g.id===22){q.value=pixelValue(g);s.ready[p]=true}
 }else if(a==='extra'+s.seq&&q.more&&n<q.more.length)q.extra=n
 else if(a==='ok'+s.seq&&complete(q))s.ready[p]=true
 else if(m.action)m.action(g,p,a,n)
}
function complete(q){return (q.options?q.pick>=0:q.special===true)&&(!q.more||q.extra>=0)}
function tick(g){
 const s=g.s
 if(g.done)return
 if(s.phase==='result'){
   if(g.t>=s.until){if(s.r===s.rounds)g.done=true;else newRound(g)}
   return
 }
 const m=modules[g.id]
 if(m.update)m.update(g)
 if(g.t>=s.until||s.ready.every(Boolean)){
   s.pr.forEach((q,i)=>{if(!s.ready[i]&&!complete(q)){q.pick=-1;q.extra=-1}})
   m.resolve(g)
 }
}
function bot(g,p){
 const s=g.s,m=modules[g.id],q=s.pr[p]
 if(g.done||s.phase==='result'||!q||s.ready[p])return
 if(q.clue&&[2,10,19].includes(g.id))s.reports[p]=q.clue
 if(g.id===24)s.d.arrows[p]=q.wind
 if(g.t<q.autoAt)return
 if(m.robot)m.robot(g,p)
 else{
   if(q.options)q.pick=pick(range(q.options.length).filter(x=>q.options[x]!=null))
   if(q.more)q.extra=int(q.more.length)
 }
 if(complete(q))s.ready[p]=true
}
function view(g,p){
 const s=g.s,m=modules[g.id],remote=p>=0,q=remote?s.pr[p]:null,over=s.phase==='result'
 const [name,accent]=gameData[g.id],left=Math.max(0,Math.ceil(s.until-g.t))
 const phaseName={retry:'Reintento',study:'Memoriza',guess:'Elige',vote:'Votación',result:'Resultado'}[s.phase]||'Ronda'
 const clock=over?'Resultado':left+' s'
 let html='<div class="pz'+(remote?' pzremote':'')+'" data-phase="'+s.phase+'" style="--pza:'+accent+'"><div class="pzhead"><span>'+name+'</span><span>'+(over?'Ronda':phaseName)+' '+s.r+' / '+s.rounds+'</span><span class="'+(!over&&left<=5?'pzurgent':'')+'">'+clock+'</span></div>'
 // En el dial la barra interpola entre segundos. La sala puede omitir mensajes idénticos.
 const remaining=g.id===28?left:s.until-g.t
 html+='<div class="pzbar"><i style="width:'+Math.max(0,Math.min(100,remaining/s.duration*100)).toFixed(1)+'%"></i></div>'
 html+='<div class="pzscene">'+m.board(g,p)+'</div>'
 if(over){
   if(m.counting?.(g))return html+'</div>'
   const score=q?note('Esta ronda +'+(q.earned||0)+' · Total '+g.scores[p]+' pts'):panel(g.scores.map((n,i)=>ticket(g.names[i],n+' pts')).join(''))
   return html+'<div class="pzresult" role="status">'+s.result+'</div>'+score+'</div>'
 }
 const reports=s.reports.some(Boolean)?panel(s.reports.map((v,i)=>v?ticket(g.names[i],v):'').join('')):''
 if(q){
   html+='<div class="pzhand">'
   if(q.clue)html+='<div class="pzclue">'+q.clue+'</div>'
   if(s.ready[p]){
     html+='<div class="pzlocked" role="status">✓ Respuesta cerrada'+(g.id!==4&&q.pick>=0&&q.options?' · '+q.options[q.pick]:'')+(g.id!==4&&q.extra>=0&&q.more?' · '+q.more[q.extra]:'')+'</div>'
     if(m.wait)html+=m.wait(g,p)
   }
   else{
     if(m.hand)html+=m.hand(g,p)
     const choices=(action,list,selected,label)=>{
       const keys=list.map((x,i)=>x==null?'':button(s,action,i,x,i===selected)).filter(Boolean)
       return (label?note(label):'')+'<div role="group" aria-label="'+(label||'Respuesta')+'" class="pad pzpad pz'+action+'" data-count="'+keys.length+'">'+keys.join('')+'</div>'
     }
     if(q.options&&![10,24].includes(g.id)){
       const ballot=g.id===26&&s.phase==='vote'
       html+=choices('pick',ballot?q.options.map((x,i)=>x&&abc[i]):q.options,q.pick,q.label||'')
     }
     if(q.more)html+=choices('extra',q.more,q.extra,q.prompt)
     if((q.options||q.special)&&g.id!==22){
       const missing=g.id===10?'Toca una cala':g.id===24?'Toca el barrio de llegada':g.id===4?(q.pick<0?'Vota sí o no':'Elige cuántos dirán sí'):q.options&&q.pick<0?'Elige una opción':'Completa la segunda elección'
       const label=complete(q)?confirmation(g.id,s,q,p):missing
       html+='<div class="pad pzpad pzconfirm">'+(complete(q)?button(s,'ok',0,label,true):'<button disabled>'+missing+'</button>')+'</div>'
     }
   }
   html+='</div>'
 }
 html+=reports
 if(s.phase!=='study'){
   const closing=q&&!s.ready[p]&&left<=5&&q.options&&complete(q)
   html+='<div class="pzstatus">'+(closing?'Al terminar el tiempo cuenta tu selección':s.ready.filter(Boolean).length+' de '+g.names.length+' respuestas')+'</div>'
 }
 return html+'</div>'
}
function confirmation(id,s,q,p){
 const pick=q.options?.[q.pick]
 switch(id){
  case 2:return 'Confirmar andén '+pick
  case 4:return 'Cerrar'+(q.power?' ×2':'')+' · '+q.extra+' sí ajenos'
  case 7:return 'Confirmar puesto '+pick
  case 10:return 'Acampar en '+pick
  case 13:return 'Confirmar '+pick+(q.power?' ×2':'')
  case 16:return s.phase==='vote'?'Votar a '+pick:'Enviar pedido y coartada'
  case 19:return 'Bloquear mis ruedas'
  case 24:return 'Prever lluvia en '+pick
  case 26:return s.phase==='vote'?'Votar frase '+abc[q.pick]:'Grabar mi frase'
  case 28:return (s.d.lead===p?'Mi nota':'Mi apuesta')+' · '+pick+' / 10 ✓'
  case 30:return 'Cargar en '+placements[s.d.shapes[p]][q.pick].map(i=>i+1).join(' + ')
  default:return 'Confirmar ✓'
 }
}
const modules={}
// Los mapas se dividen en áreas táctiles grandes. Sus botones comparten
// la misma acción que el teclado de texto y solo aparecen en el mando.
function pzMap(s,p,scene,height,side=2,primary=true){
 const mine=s.pr[p]
 if(!mine?.options||s.ready[p]||s.phase==='result')return svg(scene,height)
 return '<div class="pzmap '+(primary?'pzpick':'')+'" style="position:relative">'+svg(scene,height)+
  '<div style="position:absolute;inset:0;display:grid;grid-template:repeat('+side+',1fr)/repeat('+side+',1fr)">'+
  mine.options.map((label,i)=>'<button data-a="pick'+s.seq+'" data-v="'+i+'" class="pzspot" aria-label="Elegir '+label+'" aria-pressed="'+(mine.pick===i)+'" style="border:0;min-height:0;padding:0;background:transparent!important;box-shadow:'+(mine.pick===i?'inset 0 0 0 3px #fff':'none')+'"></button>').join('')+'</div></div>'
}
const travelLight=(id,top,bottom)=>'<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+bottom+'"/></linearGradient></defs>'
// Andenes. Cada señuelo incumple exactamente una de las pistas.
modules[2]={
 setup({s}){
  const {d,hidden,pr,r}=s
  const [symbol,other,third]=shuffle(['Sol','Luna','Rayo','Flor','Nube','Tren'])
  const [stop,detour,extra]=shuffle(['Puerto','Faro','Centro','Museo','Río','Jardín'])
  // Mezclar las tres horas compatibles para que el orden no delate la solución.
  const h=19+int(5),start=int(5)*5,clock=n=>h+':'+String(start+n*10).padStart(2,'0')
  const times=range(4).map(clock),early=int(2),exact=r>=3&&int(2)
  const wrong=times.splice(exact?int(4):early?3:0,1)[0],valid=shuffle(times)
  const before=early?'antes de':'después de',bell=clock(early?2.5:.5)
  const excludeSymbol=r===3||r===5,excludeStop=r===2||r>=4
  const rows=shuffle([
   [valid[0],symbol,stop,-1],
   [wrong,excludeSymbol?third:symbol,excludeStop?extra:stop,0],
   [valid[1],other,excludeStop?pick([extra,stop]):stop,1],
   [valid[2],excludeSymbol?pick([third,symbol]):symbol,detour,2]
  ])
  d.rows=rows.map(row=>row.slice(0,3))
  hidden.fails=rows.map(row=>row[3])
  hidden.answer=hidden.fails.indexOf(-1)
  // Los grupos grandes se reparten también la referencia de cada mensaje.
  const clues=shuffle([
   exact?['No sale a las '+wrong,'Evita el tren con retraso','Retraso · '+wrong]:
    ['Sale '+before+' las '+bell,'Sale '+before+' la campana','Campana · '+bell],
   excludeSymbol?['El vagón no es '+other,'Evita el vagón del sello','Sello · '+other]:
    ['Vagón · '+symbol,'Vagón igual al sello','Sello · '+symbol],
   excludeStop?['No para en '+detour,'Evita la parada cerrada','Cierre · '+detour]:
    ['Para en '+stop,'Parada igual a la postal','Postal · '+stop]
  ])
  const hints=shuffle(clues.flatMap((c,i)=>i<pr.length-3?c.slice(1):[c[0]]))
  pr.forEach((q,i)=>{
   q.clue=hints.filter((_,k)=>k%pr.length===i).join(' · ')
   q.options=['A','B','C','D']
  })
 },
 hand({s},p){
  return '<div class="railSignal">'+note('Señalar al grupo · no vota')+pad(...range(4).map(i=>button(s,'signal',i,'⚑ '+abc[i],s.d.flags?.[p]===i)))+'</div>'+note('Tu voto privado')
 },
 action({s},p,a,n){
  if(a!=='signal'+s.seq||n>3)return
  s.d.flags??=s.pr.map(()=>-1)
  s.d.flags[p]=s.d.flags[p]===n?-1:n
 },
 board({s,t},p){
  const {d,r}=s,over=s.phase==='result',picked=s.pr[p]?.pick,urgent=s.until-t<=5
  const group=(x,y,art)=>'<g transform="translate('+x+' '+y+')">'+art+'</g>'
  const path=(shape,fill,stroke='none',w=2)=>'<path d="'+shape+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
  const brass='#ffd58a',ink='#17172c',mint='#84fadd',red='#ff866f'
  const sky=['#ff9b63','#f67876','#bb82cd','#5ba8c9','#4977b2'][r-1]
  const defs=travelLight('railSky','#17204a',sky)+travelLight('railGold','#fff2bc','#f09945')+
   travelLight('railTile','#3b3f58','#212233')+travelLight('railGlass','#a8f3ec','#3c8bb7')+
   '<defs><radialGradient id="railGlow"><stop stop-color="#fff3a7"/><stop offset="1" stop-color="#ffae49" stop-opacity="0"/></radialGradient></defs>'
  const glow=(x,y,a)=>circle(x,y,a,'url(#railGlow)')
  const shine=art=>'<g class="pzshimmer">'+art+'</g>'
  const city=box(0,0,640,86,'url(#railSky)',0)+circle(419,32,18,'#fff2ca')+
   shine(range(25).map(i=>circle(i*27,(i*17)%41,1.3,'#fffae7')).join(''))+
   '<g class="pzdrift">'+path('M120 32q19-16 32-6q15-24 47 0l44 6M370 38q28-14 40-6l52 6','#fff4eb44')+'</g>'+
   range(29).map(i=>group(i*23,33+i*31%23,box(0,0,23,48,'#323258',1)+box(5,-5,9,6,'#323258',0)+
    box(4,4,4,6,i%2?brass:'#8f83ae',0)+box(12,4,4,6,'#ffbd73',0))).join('')
  const train='<g class="pzrail">'+group(0,45,
   [0,104].map(x=>group(x,0,box(0,0,102,29,'#ffe3b0',5)+box(0,18,102,9,'#b93839',2)+
    range(6).map(i=>box(i*16+4,4,13,11,i===4?'#a95b48':'url(#railGlass)',2)).join(''))).join('')+
   path('M208 1H283Q300 1 320 19L323 28H208Z','#ffe3b0')+
   path('M208 18H319L323 28H208Z','#ba3438')+path('M265 4H286L304 15H265Z',ink)+
   box(217,4,36,11,'url(#railGlass)',2)+circle(317,22,4,'#ffffbf')+glow(318,21,32))+'</g>'
  const roof=range(6).map(i=>group(i*108-4,0,
   path('M0 80V0H108V80M0 48Q54 -25 108 48','none',ink,7)+
   path('M6 48Q54 -14 102 48M54 0V13M20 0L34 16M88 0L74 16','none','#ac826b',2)+
   line(0,10,0,33,ink,3)+glow(0,34,21)+box(-5,29,10,12,'#fff3b1',4)+box(-7,26,14,4,ink,2))).join('')
  const hand=(angle,size,w,c)=>'<g transform="rotate('+angle+')">'+line(0,0,0,-size,c,w)+'</g>'
  const watch=group(320,40,circle(0,0,40,ink)+circle(0,0,35,'url(#railGold)')+circle(0,0,31,ink)+
   range(12).map(i=>'<g transform="rotate('+i*30+')">'+line(0,-26,0,i%3?-24:-20,brass,2)+'</g>').join('')+
   hand(-45,16,4,brass)+hand(62,21,3,brass)+hand(Math.floor(t)*6,25,2,red)+circle(0,0,4,brass))
  const lamp=over?(d.won?mint:red):urgent||d.retry?red:mint
  const signal=group(220,0,box(-14,17,28,58,ink,10)+circle(0,32,9,lamp===red?red:'#4d3039')+
   circle(0,56,9,lamp===mint?mint:'#1e4046')+shine(glow(0,lamp===mint?56:32,19)))
  const bag=group(531,28,path('M14 4V-5Q14 -9 19 -9H31Q36 -9 36 -5V4','none',ink,6)+
   box(-3,-3,58,44,ink,8)+box(0,0,52,38,'url(#railGold)',6)+
   [8,37].map(x=>box(x,0,6,38,'#9b482b',1)+box(x-1,12,8,7,'#fff2ad',1)).join('')+
   path('M26 7L35 17L26 27L17 17Z',d.won?'#14785e':'#983832')+
   (d.won?path('M22 17l3 3 6-7','none','#fff',3):text(26,22,'?',14,'white'))+
   (d.won?shine([-20,67,81,-36].map((x,i)=>group(x,i*13%36,path('M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',brass))).join('')):''))
  const badge=name=>{
   const design={
    Sol:()=>circle(0,0,9,brass)+range(8).map(i=>'<g transform="rotate('+45*i+')">'+line(0,-12,0,-15,brass,3)+'</g>').join(''),
    Luna:()=>path('M4 -15A15 15 0 1 0 14 8Q-6 10 4 -15',brass)+circle(9,-6,3,'#fff'),
    Rayo:()=>path('M2 -16L-13 3H-3L-6 16L13 -5H4L9 -16Z',brass),
    Flor:()=>range(5).map(i=>'<g transform="rotate('+72*i+')">'+circle(0,-9,6,'#ff95bd')+'</g>').join('')+circle(0,0,6,brass),
    Nube:()=>path('M-10 9A7 7 0 0 1 -11 -5A10 10 0 0 1 8 -6A8 8 0 1 1 10 9Z','#d4e9ff'),
    Tren:()=>box(-12,-14,24,24,brass,5)+box(-9,-9,18,8,ink,2)+circle(-6,5,2,ink)+circle(6,5,2,ink)+path('M-6 10L-12 15M6 10L12 15','none',brass,3),
    Puerto:()=>circle(0,-10,5,mint)+circle(0,-10,2,ink)+path('M0 -6V13M-13 3Q0 24 13 3M-7 -2H7','none',mint,4),
    Faro:()=>path('M-8 12H8L5 -6H-5ZM-8 -9H8L0 -16Z',mint)+box(-4,-6,8,5,brass,1)+line(-13,14,13,14,mint),
    Centro:()=>path('M-14 12V-4H-7V-14H4V-1H13V12Z',mint)+box(-4,-10,5,6,ink,1)+box(6,3,4,4,ink,0),
    Museo:()=>path('M-16 -5L0 -15L16 -5Z',mint)+[-10,0,10].map(x=>line(x,-1,x,9,mint,4)).join('')+line(-15,13,15,13,mint,4),
    Río:()=>[-8,0,8].map(y=>group(0,y,path('M-14 0Q-7 -6 0 0T14 0','none',mint,3))).join(''),
    Jardín:()=>path('M0 13Q-18 -14 -1 -16Q17 -14 0 13M0 14Q-15 13 -15 -3Q-7 -4 0 14Q8 -4 15 -3Q15 13 0 14',mint)
   }
   return design[name]()
  }
  const rows=d.rows.map((row,i)=>{
   const right=d.answer===i,chosen=!over&&picked===i,flags=!over&&d.flags?.filter(x=>x===i).length
   const fail=over?d.fails[i]:d.discard===i?d.reason:-1
   const color=right?mint:chosen?brass:fail>=0?red:'#8e98b5'
   return group(0,112+56*i,box(6,0,628,52,right?'#126051':chosen?'#78462f':'url(#railTile)',6)+
    box(10,4,59,44,right?mint:chosen?'#fff5cd':'url(#railGold)',5)+text(39,37,abc[i],32,ink)+
    [76,218,429].map(x=>line(x,5,x,47,'#141320',3)).join('')+
    row.map((v,j)=>{
     const x=[80,222,433][j],w=[134,203,177][j]
     return (fail===j?box(x,3,w,46,'#632433',5):'')+
      (j?group(x+23,26,badge(v)):'')+
      text([147,341,flags?527:540][j],36,v,flags&&j===2?26:30,j?'#fff6e2':'#ffe6a5')+
      (fail===j?line(x+6,37,x+w-6,17,red,4):'')
    }).join('')+
    (flags?box(587,3,45,46,brass,7)+text(609,35,'⚑'+flags,22,ink):right||chosen?path('M604 25l8 8 13-16','none',color,5):
     fail>=0?path('M611 19l14 14m0-14l-14 14','none',red,4):circle(618,26,4,color)))
  }).join('')
  const scene=defs+city+train+roof+signal+bag+box(0,72,640,266,'#100f1c',3)+
   box(0,72,640,4,'url(#railGold)',1)+watch+
   ['VÍA','SALIDA','VAGÓN','PARADA'].map((l,i)=>text([40,148,325,523][i],103,l,22,brass)).join('')+rows
  const heading=over?(d.won?'¡Maleta a bordo!':'El tren ha partido'):d.retry?'Última llamada · 1 punto':'¿En qué tren está la maleta?'
  const hint=over?'En rojo, el dato que descarta cada tren.':d.retry?
   'Descartad '+abc[d.discard]+' por '+['la hora','el vagón','la parada'][d.reason]+'. Volved a votar.':
   'Leed las pistas en voz alta. Acertad todos el andén para ganar 2 puntos.'
  return title(heading)+svg(scene,338)+note(p<0&&d.flags?.some(i=>i>=0)?'⚑ Propuestas de la mesa · todavía podéis cambiar de andén':hint)
 },
 resolve(g){
  const {s}=g,{d,hidden}=s,ok=s.pr.every(q=>q.pick===hidden.answer)
  if(!ok&&!d.retry){
   // La segunda oportunidad señala un dato incompatible, sin identificar a quien lo eligió.
   const errors=s.pr.map(q=>q.pick).filter(i=>i>=0&&i!==hidden.answer)
   d.discard=pick(errors.length?errors:range(4).filter(i=>i!==hidden.answer))
   d.reason=hidden.fails[d.discard]
   delete d.flags;d.retry=true;phase(g,'retry',10);return
  }
  d.answer=hidden.answer;d.fails=hidden.fails;d.won=ok
  if(ok)team(g,d.retry?1:2)
  end(g,(ok?'Maleta recuperada · +'+(d.retry?1:2):'Se nos escapó')+' · Andén '+abc[d.answer])
 },
 robot(g,p){g.s.pr[p].pick=g.s.hidden.answer}
}
// Ni de coña. Cada escala combina un tema distinto con una de dos barajas.
const polling=[
 ['¿Dormirías en un aeropuerto por ahorrar 80 €?','¿Volarías de pie dos horas por un euro?','¿Harías cinco escalas por una semana en el Caribe?'],
 ['¿Te irías de viaje sin saber el destino?','¿Dejarías que el grupo prepare tu maleta sin mirar dentro?','¿Aceptarías una vuelta al mundo si sales dentro de una hora?'],
 ['¿Llevarías el mismo peinado diez años por 500 €?','¿Te teñirías las cejas de azul para saltarte todas las colas?','¿Dejarías que te corte el pelo alguien de este grupo?'],
 ['¿Pasarías un mes sin música por un vuelo gratis?','¿Escucharías la misma canción ocho horas por 200 €?','¿Cambiarías tu móvil por un año de conciertos gratis?'],
 ['¿Cambiarías tu nombre por el de tu mascota?','¿Llevarías un loro que repite tus pensamientos por 1.000 € al día?','¿Aprenderías a hablar con las plantas si te pidieran favores?'],
 ['¿Cenarías pizza con piña una semana?','¿Pondrías kétchup en la paella para ganar una apuesta?','¿Cambiarías el café por caldo durante un invierno?'],
 ['¿Dejarías que el grupo elija tu próxima cita?','¿Publicarías tu última búsqueda a cambio de una cena?','¿Cederías tu foto de perfil al grupo durante un mes?'],
 ['¿Harías un viaje de 14 horas en autobús por un concierto?','¿Irías en pijama a una boda por un viaje a Japón?','¿Cruzarías el país para volver a probar tu postre favorito?'],
 ['¿Adoptarías un ganso si supiera bailar?','¿Compartirías piso con un robot que cuenta chistes cada hora?','¿Aceptarías volar si al aterrizar siempre caes en barro?'],
 ['¿Cantarías en el metro por entradas gratis?','¿Bailarías sin música en una plaza por un año de cine?','¿Contarías tu peor cita en directo en la radio?'],
 ['¿Aparecerías en un concurso de cocina sin practicar?','¿Dejarías que un dado elija todo lo que comes mañana?','¿Probarías un helado sin saber qué ha metido el grupo?'],
 ['¿Vivirías un año entero en una caravana?','¿Te mudarías a un faro sin internet por el doble de sueldo?','¿Vivirías bajo el mar si solo pudieras salir los domingos?']
]
const airFriends=[
 ['¿Cambiarías tu ventanilla por el asiento del medio para ir con el grupo?','¿Perderías un vuelo por esperar al amigo que siempre llega tarde?','¿Compartirías cama con quien ronca por ahorrar 60 € la noche?'],
 ['¿Dejarías que el grupo reserve las vacaciones con tu dinero y sin consultarte?','¿Harías un viaje sorpresa si solo te dejan llevar una mochila?','¿Volverías al camping de siempre si fuera la única forma de ir todos?'],
 ['¿Le dirías a un amigo que su nuevo corte de pelo le queda fatal?','¿Irías con todo el grupo en chándal a juego a una cena elegante?','¿Dejarías que te vistieran tus amigos para una primera cita?'],
 ['¿Le quitarías el control de la música al conductor en pleno viaje?','¿Cantarías a dúo en un karaoke si tu pareja elige la canción?','¿Irías a ver a un grupo que detestas por acompañar a tu mejor amigo?'],
 ['¿Te pondrías el mote del grupo en la camiseta de tu primer maratón?','¿Dejarías que el grupo elija el nombre de tu perro?','¿Aceptarías que te llamen por tu antiguo nick durante un año por 300 €?'],
 ['¿Pagarías a medias si tú pediste una ensalada y los demás marisco?','¿Cogerías la última croqueta sin preguntar por tercera vez?','¿Dirías que la tortilla está cruda si la ha hecho tu anfitrión?'],
 ['¿Silenciarías el chat del grupo un mes por 20 €?','¿Mandarías un audio de cinco minutos sabiendo que nadie te lo ha pedido?','¿Le dirías al grupo que has cancelado el plan para quedarte en el sofá?'],
 ['¿Te plantarías hoy en otra ciudad si un amigo te dice «te necesito»?','¿Harías cola seis horas para guardar sitio a todo el grupo?','¿Cambiarías tu entrada de pista por una de grada para ir todos juntos?'],
 ['¿Cuidarías un mes del gato de un amigo si te despierta a las cinco?','¿Dejarías las llaves de casa al grupo para que te redecore el salón?','¿Cambiarías de vida una semana con alguien del grupo elegido al azar?'],
 ['¿Darías un discurso improvisado en la boda de un amigo?','¿Te levantarías a bailar si solo hay un amigo en la pista?','¿Organizarías una fiesta sorpresa para alguien que odia las sorpresas?'],
 ['¿Fingirías que te encanta la cena si tu amigo lleva cocinando seis horas?','¿Dejarías que tus amigos pidan por ti en un restaurante caro?','¿Confesarías que el postre casero que has llevado es del súper?'],
 ['¿Vivirías con todo este grupo un año a cambio de alquiler gratis?','¿Le prestarías tu sofá un mes al amigo que más fiesta monta?','¿Te mudarías al mismo edificio que tus amigos si no pudieras cerrar con llave?']
]
// Seis escalas, del atardecer al amanecer. La escena estática se reutiliza entre ticks.
function airportBackdrop(i){
 const [top,horizon,ridge,accent]=[
  ['#44358b','#ffac6e','#a45373','#ec4f43'],['#1267ab','#ffdc99','#357e94','#057b8d'],
  ['#443877','#fc9853','#9d4f4a','#b54531'],['#15184e','#e779a8','#453b83','#7342ae'],
  ['#081740','#387a9b','#25517a','#077f85'],['#347ac2','#ffc8ae','#756799','#d5425e']
 ][i]
 const night=i===3||i===4
 const mountains='<path fill="'+ridge+'" d="M0 94L90 112L190 63L239 89L309 67L434 119L529 59L581 86L640 56V157H0Z"/>'
 const palm=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')" fill="#1e3552"><path d="M0 0Q-3 32 12 68H3Q-6 34-2 0M0 0Q-31 -26-44 10Q-21-5 0 0Q-37-4-27 31Q-18 7 0 0Q6-19 41 2Q20-23 0 0Q19-43-15-30Q0-17 0 0Q20 9 23 32Q28-1 0 0"/></g>'
 const vistas=[
  mountains+'<path d="M0 140Q90 62 180 106T347 100T510 114T640 89V150H0Z" fill="#58446d"/>'+
   '<path d="M0 152Q56 90 114 121Q156 80 239 138L640 119V158H0" fill="#31305b"/>'+
   range(4).map(j=>'<path transform="translate('+(202+j*48)+' '+(34+j%2*13)+')" d="M-11-3Q-3-4 0 2Q5-5 12-4" stroke="#433960" fill="none" stroke-width="2"/>').join(''),
  '<path fill="#447d91" d="M0 111Q35 55 113 105T231 112L239 136H0M461 124Q521 100 549 111Q618 66 640 86V130Z"/>'+
   box(0,120,640,35,'#3692ac',0)+range(17).map(j=>line(j*41,123+j%5*5,12+j*41,123+j%5*5,'#b7eeea',2)).join('')+palm(24,68,1.3)+palm(615,61,1.6)+palm(576,98,.85),
  '<path d="M0 132L140 79L308 123L409 61L561 134Z" fill="#be7356"/><path d="M409 61L450 134H561Z" fill="#854658"/>'+
   '<path d="M464 142L561 47L659 142Z" fill="#faaf61"/><path d="M561 47L584 142H659Z" fill="#884849"/>'+
   '<path d="M0 106Q136 153 276 120T640 136V156H0Z" fill="#b94d42"/>'+palm(45,99,.9),
  '<path d="M0 143V77H36V112H124V58H175V78H246V97H453V90H561V76H615V58H640V150Z" fill="#473672"/>'+
   '<path d="M487 140V76H498V59H504V42H509V18H512V42H517V59H524V76H535V140Z" fill="#27235a"/>'+
   range(9).map(j=>box(501,j*7+61,19,3,j%2?'#ee88ae':'#9edef6',1)).join('')+
   box(560,41,21,89,'#382360',1)+box(564,45,3,69,'#7bdefa',1)+box(571,45,3,69,'#7bdefa',1),
  '<path d="M-40 10C164 160 204 -53 383 73S552 42 690 86V-50H-40" fill="url(#airAurora)" class="pzdrift"/>'+mountains+
   '<path d="M129 93L190 63L239 89L194 78L179 87L175 82ZM479 91L529 59L581 86L539 73L522 81L519 75Z" fill="#a2e3ed"/>',
  mountains+'<path d="M0 131Q54 71 280 124T640 93V158H0" fill="#494773"/>'+
   [1,.62,.44].map((k,j)=>'<g transform="translate('+[533,598,198][j]+' '+[49,74,45][j]+') scale('+k+')"><g class="pzdrift"><path fill="#b43a5a" d="M-7 24Q-43 -17 0-22Q43-17 7 24Z"/><path fill="#ffb053" d="M-4 24Q-20-19 0-22Q20-19 4 24Z"/>'+box(-6,27,12,8,'#492743',1)+'</g></g>').join('')
 ]
 return travelLight('airSky',top,horizon)+travelLight('airAurora','#1bedb400','#5afdc2')+
  travelLight('airBody','#fff','#adc8db')+travelLight('airTarmac','#344363','#111e39')+
  '<defs><radialGradient id="airHalo"><stop stop-color="#fff6c1"/><stop offset="1" stop-color="#ffce8600"/></radialGradient>'+
  '<pattern id="airWindows" width="15" height="9" patternUnits="userSpaceOnUse">'+box(0,0,10,5,'#ffecaa',1)+'</pattern></defs>'+
  box(0,0,640,156,'url(#airSky)',0)+circle(436,73,125,'url(#airHalo)')+circle(436,73,night?23:46,night?'#ddfbff':'#fff6bb')+
  (night?'<g class="pzshimmer">'+range(27).map(j=>circle(j*83%640,j*13%65+2,j%2+0.6,'#efffff')).join('')+'</g>':'')+
  '<path class="pzdrift" fill="#fff5ed" opacity=".42" d="M-66 53q24-18 66-15q34-37 75 4q28-6 69 11zM335 68q19-12 48-10q34-25 83 0q20-6 54 10zM175 31q42-27 76-5l48 5z"/>'+
  vistas[i]+
  '<path fill="#1a284b" d="M0 156V134H21V124H83V132H139V121H182V134H212V145H450V139H489V127L630 113V134H640V156Z"/>'+
  box(493,129,130,13,'url(#airWindows)',0)+box(25,126,56,8,'url(#airWindows)',0)+box(143,125,35,16,'url(#airWindows)',0)+
  '<path d="M84 146V79L70 56H122L108 79V146Z" fill="#182344"/><path d="M90 146V81H102V146ZM78 60H114L108 72H84Z" fill="#537495"/>'+
  box(67,50,58,8,'#213055',2)+box(77,59,38,10,'#98e6ef',1)+box(82,42,27,9,'#35486c',2)+
  line(96,44,96,19,'#162345')+line(86,57,88,69,'#162345')+line(106,57,104,69,'#162345')+
  '<g class="pzshimmer">'+circle(96,19,11,'#ff5e5577')+circle(96,19,4,'#ff6861')+'</g>'+
  box(0,146,640,49,'url(#airTarmac)',0)+line(0,150,640,150,'#8392a9',2)+
  '<path d="M0 177H640" stroke="#7d95ae" stroke-width="5" stroke-dasharray="33 19"/>'+
  '<g class="pzshimmer">'+range(16).map(j=>circle(j*41+12,149,5,'#ffbb4a40')+circle(j*41+12,149,2.4,'#ffe792')).join('')+'</g>'+
  '<g fill="'+accent+'">'
}
const airRoutes=range(6).map(airportBackdrop)
const airJet= `<style>
@media(prefers-reduced-motion:no-preference){
 @keyframes airTakeoff{0%{transform:translate(0,0)}42%{transform:translate(82px,-2px) rotate(-5deg)}100%{transform:translate(559px,-132px) rotate(-14deg)}}
 @keyframes airStamp{from{transform:translateY(12px);opacity:0}}
 @keyframes airMiss{25%,75%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
 body[data-game="4"] [data-phase="result"] .airJet{animation:airTakeoff 2.9s ease-in forwards}
 body[data-game="4"] [data-phase="result"] .airSeat{animation:airStamp .24s ease-out backwards}
 body[data-game="4"] .airMiss{animation:airMiss .27s ease-in-out}
 body[data-game="4"] .airHit{animation:airStamp .3s ease-out}
}
</style>
<g transform="translate(294 117)"><g class="airJet">
<path d="M-23 4L-74-29H-50L30 0" fill="#96a9be"/>
<path d="M-46 22V42H-29M89 25V42" stroke="#1b2743" stroke-width="5" fill="none"/>`+
 [-47,-31,90].map(x=>circle(x,42,8,'#111a31')+circle(x,42,4,'#98a8bb')).join('')+
 `<path fill="url(#airBody)" d="M-133-59H-109L-73-11H77Q99-11 110 3Q142 15 122 24Q105 31 71 31H-67L-122 5Z"/>
 <path d="M-133-59H-109L-65 0L-121 2ZM-111 10Q-50 24 126 13L130 19Q126 25 77 25H-78Z"/>
 <path d="M-122-47L-97-23L-117-25L-103-30Z" fill="#fff5c3"/>
 <path d="M-97 5L-144-11H-126L-74 5M82-6H95L109 4H86Z" fill="#21335a"/>
 <path d="M94-6L98 5" stroke="#cee5f4" stroke-width="2"/>`+
 range(14).map(j=>box(-70+j*10,-3,6,9,'#254263',3)+box(-69+j*10,-2,4,3,'#77cdda',1)).join('')+
 `<path d="M70 18V-4Q75-10 80-4V18Z" fill="none" stroke="#8ba7c0"/>
 <path d="M-24 13H29L-64 39H-104Z" fill="#7392ae"/>
 <path d="M-24 13H29L-78 32H-90Z" fill="#c7dce9"/>
 <path d="M-16 20H13V42H-16Q-32 31-16 20Z"/>
 <path d="M-16 24H11" stroke="#ffffff99" stroke-width="3"/>
 <ellipse cx="13" cy="31" rx="6" ry="11" fill="#193659" stroke="#d7eef6" stroke-width="3"/>
 <g class="pzshimmer">`+circle(-102,38,3,'#ff453d')+circle(18,-12,3,'#ff625e')+circle(121,11,5,'#fff5b4')+
 '</g></g></g></g>'
modules[4]={
 setup({s}){
  const friends=s.r%2===1
  s.d.topic=pick((friends?airFriends:polling)[s.secretDeck[s.r-1]])
  s.d.route=friends?'Entre amigos':'¿Te atreves?'
  s.pr.forEach(q=>{q.options=['No','Sí'];q.more=range(s.pr.length);q.label='1 · Tu voto secreto';q.prompt='2 · Sin contarte, ¿cuántos dirán sí?'})
 },
 update({s}){
  // Al bloquear el mando, el recibo compartido no debe repetir el voto en pantalla.
  s.pr.forEach((q,i)=>{
   if(s.ready[i]&&q.options){delete q.options;delete q.more}
  })
 },
 hand({s},p){
  const q=s.pr[p]
  return q.available?'<div class="pad pzpad airUpgrade">'+button(s,'boost',0,(q.power?'✓ Doble activo':'Doble · 1 uso')+' · Exacto +4 o nada',q.power)+'</div>':''
 },
 action({s},p,a){
  if(a==='boost'+s.seq&&s.powers[p])s.pr[p].power=!s.pr[p].power
 },
 counting({s,t}){return s.phase==='result'&&t-s.start<1.6&&!s.d.void},
 board(g,p){
  const {s,names,t}=g,{d}=s,q=s.pr[p],over=s.phase==='result',elapsed=t-s.start
  const suspense=this.counting(g)
  const forecast=!over&&q?.extra>=0&&!s.ready[p],reveal=over&&!suspense&&!d.void
  const total=reveal?d.count:forecast?names.length-1:names.length
  const lit=reveal?d.yes:forecast?q.extra:s.ready.filter(Boolean).length
  const label=reveal?'SÍ EN TOTAL':forecast?'TU CÁLCULO':'A BORDO'
  const color=reveal?'#70f7cb':forecast?'#ffcd79':'#98ddff'
  const step=Math.min(43,338/total)
  const seats=range(total).map(j=>{
   const x=445+step*(j-(total-1)/2),c=j<lit?color:reveal?'#ff998c':'#354a67'
   return '<g class="airSeat" style="animation-delay:'+j*.055+'s">'+box(x-step*.43,204,step*.86,33,c,5)+
    circle(x,214,5,'#142944')+box(x-8,221,16,10,'#142944',5)+'</g>'
  }).join('')
  const strip=suspense?text(320,230,'RECUENTO   ·   '+Math.ceil((1.6-elapsed)*1.875),26,'#ffdc95'):
   text(94,229,label,23,color)+text(216,230,lit+'/'+total,25)+seats
  let info=q&&s.ready[p]?'Solo se mostrará el recuento del grupo':q?.power?'Doble activo · Solo puntúa el acierto exacto':(q?'':'Vota en secreto y calcula los sí de los demás · ')+'Exacto +2 · A un voto +1'
  if(over)info=''
  if(reveal&&q){
   const hits=d.yes-q.pick
   const gap=Math.abs(hits-q.extra)
   const verdict=gap===0?'¡Exacto!':gap===1?'A un voto':'A '+gap+' votos'
   info=q.pick<0?note('Sin respuesta'):'<div class="airReceipt '+(q.earned?'airHit':'airMiss')+'">'+
    '<span>Tu cálculo<b>'+q.extra+'</b></span><strong>'+(q.power?'Doble · ':'')+verdict+'<br>+'+q.earned+' pts</strong>'+
    '<span>Sí de los demás<b>'+hits+'</b></span></div>'
  }
  const route='<div class="airRoute">✈ &nbsp; NC 0'+s.r+' &nbsp; · &nbsp; '+d.route+'</div>'
  const stats=reveal?'<div class="airStats"><b>'+d.yes+' SÍ</b><span>'+d.exact+' de '+total+' predicciones exactas</span><b>'+(total-d.yes)+' NO</b></div>':''
  return route+title(d.topic)+svg('<clipPath id="airFrame"><rect width="640" height="250" rx="14"/></clipPath><g clip-path="url(#airFrame)">'+
   airRoutes[s.r-1]+airJet+box(0,191,640,59,'#0e1a34',0)+strip+'</g>',250)+
   (suspense?'<div class="airCountdown">¿Cuántos se atreven?</div>':stats)+(reveal?info:info?note(info):'')
 },
 robot({s},p){
  const q=s.pr[p]
  q.pick=int(2)
  q.extra=range(s.pr.length-1).reduce(sum=>sum+int(2),0)
  q.power=s.powers[p]&&int(s.rounds-s.r+1)===0
 },
 resolve(g){
  const {s}=g,d=s.d,answers=s.pr.filter(q=>q.pick>=0)
  if(answers.length<3){
   d.void=true
   end(g,'Ronda anulada · Hacen falta tres respuestas para mostrar el total')
   return
  }
  const n=d.yes=answers.filter(q=>q.pick===1).length
  d.count=answers.length
  d.exact=0
  s.pr.forEach((q,i)=>{
   if(q.pick<0)return
   const gap=Math.abs(q.extra-(n-q.pick))
   if(!gap)d.exact++
   if(q.power)s.powers[i]=false
   g.scores[i]+=q.power?(gap?0:4):Math.max(0,2-gap)
  })
  const margin=Math.abs(n*2-d.count)
  end(g,margin===d.count?'¡Unanimidad!':!margin?'¡Empate total!':(n*2>d.count?'Gana el sí':'Gana el no')+' por '+margin+(margin===1?' voto':' votos'))
  s.duration=7.5;s.until=g.t+s.duration
 }
}
const wares=['Piña','Zanahoria','Seta','Maíz','Cerezas','Fresa','Aguacate','Limón','Sandía','Manzana','Uvas','Kiwi','Coco','Pera','Naranja','Melocotón','Arándanos','Mango','Brócoli','Ajo','Plátano','Tomate']
const marketColors=['#65e5b3','#ffc250','#7fcaff','#ff8aaa']
const marketPaint=[['#ff8971','#d21639'],['#dcff61','#529629'],['#fff36e','#f49913'],['#ffbd50','#ef5323'],['#ea99ff','#651a98'],['#fffad9','#d4a669'],['#85adff','#28387f'],['#bd8448','#603327']]
const marketDefs='<defs>'+marketPaint.map(([a,b],i)=>'<radialGradient id="produce'+i+'" cx=".29" cy=".2" r=".82"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>').join('')+'</defs>'
const produce=wares.map((name,i)=>{
 const paint=c=>typeof c==='number'?'url(#produce'+c+')':c
 const shape=(d,c,edge='none',w=1.5)=>'<path d="'+d+'" fill="'+paint(c)+'" stroke="'+edge+'" stroke-linecap="round" stroke-width="'+w+'"/>'
 const orb=(x,y,r,c)=>circle(x,y,r,paint(c))
 const leaf=shape('M0 -12Q-2 -26 18 -25Q14 -11 0 -12',1)+line(1,-13,11,-21,'#488637',1.6)
 const stem=line(0,-10,-3,-23,'#93502b',4)+leaf
 const shine=shape('M-13 0Q-12 -6 -7 -7','none','#fff9',3.3)
 const seeds=(n,r,c)=>range(n).map(j=>'<ellipse transform="rotate('+j*360/n+')" cy="'+r+'" rx="1.2" ry="2.4" fill="'+c+'"/>').join('')
 const crown=shape('M-10 -6L-20 -21L-7 -16L-6 -29L3 -19L14 -27L11 -14L22 -17L11 -5Z',1)
 const bunch=(c,n)=>range(n).map(j=>orb(...[[-11,-6],[2,-9],[13,-4],[-7,6],[7,7],[0,17],[1,0]][j],9,c)).join('')
 const art=[
  crown+box(-17,-10,34,36,paint(2),15)+shape('M-16 0L6 23M-7 -8L16 15M-16 15L6 -8M-5 24L16 2','none','#b55e23',2),
  '<g transform="rotate(32)">'+crown+shape('M-13 -6Q0 -14 13 -6Q12 11 0 29Q-11 13 -13 -6',3)+shape('M-10 0H-3M4 6H9M-6 13H0','none','#c55124',2)+'</g>',
  shape('M-7 0L-12 21Q0 28 12 21L6 0Z',5)+shape('M-24 6C-24 -30 24 -30 24 6Q0 13 -24 6',0)+orb(-11,-5,5,5)+orb(4,-13,4,5)+orb(12,1,6,5),
  box(-13,-22,26,45,paint(2),13)+range(12).map(j=>orb(-7+j%3*7,-14+Math.floor(j/3)*8,3.8,2)).join('')+shape('M0 25Q-20 23 -20 -6Q-6 -2 0 13Q7 -4 20 -10Q18 19 0 25',1),
  leaf+shape('M-13 11Q-9 -12 0 -20L13 9','none','#99c244',3)+orb(-11,11,12,0)+orb(11,7,12,0)+orb(-15,7,3,'#ffded8')+orb(8,3,3,'#ffded8'),
  shape('M0 26C-33 0 -22 -21 0 -16C22 -21 33 0 0 26',0)+range(4).map(j=>range(5-j).map(k=>orb((k-(4-j)/2)*7,j*7-5,1.5,'#ffeba0')).join('')).join('')+leaf+shape('M0 -14L-18 -21L-9 -11L-6 -5L0 -11L9 -6L6 -16Z',1),
  shape('M-12 -12C-7 -28 7 -28 12 -12L21 8C24 33 -24 33 -21 8Z',1,'#237347',4)+orb(0,8,14,'#f8f794')+orb(0,9,10,7),
  leaf+shape('M-23 13Q-26 -21 14 -16L22 -17L21 -8Q24 21 -14 18L-21 21Z',2)+shine,
  shape('M-26 6H26C22 34 -22 34 -26 6','#49963e')+shape('M-25 6L0 -22L25 6Q0 33 -25 6','#fff9b8')+shape('M-22 6L0 -19L22 6Q0 26 -22 6',0)+seeds(5,8,'#492137'),
  stem+shape('M0 -11C-31 -26 -24 31 0 22C24 31 31 -26 0 -11',0)+shine,
  leaf+bunch(4,7),
  orb(0,2,23,7)+orb(0,2,20,1)+'<g transform="translate(0 2)">'+seeds(14,12,'#42362b')+orb(0,0,8,'#fef5b2')+'</g>',
  orb(0,2,23,7)+orb(0,0,19,5)+orb(0,0,14,'#fffce4')+orb(3,3,11,'#ebc8aa'),
  stem+shape('M-9 -9Q0 -21 9 -9C12 0 24 3 19 16C14 31 -18 27 -20 14Q-21 5 -9 -9',1)+shine,
  leaf+orb(0,4,21,3)+shine+range(5).map(j=>orb(7+j*2,16-j*j*.8,1,'#ca4224')).join(''),
  leaf+orb(-6,4,17,3)+orb(6,4,17,0)+shape('M0 -10Q9 -2 3 15','none','#b93442',2)+shine,
  leaf+bunch(6,5)+orb(0,12,12,6)+shape('M-6 9L0 10L4 6L4 12L8 16L1 15L-3 19L-3 13Z','#1b285e'),
  leaf+shape('M-17 1C-5 -29 30 -22 19 7Q11 25 -15 22Q-27 21 -17 1',2)+shape('M-20 19Q3 16 19 -3Q18 27 -20 19','#ff633d')+shine,
  shape('M-9 24L-7 11L-20 -6H19L7 9L9 24Z',1)+range(7).map(j=>orb((j%4-1.5)*10+(j>3?5:0),j<4?-2:-12,10,j%2?1:'#5aab40')).join(''),
  shape('M-4 -21H4Q1 -7 15 -4Q34 16 4 22Q-29 24 -19 0Q-1 -5 -4 -21',5)+shape('M-2 -5Q-13 5 -7 20M2 -5Q13 5 7 20','none','#b98056',2),
  shape('M-17 -18Q-20 7 20 3L24 7C11 33 -32 23 -21 -19Z',2)+shape('M-20 -15Q-3 10 18 -11L22 -8Q15 23 -21 -6',2,'#cc7c14',2)+line(-20,-14,-21,-21,'#714532',5),
  orb(0,3,22,0)+shine+shape('M0 -13L-18 -16L-7 -9L-8 -4L0 -10L13 -5L8 -13L18 -17L4 -16L2 -24Z',1)
 ]
 return '<g><title>'+name+'</title>'+art[i]+'</g>'
})
function marketItem(id,x,y,scale=1){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+produce[id]+'</g>'
}
modules[7]={
 setup({s}){
  s.phase='study'
  // Los últimos turnos sustituyen piezas afines en color o silueta.
  const pair=shuffle(pick([[9,21],[14,15],[10,16],[13,6],[1,3],[7,17],[4,5]]))
  const stock=shuffle(range(wares.length).filter(i=>!pair.includes(i)))
  s.d.items=shuffle([pair[0],...stock.slice(0,15)])
  const cell=s.r>4?s.d.items.indexOf(pair[0]):int(16)
  s.hidden.cell=cell
  s.hidden.next=s.r>4?pair[1]:s.r>2?stock[15]:pick(stock.slice(15).filter(i=>Math.abs(i-s.d.items[cell])>1).concat(pair[1]))
 },
 action({s},p,a){if(s.phase!=='guess')return
   if(a==='lens'+s.seq&&s.powers[p]){s.powers[p]=false;s.pr[p].old=s.hidden.old}
   else if(a==='hide'+s.seq&&s.pr[p].old)delete s.pr[p].old},
 board({s,t},p){
  const q=s.pr[p],old=q?.old,d=s.d,items=old||d.items,result=s.phase==='result',study=s.phase==='study'
  const stalls=marketDefs+travelLight('pzWood','#311724','#673426')+travelLight('awning','#ffffff58','#70312e44')+
   box(0,0,640,360,'#25151c',0)+range(4).map(i=>{
    const x=5+(i%2)*320,y=5+Math.floor(i/2)*180,c=marketColors[i],hit=d.changed===i
    return '<g transform="translate('+x+' '+y+')">'+box(3,4,304,162,'#a95732',9)+box(10,9,290,145,'url(#pzWood)',3)+
     range(5).map(j=>line(12,44+j*24,295,44+j*24,'#290f1744',3)).join('')+
     range(10).map(j=>'<path transform="translate('+j*31+')" d="M'+(15-j*3)+' 0h28L31 26v6a15.5 13 0 0 1-31 0v-6Z" fill="'+(j%2?'#ffebc5':c)+'"/>').join('')+
     box(1,2,308,26,'url(#awning)',4)+line(2,27,308,27,'#7d293955',3)+
     '<g class="pzshimmer">'+range(10).map(j=>circle(j*31+15,35,3,'#fffada')).join('')+'</g>'+
     line(35,44,35,74,'#efb568',3)+circle(35,98,28,'#301a23')+circle(35,98,24,hit?'#fff':c)+text(35,109,abc[i],32,'#35202d')+
     items.slice(i*4,i*4+4).map((w,j)=>{
      const z=91+j*59,found=hit&&j===d.cell%4
      return (found?'<g class="marketFind">'+box(z-29,52,58,98,'#ffec92',10)+'</g>':'')+
       box(z-27,104,54,41,'#975537',4)+box(z-25,107,50,34,'#5e3931',2)+
       (found?'<g class="marketOld">'+marketItem(d.before,z,90,1.08)+'</g><g class="marketNew">'+marketItem(w,z,90,1.08)+'</g>':marketItem(w,z,90,1.08))+box(z-28,117,56,28,found?'#ffe881':'#cd814a',2)+
       line(z-22,121,z+21,121,'#f5bb76',2)+circle(z-21,132,2,'#67352b')+circle(z+21,132,2,'#67352b')+
       (found?text(z,140,'✓',22,'#1f5848'):line(z-11,132,z+11,132,'#ad6237',5))
     }).join('')+box(1,147,308,10,'#eeaa69',3)+line(9,161,302,161,'#633b30',2)+
     ((study&&s.until-t<=.35)||(s.phase==='guess'&&!old&&t-s.start<.65)?'<g class="marketBlind">'+range(7).map(j=>box(6,45+j*16,298,16,c,3)+line(9,58+j*16,300,58+j*16,'#3b191e45',3)).join('')+'</g>':'')+'</g>'
  }).join('')
  const detail=result?'<div class="marketZoom">'+svg(marketDefs.replaceAll('produce','zoom')+
   (marketItem(d.before,67,54,1.78)+marketItem(items[d.cell],258,54,1.78)).replaceAll('produce','zoom')+text(162,67,'→',46,'#ffefba')+
   text(452,49,'Puesto '+abc[d.changed],34,'#ffda88')+text(452,86,d.hits+' de '+s.ready.length+' aciertos',26),110)+'</div>':''
  const heading=result?(q?(q.earned?'¡Buen ojo!':q.pick<0?'Tiempo agotado':'Elegiste '+abc[q.pick]+' · Era '+abc[d.changed]):'El cambio de turno'):study?'Memoriza los cuatro puestos':old?'Lupa · Mercado original':'¿Qué puesto ha cambiado?'
  const verdict=result&&q?'<span class="'+(q.earned?'marketWin':'marketMiss')+'">'+heading+'</span>':heading
  return title(verdict)+pzMap(s,p,stalls,360,2,false)+detail+
   (result||s.ready[p]?'':note(study?(s.r>4?'Turno experto · Busca un cambio sutil.':'Después cambiará un producto.'):old?'Compara con la tele o cierra la lupa.':q?'Toca el puesto que cambió y confirma.':'Cada persona dispone de una lupa por partida.'))
 },
 hand({s},p){
   if(s.pr[p].old)return pad(button(s,'hide',0,'Cerrar lupa',true))
   if(s.phase!=='guess')return ''
   return (s.powers?.[p]||s.pr[p].available)?pad(button(s,'lens',0,'Usar lupa · 1 por partida')):pad('<button disabled>Lupa usada</button>')
 },
 resolve(g){
   const {s}=g,a=s.hidden.cell
   if(s.phase==='study'){
     phase(g,'guess',17)
     s.hidden.old=[...s.d.items]
     s.d.items[a]=s.hidden.next
     s.pr.forEach(q=>q.options=['A','B','C','D']);return
   }
   const i=s.d.changed=Math.floor(a/4)
   s.d.cell=a;s.d.before=s.hidden.old[a];s.d.hits=0
   s.pr.forEach((q,j)=>{delete q.old;if(q.pick===i){g.scores[j]++;s.d.hits++}})
   end(g,'Puesto '+abc[i]+' · '+wares[s.d.before]+' → '+wares[s.d.items[a]])
 },
 robot({s},p){if(s.phase==='guess')s.pr[p].pick=Math.random()<.66?Math.floor(s.hidden.cell/4):int(4)}
}
const bays=['Faro','Palma','Coral','Roca']
const bayLandmarks=[
 '<path d="M-23 23L-14 -34H14L23 23Z" fill="#fffbda"/><path d="M-17 -18H17L20 -2H-20Z M-21 10H21L23 23H-23Z M-19 -48L0 -61L19 -48Z" fill="#ed5448"/>'+
 box(-13,-49,26,17,'#27445a',1)+box(-9,-47,18,12,'#ffc75e',1)+line(-19,-32,19,-32,'#264051',4)+box(-5,9,10,14,'#48332c',2)+
 '<path class="pzshimmer" d="M-9 -44L-49 -56V-31L-9 -39Z" fill="#fff5a9"/>',
 '<path d="M-16 24Q4 -2 -5 -34" stroke="#884e2c" fill="none" stroke-width="11"/>'+
 range(5).map(j=>'<path transform="translate(-5 -32) rotate('+(j*58-104)+')" d="M0 0Q15 -30 47 -1Q30 -8 19 -3L13 -7L14 -2Z" fill="'+(j%2?'#13844c':'#37ac53')+'"/>').join('')+circle(-1,-30,6,'#a7522d')+circle(-12,-27,6,'#84472b'),
 '<path d="M0 20V-29M0 -3Q-28 -4 -28 -21V-33M-27 -12L-40 -20M0 12Q26 10 26 -18M24 -7L38 -16M0 -19L12 -29V-44M0 -15L-12 -26" fill="none" stroke-linecap="round" stroke-width="11" stroke="#ec654d"/>'+circle(-26,12,8,'#f69458')+circle(18,19,6,'#d63751'),
 '<path d="M-41 19L-15 -39L6 -46L33 -1L31 19Z" fill="#687187"/><path d="M-41 19L-15 -39L6 -46L-9 5Z" fill="#aebbc4"/><path d="M6 -46L33 -1L31 19L8 9Z" fill="#404e68"/><path d="M6 22L20 -7L34 -10L44 20Z" fill="#8996ad"/>'
]
const bayShores=[
 'M-122 -9Q-117 -66 -56 -57C-11 -54 0 -33 42 -45Q111 -66 124 -3Q136 51 59 51Q18 49 -20 56Q-125 71 -122 -9Z',
 'M-120 -30Q-99 -72 -39 -57Q-12 -37 41 -51Q126 -63 126 2Q121 60 41 47Q-11 38 -39 54Q-130 72 -120 -30Z',
 'M-122 -25Q-97 -61 -70 -49Q-54 -68 -19 -48Q1 -36 38 -51Q98 -62 110 -34Q141 -14 119 23Q126 48 80 46Q54 59 11 46Q-24 38 -59 57Q-130 61 -122 -25Z',
 'M-124 0L-95 -48L-51 -61L-17 -41L19 -46L87 -56L123 -25L128 18L100 49L34 44L-33 53L-101 45Z'
]
function campTent(x,y,c,occupied){
 return '<g transform="translate('+x+' '+y+')">'+
  '<ellipse cy="7" rx="14" ry="3" fill="#9d593851"/><path d="M-13 6L-5 -9H6L14 6Z" fill="'+c+'" stroke="#613b2b" stroke-width="1.5"/>'+
  '<path d="M-12 6L-5 -8L2 6" fill="#fff5ce"/><path d="M-9 6L-5 -3L-2 6" fill="#623a2a"/>'+
  (occupied?circle(6,-6,6,'#125d48')+line(3,-6,5,-4,'#fff',2)+line(5,-4,9,-9,'#fff',2):'')+'</g>'
}
const bayDecor=[
 '<path d="M-10 -42L-98 -75L-110 -24L-10 -39Z" fill="#fff4b355" class="pzshimmer"/>'+line(-14,-26,14,-26,'#92483b',2)+box(-3,-10,6,9,'#374055',2)+line(0,-65,0,-59,'#fff4d8',2),
 range(5).map(j=>line(-9+j,13-j*8,-3+j,15-j*8,'#da9a53',2)).join(''),
 range(7).map(j=>circle(-36+j*12,-37-j%3*8,2+j%3,'#fff5b4')).join('')+'<path d="M-35 -3Q-23 -15 -10 -3Q-23 8 -35 -3L-43 3V-10Z" fill="#ffb823"/>'+circle(-17,-4,2,'#63342b'),
 '<path d="M-23 14L-15 -11L-3 -18L6 0L9 16Z" fill="#2f3852"/><path d="M-16 15L-12 0L-4 -5L2 15Z" fill="#19273b"/>'+line(-10,-23,3,-32,'#d7e3df',3)
]
const bayBoat='<g class="tideBoat"><path d="M-13 14Q0 24 13 14M-18 20Q0 32 18 20" fill="none" stroke="#abfff9" stroke-width="2"/>'+
 '<path d="M-20 4H21L12 14H-13Z" fill="#b84835"/><path d="M-2 -22L-19 1H-2Z" fill="#ffedba"/><path d="M2 -17L15 0H2Z" fill="#ff9957"/>'+line(0,-21,0,6,'#502f30',2)+line(-20,5,21,5,'#fff7dd',3)+'</g>'
function tideBay(s,q,i){
 const d=s.d,cap=d.cap[i],lost=d.lost===i,selected=q?.pick===i,count=d.count?.[i],full=count>cap
 const shore=bayShores[i],ink=lost?'#fff':'#422823'
 const wake='<path class="tideWake" d="'+shore+'" fill="none" stroke="#bcfff3" stroke-width="5"/>'
 const sign=selected?'<g transform="translate(-116 -44)">'+circle(0,0,21,'#123854')+circle(0,0,18,lost||full?'#ff8b76':'#fff79d')+text(0,9,lost||full?'!':'✓',26,'#113350')+'</g>':''
 const landmark='<g transform="translate(-68 -1)"><ellipse cy="21" rx="45" ry="15" fill="#b7904b"/><ellipse cy="16" rx="45" ry="14" fill="#99c353"/>'+
  range(10).map(j=>circle(-38+j*8,22+Math.sin(j)*4,3+j%3,j%2?'#307653':'#639b38')).join('')+
  bayLandmarks[i]+bayDecor[i]+'</g>'
 const wave='<g transform="translate(-71 5)"><g class="tideBoat"><path d="M-49 20Q-11 -66 35 -17Q-1 -15 29 18Z" fill="#abfff9"/><path d="M-43 20q26-48 54-45q-27 21 3 45Z" fill="#2fabc2"/>'+
  '<path d="M-41 20Q-14 -14 -6 -11Q-16 7 -3 20Z" fill="#1481a5"/>'+range(6).map(j=>circle(-26+j*10,-35-j%3*5,2+j%4,'#e1ffff')).join('')+'</g></g>'
 const tents=range(cap).map(j=>campTent(41+(j-(cap-1)/2)*33,33,j<count?'#26a56b':'#f59935',j<count)).join('')
 return '<g transform="translate('+(160+i%2*320)+' '+(94+Math.floor(i/2)*188)+')">'+
  '<path d="'+shore+'" fill="#329eaa" stroke="#27bec154" stroke-width="35"/>'+wake+
  '<path d="'+shore+'" fill="'+(lost?'#105578':'url(#pzDune)')+'" stroke="'+(selected?'#fff79d':'#fff4be')+'" stroke-width="'+(selected?6:2)+'"/>'+
  (lost?wave:range(13).map(j=>circle(-92+j*15,Math.sin(j)*3+(j%2?40:-38),1+j%2,'#c278475e')).join('')+landmark+tents)+
  text(41,-6,bays[i],31,ink)+text(41,19,d.count?(lost?count+' al agua':full?'Exceso +'+(count-cap):count+' / '+cap):cap+(cap===1?' plaza':' plazas'),23,full&&!lost?'#ac281c':ink)+sign+'</g>'
}
const tideRipples=range(84).map(i=>
    '<path transform="translate('+((i*113)%680-45)+' '+(i*43%376)+')" d="M0 0q7 6 14 0q7 6 14 0" fill="none" stroke="#90fbe9" opacity=".4" stroke-width="2"/>').join('')
modules[10]={
 setup({s}){
  const n=s.pr.length,order=shuffle(range(4))
  s.hidden.lost=order.pop()
  // Incluso al perder la cala mayor quedan plazas para todo el grupo.
  const k=Math.ceil(n/3),spare=3*k-n
  s.d.cap=shuffle(range(4).map(i=>k>1&&i<spare?k-1:k))
  s.hidden.safe=shuffle(order.flatMap(i=>Array(s.d.cap[i]).fill(i)))
  s.pr.forEach((q,i)=>{
    q.options=bays
    const bay=order[i%3]
    q.clue=[ 'Hay comida en '+bays[bay]+'.',
      ['La torre de luz','La palmera','El arrecife','La cueva'][bay]+' queda a salvo.',
      ['Al noroeste','Al noreste','Al suroeste','Al sureste'][bay]+' quedan víveres en seco.'
    ][s.r-1]
  })
 },
 board({s,names},p){
  const q=s.pr[p],d=s.d,goal=names.length*2,result=!!d.count,i=q?.pick
  const tide=travelLight('pzLagoon',['#238d99','#436fa2','#38447f'][s.r-1],'#082f54')+travelLight('pzDune','#fff3b7','#efb96b')+
   box(0,0,640,376,'url(#pzLagoon)',0)+'<g class="pzdrift">'+tideRipples+'</g>'+
   '<path d="M162 85Q317 280 478 85Q300 92 159 280Q318 170 480 280" fill="none" stroke="#faf0b0" stroke-dasharray="6 8" stroke-width="3"/>'+
   bays.map((nm,j)=>tideBay(s,q,j)).join('')+'<g transform="translate(320 188)">'+bayBoat+'</g>'+
   '<g transform="translate(320 44)">'+circle(0,0,26,'#06354f99')+text(0,-6,'N',15,'#fff8c4')+'<path d="M0 -3L-10 18L0 12L10 18Z" fill="#fff1cd"/><path d="M0 -3V12L10 18Z" fill="#ff8566"/></g>'
  const status=result?(q?(i<0?'Sin campamento':i===d.lost?'¡La ola te alcanzó!':d.count[i]>d.cap[i]?'Faltan plazas en '+bays[i]:'A salvo en '+bays[i]):'La marea ha subido'):'Elegid campamento antes de la marea'
  const provisions='<div class="tideFood"><span style="width:'+Math.min(100,s.total*100/goal)+'%"></span><b>Raciones · '+s.total+' / '+goal+'</b></div>'
  const verdict=result&&q?'<span class="'+(i<0||i===d.lost||d.count[i]>d.cap[i]?'tideMiss':'tideWin')+'">'+status+'</span>':status
  const waste=result?d.count.reduce((sum,n,j)=>sum+(j===d.lost?0:Math.max(0,n-d.cap[j])),0):0
  const hint=result?'Sin ración · Ola '+d.count[d.lost]+' · Exceso de aforo '+waste+' · Sin elegir '+(names.length-d.count.reduce((a,b)=>a+b,0)):
   q?'Toca una cala. Cada plaza a salvo da una ración.':'Una cala se inunda. Repartíos para ganar una ración por plaza ocupada a salvo.'
  return title(verdict)+pzMap(s,p,tide,376)+provisions+note(hint)
 },
 resolve(g){const s=g.s,d=s.d;d.lost=s.hidden.lost;d.count=range(4).map(i=>s.pr.filter(q=>q.pick===i).length);const f=d.count.reduce((n,x,i)=>n+(i===d.lost?0:Math.min(x,d.cap[i])),0);s.total+=f;team(g,f);end(g,bays[d.lost]+' bajo el agua · +'+f+(f===1?' ración':' raciones')+(s.r===3?(s.total>=2*s.pr.length?' · ¡Objetivo cumplido!':' · Faltaron provisiones'):''))},
 robot({s},p){s.pr[p].pick=s.hidden.safe[p];s.reports[p]=s.pr[p].clue+' Voy a '+bays[s.pr[p].pick]+'.'}
}
// Años de hitos concretos. Los límites de la cinta nunca coinciden con la respuesta.
const years=[
 ['Primer alunizaje tripulado',1969],['Berlín abre el muro',1989],['Estreno de Toy Story en EE. UU.',1995],
 ['El euro entra en circulación en efectivo',2002],['Juegos Olímpicos de Barcelona',1992],['Primer vídeo de YouTube',2005],
 ['Primer iPhone a la venta en EE. UU.',2007],['España gana el Mundial masculino de fútbol',2010],
 ['Primer vuelo de los hermanos Wright',1903],['Inauguración de la torre Eiffel',1889],['Hundimiento del Titanic',1912],
 ['Primer ser humano en el espacio',1961],['Lanzamiento de la Wii en España',2006],['Primeros Juegos Olímpicos modernos',1896],
 ['Primer satélite artificial en órbita',1957],['Estreno de Jurassic Park en EE. UU.',1993],['Fundación de la ONU',1945],
 ['Primer viaje de Colón a América',1492],['Publicación de la primera parte del Quijote',1605],
 ['Inauguración del canal de Panamá',1914],['Lanzamiento de Wikipedia',2001]]
// Ilustraciones en coordenadas del tablero. Los relojes visuales no usan las respuestas.
const sceneTime=t=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:t
const paint=(id,...colors)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
const silhouette=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const groupAt=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>'
// Las pegatinas identifican el hito sin incluir su fecha.
function tapeSticker(id){
 const sun='#ffc458',ice='#89faff',milk='#fff2ca',red='#ff647e',ink='#241542'
 const path=(d,c=milk,stroke=ink,w=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const star=(x,y)=>groupAt(x,y,path('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z',milk,'none'))
 const film=box(-32,-17,64,39,milk,4)+box(-28,-13,56,31,ink,2)+path('M-32 -17L29 -27L30 -18L-31 -8Z')+range(4).map(i=>groupAt(-30+i*15,-16-i*2.5,path('M0 0L7 -1L13 6L6 7Z',red,'none'))).join('')
 const cup=path('M-16 -20H16V-16H24Q24 1 11 2L4 10V18L15 21V25H-15V21L-4 18V10L-11 2Q-24 1 -24 -16H-16Z',sun)+path('M-16 -16L-11 2M16 -16L11 2M-12 -15L-9 -4','none',milk,3)
 const globe=circle(0,0,23,ice)+path('M-23 0H23M0 -23Q23 0 0 23Q-23 0 0 -23ZM-18 -12H18M-18 12H18','none',ink,2)
 const ship=path('M-32 6H32L21 23H-18Z',red)+path('M-35 22q6 -5 12 0t12 0t12 0t12 0t12 0t12 0','none',ice,4)
 switch(id){
 case 0:return circle(-5,5,21,milk)+circle(-12,-2,6,sun)+circle(-4,15,4,sun)+path('M5 6V-26H27L21 -19L27 -11H5',red)+star(-25,-20)
 case 1:return [-1,1].map(k=>'<g transform="scale('+k+' 1)">'+path('M6 22L15 -19H30V22Z',ice)+path('M12 -5H30M9 10H30M21 -18V-5M17 10V22','none')+'</g>').join('')+path('M-9 -23L-2 -12L-7 -8L1 3L-1 -7L5 -12L0 -23Z',sun)
 case 2:return film+star(-18,3)+path('M-8 9V1Q0 -14 8 1V9Z',red)+circle(0,0,4,sun)+path('M-14 10H14','none',milk,4)
 case 3:return circle(0,0,26,sun)+circle(0,0,20,milk)+text(0,13,'€',38,ink)
 case 4:return path('M-8 -3H9L4 25H-4Z',sun)+path('M-8 -4Q-22 -13 -3 -25L-2 -11L10 -24Q20 -8 6 -4Z',red)+path('M-11 -3H11','none',milk,4)+star(23,0)
 case 5:return box(-33,-21,66,43,red,9)+path('M-8 -13L15 0L-8 13Z',milk,'none')
 case 6:case 12:return '<g transform="rotate(18)">'+box(-15,-27,30,54,milk,5)+(id===6?box(-12,-21,24,38,ice,2)+path('M-10 3L7 -17M-8 10L10 -10','none',milk,3):path('M-7 -15H7M0 -22V-8','none',ink,4)+circle(0,-1,4,red)+circle(0,11,3,ice))+circle(0,21,3,ink)+'</g>'
 case 7:return cup+circle(18,9,15,milk)+groupAt(18,9,path('M0 -7L7 -2L4 6H-4L-7 -2ZM0 -7V-14M7 -2L13 -5M-7 -2L-13 -5M4 6L8 12M-4 6L-8 12',ink))
 case 8:return path('M-27 -15V8M-10 -15V8M9 -15V8M27 -15V8M-20 8L3 22L23 8','none',sun,3)+[-16,6].map(y=>box(-34,y,68,6,milk,3)).join('')+circle(0,21,5,red)
 case 9:return path('M-22 24Q-6 7 -2 -23H2Q6 7 22 24H12Q0 5 -12 24Z',sun)+path('M-14 8H14M-8 -7H8M0 -22V-28','none',milk,3)+star(20,-12)
 case 10:return range(4).map(i=>box(-23+i*12,-20,8,19,red,1)+box(-23+i*12,-21,8,5,ink,1)).join('')+box(-26,-6,51,13,milk,3)+range(6).map(i=>circle(-20+i*8,0,2,ink)).join('')+ship
 case 11:return circle(0,0,25,milk)+box(-20,-16,40,31,ink,13)+path('M-14 -4Q-13 -12 -3 -11','none',ice,4)+star(11,5)+box(-8,18,16,4,red,2)
 case 13:return cup+star(0,-6)
 case 14:return path('M-1 -6L31 -20M0 0L35 -7M-2 6L33 13M-7 11L24 25','none',milk,3)+circle(-12,-3,17,ice)+circle(-17,-9,5,milk)+star(15,-21)
 case 15:return film+path('M-18 14L-9 -5L-5 -9H15L20 1H3L15 7H-2L-5 14Z',sun)+circle(1,-4,2,ink)
 case 16:return globe+path('M-30 -8Q-37 18 -5 26M30 -8Q37 18 5 26','none',sun,4)
 case 17:return path('M-2 6V-27L23 -21L-2 -16',red)+path('M-5 -22L-25 1H-5ZM2 -15L22 1H2Z')+ship
 case 18:return path('M0 -15Q-12 -24 -31 -19V18Q-12 13 0 22Q12 13 31 18V-19Q12 -24 0 -15Z')+path('M0 -15V21M-24 -9L-8 -6M-24 0L-8 3M8 -6L24 -9M8 3L24 0','none')+path('M16 -21V10L22 4L27 10V-21Z',red)
 case 19:return path('M-34 -21H-17V21H-34ZM34 -21H17V21H34Z',sun)+path('M-17 1L0 -10L17 1M-17 12L0 1L17 12','none',milk,4)+path('M-13 21H13M-13 -21H13','none',ice,4)
 default:return globe+box(-30,-14,60,28,milk,4)+text(0,10,'Aa',27,ink)
 }
}
function tapeDeck(s,time,p){
 const {d}=s,q=s.pr[p],over=s.phase==='result',t=sceneTime(time),u=t?Math.min(1,(time-s.start)*2):1
 const [sky,haze,light]=[['#170d41','#af4087','#ffbf77'],['#0a1a48','#385aca','#65f3e0'],['#341039','#db4454','#ffdd75']][(s.r-1)%3]
 const ink='#160f31',cream='#fff0cc',mint='#76ffe1',bad='#ff7392'
 const scene=paint('tapeSky',sky,haze,light)+paint('tapeBody',cream,light,haze)+paint('tapeSea',haze,sky,ink)+
  box(0,0,640,174,'url(#tapeSky)',0)+range(25).map(i=>circle(i*151%640,8+i*41%62,1+i%3*.45,cream)).join('')+
  circle(522,91,63,light+'27')+circle(522,91,49,'url(#tapeBody)')+
  range(6).map(i=>line(472,81+i*9,572,81+i*9,haze,i+1)).join('')+
  silhouette('M0 74L72 111L109 90L170 122L493 117L519 126L601 99L640 115V147H0Z','#49225f')+
  range(28).map(i=>{
   const y=95+i*53%47
   return box(i*23,y,24,150-y,ink,0)+range(2).map(j=>box(i*23+4,y+4+j*7,9,2,j===i%2?light:haze,0)).join('')
  }).join('')+box(0,147,640,64,'url(#tapeSea)',0)+range(24).map(i=>box((i*149+Math.round(9*Math.sin(t+i)))%640,148+i%10*4,7+i%6*5,1.5,i%2?light:haze,1)).join('')+
  [0,640].map((x,i)=>groupAt(x,i?57:37,'<g transform="scale('+(i?-1:1)+' 1)">'+silhouette('M0 160Q47 64 42 0Q55 73 18 160Z',ink)+
   range(7).map(j=>'<g transform="translate(43 4) rotate('+(j*43-86)+')">'+silhouette('M0 0Q29 -38 84 1L58 -6L55 -12L55 -6L38 -7L34 -13L35 -7Q15 -8 0 0Z',ink)+'</g>').join('')+'</g>')).join('')
 const reel=x=>groupAt(x,79,circle(0,0,39,ink)+circle(0,0,34,'#58314b')+circle(0,0,30,ink)+circle(0,0,26,cream)+
  '<g transform="rotate('+Math.floor(t*(q?.power?95:38))%360+')">'+range(6).map(i=>'<g transform="rotate('+i*60+')">'+box(-4,12,8,11,ink,3)+'</g>').join('')+'</g>'+circle(0,0,9,ink)+circle(0,0,5,haze))
 const tape=box(158,18,324,155,ink)+box(158,10,324,156,'url(#tapeBody)')+line(173,12,466,12,cream,2)+box(174,24,292,109,ink,9)+
  [haze,bad,light,cream].map((c,i)=>box(174,39+16*i,292,16,c,0)).join('')+
  box(185,55,270,48,ink,24)+reel(228)+reel(412)+circle(320,79,49,ink)+circle(320,79,45,light)+circle(320,79,42,sky)+
  groupAt(320,79,tapeSticker(d.icon))+
  silhouette('M214 166l11-26h190l11 26Z',ink)+[244,396].map(x=>circle(x,154,7,haze)+circle(x,154,4,ink)).join('')+
  range(8).map(i=>box(269+i*13,149,10,9,q?.power?light:i+1<=s.r?mint:'#573759',2)).join('')+
  [166,474].map(x=>[23,151].map(y=>circle(x,y,5,ink)+line(x-2,y+2,x+2,y-2,cream,1)).join('')).join('')
 const pos=over?(d.answer-1)*142*(1-(1-u)**3):0
 const track=box(0,184,640,94,ink,0)+line(20,201,620,201,haze,4)+[210,430].map((x,i)=>box(x-62,178,124,46,cream,10)+text(x,214,i?d.b:d.a,37,ink)).join('')+
  [105,320,535].map((x,i)=>{
   const win=d.answer===i,wrong=over&&q?.pick===i&&!win,active=win||q?.pick===i||q?.out===i
   const c=win?mint:wrong||q?.out===i?bad:active?light:cream
   const tag=win?'✓ ':wrong||q?.out===i?'× ':''
   return circle(x,201,active?12:6,c)+text(x,260,tag+['Antes','Entre','Después'][i],29,c)
  }).join('')
 const flash=over&&u<1?groupAt(320+pos,83,range(14).map(i=>'<g transform="rotate('+i*26+')">'+line(0,58+u*52,0,71+u*39,q&&q.pick!==d.answer?bad:mint,4*(1-u))+'</g>').join('')):''
 return svg(scene+groupAt(pos,0,tape)+flash+track,276)
}
modules[13]={
 setup({s}){
  const icon=s.secretDeck[s.r-1],[event,year]=years[icon],x=int(3)
  const span=[22,18,14,12,9,7,5,3][s.r-1]+int(3)
  const gap=1+int(span-1),a=year+(x===0?gap:x===1?-gap:-span-gap)
  s.hidden.year=year;s.hidden.answer=x;Object.assign(s.d,{event,icon,a,b:a+span})
  s.pr.forEach(q=>q.options=['Antes','Entre','Después'])
 },
 board({s,t},p){
  const q=s.pr[p],{d}=s
  const hint=s.phase==='result'?(q?(q.pick<0?'Sin respuesta':q.pick===d.answer?'✓ Acierto':'× Elegiste '+q.options[q.pick]):d.hits+' de '+s.ready.length+' aciertos'):
    q?.out!=null?'Descartado · '+['Antes','Entre','Después'][q.out]:q&&!(q.available||s.powers?.[p])?'¿En qué tramo ocurrió?':'Una ficha por partida para doblar o descartar una opción.'
  if(s.phase!=='result')return title(d.event)+tapeDeck(s,t,p)+note(hint)
  const nearest=Math.abs(d.year-d.a)<=Math.abs(d.year-d.b)?d.a:d.b
  const gap=Math.abs(d.year-nearest)
  return title(d.event)+tapeDeck(s,t,p)+note(hint+' · '+gap+(gap===1?' año':' años')+(d.year<nearest?' antes de ':' después de ')+nearest)
 },
 hand({s},p){
  const q=s.pr[p]
  if(!(q.available||s.powers?.[p]))return ''
  return '<div class="pad pzpad tapeKeys">'+button(s,'boost',0,q.power?'×2 activo · quitar':'Jugar ×2',q.power)+(q.power?'':button(s,'cut',0,'Descartar una'))+'</div>'
 },
 action({s},p,a){
  if(!s.powers[p])return
  const q=s.pr[p]
  if(a==='boost'+s.seq)q.power=!q.power
  if(a==='cut'+s.seq&&!q.power){
   q.out=(s.hidden.answer+1+int(2))%3
   q.options[q.out]=null
   if(q.pick===q.out)q.pick=-1
   s.powers[p]=false
  }
 },
 resolve(g){
  const {s}=g;s.d.year=s.hidden.year;s.d.answer=s.hidden.answer;s.d.hits=0
  s.pr.forEach((q,i)=>{
   if(q.power&&q.pick>=0)s.powers[i]=false
   if(q.pick===s.d.answer){g.scores[i]+=q.power?2:1;s.d.hits++}
  })
  end(g,s.d.year+' · '+['Antes','Entre','Después'][s.d.answer])
 },
 robot({s},p){s.pr[p].pick=Math.random()<.54?s.hidden.answer:int(3)}
}
const menus=[['Primera cita','Cena antes de una maratón'],['Cena de gala','Pícnic en la playa'],['Cumpleaños infantil','Reunión de trabajo'],['Noche de cine','Boda de lujo'],['Comida tras un día de esquí','Almuerzo en una ola de calor'],['Celebración en un yate','Acampada en el bosque'],['Comida exprés de oficina','Cena de aniversario']]
const secondSitting=[['Desayuno en la cama','Fiesta de madrugada'],['Crucero de lujo','Cena en una furgoneta'],['Recreo en el colegio','Consejo de ministros'],['Final de fútbol','Estreno en la ópera'],['Refugio en la nieve','Terraza en agosto'],['Viaje en tren','Baile de máscaras'],['Comida en el aeropuerto','Pedida de mano']]
const starters=['Ensalada','Sushi','Patatas','Sopa','Queso','Tacos'],desserts=['Fresas','Helado','Dónut','Tarta','Sandía','Café']
const courseIcon=i=>'<span aria-hidden="true" data-course="'+i+'"></span>'
const lateSitting=[
 ['Brunch con tu ex','Desayuno en la cima'],['Banquete medieval','Cóctel en la piscina'],
 ['Fiesta de pijamas','Recepción en palacio'],['Noche de karaoke','Retiro de yoga'],
 ['Pícnic en la luna','Buffet de hotel'],['Boda en un castillo','Parada en una gasolinera'],
 ['Campamento de verano','Cena de espías'],['Aperitivo en un velero','Fin de año en una cabaña'],
 ['Cena a oscuras','Rodaje de un anuncio'],['Festival de rock','Concurso de etiqueta'],
 ['Tentempié en un globo','Cena de Navidad'],['Último tren de la noche','Primer día en la oficina']
]
const reservations=[...menus,...secondSitting,...lateSitting]
const alibis=[
 ['¿Cómo llegaste?','En taxi','A pie','En bici'],
 ['¿Qué llevabas?','Flores','Un mapa','Una maleta'],
 ['¿Quién pagó?','Mi jefa','Yo','Un extraño'],
 ['¿Dónde te sentaste?','En la barra','En el patio','En un rincón'],
 ['¿Qué se oía?','Un piano','Aplausos','Un silbato'],
 ['¿Qué se derramó?','Limonada','Té','Chocolate'],
 ['¿Qué se perdió?','Un anillo','Un móvil','Las llaves'],
 ['¿Cómo ibas?','De gala','En vaqueros','En chándal']
]
const defence=['¿Qué pasó justo después?', '¿Quién podría confirmarlo?', '¿Qué detalle olvidaste contar?', '¿Qué te preguntó el camarero?', '¿Por qué llegaste tarde?', '¿Qué te hizo reír?', '¿Qué salió mal con el postre?', '¿Qué viste al salir?']
const replies=['Lo mantengo','¡Era un farol!']
function banquet(time,s,q){
 const served=q&&(q.pick>=0||q.extra>=0)
 const gold='url(#banquetGold)'
 const lights=range(22).map(i=>groupAt(108+i*20,12+i*13%42,
  silhouette('M0 -3L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z','#fff2c3'))).join('')
 const apron=range(31).map(i=>groupAt(20*i+20,169,silhouette('M0 -4L5 0L0 4L-5 0Z',gold))).join('')
 const mask=groupAt(320,92,silhouette('M-65 -17Q-44 -29 0 -7Q44 -29 65 -17Q51 26 21 17L0 29L-21 17Q-51 26 -65 -17Z','#341028')+
  [-1,1].map(k=>'<g transform="scale('+k+' 1)">'+silhouette('M10 3Q27 -10 46 -7Q34 11 10 3',gold)+
   range(5).map(i=>circle(13+i*9,-9-i*2,1.8,'#ffd886')).join('')+'</g>').join('')+
  silhouette('M0 -16L8 -2L0 13L-8 -2Z','#ad2149')+circle(-1,-5,3,'#ffb79b'))
 const t=sceneTime(time)
 const candle=(x,i)=>groupAt(x,112,
  circle(0,-54,35+Math.sin(4*t+i)*2,'#ffb45c1f')+circle(0,-54,16,'#ffcd5226')+
  silhouette('M0 -43Q-11 -50 '+Math.round(Math.sin(5*t+i)*4)+' -69Q12 -49 0 -43','#ffca69')+circle(0,-51,4,'#ffffd8')+
  box(-7,-44,14,48,'url(#porcelain)',2)+silhouette('M-14 -4H14L5 5V17L18 21V25H-18V21L-5 17V5Z','url(#banquetGold)'))
 const glass=x=>groupAt(x,134,line(0,0,0,-29,'#ffeabd',2)+line(-11,0,11,0,'#ffeabd',3)+
  silhouette('M-15 -57H15Q19 -26 0 -26Q-19 -26 -15 -57','#ffeac679')+
  silhouette('M-13 -44H13Q12 -29 0 -29Q-12 -29 -13 -44','#951835')+line(-11,-53,-10,-44,'white',2))
 const ready=s.ready.map((v,i)=>groupAt(320+(i-(s.ready.length-1)/2)*22,153,
  circle(0,0,7,'#541627')+circle(0,0,5,v?'#83ffc5':'#b37b5e')+(v?circle(-1,-2,2,'white'):''))).join('')
 return '<div class="banquet">'+svg(paint('banquetGold','#fff9c6','#c27c3b','#ffe7a7','#94431e')+paint('porcelain','#fff9e2','#f7d8aa')+
  paint('supperSky','#100f2a','#485683','#fc9d7f')+paint('drape','#3a0c29','#831b3e','#450820')+
  box(0,0,640,180,'url(#supperSky)')+'<g class="pzshimmer">'+lights+'</g>'+circle(380,37,22,'#fff4cb')+circle(387,32,20,'#313e63')+
  range(32).map(i=>box(i*20,47+i*37%41,21,65,'#19152c',0)+box(i*20+5,53+i*37%41,5,7,'#ffc471',0)).join('')+
  [0,640].map(x=>'<g transform="translate('+x+' 0) scale('+(x?-1:1)+' 1)">'+
    range(5).map(i=>silhouette('M0 0H'+(252-i*32)+'Q132 94 0 106Z','url(#drape)')).join('')+
    silhouette('M0 67Q63 59 106 115H0Z','url(#drape)')+line(44,61,58,87,'#e1ac58',7)+'</g>').join('')+
  box(0,105,640,76,'#621631',0)+silhouette('M217 105H423L489 181H151Z','#94314b')+
  line(0,162,640,162,'#c37450',2)+apron+line(0,176,640,176,'#c37450',2)+
  [60,580].map(x=>groupAt(x,112,
   line(0,0,0,-34,'#548875',4)+silhouette('M0 -8Q-28 -8 -29 -26Q-11 -26 0 -8M0 -12Q11 -34 26 -29Q16 -9 0 -12','#5ea08a')+
   range(7).map(i=>circle(Math.cos(i)*11,-38+Math.sin(i)*10,10,i%2?'#e34251':'#9b1437')).join('')+
   circle(0,-38,11,'#ff736a')+circle(2,-37,7,'#b4203d')+
   silhouette('M-9 -10H9Q8 -3 13 6Q18 20 0 20Q-18 20 -13 6Z',gold))).join('')+
  [118,522].map(candle).join('')+glass(180)+glass(460)+
  '<ellipse cx="320" cy="147" rx="131" ry="15" fill="#360b23"/><ellipse cx="320" cy="137" rx="120" ry="15" fill="url(#porcelain)"/>'+
  (served?'':circle(320,35,12,'url(#banquetGold)')+silhouette('M220 130Q228 44 320 44Q412 44 420 130Z','url(#banquetGold)')+
  silhouette('M240 118Q249 73 286 66Q265 84 258 118Z','#fff7cc99')+mask+box(209,126,222,11,gold))+ready,180)+
  (served?courseIcon(q.pick)+courseIcon(q.extra<0?-1:q.extra+6):'')+'</div>'
}
modules[16]={
 setup({s}){
  const h=s.hidden
  if(s.r===1){
   s.secretDeck=shuffle(range(reservations.length))
   s.questions=shuffle(defence)
   s.alibiDeck=shuffle(range(alibis.length))
  }
  h.menus=shuffle(reservations[s.secretDeck[s.r-1]])
  h.spy=int(s.pr.length)
  s.d.prompt=alibis[s.alibiDeck[s.r-1]]
  // Las dos reservas comparten un posible detalle. Nadie conoce su bando.
  const details=shuffle([0,1,2])
  s.pr.forEach((q,i)=>{
   const side=Number(i===h.spy)
   q.truth=q.story=pick([details[0],details[side+1]])
   q.reservation=h.menus[side];q.clue='En secreto · '+q.reservation
   q.options=starters;q.more=desserts;q.label='1 · Entrante';q.prompt='2 · Postre'
  })
 },
 update({s,t,bots}){
  if(s.phase!=='vote'||!bots)return
  const d=s.d
  // Si nadie abre el debate, un invitado virtual rompe el hielo.
  if(t-s.start>3&&d.focus==null&&bots.some(Boolean)){
   const guests=range(bots.length).filter(i=>!bots[i]&&!s.ready[i])
   if(guests.length){
    d.focus=pick(guests)
    d.asks[bots.indexOf(true)]=d.focus
   }
  }
  for(const i of d.asks){
   if(i<0||!bots[i]||d.replies[i]>=0)continue
   const q=s.pr[i]
   q.replyAt??=t+1.2
   if(t>=q.replyAt)d.replies[i]=Number(Math.random()<(q.truth===q.story ? .1 : .6))
  }
 },
 action({s},p,a,n){
  const q=s.pr[p],d=s.d
  if(s.phase==='play'&&a==='story'+s.seq&&n<3)q.story=n
  if(s.phase!=='vote')return
  if(a==='ask'+s.seq&&n===q.pick&&n!==p&&d.asks[p]<0){
   d.asks[p]=n;d.focus=n
   q.pick=-1 // El reto público no deja un voto pendiente al agotarse el tiempo.
  }
  if(a==='reply'+s.seq&&n<replies.length&&d.asks.includes(p)&&d.replies[p]<0)d.replies[p]=n
 },
 hand({s,names},p){
  const q=s.pr[p],d=s.d
  if(s.phase==='play')return '<div class="mrPrompt">'+d.prompt[0]+' · ◆ marca la verdad</div>'+
   '<div class="pad pzpad mrStories">'+d.prompt.slice(1).map((v,i)=>button(s,'story',i,(q.truth===i?'◆ ':'')+v,q.story===i)).join('')+'</div>'
  const reply=d.asks.includes(p)&&d.replies[p]<0
  return '<div class="mrActions">'+(reply?pad(...replies.map((v,i)=>button(s,'reply',i,v))):'')+
   (d.asks[p]>=0?'Retaste a '+names[d.asks[p]]+' · vota en secreto':q.pick<0?(reply?'¡Te retan! Responde o vota':'Elige a alguien para retar o votar'):pad(button(s,'ask',q.pick,'Retar en público')))+'</div>'
 },
 board({s,names,t},p){
  const q=s.pr[p],d=s.d,over=s.phase==='result'
  if(!d.orders)return (q?'':title('Cena de incógnito'))+banquet(t,s,q)+(p<0&&!over?
    note('Una persona tiene otra reserva. Elegid dos platos sin decir dónde cenáis.')+
    '<div class="mrInvitation">'+d.prompt[0]+'</div>'+note('◆ marca tu recuerdo real. Puedes mentir. Después tendréis que defender vuestra versión.'):'')
  const target=Math.floor(names.length/2)+1
  const cards=d.orders.map((x,i)=>{
   const [a,b]=d.plates[i],spy=d.spy===i,asked=d.asks.includes(i)
   const icons=a<0?'':'<div class="courses">'+courseIcon(a)+courseIcon(6+b)+'</div>'
   const badge=over?(d.lies[i]?'Farol · '+d.prompt[1+d.truths[i]]:'Verdad'):
     d.replies[i]>=0?replies[d.replies[i]]:asked?'En duda':''
   return '<div class="order'+(spy?' masked':!over&&q?.pick===i?' chosen':'')+(asked?' mrDoubt':'')+'">'+icons+
    '<b>'+names[i]+(spy?' · Infiltrado':i===p?' · Tú':'')+'</b>'+
    (over?d.counts[i]+(d.counts[i]===1?' voto':' votos'):x)+
    '<div class="mrClaim">«'+d.prompt[1+d.stories[i]]+'»</div>'+(badge?'<em>'+badge+'</em>':'')+'</div>'
  }).join('')
  let feedback=''
  if(over&&q){
   const right=p===d.spy?!d.found:q.pick===d.spy
   const message=!d.counts.some(Boolean)?'Sin votos':p===d.spy?(d.found?'Te descubrieron':'Pasaste de incógnito'):q.pick<0?'No votaste':right?'✓ Acertaste':'✗ Votaste a '+names[q.pick]
   feedback='<div class="verdict'+(right?'':' miss')+'">'+message+'</div>'
  }
  const debate=(d.focus==null?'':names[d.focus]+', ')+s.questions[s.r-1]
  return (over?feedback+'<div class="mrReveal"><strong>'+names[d.spy]+'</strong> · '+d.menus[1]+'<div>La mesa · '+d.menus[0]+'</div></div>':
    title(debate)+note(d.prompt[0]+' · '+target+' votos para descubrir al infiltrado'))+
    '<div class="orders">'+cards+'</div>'+(!over&&p<0?note('Defended vuestra versión. «Me acuerdo porque perdí el recibo». Retar es público, votar es secreto.'):'')
 },
 robot({s},p){
  // Los invitados virtuales solo comparan los platos con su propio encargo.
  const q=s.pr[p]
  const tastes=[
   ['014/035','035/045'],['014/035','025/014'],['025/123','013/045'],
   ['245/123','014/035'],['345/235','015/014'],['014/034','235/125'],['025/245','014/035'],
   ['034/025','245/123'],['014/035','245/124'],['025/124','014/035'],
   ['245/125','014/035'],['345/235','015/014'],['024/245','014/035'],['025/245','014/035'],
   ['014/025','234/245'],['345/235','015/014'],['245/123','014/035'],['125/125','014/045'],
   ['245/024','013/035'],['134/035','245/125'],['025/124','014/035'],['014/014','345/235'],
   ['345/125','015/013'],['245/125','014/035'],['024/024','345/235'],['235/125','014/035']
  ]
  const index=reservations.flat().indexOf(q.reservation)
  const [a,b]=tastes.flat()[index].split('/')
  if(s.phase==='play'){
   q.pick=Number(pick(a));q.extra=Number(pick(b))
   if(Math.random()<.3)q.story=(q.truth+1+int(2))%3
  }else{
   const d=s.d
   const suspicion=d.plates.map(([x,y],i)=>i===p?-1:x<0?Math.random():Number(!a.includes(x))+Number(!b.includes(y))+Number(d.stories[i]!==q.truth)*.45+Number(d.replies[i]===1)*.5+Math.random()*1.35)
   q.pick=suspicion.indexOf(Math.max(...suspicion))
  }
 },
 resolve(g){
  const {s}=g
  if(s.phase==='play'){
   if(!s.pr.some(q=>q.pick>=0)){end(g,'Sin pedidos. Pasamos a la siguiente mesa.');return}
   s.d.orders=s.pr.map(q=>q.pick<0?'Sin pedido':starters[q.pick]+' · '+desserts[q.extra])
   s.d.plates=s.pr.map(q=>[q.pick,q.extra])
   s.d.stories=s.pr.map(q=>q.story)
   s.d.asks=ids(g).map(()=>-1);s.d.replies=ids(g).map(()=>-1)
   phase(g,'vote',42)
   s.pr.forEach((q,i)=>{q.options=g.names.map((n,j)=>i===j?null:n);delete q.more;q.label='Voto secreto';q.autoAt+=4;q.clue+=' · ◆ '+s.d.prompt[q.truth+1]})
   return
  }
  const spy=s.hidden.spy,n=s.pr.filter(q=>q.pick===spy).length,found=n>s.pr.length/2
  s.d.spy=spy;s.d.found=found;s.d.counts=ids(g).map(i=>s.pr.filter(q=>q.pick===i).length)
  s.d.menus=s.hidden.menus
  s.d.truths=s.pr.map(q=>q.truth);s.d.lies=s.pr.map(q=>q.truth!==q.story)
  const voted=s.d.counts.some(Boolean)
  if(voted)s.pr.forEach((q,i)=>{if(found?i!==spy:i===spy)g.scores[i]+=found?1:2})
  end(g,voted?(found?'¡Cazado! Grupo +1':'¡Se escapa! Infiltrado +2')+' · '+n+(n===1?' voto':' votos')+' (mínimo '+(Math.floor(s.pr.length/2)+1)+')':'Sin votos. No se reparten puntos.')
  s.duration=7;s.until=g.t+s.duration
 }
}
const runes=['☀','◆','★','☾','♣','♥'],glyph=['Sol','Rombo','Estrella','Luna','Trébol','Corazón']
function enamel(k){
 const path=[
  'M0 -34L6 -20L24 -24L20 -6L34 0L20 6L24 24L6 20L0 34L-6 20L-24 24L-20 6L-34 0L-20 -6L-24 -24L-6 -20Z',
  'M0 -34L27 0L0 34L-27 0Z',
  'M0 -34L10 -11L34 -10L15 7L21 31L0 18L-21 31L-15 7L-34 -10L-10 -11Z',
  'M11 -31A32 32 0 1 0 30 14A27 27 0 0 1 11 -31Z',
  'M-7 11C-36 37 -45 -12 -15 -9C-32 -42 32 -42 15 -9C45 -12 36 37 7 11L14 30H-14Z',
  'M0 30C-13 18 -44 -4 -28 -23Q-14 -36 0 -18Q14 -36 28 -23C44 -4 13 18 0 30Z'
 ][k]
 const facets=[
  circle(0,0,15,'#bd651e')+circle(0,-1,12,'url(#gem0)'),
  silhouette('M0 -31L-23 0H0L23 0L0 31Z','#fff7')+silhouette('M0 -18L14 0L0 18L-14 0Z','#12346770'),
  silhouette('M0 -30V0L-30 -9L-9 -10ZM0 0L19 28L13 6L30 -9Z','#fff6'),
  silhouette('M16 -14l3 8l8 3l-8 3l-3 8l-3 -8l-8 -3l8 -3Z','#fff6af'),
  circle(-18,1,6,'#efffff88')+circle(-5,-19,7,'#efffff88'),
  silhouette('M-25 -14Q-19 -30 -7 -19Q-16 -19 -20 -10Z','#fffe')
 ][k]
 return '<path d="'+path+'" stroke="#4b2319" stroke-width="5" transform="translate(0 3)"/><path d="'+path+'" fill="url(#gem'+k+')" stroke="#ffe2a1" stroke-width="2.5"/>'+facets
}
function museumVault(s,names,t,p){
 const d=s.d,open=s.phase==='result',age=t-s.start
 const shake=s.phase==='retry'&&age<.55?Math.sin(sceneTime(age)*42)*7*(1-age/.55):0
 t=sceneTime(t)
 const brass='url(#brass)',jade='#7af4c9',ready=s.ready.filter(Boolean).length
 const relic=[
  silhouette('M0 -26L24 -6L0 26L-24 -6Z',brass)+silhouette('M0 -17L15 -5L0 14L-15 -5Z','url(#gem4)')+silhouette('M0 -17V14L-15 -5Z','#fff6'),
  silhouette('M-30 -14L-13 0L0 -22L13 0L30 -14L21 16H-21Z',brass)+line(-20,20,20,20,'#ffc980',4)+[-27,0,27].map(x=>circle(x,x?-12:-22,4,'#ffe7aa')+circle(x*.56,6,4,x?'#702451':'#01a493')).join(''),
  box(-27,-18,54,39,brass,9)+box(-23,-14,46,26,'#87322a',3)+line(-26,-2,26,-2,'#ffcb71',4)+[-17,17].map(x=>line(x,-16,x,17,'#dd9138',4)).join('')+box(-7,-6,14,13,brass,2)+circle(0,0,3,'#45182b')
 ][s.r-1]
 const defs=paint('brass','#ffefb5','#cb8241','#7f401f','#ffdf8d','#9c5328')+paint('stone','#073938','#091723','#164244')+
 ['#fd9c15','#1580ce','#ff751d','#7277dc','#039379','#c0164f'].map((c,i)=>paint('gem'+i,'#fff5cd',c,'#5c273d')).join('')+
 '<radialGradient id="aura19"><stop stop-color="#b9ffe1" stop-opacity=".85"/><stop offset="1" stop-color="#64ffd4" stop-opacity="0"/></radialGradient>'
 const wings=[0,1].map(i=>'<g transform="translate('+(i?640:0)+' 0) scale('+(i?-1:1)+' 1)">'+
  range(6).map(j=>groupAt(j*12,j*4,silhouette('M56 11Q165 10 228 42L218 55Q94 39 56 11',brass))).join('')+
  silhouette('M38 5Q197 7 296 38L280 46Q99 35 38 5','#ffe49a')+
  range(8).map(j=>groupAt(99+24*j,17+j*3,silhouette('M-9 -3L10 0L0 5Z',j<ready*8/names.length?jade:'#784322'))).join('')+
  '<path d="M17 99V20H49M25 97L70 52H240M28 247V286H258" fill="none" stroke="#f6c77e" stroke-width="2"/>'+
  [21,283].map(y=>circle(18,y,9,brass)+circle(18,y,5,'#03564d')).join('')+'</g>').join('')
 const rays=open?'<g class="vaultRays">'+range(16).map(i=>'<path transform="rotate('+i*22.5+')" d="M-2 -38L0 -85L2 -38Z" fill="#ffefae"/>').join('')+'</g>':''
 const arch=defs+box(0,0,640,304,'url(#stone)')+
  range(17).map(i=>groupAt(40*i,165,silhouette('M0 -123L33 0L0 122L-33 0Z','#06131a40'))).join('')+
  wings+groupAt(320,48,circle(0,0,47,brass)+circle(0,0,42,'#0b2728')+
  (open?circle(0,0,91,'url(#aura19)'):'')+range(4).map(j=>'<path transform="rotate('+j*90+')" d="M3 -38A38 38 0 0 1 38 -3" fill="none" stroke="'+(s.ready[j%names.length]?jade:'#875431')+'" stroke-width="4"/>').join('')+rays+'<g class="vaultRelic">'+relic+'</g>')+
  range(open?40:13).map(i=>groupAt(23+i*107%599,103-((i*37+t*(open?36:8))%98),silhouette('M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z',open?'#fffac6':'#ffe7a988'))).join('')
 return svg('<svg width="640" height="304" overflow="hidden">'+arch+groupAt(shake,0,d.wheels.map((k,i)=>{
  const lock=open||s.ready[i%names.length],mine=s.pr[p]?.own.includes(i),rim=lock?jade:brass
  const spin=d.spins[i],angle=spin*60
  return groupAt(101+i*146,171,
   (open?'<g class="vaultSeal" style="animation-delay:'+i*.15+'s"><circle r="66" fill="none" stroke="#fffacc" stroke-width="5"/></g>':'')+
   box(-35,-111,70,43,mine?'#ffe0a2':'#041819',20)+text(0,-79,abc[i]+(lock?' ✓':''),30,mine?'#321e18':lock?jade:'#ffce87')+
   circle(0,3,71,'#040f16')+circle(0,0,68,rim)+circle(0,0,62,'#422a23')+
   '<g style="transform:rotate('+angle+'deg);transition:transform .19s ease-out">'+
   range(24).map(j=>'<g transform="rotate('+j*15+')">'+(j%4?line(0,-58,0,-54,'#cf985b',2):silhouette('M0 -62L5 -56L0 -50L-5 -56Z',j?'#ffe4a3':jade))+'</g>').join('')+'</g>'+
   circle(0,0,50,rim)+circle(0,0,46,'url(#stone)')+
   (lock?circle(0,0,46,'url(#aura19)'):'')+enamel(k)+
   silhouette('M-12 -72L12 -72L0 -59Z',lock?jade:'#ffecb3')+
   box(-68,77,136,35,'#081a20',14)+text(0,103,glyph[k],25,lock?jade:'#fff5da'))
 }).join(''))+'</svg>',304)
}
modules[19]={
 setup({s,names,t,limit}){
  const key=s.hidden.key=range(4).map(()=>int(6))
  s.d.wheels=key.map(x=>(x+1+int(5))%6)
  s.d.spins=[0,0,0,0]
  s.d.rings=range(4).map(()=>s.r===1?range(6):shuffle(range(6)))
  const shift=1+(s.r-1)%(names.length-1)
  s.pr.forEach((q,i)=>{
   q.special=true;q.own=range(4).filter(w=>w%names.length===i)
   q.clue='◉ Lee en voz alta · '+range(4).filter(w=>(w+shift)%names.length===i).map(w=>abc[w]+' = '+glyph[key[w]]+' '+runes[key[w]]).join(' · ')
  })
  s.until=limit;s.duration=Math.max(1,limit-t)
 },
 board({s,names,t},p){
  const mine=s.pr[p],open=s.phase==='result'
  const feedback=s.d.retry?'−10 s · '+s.d.hits+'/4 bien · Revisad '+abc[s.d.check]+' primero':s.r>1?'Nuevo orden de símbolos · Fallo −10 s':
   mine?'Escucha al grupo y gira '+mine.own.map(w=>abc[w]).join(' y ')+'. Fallo −10 s.':
   'Leed las pistas en voz alta. Ajustad vuestras ruedas y confirmad. Fallo −10 s.'
  return title('Vitrina '+s.r+' · '+['El amuleto','La corona','El tesoro'][s.r-1])+museumVault(s,names,t,p)+
   (open?'<div class="vaultCode">'+s.d.wheels.map((k,i)=>'<span style="animation-delay:'+i*.15+'s">'+abc[i]+' · '+glyph[k]+'</span>').join('')+'</div>':note(feedback))
 },
 hand({s},p){
  return s.pr[p].own.map(w=>{
   const order=s.d.rings[w],idx=order.indexOf(s.d.wheels[w])
   return '<div class="pad pzpad">'+button(s,'back',w,'↶ '+glyph[order[(idx+5)%6]])+
    '<strong>↻ '+abc[w]+'<br>'+glyph[s.d.wheels[w]]+'</strong>'+button(s,'turn',w,glyph[order[(idx+1)%6]]+' ↷')+'</div>'
  }).join('')
 },
 action({s},p,a,n){
  if(!s.pr[p].own.includes(n))return
  const step=a==='turn'+s.seq?1:a==='back'+s.seq?-1:0
  if(step){
   const order=s.d.rings[n]
   s.d.wheels[n]=order[(order.indexOf(s.d.wheels[n])+step+6)%6]
   s.d.spins[n]+=step
  }
 },
 resolve(g){
  const s=g.s
  if(g.t>=g.limit){g.done=true;return}
  s.d.hits=s.d.wheels.filter((k,w)=>k===s.hidden.key[w]).length
  if(s.d.hits===4){team(g);end(g,'¡Vitrina abierta! · +1 para todos');return}
  s.d.check=s.d.wheels.findIndex((k,w)=>k!==s.hidden.key[w])
  g.limit=Math.max(g.t,g.limit-10);s.d.retry=true;phase(g,'retry',Math.max(0,g.limit-g.t))
 },
 robot({s},p){s.pr[p].own.forEach(w=>s.d.wheels[w]=s.hidden.key[w])}
}
// Cada dibujo es una cuadrícula original de 10 × 10. Dos niveles intermedios
// agregan los colores antes de enviar el mosaico actual a los clientes.
const sprites=[
 ['Fresa','..g...gg../...gggg.../.rrggggrr./rrrryrrrrr/rryrrrryrr/rrrrryrrrr/.ryrrrryr./..rrryrr../...rrrr.../....rr....'],
 ['Piña','...g.g.g../..gggggg../...gggg.../..yyyyyy../.yyoyyoyy./.yoyyyoyy./.yyyoyyyy./.yoyyyoyy./..yyoyyy../...yyyy...'],
 ['Cereza','....gggg../...gagggg./...a.a..../..a...a.../.rrr..a.../rwrrr.rrr./rrrrrrwrrr/.rrr.rrrrr/......rrr./..........'],
 ['Limón','.....gg.../....gggg../...ayyy.../..yywyyy../.yywyyyyy./.yyyyyyyy./..yyyyyy../...yyyyy../.......yy./..........'],
 ['Zanahoria','......g.g./.....ggggg/....ogg.g./...ooooo../..oooooo../..yoooo.../.ooooo..../.oooo...../.oo......./o.........'],
 ['Helado','...pppp.../..ppwppp../..pppppp../.wwwwwwww./.wwwwwwww./..oooooo../...oyyo.../...oooo.../....oo..../....oo....'],
 ['Champiñón','...rrrr.../..rwwrrr../.rrwwrrwr./.rrrrrwwr./wwrrwrrrrr/wwrwwwrrww/.rrrrrrrr./...wwww.../...wwww.../..wwwwww..'],
 ['Sandía','........../.....r..../....rrr.../...rkrrr../..rrrkrkr./.rrkrrrrrr/grrrrrrrrg/ggwwwwwwgg/.gggggggg./...gggg...'],
 ['Manzana','.....a.gg./....aggg../..rrr.rrr./.rrrrrrrrr/rwwrrrrrrr/rwrrrrrrrr/rrrrrrrrrr/.rrrrrrrr./..rrrrrr../..rr..rr..'],
 ['Pera','.....aggg./....aggg../....yy..../...yyyy.../...yyyy.../..yywyyy../.yywyyyyy./.yyyyyyyy./.yyyyyyyy./..yyyyyy..'],
 ['Fantasma','...wwww.../..wwwwww../.wwwwwwww./.wkkwwkkw./.wkbwwkbw./.wwwwwwww./.wwwwwwww./.wwwwwwww./.ww.ww.ww./.w..ww..w.'],
 ['Planeta','...bbbb.../..bbccbb../.bbbcccbb./.bbbbbbbyy/.bbbbbyyy./..byyyybb./.yyyybbcb./yybbccbb../...bbbb.../..........'],
 ['Estrella','....yy..../....yy..../...yyyy.../yyyyyyyyyy/.yykyykyy./..yyyyyy../..yyyyyy../..yy..yy../.yy....yy./..........'],
 ['Corona','....yy..../y...yy...y/yy.yyyy.yy/yyyyyyyyyy/.yyyrryyy./.yyyyyyyy./.ybyyyyby./.oooooooo./.yyyyyyyy./..........'],
 ['Medusa','...pppp.../..pwpppp../.pwpppppp./.pppppppp./.ppkppkpp./.pppppppp./..b.b..b../.b...b..b./..b.b..b../.b...b....'],
 ['Pulpo','...rrrr.../..rprrrr../..rrrrrr../..rwrrwr../..rkrrkr../..rrrrrr../.rrrrrrrr./rr.r..r.rr/r.rr..rr.r/..r....r..'],
 ['Cangrejo','r.r....r.r/rrr....rrr/.r.w..w.r./..rkkkkr../..rrrrrr../.rrrrrrrr./r.rrrrrr.r/.r.r..r.r./r.r....r.r/..........'],
 ['Pez','........../...oo...../..oooo...o/.oowooo.oo/ookwoooooo/oooooyo.oo/.ooooo...o/..ooo...../........../..........'],
 ['Flor','...pppp.../..pppppp../.pppyyppp./.pppyyppp./..pppppp../...pppp.../....gg..gg/.gg.ggggg./..gggg..../....g.....'],
 ['Diamante','........../..cccccc../.cbbbbbbc./cbbccccbbc/bbbbbbbbbb/.bbccccbb./..bbccbb../...bbbb.../....bb..../..........'],
 ['Cámara','...aaaa.../..awwwwa../aaaaaaaaaa/awkkbbkkka/akkbbbbkka/akkbccbkkr/akkbbbbkka/akkkbbkkka/aaaaaaaaaa/..........'],
 ['Reloj','...rrrr.../..rwwwwr../.rwwkwwwr./rwwwkwwwwr/rwwwkkkwwr/rwwwwwwwwr/.rwwwwwwr./..rwwwwr../...rrrr.../..........']
].map(([n,str])=>[n,str.split('/')])
const palette={'.':'#182940',b:'#448dff',c:'#8bfaff',g:'#56c95b',r:'#ff4f59',y:'#ffda58',a:'#b57339',o:'#ff913e',p:'#fa88bc',w:'#fff4da',k:'#221526'}
function mosaic(id,n){
 const grid=sprites[id][1]
 return range(n).map(j=>range(n).map(i=>{
  const count={}
  for(let y=Math.floor(j*10/n);y<Math.floor((j+1)*10/n);y++)
   for(let x=Math.floor(i*10/n);x<Math.floor((i+1)*10/n);x++){const k=grid[y][x];count[k]=(count[k]||0)+1}
  return Object.keys(count).sort((a,b)=>count[b]-count[a])[0]
 }).join(''))
}
const pixelValue=g=>Math.max(1,3-Math.floor((g.t-g.s.start)/6))
// El monitor izquierdo muestra el valor y el derecho, el tiempo de la fase.
// En la revelación los dos pilotos reaccionan al resultado local o del grupo.
function pixelPilot(x,y,color,time,face){
 const bob=Math.round(Math.sin(time*3+x)*3)
 const body=box(-32,-22,64,44,color,5)+box(-27,-17,54,30,'#120f32',3)+
  box(-18,20,10,7,color,0)+box(8,20,10,7,color,0)+
  box(-3,-34,6,13,'#aa8dcf',0)+box(-6,-39,12,9,color,0)+
  [-1,1].map(a=>groupAt(a*12,-6,face<0?
   '<path d="M-5 -4L5 6M5 -4L-5 6" stroke="#ff8098" stroke-width="4"/>':
   face>0?silhouette('M-7 3V-3H-4V-7H4V-3H7V3H3V-2H-3V3Z',color):box(-3,-5,7,10,color,0))).join('')+
  box(-6,6,12,3,color,0)+box(-43,-9+bob,8,19,color,1)+box(35,-9-bob,8,19,color,1)
 return groupAt(x,y+bob,body)
}
function pixelStage(s,t,p){
 const d=s.d,q=s.pr[p],over=s.phase==='result',time=sceneTime(t),n=d.pixels.length,l=240/n
 const left=Math.max(0,s.start+6*(4-d.value)-t)
 const face=over?((q?q.earned:d.hits)?1:-1):0
 const green=face<0?'#ff8b96':'#baff65',cyan='#75faff',pink='#ff70be'
 const sky=paint('arcadeSky','#100c30','#35215e','#ad398a','#ff875b')+
  paint('arcadeMetal','#746aae','#352358','#170f37','#6754a2')+
  box(0,0,640,306,'url(#arcadeSky)',0)+
  range(32).map(i=>groupAt(i*137%640,7+i*47%146,i%5?box(0,0,3,3,'#fff9',0):silhouette('M-5 0L-1 -1L0 -6L1 -1L5 0L1 1L0 6L-1 1Z',cyan))).join('')+
  [75,565].map(x=>groupAt(x,175,circle(0,0,62,'#ffb16b')+range(7).map(i=>box(-63,-20+i*10,126,1+i,'#b44384',0)).join(''))).join('')+
  range(32).map(i=>groupAt(i*20,201-i*37%68,box(0,0,21,100,'#201540',0)+range(4).map(j=>box(3+j%2*9,6+Math.floor(j/2)*10,5,5,(i+j)%3?'#3f346b':pink,0)).join(''))).join('')+
  box(0,235,640,71,'#180f33',0)+range(19).map(i=>line(320+(i-9)*38,235,320+(i-9)*76,306,'#7c3a98',1)).join('')+
  range(6).map(i=>line(0,235+i*i*2.7,640,235+i*i*2.7,'#a148a1',1.5)).join('')
 const pods=[0,1].map(i=>{
  const color=i?cyan:green,x=i?552:88
  const label=over?(i?'ACIERTOS':q?'GANAS':'RONDA'):(i?'SEGUNDOS':d.value===1?'PUNTO':'PUNTOS')
  const score=over?(i?d.hits+'/'+s.ready.length:q?'+'+q.earned:s.r+'/'+s.rounds):i?Math.ceil(left):'+'+d.value
  return pixelPilot(x,63,color,time,face)+groupAt(x,104,
   box(-70,4,140,119,'#09061b',10)+box(-70,0,140,116,color,10)+box(-67,3,134,110,'#120e2c',8)+
   text(0,59,score,String(score).length>3?35:53,color)+text(0,87,label,21,'#fff')+
   range(6).map(j=>box(-57+j*20,98,15,7,over||j<(i?left:d.value*2)?color:'#47345c',0)).join('')+
   box(-49,128,98,9,'#17102d',1)+range(5).map(j=>box(-39+j*16,130,10,4,color,0)).join(''))
 }).join('')
 const bezel=box(174,6,292,296,'#100825',18)+box(176,2,288,294,'url(#arcadeMetal)',18)+
  box(183,10,274,278,over?green:cyan,15)+box(186,13,268,272,'#28194d',13)+box(195,22,250,250,'#080f22',5)
 const screen=d.pixels.map((row,y)=>[...row].map((c,x)=>{
  const X=200+x*l,Y=27+y*l
  return box(X,Y,l-1,l-1,palette[c],2)+(c==='.'?'':silhouette('M'+X+' '+Y+'h'+(l-1)+'l-4 4h-'+(l-9)+'v'+(l-9)+'l-4 4Z','#ffffff49')+box(X+1,Y+l-5,l-3,4,'#0e003738',0))
 }).join('')).join('')+box(200,27+Math.floor(time*62)%237,240,3,'#ffffff24',0)
 const burst=over?range(24).map(i=>box((i%2?485:8)+i*33%140,(i*47+time*55)%300,4,8,[pink,green,cyan][i%3],0)).join(''):''
 return svg('<svg width="640" height="306" overflow="hidden">'+sky+pods+bezel+screen+burst+'</svg>',306)
}
modules[22]={
 setup(g){
  const s=g.s
  if(s.r===1)s.secretDeck=shuffle(range(sprites.length))
  const id=s.hidden.id=s.secretDeck[s.r-1]
  // Primero un rival de color parecido, después dos alternativas distintas.
  const hue=i=>{
   const counts={}
   for(const c of sprites[i][1].join(''))if(c!=='.')counts[c]=(counts[c]||0)+1
   return Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]
  }
  const candidates=shuffle(range(sprites.length).filter(x=>x!==id)),color=hue(id)
  const rival=candidates.find(x=>hue(x)===color)??candidates[0]
  const choices=shuffle([id,rival,...candidates.filter(x=>x!==rival).slice(0,2)])
  s.hidden.answer=choices.indexOf(id)
  s.d.options=choices.map(x=>sprites[x][0])
  s.pr.forEach(q=>{q.options=s.d.options;q.autoAt+=int(3)*6})
  modules[22].update(g)
 },
 wait({s},p){
  const q=s.pr[p]
  return note('¿Acertará más de la mitad? · Sin puntos')+pad(button(s,'bet',0,'No',q.bet===0),button(s,'bet',1,'Sí',q.bet===1))
 },
 action({s},p,a,n){
  if(s.ready[p]&&a==='bet'+s.seq&&n<=1)s.pr[p].bet=n
 },
 update(g){const {s}=g,v=pixelValue(g);if(v!==s.d.value){s.d.value=v;s.d.pixels=mosaic(s.hidden.id,[0,10,6,4][v])}},
 board({s,t},p){
  const q=s.pr[p],d=s.d,over=s.phase==='result'
  const msg=over?(q?(q.earned?'¡Acierto!':q.pick<0?'Se acabó el tiempo':'Elegiste '+q.options[q.pick]):''):
   s.ready[p]?'Respuesta guardada por '+q.value+(q.value===1?' punto':' puntos'):
    d.value===1?'Última pista · Un toque cierra tu respuesta.':'Cada 6 s hay más detalle y 1 punto menos. Un toque decide.'
  const options=p<0&&!over?'<div class="arcadeMenu">'+d.options.map(x=>'<span>'+x+'</span>').join('')+'</div>':''
  const bet=over&&q?.bet!=null?note((q.bet===Number(d.hits>s.ready.length/2)?'✓ Buena predicción':'Falló tu predicción')+' · '+d.hits+' de '+s.ready.length+' aciertos'):''
  return pixelStage(s,t,p)+options+(msg?note(msg):'')+bet
 },
 resolve(g){
  const s=g.s,id=s.hidden.id
  s.d.pixels=mosaic(id,10);s.d.hits=0
  s.pr.forEach((q,i)=>{if(q.pick===s.hidden.answer){g.scores[i]+=q.value;s.d.hits++}})
  end(g,'Era… '+sprites[id][0])
 },
 robot(g,p){const s=g.s;s.pr[p].value=pixelValue(g);s.pr[p].pick=Math.random()<(4-s.d.value)*.29?s.hidden.answer:int(4)}
}
const districts=['Faro','Bosque','Playa','Teatro','Plaza','Mercado','Puerto','Jardín','Estadio']
// Ilustraciones a escala local. Los trazos y el relleno comparten la paleta de cada escena.
const ink=(d,fill='none',stroke='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const place=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`
const fade=(id,a,b)=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
// Cada barrio es una postal a escala local. Los edificios y árboles se
// reutilizan por referencia para aligerar el mapa en los mandos.
const skyDefs=[]
function weatherDefs(r){
 if(skyDefs[r])return skyDefs[r]
 const [sky,horizon]=[['#276f9b','#ffc683'],['#158cb3','#9cf3e3'],['#7c5896','#ffab76'],['#243d7e','#db8594'],['#171d50','#645fb0']][r-1]
 const cream='#ffe6a9',dark='#122e4b',red='#ff6556'
 return skyDefs[r]=fade('wxSky',sky,horizon)+fade('wxSea','#188fa8','#144872')+fade('wxCloud','#ffffff','#99dcff')+
 '<defs><clipPath id="wxCrop">'+box(-100,-33,200,75,'white',10)+'</clipPath>'+
 '<g id="wxHouse">'+box(-12,-19,24,30,'currentColor',1)+ink('M-16 -18L-6 -30H7L16 -18Z',red)+
 ink('M-16 -18L-6 -30H0L-7 -18V10H-12V-18Z','#5d24475e')+box(-3,-13,6,9,dark,2)+box(5,-13,5,9,cream,2)+box(-2,1,7,10,dark,2)+'</g>'+
 '<g id="wxFir">'+ink('M-2 0V-11H2V0Z','#723d3f')+ink('M0 -46L-13 -23H-9L-17 -6H17L9 -23H13Z','currentColor')+ink('M0 -46L13 -23H9L17 -6H0Z','#113c574d')+ink('M-9 -26L0 -46L-3 -32Z','#daffab9c')+'</g>'+
 '<g id="wxFlags">'+ink('M-100 -30Q0 3 100 -30','none',dark,2)+range(11).map(j=>place((j-5)*18,-14-(j-5)**2*.52,ink('M-5 0L1 10L6 0Z',[cream,red,'#93ffdb'][j%3]))).join('')+'</g>'+
 '<g id="wxBloom">'+range(6).map(n=>circle(9*Math.cos(n*Math.PI/3),9*Math.sin(n*Math.PI/3),7,'currentColor')).join('')+circle(0,0,6,'#73354f')+circle(-1,-2,3,cream)+'</g>'+
 '<g id="wxGull">'+ink('M-10 -3Q-3 -4 0 2Q3 -4 10 -3','none','#f8fff8',2)+'</g></defs>'
}
function weatherScene(i,r,t){
 const cream='#ffefbd',red='#ff624f',blue='#163152',gold='#ffd362',aqua='#8dfaff'
 const use=(id,x,y,z=1,c=cream)=>'<use href="#wx'+id+'" transform="translate('+x+' '+y+') scale('+z+')" color="'+c+'"/>'
 const water=[0,2,6].includes(i),city=[3,4,5].includes(i)
 let art=box(-100,-33,200,80,'url(#wxSky)',0)
 if(!city){
  const sun=i===2?-54:60
  art+=circle(sun,-14,18,'#fff6bb33')+circle(sun,-14,11,r>3?'#fffadb':gold)+
   (r>3?circle(sun-4,-17,9,'#383d7d'):'')+use('Gull',-69+Math.sin(t*.6+i)*7,-19,.8)+use('Gull',-46,-11,.53)
 }
 art+=ink('M-100 7L-77 -10L-66 -5L-43 -17L-8 9L25 -10L54 0L86 -13L100 -3V26H-100Z','#385575')+
 ink('M-100 -8L-76 6L-56 -2L-15 11L41 6L82 -4L100 3V35H-100Z','#195664')
 if(water){
  art+=box(-100,5,200,30,'url(#wxSea)',0)+range(8).map(n=>{
   const x=-92+n*24+5*Math.sin(t*1.6+n),y=11+n%3*6
   return line(x,y,x+12,y,n===6?gold:'#73d8da',2)
  }).join('')
 }else{
  art+=ink('M-100 4Q0 -6 100 4V36H-100Z',city?'#b87468':'#3e996c')+
   ink('M-100 13Q0 0 100 13V36H-100Z',city?'#e7aa73':'#82bf65')
  if(city)art+=[-87,-62,-41,41,62,87].map((x,j)=>use('House',x,3,j%2?.8:1.04,[gold,'#8bd9c5','#f48d71'][j%3])).join('')+use('Flags',0,0)
  ;[-84,-62,61,83].forEach((x,j)=>art+=use('Fir',x,22,city?.62:j%2?.7:1,['#185a54','#4da959'][j%2]))
 }
 art+='<ellipse cx="0" cy="23" rx="38" ry="5" fill="#06253c66"/>'
 switch(i){
  case 0:{
   const beam=90*Math.sin(t*.85)
   art+=ink('M-47 29L-29 12L15 10L43 29Z','#473754')+ink('M0 -15L'+beam+' -30V-4Z','#fffab896')+
    ink('M-17 19L-10 -12H10L17 19Z',cream)+ink('M-13 0H13L15 9H-15ZM-15 -19L0 -30L15 -19Z',red)+
    box(-10,-19,20,10,blue,1)+box(-7,-18,14,8,gold,1)+line(-15,-9,15,-9,blue,4)+box(-4,8,8,12,blue,3)
   break
  }
  case 1:
   art+=use('Fir',-37,21,1,'#0e6059')+use('Fir',27,23,1.18,'#42b677')+use('Fir',0,23,1.2,'#bade69')+
    use('House',-24,17,.74,gold)+ink('M-46 28L-25 16L-13 16L-25 28Z','#ffde90')
   break
  case 2:
   art+=ink('M-100 27Q-66 6 -17 13T100 13V35H-100Z','#f3bf74')+
    ink('M-10 20L5 -20M-24 21H14',cream,cream,4)+ink('M-34 -12Q6 -44 39 5Z',red)+ink('M-17 -8Q-12 -20 6 -23L-6 -6ZM6 -23Q23 -17 25 2L13 -1Z',cream)+
    circle(33,14,10,cream)+ink('M33 4Q22 12 33 24Q44 13 33 4',red)
   break
  case 3:
   art+=box(-31,-9,62,31,'#8c384c',2)+ink('M-14 20V-7H14V20L0 6Z',red)+
    [-27,-17,17,27].map(x=>box(x-3,-8,6,28,cream,1)).join('')+
    ink('M-40 -9L0 -29L40 -9Z M-36 18H36V24H-36Z',cream)+ink('M-24 -13L0 -25L24 -13Z',red)+circle(0,-18,4,gold)
   break
  case 4:
   art+=ink('M-35 7H35Q27 23 0 23Q-27 23 -35 7M-19 -9H19Q0 10 -19 -9',cream)+line(-30,9,30,9,aqua,4)+
    ink('M0 10V-13Q-9 -31 -19 -18M0 -13Q9 -31 19 -18M0 -13V-27','none',aqua,4)+
    [-1,1].map(side=>circle(22*side,-16+(t*11)%16,2.5,aqua)).join('')
   break
  case 5:
   art+=box(-32,-12,64,34,cream,1)+box(-26,-6,52,21,blue,1)+range(7).map(n=>box(-35+n*10,-22,10,20,n%2?cream:red,4)).join('')+
    range(6).map(n=>circle(-20+n*8,10,5,['#baff77',gold,red][n%3])).join('')+box(-28,14,56,6,'#c07043',1)
   break
  case 6:
   art+=use('House',-81,1,.8,red)+use('House',-60,1,.63)+
    place(0,Math.sin(t*2)*2,ink('M-35 7H36L20 21H-20Z',red)+ink('M-3 -26V3H-29ZM2 -21V3H25Z',cream)+ink('M1 -28H18L1 -20Z',gold)+line(-28,12,28,12,cream))
   break
  case 7:
   art+=[-30,30,0].map((x,j)=>line(x,-5,x,25,'#265b52',5)+use('Bloom',x+Math.sin(t+j)*2,j===2?-12:2,1,['#f98589','#ff7142',gold][j])).join('')
   break
  case 8:
   art+=box(-42,-23,84,47,cream,14)+box(-37,-18,74,37,'#218957',9)+
    ink('M0 -18V19M-37 -9H-25V9H-37M37 -9H25V9H37','none',cream)+circle(0,0,10,cream)+circle(0,0,8,'#218957')+
    circle(Math.sin(t*1.6)*20,Math.cos(t*2)*8,4,'#fff')
 }
 return art
}
const weatherTravel=steps=>Math.min(3.3,steps/1.7)
const windDir=['↑','→','↓','←']
modules[24]={
 setup({s}){
  let cell=s.r===1?4:int(9)
  const {d,pr,hidden}=s
  d.origin=cell;d.arrows=pr.map(()=>null);hidden.route=[cell];hidden.turns=[]
  pr.forEach((q,i)=>{
   const available=[Math.floor(cell/3),2-cell%3,2-Math.floor(cell/3),cell%3]
   const delta=[-3,1,3,-1],double=s.r>=3&&available.includes(2)&&(i%2===0||s.r===5)
   const valid=range(4).filter(j=>available[j]>=(double?2:1))
   const forward=valid.filter(j=>cell+delta[j]!==hidden.route.at(-2))
   const direction=pick(forward.length?forward:valid)
   for(let j=0;j<(double?2:1);j++){
    cell+=delta[direction];hidden.route.push(cell);hidden.turns.push(i)
   }
   q.wind=windDir[direction]+(double?'×2':'')
   q.clue='Turno '+(i+1)+' · '+q.wind+' · '+(double?'2 casillas':'1 casilla')
   q.options=districts
  })
 },
 counting({s,t}){return sceneTime(1)&&t-s.start<weatherTravel(s.d.route.length-1)},
 board({s,t,names},p){
  const d=s.d,over=!!d.route,route=d.route||[d.origin],last=route.length-1,elapsed=t-s.start
  const step=last&&sceneTime(1)?last*Math.min(1,Math.max(0,elapsed/weatherTravel(last))):last
  const k=Math.floor(step),loc=route[k],next=route[k+1]??loc,landed=over&&k===last
  t=sceneTime(t)
  const x=i=>110+i%3*210,y=i=>37+Math.floor(i/3)*102
  const chosen=s.pr[p]?.pick,correct=route[last],turn=d.turns?.[k]
  const town=districts.map((name,i)=>{
   const active=i===loc,selected=i===chosen,hit=landed&&i===correct
   const color=hit?'#8efabc':selected?landed?'#ff9379':'#ffe18a':active?'#87efff':'#305872'
   const votes=landed&&d.votes[i]?circle(-78,43,14,color)+text(-78,51,d.votes[i],21,hit?'#123348':'white'):''
   return place(x(i),y(i),box(-103,-35,206,98,color,12)+
    '<g clip-path="url(#wxCrop)">'+weatherScene(i,s.r,t)+'</g>'+
    box(-100,26,200,34,hit||selected?color:'#092139',9)+text(0,52,name,26,hit||selected?'#102937':'white')+votes+
    (selected&&landed?text(78,52,hit?'✓':'×',26,'#102937'):''))
  }).join('')
  const cx=x(loc)+(x(next)-x(loc))*(step-k)+57,cy=y(loc)+(y(next)-y(loc))*(step-k)-6
  const trail=over?'<polyline points="'+route.slice(0,k+1).map(i=>(x(i)+57)+','+(y(i)-6)).join(' ')+' '+cx+','+cy+'" stroke="#bafcff" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 8" fill="none"/>':''
  const cloud=place(cx,cy+Math.sin(t*2)*2,
   ink('M-21 13C-42 12 -39 -12 -21 -12C-15 -36 14 -33 19 -12C39 -13 43 12 20 13Z','url(#wxCloud)','#14557c',3)+
   ink('M-14 -14Q-9 -27 4 -23','none','white',3)+circle(-8,0,3,'#18415e')+circle(8,0,3,'#18415e')+
   ink(landed&&!d.win?'M-4 8Q0 3 4 8':'M-4 5Q0 10 4 5','none','#18415e',2)+
   (landed?range(6).map(j=>{const h=15+(j*7+t*34)%12;return line(j*9-21,h,j*9-24,h+6,'#a4f6ff',3)}).join(''):''))
  const fx=landed?range(22).map(j=>{
   const h=(j*31+t*75)%305,a=(j*173)%635
   return d.win?place(a,h,box(0,0,5,10,colors[j%8],1)):line(a,h,a-7,h+14,'#acf1ff96',3)
  }).join(''):''
  const strip='<div class="wxWinds">'+d.arrows.map((v,i)=>'<b class="'+(turn===i?'wxNow':!v?'wxWait':i===p?'wxMe':'')+'"><small>'+(i+1)+'</small>'+(v||'·')+'</b>').join('')+'</div>'
  return (p<0?title(over?(landed?'Lluvia en '+districts[correct]:names[turn]+' · '+d.arrows[turn]):'¿Dónde va a llover?'):'')+
   pzMap(s,p,weatherDefs(s.r)+town+trail+cloud+fx,309,3)+strip+
   (over?(!landed?note(names[turn]+' · '+d.arrows[turn]):p<0?'':note(chosen===correct?'✓ Acertaste':chosen>=0?'Elegiste '+districts[chosen]:'Sin pronóstico')):
    note('Salida en '+districts[d.origin]+(s.r>=3?' · ×2 mueve dos casillas':' · Una casilla por flecha')+(p<0?' · Necesitáis '+(Math.floor(d.arrows.length/2)+1)+' aciertos':'')))
 },
 hand({s},p){return s.d.arrows[p]?pad('<button disabled>✓ Viento '+s.pr[p].wind+' enviado</button>'):pad(button(s,'wind',0,'Enviar '+s.pr[p].wind+' al grupo',true))},
 action({s},p,a){if(a==='wind'+s.seq)s.d.arrows[p]=s.pr[p].wind},
 resolve(g){
  const {hidden,d,pr}=g.s,a=hidden.route.at(-1)
  d.route=hidden.route;d.turns=hidden.turns;d.arrows=pr.map(q=>q.wind)
  d.votes=districts.map((_,i)=>pr.filter(q=>q.pick===i).length)
  d.win=d.votes[a]>pr.length/2
  if(d.win)team(g)
  end(g,districts[a]+' · '+d.votes[a]+'/'+pr.length+' aciertos · '+(d.win?'Verbena a salvo':'Todo empapado'))
 },
 robot({s},p){s.pr[p].pick=s.hidden.route.at(-1)}
}
const comics=[
 ['Café con garras','¡CHOF!','#ffb737','#f27261','#52dce4',['esto era descafeinado.','el café me ha pedido la baja.','el lunes lavo al gato.','mi taza tiene olas.','me quedan seis vidas.']],
 ['Reparto orbital','¡FSSS!','#bfe75b','#ff944e','#9685f6',['la pizza va a Marte.','en Saturno no dejan propina.','la piña viene en paz.','la masa está en órbita.','la Tierra pide sin cebolla.']],
 ['El pato del baile','¡CUAC!','#4ce0d6','#ffc438','#f476ae',['la charanga paga el alquiler.','bailar con aletas es legal.','el lago tiene eco.','mi pico suena en estéreo.','el DJ pone pan.']],
 ['Ocho brazos de gira','¡PUM!','#ff9571','#79cbe9','#ffc839',['me faltan dos manos.','la batería venía sin pilas.','cobro por tentáculo.','el confeti sigue en la sopa.','el bis lo hace una gamba.']],
 ['Órbita sobre ruedas','¡ZIP!','#febd49','#ee798e','#67ded2',['mi patín acaba de despegar.','no bajo sin mi pelota.','la nave huele a parque.','el paseo acaba en Venus.','mi perro sabe aparcar.']],
 ['Concierto tropical','¡BIS!','#a6eb83','#ffc14e','#f98090',['el plátano tiene autotune.','el público pide fruta.','mi micro se pela solo.','la selva canta fatal.','el coro cobra en cocos.']]
]
const starts=['Según mi madre,','A partir del lunes,','Aunque suene raro,','En esta empresa,','Con un poco de suerte,','Justo antes de cenar,','Con tanta inflación,','Después de dos cafés,','Si viene la prensa,','En mi defensa,','Mientras nadie mire,','Si preguntan en casa,','Según el contrato,','Cuando hay luna llena,','Por orden del alcalde,','A estas alturas,','En mi barrio,','Como decía mi ex,','Entre tú y yo,','Si esto sale en la tele,','En plena boda,','Con este presupuesto,','Según el horóscopo,','Si llama el jefe,','En primera clase,','Según el tutorial,','En el grupo de padres,','Desde el apagón,','En la versión barata,','Si todo sale bien,']
const punch=['esto cuenta como cardio.','lo paga el ayuntamiento.','nadie ha visto nada.','la culpa es del gato.','todo es un simulacro.','el lunes dimito.','aceptamos devoluciones.','nadie sabe conducir.','me cambio de planeta.','esto se arregla con arroz.','mejor pedimos croquetas.','el jefe trae churros.','esto da créditos de prácticas.','me quedo con el tupper.','mi abuela lo hace sin manos.','hoy se cena de pie.','yo solo venía a por pan.','la fianza ya está perdida.','el seguro cubre la vergüenza.','esto se vende por separado.']
function comicFace(n,t,talk=false){
 const dark='#281932',cream='#fff2ca'
 const fur=['#ff8b38','#a3e872','#fff2ca','#ff6185','#ffce83','#b97548'][n]
 const ear=[
  ink('M-42 -10L-46 -54L-9 -34H9L46 -54L42 -10Z',fur,dark,5)+ink('M-36 -23L-40 -44L-21 -31M36 -23L40 -44L21 -31','#ff7975'),
  line(0,-29,0,-52,dark,5)+circle(0,-54,8,dark)+circle(0,-54,5,'#fb517e'),
  ink('M-21 -27Q-47 -64 -10 -40Q-11 -64 9 -34Z',cream,dark,4),
  [-1,1].map(j=>ink(`M0 22Q${j*43} 59 ${j*54} 19`,'none',dark,20)+ink(`M0 22Q${j*43} 59 ${j*54} 19`,'none',fur,12)).join(''),
  [-1,1].map(j=>place(j*40,-10,box(-14,-26,28,57,dark,14)+box(-10,-22,20,49,'#91412e',10))).join(''),
  [-1,1].map(j=>place(j*41,0,circle(0,0,20,dark)+circle(0,0,16,fur)+circle(0,0,11,'#ffbca5'))).join('')
 ][n]
 const eyes=[-1,1].map(j=>place(j*17,-5,box(-7,-10,14,22,dark,7)+circle(-2,-5,3,'white'))).join('')
 const mouth=talk?circle(0,17,8+3*Math.sin(t*13),dark)+circle(0,20,4,'#ff5770'):n===2?ink('M-24 13Q0 0 24 13Q0 41 -24 13Z','#ff9e26',dark,4):ink('M-12 13Q0 29 12 13','none',dark,4)
 return ear+circle(0,0,43,dark)+circle(0,0,39,fur)+
  (n===4||n===5?circle(0,10,26,cream):'')+
  (t%3>2.82?line(-23,-4,-11,-4,dark,5)+line(11,-4,23,-4,dark,5):eyes)+
  circle(-27,8,5,'#f37169')+circle(27,8,5,'#f37169')+mouth
}
function dubProp(n,final,t){
 const dark='#281932',paper='#fff6d8',gold='#ffd34d',pink='#ff5068',aqua='#50ded1'
 const draw=(d,color,w=4)=>ink(d,color,dark,w),pulse=Math.sin(t*5)
 const star=draw('M0 -16L4 -4L14 0L4 4L0 16L-4 4L-14 0L-4 -4Z',gold,2)
 const notes=ink('M-16 20V-18L17 -26V9M-15 -8L16 -16','none',dark,6)+circle(-23,19,10,dark)+circle(10,9,10,dark)
 if(final)switch(n){
  case 0:return draw('M-53 40Q-63 25 -28 25Q-57 -22 -21 -7Q-8 -52 14 -14Q54 -42 34 8Q53 3 49 24Q69 44 14 43Z','#51c2fa')+
    ink('M-22 8Q-29 -2 -12 5Q-4 -24 9 -3','none',paper,6)+[-1,1].map(j=>place(j*37,-41+j*7*pulse,draw('M0 10Q-18 -14 -5 -14Q9 -12 0 10Z','#9bfaff',3))).join('')
  case 1:return draw('M-20 27Q-20 50 0 '+(60+pulse*5)+'Q19 50 20 27Z',pink)+draw('M-19 2Q-45 3 -37 39L-12 22H12L37 39Q45 3 19 2Z',pink)+
    draw('M-18 28Q-33 -20 0 -60Q33 -20 18 28Z',paper)+draw('M-17 -32L0 -60L17 -32Z',pink)+circle(0,-6,16,dark)+circle(0,-6,12,aqua)+circle(-4,-10,4,paper)
  case 2:return draw('M-12 -7Q-15 -48 14 -45Q30 -41 31 -20Q35 7 0 47L-39 16Z',pink)+draw('M-44 -13Q-18 -20 -6 -3L15 23Q29 36 42 21L50 35Q5 65 -46 33Z',pink)+place(-38,-31,notes,.58)+place(48,-23+pulse*4,star)
  case 3:return draw('M-45 48L-25 -14Q7 -8 12 23Z',gold)+draw('M-34 11L-28 -6L8 22L-7 30Z',pink,3)+
    range(11).map(j=>place(-35+j*8,-24-18*Math.sin(j)+pulse*4,ink('M0 2l6 -9l4 4l8 -13','none',[aqua,pink,dark][j%3],4),.8)).join('')+place(33,8,star)
  case 4:return draw('M-20 3L-48 54H48L20 3Z','#f4f9a4')+draw('M-32 -11C-31 -66 30 -66 32 -11Z',aqua)+
    ink('M-19 -25L-12 -34M-10 -25L-4 -33','none',paper,4)+draw('M-31 -15Q-85 4 -29 14Q0 20 29 14Q85 4 31 -15Z','#ada6ee')+
    [-36,-12,12,36].map(x=>circle(x,2,6,dark)+circle(x,2,4,Math.sin(t*6+x)>0?gold:pink)).join('')
  case 5:return draw('M-15 -6L-8 54H8L15 -6Z','#716fa5')+circle(0,-21,32,dark)+circle(0,-21,27,'#c7eafd')+
    ink('M-24 -22H24M-19 -35H19M-19 -9H19M-8 -45V3M8 -45V3','none','#554778',4)+box(-5,17,10,14,pink,3)+place(44,14+pulse*6,notes,.5)
 }
 switch(n){
  case 0:return draw('M24 -15Q71 -27 55 6Q48 22 21 21Z',gold)+draw('M-41 -19H36Q41 42 0 42Q-41 42 -41 -19Z',paper)+
    draw('M-41 -19Q-20 -41 36 -19Q6 1 -41 -19Z','#9f543e')+ink('M-9 13Q-23 -4 0 6Q19 -4 13 13L0 24Z',pink)+
    [-1,1].map(j=>place(j*13,-32+pulse*3,ink('M0 0q-10 -8 0 -13t0 -15','none',paper,5))).join('')
  case 1:return draw('M-54 -34Q0 -62 54 -34L0 56Z',gold)+draw('M-54 -30Q0 -50 54 -30Q68 -39 53 -47Q0 -67 -53 -47Q-68 -39 -54 -30Z','#dd7737')+
    [[-21,-16],[18,-8],[-4,16]].map(([x,y])=>circle(x,y,11,dark)+circle(x,y,9,pink)+circle(x-3,y-3,3,paper)).join('')+place(1,-23,star,.5)
  case 2:return draw('M-54 -7H-7Q-16 39 15 13L31 24Q-19 67 -29 7H-54Z',gold)+draw('M-42 -9Q8 -9 36 -37V32Q8 5 -42 6Z',gold)+
    draw('M36 -37C57 -34 57 29 36 32C15 30 15 -35 36 -37Z','#df772d')+place(-19,-34+pulse*5,notes,.6)
  case 3:return draw('M-47 -16H47V30Q0 54 -47 30Z',pink)+ink('M-44 -11L-30 33L-14 -7L0 38L14 -7L30 33L44 -11','none',gold,5)+
    draw('M-47 -16C-47 -38 47 -38 47 -16C47 6 -47 6 -47 -16Z',paper)+[-1,1].map(j=>line(j*41,-53,j*7,-18+j*6*pulse,dark,7)+circle(j*7,-18+j*6*pulse,6,'#dd7831')).join('')
  case 4:return draw('M-57 -15Q-43 -6 -31 -6H31Q43 -6 57 -15L58 -2Q47 11 31 11H-31Q-47 11 -58 -2Z',aqua)+
    [-31,31].map(x=>circle(x,19,13,dark)+circle(x,19,9,gold)+circle(x,19,4,dark)).join('')+place(0,0,star,.8)
  case 5:return draw('M-49 -7Q-9 27 29 -41L26 -54L41 -56L43 -39Q62 20 5 35Q-42 44 -49 -7Z',gold)+ink('M-30 10Q13 35 33 -23','none',paper,5)+place(-23,-24,star)
 }
}
function dubStrip(n,t){
 const dark='#281932',paper='#fff6d8',story=comics[n]
 const rays=range(16).map(i=>'<path transform="rotate('+i*22.5+')" d="M-9 -138L0 -29L9 -138Z" fill="'+paper+'" opacity=".46"/>').join('')
 return svg('<defs><pattern id="dubDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.45" fill="#281345" opacity=".21"/></pattern><clipPath id="dubCrop">'+box(-99,-87,198,174,paper,1)+'</clipPath><g id="dubRays">'+rays+'</g></defs>'+
 box(0,0,640,204,dark,5)+box(4,4,632,196,paper,3)+range(3).map(i=>{
  const wave=Math.sin(t*3+i*2)
  const art=i===0?ink('M-54 91Q-50 24 0 25Q50 24 54 91Z',story[4],dark,5)+place(0,0,comicFace(n,t),1.25)+
   ink('M-19 53L0 61L19 53V74L0 66L-19 74Z','#ff5269',dark,4):
   '<g transform="rotate('+((i===1?-15:13)+wave*4)+')">'+dubProp(n,i===2,t)+'</g>'
  return place(110+i*210,102,box(-103,-91,206,182,dark,2)+'<g clip-path="url(#dubCrop)">'+box(-99,-87,198,174,story[i+2],1)+
   '<use href="#dubRays"/>'+box(-99,-87,198,174,'url(#dubDots)',1)+
   '<ellipse cy="64" rx="56" ry="7" fill="#301a3735"/>'+place(i===2?-24:0,(i===0?5:0)+wave*4,art,i===1?1.12:1)+
   (i===2?place(62,66,comicFace(n,t+1,true),.86)+ink('M6 -79H81L91 -71V-45L83 -38H61L56 -19L40 -38H6L-4 -46V-70Z',paper,dark,4)+text(44,-51,story[1],20,dark,900):'')+
   ink('M-99 -87H-49L-63 -56H-99Z',dark)+text(-79,-65,'0'+(i+1),17,paper)+'</g>')
 }).join(''),204)
}
// Dos remates de la escena y un comodín en cada toma.
const dubCuts=[
 ['el café ha caído de pie.','el lunes se ha bebido mi café.','mis bigotes ya tienen wifi.','esto es un café con baño.','me han cobrado un extra por el pelo.','el café solo quería estar solo.','el camarero me ha puesto un arenero.','me han salido ojeras en las patas.','mi reflejo ha pedido otra ronda.','ahora soy un gato cortado.','he gastado tres vidas en el desayuno.','el suelo lleva dos noches sin dormir.','toca lamer el techo.','me han servido la leche en un plato.','la taza ha tirado al gato.'],
 ['la oferta era dos por un ovni.','he pedido masa fina y me llega un planeta.','la pizza llega ayer.','la propina son tres años luz.','el queso sigue unido a la Tierra.','mi cena ha entrado en la atmósfera.','el borde viene relleno de astronautas.','Mercurio es el horno.','hay que firmar aquí con un tentáculo.','el repartidor está dando vueltas.','el GPS dice que salga por la Luna.','esta vez la piña nos ha puesto a nosotros.','el agujero negro se ha comido el centro.','Plutón sigue fuera de reparto.','nadie tiene cambio de un sol.'],
 ['he venido a ligar y me han echado migas.','la pista acaba de poner un huevo.','he pisado a todos con la misma pata.','el lago ha llamado a la policía.','el solo dura hasta que llegue el pan.','la trompeta me ha hecho un pato.','me he quedado afónico en pleno cuac.','esto antes era un estanque tranquilo.','el cisne me ha pedido el teléfono.','los patitos me siguen hasta el baño.','he venido de etiqueta y sin pantalones.','la entrada incluye dos chapuzones.','el bajo lo pone una rana.','la conga ya cruza la carretera.','mi pareja de baile era de goma.'],
 ['los ocho queremos carreras en solitario.','he aplaudido y me he hecho un nudo.','nadie quiere pagar ocho pulseras.','el batería se ha fugado con mis piernas.','el de sonido me ha pedido menos manos.','he firmado ocho veces el mismo disco.','dos brazos siguen en la prueba de sonido.','me han servido a la gallega en el camerino.','toco de oído y no tengo orejas.','se me ha pegado el público.','el confeti eran las partituras.','la mitad de mí quiere irse a casa.','he hecho un solo con seis invitados.','el público pide otra y yo pido hielo.','he perdido la cuenta en el brazo cinco.'],
 ['me han dicho «quieto» a media órbita.','la correa llega hasta Cuenca.','el cartero se ha mudado a la Luna.','hay un palo mejor en otra galaxia.','los marcianos también fingen tirar la pelota.','he aparcado encima del sol.','el primer contacto ha sido olernos.','he marcado territorio en tres planetas.','he salido sin bolsitas.','la nave no me deja sacar la cabeza.','el ovni lleva dos horas siguiéndome.','me han recogido por el chip.','la Tierra parece una pelota.','la abducción incluye paseo.','mi humano sigue gritando «ven».'],
 ['me he comido el micrófono en la pausa.','voy a sacar un disco en racimo.','el técnico me ha pedido que madure.','la primera fila viene con yogur.','mi representante se lleva la piel.','me han fichado por el potasio.','mi último éxito está en la nevera.','me han llamado de la frutería para un bis.','el escenario resbala por motivos legales.','mi voz sale a dos euros el kilo.','la batidora pide una mezcla.','me han puesto verde por cantar en directo.','la gira acaba en un batido.','mi club de fans son tres moscas.','la crítica me da dos días de vida.']
]
const dubTones=['Natural','Secreto','Drama','Musical']
function dubLine(q,names){
 const start=q.options[q.pick]||'…',finish=q.more[q.extra]||'…'
 const guest=q.cameo?names[q.cameo-1].replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,14)+', ':''
 const line=guest+(guest?start[0].toLowerCase()+start.slice(1):start)+' '+finish
 return [line,'Psst… '+line,'¡'+line.replace(/\.$/,'')+'!','♪ '+line+' ♪'][q.tone]
}
modules[26]={
 setup({s}){
  const n=s.d.comic=s.secretDeck[s.r-1]
  const a=shuffle(starts),b=shuffle(punch),special=shuffle([...comics[n][5],...dubCuts[n]])
  s.pr.forEach((q,i)=>{
   q.options=a.slice(i*3,i*3+3)
   q.more=shuffle([...special.slice(i*2,i*2+2),b[i*2]])
   q.tone=q.cameo=0
   q.label='1 · El inicio'
   q.prompt='2 · El remate'
  })
 },
 hand({s,names},p){
  if(s.phase!=='play')return ''
  const q=s.pr[p]
  return '<div class="pad pzpad dubMix">'+button(s,'cameo',(q.cameo+1)%(names.length+1),q.cameo?'Para '+names[q.cameo-1]+' ↻':'+ Dedicar',!!q.cameo)+
   button(s,'tone',(q.tone+1)%4,dubTones[q.tone]+' ↻',!!q.tone)+
   (q.mixed?'<button disabled>Sin cambios</button>':button(s,'remix',0,'Cambiar remates ×1'))+'</div>'
 },
 action({s,names},p,a,v){
  if(s.phase!=='play')return
  const q=s.pr[p]
  if(a==='tone'+s.seq&&v<4)q.tone=v
  if(a==='cameo'+s.seq&&v<=names.length)q.cameo=v
  if(a==='remix'+s.seq&&v===0&&!q.mixed){
   const pool=[...comics[s.d.comic][5],...dubCuts[s.d.comic]]
   q.more=shuffle([...shuffle(pool.filter(x=>!q.more.includes(x))).slice(0,2),pick(punch.filter(x=>!q.more.includes(x)))])
   q.mixed=true;q.extra=-1
  }
 },
 robot({s,names},p){
  const q=s.pr[p]
  q.pick=pick(range(q.options.length).filter(i=>q.options[i]!=null))
  if(s.phase==='play'){
   q.extra=int(3);q.tone=int(4);q.cameo=int(3)?0:1+int(names.length)
  }
 },
 board({s,t,names},p){
  const q=s.pr[p],{comic:n,lines,tally,tones,authors}=s.d,time=sceneTime(t)
  if(!lines?.length){
   const strip=dubStrip(n,time)
   if(q&&s.phase==='play')return strip+'<div class="dubQuote dubT'+q.tone+'">'+(q.pick<0&&q.extra<0&&!q.cameo&&!q.tone?'¿Qué dice el protagonista?':dubLine(q,names))+'</div>'
   return strip+title(comics[n][0])+note('Combina dos cartas y dale tu toque. ¿A quién se la dedicas?')
  }
  if(q&&s.phase==='vote')return note(q.pick>=0?'Tu voto · '+q.options[q.pick]:'Lee y vota por letra · 1 punto por voto')+
   '<div class="dubBallot" tabindex="0">'+lines.map((line,i)=>'<div class="'+(q.pick===i?'dubSelected':'')+'"><b>'+abc[i]+(q.options[i]?'':' · Tuya')+'</b> '+line+'</div>').join('')+'</div>'
  const best=tally?Math.max(...tally):0
  const pool=lines.flatMap((_,i)=>!best||tally[i]===best?[i]:[])
  const k=pool[Math.floor(Math.max(0,t-s.start)/(best?Math.min(4,8/pool.length):3))%pool.length]
  const tone=tones[k],beat=Math.sin(time*6)
  const badge=best?'★ '+names[authors[k]]+' · '+best+(best===1?' voto':' votos'):dubTones[tone]+' · '+(k+1)+' / '+lines.length
  const stage='<div class="dubStage dubT'+tone+'">'+svg(circle(80,80,74,comics[n][4])+circle(80,80,64,'#fff6d8')+
   place(80,83+(tone===3?8:2)*beat,comicFace(n,time,true),tone===2?1.27:tone===1?.85:1.08)+place(128,126,dubProp(n,true,time),.47),160).replace('640 160','160 160')+
   '<div class="dubQuote"><span class="dubCredit">'+badge+'</span><b>'+abc[k]+'</b> '+lines[k]+'</div></div>'
  if(q)return stage+note(q.earned?'¡Tu frase ha sumado '+q.earned+'!':q.sent?'Tu frase se quedó sin votos.':'No enviaste frase.')
  return stage+'<div class="dubList">'+lines.map((l,i)=>'<div class="'+(tally?(best&&tally[i]===best?'dubWin':''):i===k?'dubOn':'')+'"><b>'+abc[i]+'</b> '+(tally?'<strong>'+names[authors[i]]+' +'+tally[i]+'</strong> ':'')+l+'</div>').join('')+'</div>'+(tally?'':note('Vota una frase ajena · 1 punto por voto'))
 },
 resolve(g){
  const s=g.s
  if(s.phase==='play'){
   const order=s.hidden.order=shuffle(ids(g).filter(i=>s.pr[i].pick>=0))
   s.d.lines=order.map(i=>dubLine(s.pr[i],g.names))
   s.d.tones=order.map(i=>s.pr[i].tone)
   if(order.length<2){end(g,'Hace falta un mínimo de dos frases para votar.');return}
   phase(g,'vote',36)
   s.pr.forEach((q,i)=>{q.sent=order.includes(i);q.options=order.map((j,k)=>j===i?null:abc[k]+' · '+s.d.lines[k]);delete q.more;delete q.label})
   return
  }
  s.d.authors=s.hidden.order.slice()
  const tally=s.d.tally=s.hidden.order.map((p,i)=>{const count=s.pr.filter(q=>q.pick===i).length;g.scores[p]+=count;return count})
  const best=Math.max(...tally)
  end(g,best?tally.flatMap((n,i)=>n===best?[abc[i]+' · '+g.names[s.hidden.order[i]]]:[]).join(' / ')+' · '+best+(best===1?' voto':' votos'):'Sin votos')
  s.duration=8;s.until=g.t+8
 }
}
const topics=['Karaoke con tu jefe','Un viaje con escala de 14 horas','Desayunar pizza fría','Vacaciones en tienda de campaña','Celebrar tu cumple en un parque de bolas','Una cita en una casa encantada','Vivir un mes en un barco','Un concierto bajo la lluvia','Bailar en la plaza del pueblo','Un domingo sin cobertura','Una boda con disfraces','Una ruta a pie de madrugada','Ir a cenar en pijama','Cena sorpresa con desconocidos']
const encoreTopics=['Cantar en directo sin saber la letra','Una semana de vacaciones sin maleta','Cenar solo postres','Dejar que tus amigos te corten el pelo','Entrar en un concurso de imitaciones','Un hotel sin ventanas pero con jacuzzi','Cruzar el país en tren nocturno','Un festival en mitad del desierto','Abrir el baile de una boda','Cambiar de casa con tus vecinos','Ir de incógnito a tu propia fiesta','Apuntarte a una carrera en disfraz','Pedir lo más raro de la carta','Aceptar una cita a ciegas con público']
function dialMic(x,side,c){
 return `<g transform="translate(${x} 135) scale(${side} 1)">`+
  ink('M-3 90V27H4V90Z','url(#dialSteel)')+box(-19,83,38,7,c,3)+
  '<g transform="rotate(18)">'+ink('M-25 -14V8C-25 43 25 43 25 8V-14','none',c,6)+
  box(-20,-49,40,70,'url(#dialSteel)',19)+box(-15,-42,30,55,'#1f1637',14)+
  range(6).map(i=>box(-16,-35+8*i,32,4,'url(#dialSteel)',2)).join('')+
  box(-3,-48,6,66,'url(#dialSteel)',2)+circle(0,6,3,c)+[-25,25].map(j=>circle(j,-7,6,'#562b62')+circle(j,-7,3,'white')).join('')+'</g></g>'
}
const dialPoint=(i,r)=>[320-r*Math.cos(i*Math.PI/10),264-r*Math.sin(i*Math.PI/10)]
// Decorado invariable. No se guardan elecciones, nombres ni resultados en la caché.
let dialDecor
const dialTone=i=>'hsl('+(343-i*17)+' 98% 75%)'
function buildDial(){
 const rose='#ff77ac',ice='#70fff2'
 const strips=['','','']
 const windows=['','']
 let buildings='',stars='',floor=''
 for(let j=0;j<32;j++)stars+='M'+(j*97%640)+' '+(j*j*17%137)+'h.1'
 for(let j=0;j<23;j++){
  const y=159-(j*37%83)
  buildings+='M'+(j*29)+' '+y+'h28v160h-28Z'
  for(let k=0;k<6;k++)windows[Number((k+j)%3===0)]+='M'+(j*29+4+k%2*12)+' '+(y+8+Math.floor(k/2)*10)+'h7v4h-7Z'
 }
 for(let j=0;j<19;j++)floor+='M320 210L'+(j*83-425)+' 342'
 for(const y of [233,250,276,317])floor+='M0 '+y+'h640'
 const backdrop='<defs>'+paint('dialSky','#100b30','#722375','#fd756e')+paint('dialSteel','#fffdeb','#94bade','#554e8c','#e49ecb')+
  paint('dialRim','#aa79cc','#432c6c','#1d1738')+
  '<radialGradient id="dialDisc"><stop stop-color="#6b387e"/><stop offset="1" stop-color="#140f30"/></radialGradient></defs>'+
  box(0,0,640,342,'url(#dialSky)',18)+ink(stars,'none','#fffa',3)+
  ink(buildings,'#331a50')+ink(windows[0],'#ed99d377')+ink(windows[1],'#ffc186')+
  box(0,225,640,117,'#170e2f',0)+ink(floor,'none','#69397a',1.5)+
  [0,1].map(i=>{
   const c=i?ice:rose
   return '<g transform="translate('+(i?640:0)+' 0) scale('+(i?-1:1)+' 1)">'+
    '<g class="dialBeam" style="animation-delay:-'+i+'s">'+ink('M13 21L106 248H341L45 18Z',c+'44')+'</g>'+
    box(10,0,43,23,'#201533',5)+box(14,18,35,7,c,3)+
    range(7).map(j=>{const h=10+23*Math.abs(Math.sin(j));return box(9+9*j,266-h,6,h,c,2)}).join('')+'</g>'
  }).join('')+dialMic(45,1,rose)+dialMic(595,-1,ice)
 const meter=ink('M59 274V264A261 261 0 0 1 581 264V274Z','url(#dialRim)','#f2befb',3)+
  ink('M66 274V264A254 254 0 0 1 574 264V274Z','url(#dialDisc)')+
  range(51).map(j=>line(...dialPoint(j/5,j%5?174:163),...dialPoint(j/5,187),dialTone(j/5),j%5?3:7)).join('')+
  range(11).map(i=>place(...dialPoint(i,222),circle(0,0,28,'#311d46')+
   '<circle r="28" fill="none" stroke="'+dialTone(i)+'" stroke-width="4"/>'+text(0,10,i,29))).join('')
 for(let j=0;j<27;j++){
  const h=Math.round(9+(15+14*Math.cos((j-13)/5))*Math.abs(Math.sin(j*1.4)))
  strips[j%3]+='M'+(190+j*10)+' '+(191-h/2)+'v'+h
 }
 const spectrum=strips.map((d,i)=>'<g class="dialBeat" style="animation-delay:-'+i*.23+'s">'+ink(d,'none',dialTone(2+i*3),6)+'</g>').join('')
 const hub=circle(0,4,58,'#100c24')+circle(0,0,56,'url(#dialSteel)')+circle(0,0,50,'#0e0b20')+
  [46,41,36].map(r=>'<circle r="'+r+'" fill="none" stroke="#483059" stroke-width="2"/>').join('')+
  '<g class="dialSpin">'+ink('M-44 -13L-33 -32L33 32L44 13Z','#ffffff42')+'</g>'
 return {base:backdrop+meter+text(137,321,'Pesadilla',26,'#ffaccd')+text(503,321,'Planazo',26,ice),spectrum,hub}
}
function dialShow(s,value){
 const {base,spectrum,hub}=dialDecor??=buildDial()
 const tally=s.d.votes
 const marks=tally?tally.map((n,i)=>n?place(...dialPoint(i,145),
  circle(0,0,19,i===value?'#80ffdb':Math.abs(i-value)===1?'#ffe285':'#fffada')+
  text(0,8,'×'+n,20,'#291436')):'').join(''):''
 const selected=value>=0?place(...dialPoint(value,222),circle(0,0,30,'#fff5b4')+text(0,10,value,29,'#24122e')):''
 const needle='<g class="dialNeedle" style="--angle:'+((value-5)*18)+'deg;--shown:'+Number(value>=0)+'">'+
  ink('M312 264L320 69L328 264Z','#fff6bd','#ea7c4f',2)+'</g>'
 return base+(tally?'':spectrum)+selected+needle+marks+place(320,264,hub+
  circle(0,0,31,value<0?'#ff77ac':dialTone(value))+text(0,13,value<0?'?':value,36,'#1e1637'))
}
modules[28]={
 setup({s,names}){
  const p=s.d.lead=(s.r-1)%names.length
  s.d.topic=pick([topics,encoreTopics])[s.secretDeck[s.r-1]]
  s.pr.forEach((q,i)=>{q.options=range(11);q.clue=i===p?'Tú decides en secreto. ¿Qué nota le das?':'Adivina la nota de '+names[p]})
 },
 board({s,names},p){
  const q=s.pr[p],over=s.phase==='result',value=s.d.target??(over?-1:q?.pick??-1)
  const stage=svg(dialShow(s,value),342)
  const touch=q&&!over&&!s.ready[p]&&!globalThis.matchMedia?.('(max-width:600px),(max-height:1050px)').matches?range(11).map(i=>{
   const [x,y]=dialPoint(i,222)
   return `<button class="dialTap" data-a="pick${s.seq}" data-v="${i}" aria-label="Marcar ${i}" aria-pressed="${i===value}" style="left:${x/6.4}%;top:${y/3.42}%"></button>`
  }).join(''):''
  const lead=s.d.lead
  let hint=p<0?'Acierto exacto +2 · A un punto +1':''
  if(s.d.votes){
   const hits=s.d.votes[value]
   const far=s.d.votes.reduce((best,count,i)=>count&&Math.abs(i-value)>Math.abs(best-value)?i:best,value)
   const near=(s.d.votes[value-1]||0)+(s.d.votes[value+1]||0)
   hint='Plenos (+2) · '+hits+'　A un punto (+1) · '+near
   if(Math.abs(far-value)>1)hint+='　Más lejos · '+far
   if(q&&lead!==p)hint=q.pick<0?'Sin apuesta':('Tu apuesta · '+q.pick+' / 10 · '+(q.earned===2?'¡Pleno!':q.earned===1?'¡Por uno!':'A '+Math.abs(q.pick-value)+' puntos'))
  }
  return (p<0&&!over?note('Al micro · '+names[lead]):'')+title(s.d.topic)+(q&&!over&&!s.ready[p]?'<div class="dialTouch">'+stage+touch+'</div>':stage)+(hint?note(hint):'')
 },
 resolve(g){
  const s=g.s,n=s.pr[s.d.lead].pick
  if(n<0){end(g,'Sin respuesta del protagonista. Pasamos al siguiente.');return}
  s.d.target=n
  s.d.votes=Array(11).fill(0)
  s.pr.forEach((q,i)=>{
   if(i===s.d.lead||q.pick<0)return
   s.d.votes[q.pick]++
   g.scores[i]+=Math.max(0,2-Math.abs(q.pick-n))
  })
  end(g,g.names[s.d.lead]+' le da un '+n+' sobre 10')
 }
}
// Cada reparto nace de una partición válida, incluso con cinco o seis personas.
const partitions=[
 [],[],[[[0,1,2],[3,4,5]],[[0,1,3],[2,4,5]],[[0,3,4],[1,2,5]]],
 [[[0,1],[2,5],[3,4]],[[0,1,3],[2,5],[4]],[[0,1,2],[3,4],[5]],[[0,3],[1,4],[2,5]]],
 [[[0,1],[2,5],[3],[4]],[[0,1,2],[3],[4],[5]],[[0,1,4],[2],[3],[5]]],
 [[[0,1],[2],[3],[4],[5]],[[0,3],[1],[2],[4],[5]],[[1,4],[0],[2],[3],[5]]],[[[0],[1],[2],[3],[4],[5]]]
]
const placements={
 1:range(6).map(i=>[i]),2:[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]],
 3:[[0,1,2],[3,4,5]],4:[[0,1,3],[0,1,4],[0,3,4],[1,3,4],[1,2,4],[1,2,5],[1,4,5],[2,4,5]]
}
const furniture=['','Caja','Sofá','Armario','Rinconera']
function moveMini(list,c){
 return '<svg class="pzmini" role="img" aria-label="Huecos '+list.map(i=>i+1).join(', ')+'" viewBox="0 0 63 42">'+range(6).map(i=>box(i%3*21,Math.floor(i/3)*21,19,19,list.includes(i)?c:'#0f1823',4)+text(i%3*21+10,Math.floor(i/3)*21+14,i+1,13,list.includes(i)?'#0f1823':'#8796a3')).join('')+'</svg>'
}
function cargoIcon(shape,c){
 const edge='#112431',wood='#c87847',light='#ffe298'
 const chair=dx=>place(dx,0,box(1,8,43,23,edge,5)+box(2,7,41,20,c,5)+
  box(6,12,32,12,'#10203877',4)+box(8,13,28,8,c,3)+line(9,9,34,9,'#fff9',2)+
  [1,35].map(x=>box(x,15,8,13,c,2)+box(x,28,7,4,wood,1)).join('')+line(22,14,22,22,edge,1))
 const art=shape===1?
  ink('M5 8L24 1L41 8V28L22 35L5 27Z',wood,edge)+ink('M5 8L22 16L41 8L24 1Z',light)+
  ink('M22 16L41 8V28L22 35Z','#844435')+ink('M13 5L31 12V31L36 29V10L18 3Z',c)+
  ink('M9 24V16L17 20V28Z','#ffedcf'):
  shape===3?box(8,1,29,33,wood,2)+box(11,4,23,27,'#794137',1)+
  [12,24].map((x,i)=>box(x,5,10,25,light,1)+box(x+1,7,8,21,wood,1)+circle(x+(i?2:8),19,1.6,c)).join('')+box(6,1,33,4,c,1):
  chair(0)+(shape===4?box(29,20,14,14,c,3)+line(32,31,40,31,'#fff9',2):'')
 return '<svg class="cargoIcon" aria-hidden="true" viewBox="0 0 46 36">'+art+'</svg>'
}
function cargoArt(shape,c,joins=[]){
 const dark='#142632',light='#fff8d5'
 const [l,r,u,d]=joins
 if(shape===1)return box(4,4,123,90,'#623328',6)+box(5,1,121,86,'url(#crateOak)',5)+
  ink('M8 5L123 84M123 5L8 84','none','#915433',13)+ink('M8 4L123 81M123 4L8 81','none','#edb568',8)+
  [7,110].map(x=>box(x,1,14,86,c,2)+[9,77].map(y=>circle(x+7,y,3,dark)).join('')).join('')+
  box(76,51,30,22,light,2)+ink('M83 67V58L80 61M83 58L86 61M98 67V58L95 61M98 58L101 61','none',dark,2)
 if(shape===3)return box(l?-7:4,4,143-(l?0:11)-(r?0:11),90,'#48262b',3)+
  box(0,0,131,88,'url(#crateOak)',4)+box(7,6,117,75,'#985338',3)+box(11,10,109,66,'#c27a44',3)+
  range(4).map(j=>ink('M15 '+(17+j*15)+'q26 -7 48 0t51 0','none','#78412e55',2)).join('')+
  [17,103].map(x=>box(x,0,11,89,c,2)+box(x-2,56,15,12,dark,2)+box(x+1,58,9,5,light,1)).join('')+
  circle(65,70,6,'#673330')+circle(65,68,5,'#ffde84')
 return box(l?-8:3,u?-8:3,125+(l?11:0)+(r?11:0),91+(u?11:0)+(d?11:0),dark,9)+
  box(l?-7:5,u?-7:3,121+(l?12:0)+(r?12:0),86+(u?10:0)+(d?14:0),c,9)+
  box(8,10,115,74,'#14243366',12)+box(11,10,109,67,c,12)+
  ink('M17 29Q17 16 31 16H100','none','#ffffff80',4)+
  [32,99].map(x=>circle(x,47,5,'#1114')+circle(x,49,3,'#fff6')).join('')+
  (!u?box(5,0,120,18,'#15243855',7)+box(6,0,118,14,c,6)+line(12,3,117,3,'#fff7',3):'')+
  (!l?box(2,12,16,70,c,7)+line(6,18,6,73,'#fff7',3):'')+
  (!r?box(113,12,16,70,c,7)+line(116,18,116,73,'#fff7',3):'')
}
function cargoDock(s,t,load,over){
 const missed=s.d.clashes||[],success=over&&load.every(i=>i>=0)
 const lamp=over?(success?'#8eff9e':'#ff7164'):'#ffcd63'
 const road='<defs>'+paint('crateOak','#f5c282','#af5e36')+paint('cargoCab','#afffda','#24b6a2','#146668')+
  paint('cargoRail','#d2e3db','#718795','#435664')+paint('cargoBed','#443b38','#654a38')+
  '<pattern id="cargoStripe" width="28" height="18" patternUnits="userSpaceOnUse"><path d="M0 16L10 2H24L14 16Z" fill="#ffb84e"/></pattern></defs>'+
  box(0,0,640,270,'#223542',13)+range(8).map(i=>line(i*96+24,0,i*96+24,270,'#435361',2)).join('')+
  [0,252].map(y=>box(0,y,640,18,'#0e1b24',2)+box(0,y,640,18,'url(#cargoStripe)',0)).join('')+
  [0,1].map(i=>`<g transform="translate(0 ${270*i}) scale(1 ${i?-1:1})">`+
   ink('M595 86L640 48V115L595 96Z','#fff2b53b')+box(11,65,21,58,'#101f28',5)+box(15,70,12,48,lamp,3)+
   [80,361,511].map(x=>box(x,21,66,33,'#0a1119',7)+range(8).map(j=>line(x+6+7*j,25,x+9+7*j,32,'#33414b',3)).join('')).join('')+'</g>').join('')
 const cab=box(30,40,584,198,'#0c1820',31)+box(423,36,185,194,'url(#cargoCab)',27)+
  ink('M504 58L568 52Q595 131 568 218L504 211L529 190V80Z','#173b4c','#d4ffe6',3)+
  ink('M549 58L575 91L578 126L539 66Z M531 87L576 151L573 170L531 111Z','#326074')+
  [64,204].map(y=>box(493,y-7,29,14,'#153641',4)+box(497,y-5,20,7,'#69dfd1',2)).join('')+
  box(478,91,36,89,'#176568',6)+range(4).map(i=>line(485,103+i*8,507,103+i*8,'#75e4c9',3)).join('')+
  text(496,163,'0'+s.r,20,'#fff5cd')+
  [83,187].map(y=>box(594,y-13,11,26,'#fff6b8',5)+box(27,y-13,10,26,Math.sin(t*5)>0?lamp:'#8f492c',4)).join('')+
  box(37,20,440,230,'url(#cargoRail)',14)+box(43,26,428,218,'#13232e',10)+
  [24,246].map(y=>range(10).map(i=>circle(58+i*44,y,3,'#314450')+circle(58+i*44,y-1,1,'#eee')).join('')).join('')
 const cargo=load.map((owner,i)=>{
  const x=55+i%3*138,y=34+Math.floor(i/3)*103
  if(owner<0)return place(x,y,box(0,0,131,96,over?'#6a3240':'url(#cargoBed)',6)+
   range(4).map(j=>line(1,19+j*19,130,19+j*19,'#291d2055',2)).join('')+
   ink('M8 24V8H24M107 8H123V24M8 72V88H24M107 88H123V72','none',over?'#ff837a':'#d7b78c',4)+text(66,62,i+1,41,'#fff4d8'))
  const joins=[i%3&&load[i-1]===owner,i%3<2&&load[i+1]===owner,load[i-3]===owner,load[i+3]===owner]
  const conflict=missed.includes(i)
  return place(x,y,cargoArt(s.d.shapes[owner],colors[owner],joins)+
   circle(65,46,24,'#14282e')+text(65,58,over?abc[owner]:i+1,34,colors[owner])+
   (conflict?circle(104,25,19,'#a11f32')+ink('M96 17L112 33M112 17L96 33','none','white',5):''))
 }).join('')
 const travel=success?Math.pow(Math.min(1,Math.max(0,(t-s.start-3)/2)),2)*640:0
 return road+`<g transform="translate(${travel} 0)">`+cab+cargo+'</g>'
}
modules[30]={
 setup({s}){
  const pool=partitions[s.pr.length]
  const solution=shuffle(pool[(s.r-1)%pool.length]),mirror=int(2)
  if(mirror)solution.forEach((v,i)=>solution[i]=v.map(x=>5-x).reverse())
  s.hidden.solution=solution
  s.d.shapes=solution.map(v=>v.length===3&&v[2]-v[0]>2?4:v.length)
  s.pr.forEach((q,i)=>{
   const shape=s.d.shapes[i]
   // El paso de rueda bloquea una casilla privada sin invalidar la solución.
   const forbidden=range(6).filter(k=>!solution[i].includes(k)&&placements[shape].filter(v=>!v.includes(k)).length>=2)
   const blocked=s.r>=3&&forbidden.length?pick(forbidden):-1
   q.blocked=blocked
   q.clue=abc[i]+' · '+furniture[shape]+(blocked>=0?' · Evita el '+(blocked+1):' · '+solution[i].length+' '+(shape===1?'hueco':'huecos'))
   q.options=placements[shape].map(v=>v.includes(blocked)?null:moveMini(v,colors[i]))
  })
 },
 board({s,names,t},p){
  const q=s.pr[p],over=s.phase==='result',options=q&&placements[s.d.shapes[p]],cells=options?.[q.pick]
  const load=s.d.load||range(6).map(i=>cells?.includes(i)?p:-1)
  const forbidden=q&&!over&&q.blocked>=0?place(120+q.blocked%3*138,80+Math.floor(q.blocked/3)*103,
   circle(0,0,37,'#792434')+circle(0,0,32,'#ffb898')+circle(0,0,27,'#73263b')+text(0,12,q.blocked+1,35)+line(-26,22,26,-22,'#ffb898',6)):''
  const scene=svg(cargoDock(s,sceneTime(t),load,over)+forbidden+(over&&load.includes(-1)?'<g class="cargoMiss"/>':''),270)
  const taps=q&&!over&&!s.ready[p]?range(6).map(i=>{
   // Repetir un toque recorre todos los giros que conservan ese hueco.
   const next=range(options.length).map(j=>(q.pick+1+j)%options.length).find(j=>q.options[j]&&options[j].includes(i))
   if(next==null)return ''
   return `<button class="cargoTap" data-a="pick${s.seq}" data-v="${next}" aria-label="Colocar en ${options[next].map(k=>k+1).join(', ')}" style="left:${(55+i%3*138)/6.4}%;top:${(34+Math.floor(i/3)*103)/2.7}%"></button>`
  }).join(''):''
  const manifest=panel(names.map((n,i)=>{
   const status=over?(load.includes(i)?'✓ ':s.d.rejected.includes(i)?'✕ ':'— '):''
   return ticket((over?'':cargoIcon(s.d.shapes[i],colors[i]))+'<span style="color:'+colors[i]+'">'+status+abc[i]+' · '+n+'</span>',furniture[s.d.shapes[i]])
  }).join(''))
  const hint=over?(s.d.clashes.length?'Cruces · '+s.d.conflicts.join(' · '):''):
   p<0?'Acordad los huecos. Se carga por orden de letra y los muebles que se solapen quedan fuera.':
   s.ready[p]?'Pedido cerrado':cells?'Huecos '+cells.map(i=>i+1).join(' + '):'Toca un hueco o elige un plano'+(options.length>2&&s.d.shapes[p]!==1?'. Repite para girar.':'.')
  return (p<0&&!over?title('Seis huecos, un solo viaje'):'')+(taps?'<div class="cargoTouch">'+scene+taps+'</div>':scene)+
   (p<0||over?manifest:'')+(hint?note((q&&!over?cargoIcon(s.d.shapes[p],colors[p]):'')+hint):'')
 },
 resolve(g){
  const {s}=g,load=s.d.load=Array(6).fill(-1)
  s.d.clashes=[];s.d.rejected=[];s.d.conflicts=[]
  s.pr.forEach((q,i)=>{
   const cells=placements[s.d.shapes[i]][q.pick]
   if(!cells)return
   const blocked=cells.filter(c=>load[c]!==-1)
   if(!blocked.length)cells.forEach(c=>load[c]=i)
   else{
    s.d.rejected.push(i)
    for(const c of blocked)s.d.conflicts.push(abc[load[c]]+' × '+abc[i]+' en '+(c+1))
    s.d.clashes.push(...blocked.filter(c=>!s.d.clashes.includes(c)))
   }
  })
  const n=load.filter(i=>i<0).length
  if(!n)team(g)
  end(g,n?n+(n===1?' hueco sin ocupar':' huecos sin ocupar')+' · Envío incompleto':'¡Todo encaja! · Una estrella para el grupo')
 },
 robot({s},p){
   const cells=s.hidden.solution[p]
   s.pr[p].pick=placements[s.d.shapes[p]].findIndex(v=>v.join()===cells.join())
   s.reports[p]='Ocupo '+cells.map(c=>c+1).join(' y ')
 }
}
globalThis.puzles={init,act,tick,view,bot,publicState}
})()

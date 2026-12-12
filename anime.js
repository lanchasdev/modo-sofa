;(()=>{
'use strict'
if(typeof module!=='undefined'&&module.exports)require('./galope.js')
const poses=['Flamenco','Flexión','Drama','Platillo'],colors=['#ffc541','#56efda','#ff78ae','#a995ff']
const elements=['Fuego','Hoja','Agua'],tints=['#ff7651','#a5ee68','#5ce1ff']
const scenes=['¡Me han robado el ramen!','¡El examen era hoy!','¡Soy mi propio sensei!','¡La factura del sushi!','¡He pisado una ficha!','¡Mi madre está en la grada!']
const rand=n=>Math.floor(Math.random()*n),all=(g,f)=>g.names.map((_,i)=>f(i))
function begin(g,round){
 const pose=g.id===53,n=g.names.length
 const seq=[]
 if(pose)while(seq.length<3+Math.floor(round/2)){
  const x=rand(4)
  if(seq.at(-1)!==x)seq.push(x)
 }
 g.s={round,stage:'show',step:0,end:round*12+4,seq,lines:all(g,()=>[]),
  enemy:all(g,i=>(i+1+round%(n-1))%n),claims:all(g,()=>-1),hits:all(g,()=>-1),
  gains:all(g,()=>0),streak:round?g.s.streak:all(g,()=>0),record:round?g.s.record:all(g,()=>0)}
}
function init(g){g.limit=72;begin(g,0)}
function act(g,p,a,v){
 const s=g.s
 if(g.done||g.t>=s.end||!Number.isInteger(p)||p<0||p>=g.names.length)return
 if(g.id===53){
  if(s.stage!=='play')return
  const line=s.lines[p]
  if(a==='undo'+s.round)line.pop()
  if(a==='pose'+s.round&&line.length<s.seq.length&&/^[0-3]$/.test(v))line.push(+v)
 }else if(/^[0-2]$/.test(v)){
  if(s.stage==='show'&&a==='claim'+s.round)s.claims[p]=+v
  if(s.stage==='play'&&a==='strike'+s.round)s.hits[p]=+v
 }
}
function bot(g,p){
 const s=g.s,t=g.t-s.round*12
 if(s.stage==='reveal'||t<.75)return
 if(g.id===53){
  const k=s.lines[p].length
  if(t>4.35+k*.65&&k<s.seq.length)act(g,p,'pose'+s.round,String(Math.random()<.66?s.seq[k]:rand(4)))
 }else if(s.stage==='show'&&s.claims[p]<0)act(g,p,'claim'+s.round,String(rand(3)))
 else if(s.stage==='play'&&s.hits[p]<0&&t>5.5){
  const target=s.claims[s.enemy[p]]
  act(g,p,'strike'+s.round,String(target>=0&&Math.random()<.38?(target+2)%3:rand(3)))
 }
}
function score(g,p){
 const s=g.s
 if(g.id===53){
  const exact=s.seq.filter((x,k)=>x===s.lines[p][k]).length
  s.streak[p]=exact===s.seq.length?s.streak[p]+1:0
  return exact+(exact===s.seq.length?2:0)
 }
 const a=s.hits[p],b=s.hits[s.enemy[p]]
 const win=a>=0&&(b<0||(a+1)%3===b)
 s.streak[p]=win?s.streak[p]+1:0
 if(!win)return a>=0&&a===b?1:0
 return 3+Number(s.claims[p]>=0&&a!==s.claims[p])+Number(s.streak[p]>=2)
}
function tick(g){
 const s=g.s
 if(g.done)return
 if(s.stage==='show'&&g.id===53)s.step=Math.min(s.seq.length-1,Math.floor((g.t-s.round*12)*s.seq.length/4))
 if(g.t<s.end)return
 if(s.stage==='show'){s.stage='play';s.end=s.round*12+9}
 else if(s.stage==='play'){
  s.stage='reveal';s.end=s.round*12+12
  s.gains=all(g,p=>score(g,p))
  // Un bit por ronda ya resuelta. La tira se recupera también al reconectar.
  s.record=s.streak.map((n,i)=>(s.record?.[i]||0)|(n?1<<s.round:0))
  g.scores=g.scores.map((v,p)=>v+s.gains[p])
 }else if(s.round===5)g.done=true
 else begin(g,s.round+1)
}
function publicState(g,p){
 const s=g.s,reveal=s.stage==='reveal'
 return {round:s.round,stage:s.stage,step:s.step,end:s.end,gains:s.gains,streak:s.streak,record:s.record?.[p],
  enemy:s.enemy,claims:s.claims,length:s.seq.length,now:s.stage==='show'?s.seq[s.step]??-1:-1,
  ready:all(g,i=>g.id===53?s.lines[i].length===s.seq.length:s.hits[i]>=0),
  seq:reveal?s.seq:[],line:s.lines[p]||[],hits:s.hits.map((v,i)=>reveal||i===p?v:-1)}
}
const ink='#160f2b'
const path=(d,c,w=0)=>'<path d="'+d+'" fill="'+c+'"'+(w?' stroke="'+ink+'" stroke-width="'+w+'"':'')+'/>'
const write=(x,y,n,size,c='white',extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle" '+extra+'>'+n+'</text>'
// Cada plano tiene una silueta diferente. Coordenadas de hombro, codo y muñeca.
const arms=[
 [[-57,7,-112,-52,-147,-42],[57,8,121,54,76,108]],
 [[-57,7,-125,4,-117,-67],[57,7,125,4,117,-67]],
 [[-57,7,-103,62,-41,102],[57,7,114,-63,31,-92]],
 [[-57,7,-125,18,-158,-17],[57,7,125,18,158,-17]]
]
function sleeve([x,y,a,b,u,v],c,style){
 const d='M'+x+' '+y+' L'+a+' '+b+' '+u+' '+v
 return '<g stroke-linecap="round" fill="none">'+[ [41,ink],[32,c],[8,'#fff6'] ].map(([w,k],i)=>'<path d="'+d+'" stroke-width="'+w+'" stroke="'+k+'" transform="translate(0 '+(i===2?-7:0)+')"/>').join('')+
 '<g transform="translate('+u+' '+v+') rotate('+Math.atan2(v-b,u-a)*180/Math.PI+')">'+
 path('M-3 -18L14 -19 24 -7 20 12 0 16 -11 4Z',skins[style],4)+path('M0 5L12 3 19 10 5 12Z','#ce6659')+
 path('M11 -16L9 -7M19 -12L16 -4M-5 1L11 -2 14 4','none',3)+path('M-18 -18H-6V17H-18Z','#fffbe9',3)+'</g></g>'
}
function head(c,shade,alt,quiff,mood,style){
 const skin=skins[style]
 return headBack(style,c)+
 path('M-35 -69L-40 -46 -48 -53Q-59 -43 -39 -26L-34 -14 5 6 36 -16 42 -35 40 -73Z',skin,5)+
 path('M-34 -53L-20 -38 -24 -20 5 1 -33 -14 -40 -31 -47 -43 -37 -39ZM19 -62L5 -32 37 -48 38 -68Z','#e28169')+
 (mood==='lose'?dizzy:mood==='win'?laugh:path('M-28 -44L-2 -38 -7 -28 -22 -32ZM10 -38L33 -46 28 -33 15 -29Z','white',2)+
 path('M-14 -39L-6 -38 -8 -31 -14 -33ZM15 -39L23 -40 21 -34 17 -33Z',ink)+
 path('M-31 -53L1 -40 -19 -44ZM9 -40L38 -55 31 -48Z',ink,2)+path('M5 -35L2 -23 10 -24M-19 -25L-14 -22M-23 -22L-19 -19','none',2)+
 (alt?path('M-12 -17L17 -18 6 -6 -4 -8Z','#bf3255',2):path('M-11 -15L21 -20 13 -13 1 -11Z','white',2)))+
 (quiff?path('M-40 -31Q-75 -62 -57 -94Q-46 -111 -18 -99Q15 -137 55 -109Q92 -73 39 -56L12 -47L23 -64Q-8 -50 -32 -63Z','#034350',5)+
 path('M-56 -74Q-59 -106 -21 -90Q14 -126 53 -103Q80 -86 43 -68L46 -86Q11 -60 -26 -73L-37 -54Z','#10d5bf')+
 path('M-33 -86Q-4 -99 14 -95L-7 -85L5 -85Q-21 -76 -33 -86M34 -100Q56 -99 58 -83L49 -88L51 -93Z','#c6fff8'):
 path(alt?'M-42 -39L-57 -63 -41 -60 -62 -90 -30 -82 -38 -114 -9 -95 3 -124 17 -101 52 -117 42 -93 66 -91 44 -62 35 -47 31 -70 4 -48 9 -67 -22 -53 -26 -67Z':'M-42 -39L-64 -72 -39 -63 -67 -101 -32 -90 -48 -117 -9 -104 26 -125 16 -101 50 -116 42 -92 68 -94 43 -58 38 -39 31 -64 3 -48 10 -67 -19 -52 -20 -70Z',shade,5)+
 path('M-40 -89L-11 -83 -23 -101 2 -93 14 -111 9 -84 41 -102 26 -78 48 -84 15 -63 23 -78 -10 -65 -4 -77 -31 -69Z',c)+path('M-19 -85L5 -82 1 -76ZM28 -88L17 -76 24 -77Z','#fffce4'))+
 headDetail(style,c)+path('M-41 -29L-31 -23 -40 -9 -46 -21Z','#ffde42',3)
}
function hero(pose,c,shade,style,mood){
 const pair=arms[pose]
 return '<g stroke-linejoin="round">'+path('M-31 -2L-96 -19 -67 10 -135 32 -97 39 -172 100 -13 71Z',shade,5)+
 sleeve(pair[0],c,style)+path('M-57 -14L-22 -6 -17 -34 20 -29 30 -8 60 -14 81 30 55 31 44 85 66 137 -68 137 -49 69 -69 12Z',c,5)+
 path('M-42 21L-22 49 -6 22 17 42 48 18 31 68 42 112 -44 118 -36 66Z',shade)+
 path('M-36 -14L4 13 39 -16 20 12 4 33 -18 18Z','#fff3c9',4)+
 path('M-50 73L-15 80 46 69 49 83 -18 95 -54 88Z',ink)+path('M-9 77L6 74 9 89 -7 92Z','#ffda47',3)+
 '<g transform="translate(0 -8) rotate('+[-19,0,13,6][pose]+')">'+head(c,shade,style===2,style%2===1,mood,style)+'</g>'+sleeve(pair[1],c,style)+'</g>'
}
const skins=['#ffd4aa','#d68c61','#ffbf9b','#ae6448']
const dizzy=path('M-26 -45L-9 -29M-26 -29L-9 -45M12 -45L29 -29M12 -29L29 -45M-12 -14Q1 -24 15 -14','none',5)+path('M33 -34Q52 -17 38 -14Q26 -14 33 -34','#abfaff',2)
const laugh=path('M-30 -32Q-18 -51 -7 -32M10 -32Q20 -51 32 -32','none',5)+path('M-15 -21L20 -23Q3 6 -15 -21','white',3)
function headBack(style,c){
 if(style===1)return path('M-32 -72Q-110 -121 -89 -23L-105 -39Q-90 12 -52 15L-73 -4Q-38 -8 -32 -72',c,5)
 if(style===2)return path('M-41 -64L-123 -93 -97 -54 -125 -31 -40 -46Z','#f33e62',5)
 return ''
}
function headDetail(style,c){
 return [
  path('M-42 -54L-54 -103 -24 -81 1 -115 23 -83 51 -107 41 -58Q0 -70 -42 -54','#ffdc54',4)+path('M-9 -80L1 -94 13 -81 1 -68Z',c,3),
  path('M-53 -69L-40 -59 -26 -67 -31 -50 -20 -41 -37 -39 -44 -26 -50 -41 -66 -44 -53 -55Z','#ffde42',3),
  path('M-46 -69Q-3 -83 44 -70L42 -51Q8 -61 -43 -49Z','#f33e62',4)+path('M-7 -64L3 -74 15 -64 3 -54Z','white',2),
  path('M-55 -41Q-69 -122 0 -119Q71 -122 54 -38L42 -44Q48 -98 0 -100Q-44 -99 -41 -45Z',c,4)+path('M-59 -51H-36V-22H-59ZM37 -51H56V-22H37Z','#ffb332',4)
 ][style]
}
const finish=['¡Lo tenía en el flequillo!','¡Era de educación física!','¡Y me he suspendido!','¡Pago con abdominales!','¡Era mi único trofeo!','¡Mamá, deja el megáfono!']
const rays='<path fill="#fff" opacity=".27" d="'+Array.from({length:32},(_,i)=>{
 const point=(r,a)=>[Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a))].join(' ')
 const a=i*Math.PI/16
 return 'M'+point(680,a)+'L'+point(115+i%5*20,a+.06)+' '+point(680,a+.12)+'Z'
}).join('')+'"/>'
const outlined=(x,y,n,size)=>write(x,y,n,size,'#fffbe9','stroke="'+ink+'" stroke-width="12" paint-order="stroke"')
const seat=i=>'#'+(i+1)
const short=(g,i)=>seat(i)+' '+g.names[i].slice(0,9)
const element=v=>elements[v]||'—'
function reaction(s,i){
 if(s.hits[i]<0)return 'idle'
 return s.gains[i]>1?'win':s.gains[i]===1?'tie':'lose'
}
function medal(n,x){
 if(n<2)return ''
 return '<g transform="translate('+x+' 54) rotate(-12)"><g class="an-medal">'+
  path('M0 -46L12 -32 34 -39 34 -18 53 -9 38 6 46 28 23 28 15 46 -3 35 -23 44 -26 26 -48 22 -39 2 -52 -14 -31 -20 -30 -40 -11 -31Z','#ffe656',5)+
  write(0,-6,'RACHA',16,ink)+write(0,27,n,36,ink)+'</g></g>'
}
// Una sola viñeta en memoria. El reloj no cambia el dibujo.
let lastKey,lastArt
function scene(g,p){
 const s=g.s,pose=g.id===53,show=s.stage==='show',reveal=s.stage==='reveal'
 const i=p<0?s.round%g.names.length:p,j=s.enemy[i]
 const k=show?s.now:reveal?s.seq.at(-1):s.line.at(-1)
 const values=reveal?s.hits:s.claims
 const key=[g.id,p,s.round,s.stage,s.step,k,s.line.length,i,j,g.names[i],g.names[j],values[i],values[j],s.streak[i],s.gains.join('.'),pose&&p<0?s.ready.filter(Boolean).length:0].join('|')
 if(lastKey===key)return lastArt
 let art,label,bg
 if(pose){
  const perfect=s.gains.filter(v=>v===s.length+2).length
  const won=p<0?perfect>0:s.gains[p]===s.length+2
  const combo=p>=0&&s.streak[p]>1
  const ready=s.ready.filter(Boolean).length
  const title=show?'POSE '+(s.step+1):reveal?(won?'¡BRAVO!':'¡UPS!'):p<0?ready+' / '+g.names.length:k==null?'¡YA!':s.line.length+' / '+s.length
  label=show?poses[k]:reveal?p<0?perfect+(perfect===1?' perfecta':' perfectas'):won?'Perfecta':s.gains[p]+' de '+s.length:p<0?'Listos':poses[k]||'Acción'
  const style=[1,0,3,2,1,3][s.round]
  bg=colors[k]||'#ffcb57'
  art=path('M0 0H720V240H0Z',bg)+
   '<g transform="translate(490 125)">'+rays+'</g>'+
   path('M0 0H342L273 240H0Z','#fff4')+
   '<g transform="rotate(-7 157 120)">'+outlined(155,109,title,60)+write(155,174,label,label.length>10?37:52,ink)+'</g>'+
   '<g transform="translate(494 148) scale(1.02)"><g class="an-pop" id="an-p-'+s.round+s.stage+s.step+'-'+s.line.length+'">'+
   hero(k??1,'#ff4979','#6e1652',style,reveal?won?'win':'lose':'')+'</g></g>'+
   (reveal?combo?medal(s.streak[p],652):outlined(642,69,won?'★':'?!',62):'')
 }else{
  label=short(g,i)+' ataca a '+short(g,j)
  const result=reveal?reaction(s,i):''
  const tint=x=>tints[values[x]]||'#b9abf6'
  bg='linear-gradient(90deg,'+tint(i)+' 50%,'+tint(j)+' 50%)'
  art=path('M0 0H420L305 240H0Z',tint(i))+path('M420 0H720V240H305Z',tint(j))+
   '<g transform="translate(360 120)">'+rays+'</g>'+
   [i,j].map((x,z)=>{
    const mood=z?result==='win'?'lose':result==='lose'?'win':'':result
    const style=z&&j%4===i%4?(j+1)%4:x%4
    return '<g transform="translate('+(z?550:170)+' 183) scale('+(z?'-':'')+'1.32 1.32) rotate(12)"><g class="an-'+mood+'">'+
     hero(mood==='lose'?3:z?2:1,tint(x),z?'#263ca7':'#91285c',style,mood)+'</g></g>'
   }).join('')+
   path('M388 0L317 120 361 113 308 240 410 87 365 98 426 0Z','#fff4bd',6)+
   outlined(360,142,reveal?({win:'¡PUM!',lose:'¡AY!',tie:'=',idle:'…'})[result]:'→',reveal?49:86)+
   [i,j].map((x,z)=>'<g transform="translate('+(z?552:168)+' 210)">'+path('M-144 -27H146L132 21H-155Z',ink)+write(0,7,short(g,x)+' · '+element(values[x]),22,tint(x))+'</g>').join('')+(reveal?medal(s.streak[i],354):'')
 }
 lastKey=key
 lastArt='<svg class="an-scene" style="background:'+bg+'" role="img" aria-label="'+label+'" viewBox="0 0 720 240" font-family="system-ui" font-style="italic" font-weight="1000" stroke-linejoin="round">'+art+'</svg>'
 return lastArt
}
const icons=arms.map(pair=>'<svg aria-hidden="true" viewBox="-200 -150 400 300"><circle cy="-69" r="52" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="42" stroke-linecap="round" stroke-linejoin="round" d="M0 0V119'+pair.map(([x,y,a,b,u,v])=>'M0 0L'+[x,y,a,b,u,v].join(' ')).join('')+'"/></svg>')
function poseDeck(s,human,btn){
 const show=s.stage==='show',reveal=s.stage==='reveal'
 let html='<div class="an-seq">'+Array.from({length:s.length},(_,k)=>{
  const v=reveal?s.seq[k]:show?s.step===k?s.now:null:s.line[k]
  const mark=human&&reveal?(s.line[k]===v?'✓':'× '+(poses[s.line[k]]||'—')):''
  return '<span class="'+(v==null?'empty':'')+'" style="--chip:'+(colors[v]||'#fff2')+'">'+(poses[v]||k+1)+(mark?'<b>'+mark+'</b>':'')+'</span>'
 }).join('')+'</div>'
 if(human&&!show&&!reveal)html+='<div class="an-buttons an-poses">'+poses.map((n,k)=>btn('pose',k,icons[k]+n,colors[k],null,s.line.length>=s.length)).join('')+'</div><div class="an-undo">'+btn('undo',0,'↶ Deshacer','#fff',null,!s.line.length)+'</div>'
 return html
}
function duelDeck(g,p,btn){
 const s=g.s,show=s.stage==='show',reveal=s.stage==='reveal',op=s.enemy[p],incoming=s.enemy.indexOf(p)
 const v=show?s.claims[p]:s.hits[p]
 let html='<div class="an-target">Atacas a '+short(g,op)+' · '+(reveal?element(s.hits[op]):'dice '+element(s.claims[op]))+'</div>'
 if(incoming!==op)html+='<div class="an-in">Te ataca '+short(g,incoming)+' · Puntúas contra '+seat(op)+'</div>'
 if(reveal)return html+'<div class="an-tip">Anunciaste '+element(s.claims[p])+' · Lanzaste '+element(v)+'</div>'
 html+='<div class="an-buttons" id="an-'+s.stage+s.round+'">'+elements.map((n,k)=>btn(show?'claim':'strike',k,(v===k?'✓ ':'')+n+'<span>vence a '+elements[(k+1)%3]+'</span>',tints[k],v===k)).join('')+'</div>'
 return html+'<div class="an-tip">'+(show?v<0?'Puedes fingir · Farol ganador +1':'Anuncias '+element(v)+' · Puedes cambiar':v<0?'Toca para lanzar tu golpe':'Secreto · '+element(v)+' ✓ · Puedes cambiar')+'</div>'
}
function breakdown(s,i){
 const bonus=s.gains[i]>1&&s.claims[i]>=0&&s.claims[i]!==s.hits[i]
 return ({win:'Victoria +3',tie:'Empate +1',lose:'Derrota',idle:'Sin ataque'})[reaction(s,i)]+(bonus?' · Farol +1':'')+(s.streak[i]>=2?' · Racha +1':'')
}
function comboStrip(s,p,pose){
 const reveal=s.stage==='reveal',n=s.streak[p],r=s.round
 const record=s.record
 if(record==null)return ''
 const broken=reveal&&!n&&r>0&&(record&(1<<(r-1)))
 const label=reveal
  ?broken?'Fin de racha':n?(n===1?(pose?'1 perfecta':'1 victoria'):n+(pose?' perfectas seguidas':' victorias seguidas')):'Sin racha'
  :pose?(n?'Racha '+n+' · ':'')+'Serie perfecta +2':n?'Racha '+n+' · Si ganas +1 extra':'2 victorias seguidas +1 extra'
 let steps=''
 for(let k=0;k<6;k++){
  const done=k<r||k===r&&reveal
  const mark=done?(record&(1<<k)?'✓':'×'):k===r?'?':''
  steps+='<i class="'+(mark==='✓'?'hit':done?'miss':mark?'next':'')+(k===r&&reveal?' landed':'')+'">'+mark+'</i>'
 }
 return '<div class="an-combo" role="status"><span aria-hidden="true">'+steps+'</span><b>'+label+'</b></div>'
}
function cards(g,p){
 const s=g.s,reveal=s.stage==='reveal',pose=g.id===53
 return '<div class="an-cards">'+all(g,i=>{
  const j=s.enemy[i],v=s.claims[i],hit=s.hits[i]
  let detail=''
  if(!pose)detail='<div class="an-versus">→ '+short(g,j)+(reveal?' · '+element(s.hits[j]):'')+'</div><div>'+(reveal?element(v)+' → <em style="color:'+(tints[hit]||'white')+'">'+element(hit)+'</em>':'Dice '+element(v))+'</div>'
  const streak=s.streak[i]
  const bonus=!pose&&s.gains[i]>1&&v>=0&&v!==hit
  const tag=pose?(streak?'Perfecta':''):bonus?'Farol':s.gains[i]===1?'Empate':s.gains[i]>=3?'Victoria':hit<0?'Sin ataque':'Derrota'
  const progress=(streak?'★ Racha '+streak:'')+(s.ready[i]?(streak?' · ':'')+'Listo ✓':'')
  return '<div class="an-card '+(p===i?'an-self':p>=0&&!pose&&s.enemy[p]===i?'an-rival':'')+'"><strong>'+seat(i)+' '+g.names[i]+'</strong><b>'+g.scores[i]+' pts</b>'+detail+
   (reveal?'<div class="an-gain">+'+s.gains[i]+' '+tag+(streak>=2?' ★ '+streak:'')+'</div>':progress?'<div class="an-progress">'+progress+'</div>':'')+'</div>'
 }).join('')+'</div>'
}
function view(g,p){
 if(g.id===54)return globalThis.galope.view(g,p)
 const s=g.s,pose=g.id===53,show=s.stage==='show',reveal=s.stage==='reveal',human=p>=0
 const caption=pose?show?'Memoriza las poses':reveal?'Secuencia correcta':'Repite en orden':show?'Anuncia tu aura':reveal?'Choque de auras':'Elige en secreto'
 const seconds=s.end-g.t,focus=human?p:s.round%g.names.length
 const msg=pose?show?scenes[s.round]:reveal?finish[s.round]+(!human?' · Cada acierto +1 · Perfecta +2':''):human?s.line.length===s.length?'¡Lista! Puedes corregir':'Desliza ← en la serie para borrar':'¡Todos a posar!':
 human?show?'Tu anuncio es público':reveal?breakdown(s,p):'Anunciaste '+element(s.claims[p])+' · Ahora ataca':
 short(g,focus)+' ataca a '+short(g,s.enemy[focus])+' · '+(reveal?breakdown(s,focus):show?'Anuncios públicos':'Golpes ocultos')
 const btn=(key,v,text,c,active,disabled=false)=>'<button data-a="'+key+s.round+'" data-v="'+v+'" style="--key:'+c+'" '+(active==null?'':'aria-pressed="'+active+'" ')+(disabled?'disabled':'')+'>'+text+'</button>'
 const deck=pose?poseDeck(s,human,btn):human?duelDeck(g,p,btn):'<div class="an-tip">'+(reveal?'Anuncio → golpe · ★ Racha de victorias':'Fuego vence a Hoja · Hoja a Agua · Agua a Fuego')+'</div>'
 const award=human&&reveal?'<div class="an-award">+'+s.gains[p]+(pose&&s.streak[p]?' · '+s.length+' aciertos + 2 extra':s.gains[p]===1?' punto':' puntos')+'</div>':''
 return '<section class="an-game '+(reveal?'an-reveal':'')+'"><div class="an-head"><b>'+(s.round+1)+' / 6</b><strong>'+caption+'</strong><b>'+Math.max(0,Math.ceil(seconds))+' s</b></div><div class="an-track"><i style="transform:scaleX('+Math.max(0,Math.min(1,seconds/(show?4:reveal?3:5)))+')"></i></div>'+
 (human?comboStrip(s,p,pose):'')+scene(g,p)+'<div class="an-msg">'+msg+'</div>'+deck+award+cards(g,p)+'</section>'
}
// El gesto utiliza el mismo botón y la misma validación de fase que el toque.
if(typeof document!=='undefined'&&document.addEventListener){
 let drag
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  const row=e.target.closest('.an-seq'),button=row?.parentElement.querySelector('.an-undo button:enabled')
  if(!button)return
  row.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,button,action:button.dataset.a}
 })
 document.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  const {x,y,button,action}=drag
  drag=null
  if(button.isConnected&&button.dataset.a===action&&x-e.clientX>42&&x-e.clientX>Math.abs(y-e.clientY)*2)button.click()
 })
 document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null})
}
globalThis.anime={view}
for(const [name,fn] of Object.entries({init,tick,act,bot,publicState}))globalThis.anime[name]=(g,...args)=>g.id===54?globalThis.galope[name](g,...args):fn(g,...args)
})()

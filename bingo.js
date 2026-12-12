;(()=>{
 'use strict'
 const interval=4.5
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 function shuffle(){
  const a=list(30,i=>i+1)
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const complete=(x,i)=>x.card.slice(i*4,i*4+4).every(n=>x.marked.includes(n))
 const pending=x=>[0,1,2].find(i=>!x.lines.includes(i)&&complete(x,i))
 function draw(g){
  const s=g.s
  s.drawn.push(s.bag.pop())
  s.start=g.t
  s.end=g.t+interval
  if(s.seats.some(x=>x.card.every(n=>s.drawn.includes(n)))){
   s.phase='final'
   s.end=g.t+8
   g.limit=s.end+4.1
  }
 }
 function init(g){
  g.scores.fill(0)
  g.limit=144
  g.s={bag:shuffle(),drawn:[],phase:'play',firstLine:-1,firstBingo:-1,news:null,
   seats:g.names.map(()=>({card:shuffle().slice(0,12),marked:[],auto:[],lines:[],bingo:false,hit:0}))}
  draw(g)
 }
 function mark(g,p,manual){
  const s=g.s,x=s.seats[p],n=s.drawn.at(-1)
  if(!x.card.includes(n)||x.marked.includes(n))return
  x.marked.push(n)
  g.scores[p]+=manual?2:1
  if(manual)x.hit=n
  else x.auto.push(n)
  if(x.marked.length===11&&(!s.news||s.news.until<=g.t))s.news={p,text:'¡Me falta una!',until:g.t+2.6}
 }
 function act(g,p,a,v){
  const s=g.s,x=s.seats[p]
  if(g.done||s.phase==='result'||g.t>=s.end||!Number.isInteger(p)||!x)return
  const n=s.drawn.at(-1)
  if(a==='ok'&&v===String(n)&&g.t<s.start+interval)mark(g,p,true)
  if(a!=='raise')return
  if(v==='bingo'&&!x.bingo&&x.marked.length===12){
   x.bingo=true
   const award=s.firstBingo<0?25:15
   if(s.firstBingo<0)s.firstBingo=p
   g.scores[p]+=award
   s.news={p,text:'¡BINGO! +'+award,until:s.end}
  }else if(typeof v==='string'&&/^[012]$/.test(v)&&+v===pending(x)){
   x.lines.push(+v)
   const award=s.firstLine<0?7:4
   if(s.firstLine<0)s.firstLine=p
   g.scores[p]+=award
   if(s.firstBingo<0)s.news={p,text:'¡Línea! +'+award,until:g.t+2.8}
  }
 }
 function bot(g,p){
  const s=g.s,x=s.seats[p],t=g.t-s.start
  if(!x||s.phase==='result'||t<1.6+(p*7+s.drawn.length*3)%10*.33)return
  const n=s.drawn.at(-1)
  if(x.card.includes(n)&&!x.marked.includes(n))act(g,p,'ok',String(n))
  else if(pending(x)!=null)act(g,p,'raise',String(pending(x)))
  else act(g,p,'raise','bingo')
 }
 function tick(g){
  if(g.done)return
  const s=g.s
  if(s.phase==='result'){if(g.t>=s.end)g.done=true;return}
  if(g.t>=s.start+interval)s.seats.forEach((_,p)=>mark(g,p,false))
  if(g.t<s.end)return
  if(s.phase==='play')draw(g)
  else{
   s.phase='result'
   s.end=g.t+4
   s.news=null
  }
 }
 function publicState(g,p){
  const {drawn,phase,start,end,firstLine,firstBingo,news,seats}=g.s
  return {drawn,phase,start,end,firstLine,firstBingo,news,seats:seats.map((x,i)=>
   ({count:x.marked.length,claims:x.lines.length,bingo:x.bingo,...(i===p?x:{})}))}
 }
 const colors=['#ff3f64','#ffc02c','#17d4bf','#8277ff','#f67531']
 const repeat=(n,f)=>list(n,f).join('')
 const group=(x,y,r,body)=>`<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`
 const circle=(r,c)=>`<circle r="${r}" fill="${c}"/>`
 const ring=(r,w,c)=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 const gold='url(#bgGold)'
 const defs=`<defs><linearGradient id="bgGold" x2=".22" y2="1"><stop stop-color="#fff6ac"/><stop offset=".34" stop-color="#ffbd43"/><stop offset=".58" stop-color="#a44a17"/><stop offset=".83" stop-color="#ffd353"/><stop offset="1" stop-color="#ffeba4"/></linearGradient>
 <radialGradient id="bgGlass" cx=".35" cy=".25" r=".78"><stop stop-color="#377995"/><stop offset=".65" stop-color="#112640"/><stop offset="1" stop-color="#090623"/></radialGradient>
 <radialGradient id="bgShade" cx=".36" cy=".25" r=".76"><stop stop-color="white" stop-opacity=".5"/><stop offset=".55" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#250323" stop-opacity=".6"/></radialGradient></defs>`
 const base=`<path d="M-112 94L-94 -11H94L112 94Z" fill="#911344" stroke="${gold}" stroke-width="8"/><rect x="-125" y="89" width="250" height="22" rx="10" fill="${gold}"/><rect x="-115" y="96" width="230" height="9" rx="4" fill="#670f35"/>`+'<path d="M-105 100h211" stroke="#fff8b6" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 14.9"/>'
 const lamps=(r,n,w,c)=>`<circle r="${r}" pathLength="${n}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray=".001 .999"/>`
 const cage=repeat(5,i=>`<ellipse rx="${16+i*17}" ry="92" stroke="#ffe0a0" stroke-opacity=".5" stroke-width="2" fill="none"/>`)+ring(93,7,gold)+ring(100,5,'#8d3321')+ring(104,4,gold)+lamps(100,32,5.8,'#fffadc')
 // Geometría constante. El navegador mueve dos grupos, sin recalcular 21 órbitas por mensaje.
 const balls=repeat(21,i=>{
  const a=i*2.4,d=16+56*(i%7)/6
  return group((d*Math.cos(a)).toFixed(1),(d*Math.sin(a)+8).toFixed(1),0,circle(14,colors[i%5])+circle(14,'url(#bgShade)')+'<circle cx="-5" cy="-6" r="3" fill="#fff9"/>')
 })
 const machine=group(135,123,0,base+circle(96,'url(#bgGlass)')+'<g class="bg-tumble">'+balls+'</g><g class="bg-turn">'+cage+'</g>'+circle(15,gold)+circle(8,'#74183a'))+
   group(379,123,0,circle(102,'#6d0f42')+ring(102,6,gold)+lamps(93,24,8,'#ff8b47')+lamps(93,12,8,'#fff9c9'))
 function drum(n){
  const big=circle(83,colors[n%5])+circle(83,'url(#bgShade)')+circle(59,'#fffae3')+ring(53,2,colors[n%5])+`<text text-anchor="middle" y="24" font-size="68" font-weight="1000" fill="#251233">${n}</text><path d="M-69 -20Q-56 -61 -20 -69" fill="none" stroke="white" stroke-opacity=".75" stroke-linecap="round" stroke-width="7"/>`
  return `<svg class="bg-art" role="img" aria-label="Bola ${n}" viewBox="0 0 500 245">${defs}
   <path d="M215 121H398" stroke="${gold}" stroke-width="27"/>
   ${machine}
   <g transform="translate(379 123)"><g id="bg-ball-${n}" class="bg-ball">${big}</g></g>
   </svg>`
 }
 function card(x,n,s){
  const row=pending(x),full=x.marked.length===12
  const cells=x.card.map((v,i)=>{
   const marked=x.marked.includes(v),claimed=x.lines.includes(Math.floor(i/4)),auto=x.auto.includes(v)
   const ready=row===Math.floor(i/4),hot=!marked&&v===n
   const hint=auto?'automática, 1 ficha':marked?'manual, 2 fichas':hot?'marca ahora, 2 fichas':'sin salir'
   return `<button data-a="ok" data-v="${v}" class="${claimed?'paid':marked?'ink':hot?'hot':''}${auto?' bg-auto':''}${ready?' bg-due':''}" ${hot?'':'disabled'} aria-label="${v}, ${hint}${ready?', canta línea':claimed?', línea cantada':''}">${v}</button>`
  }).join('')
  return `<div class="bg-ticket"><div class="bg-cells">${cells}</div></div>
   <div class="bg-shout"><button data-a="raise" data-v="${row??'-'}" ${row==null?'disabled':''}>${row==null?'Línea · '+x.lines.length+'/3':'¡Línea! +'+(s.firstLine<0?7:4)}</button><button data-a="raise" data-v="bingo" ${!full||x.bingo?'disabled':''}>${x.bingo?'✓ Cantado':'¡Bingo! +'+(s.firstBingo<0?25:15)}</button></div>`
 }
 function view(g,p){
  const s=g.s,x=s.seats[p],n=s.drawn.at(-1),result=s.phase==='result',final=s.phase==='final'
  const left=Math.max(0,s.end-g.t)
  const names=g.names.map(v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;'))
  const winner=s.firstBingo
  const news=s.news&&g.t<s.news.until?names[s.news.p]+' · '+s.news.text:''
  // Solo contadores públicos. El aviso de carrera no depende del cartón rival.
  const close=s.seats.flatMap((y,i)=>y.count===11&&i!==p?[names[i]]:[])
  const threat=close.length?'A una · '+close[0]+(close.length>1?' y '+(close.length-1)+' más':''):''
  const waiting=s.seats.flatMap((y,i)=>y.count===12&&!y.bingo?[names[i]]:[])
  const row=x?pending(x):null
  const manualLeft=Math.ceil(Math.max(0,s.start+interval-g.t))
  const status=result?(winner<0?'¡Fin del sorteo!':'Primer bingo · '+names[winner]):
   x?.marked.length===12&&!x.bingo?'¡Cartón lleno! Canta bingo':
   x?.card.includes(n)&&!x.marked.includes(n)?'Toca el '+n+' · +2'+(row!=null?' · Fila '+(row+1)+' lista':''):
   row!=null?'¡Canta la fila '+(row+1)+'!':
   x?.hit===n?'Marcaste el '+n+' · +2':
   x?.auto.includes(n)?'Automática · '+n+' · +1':
   !x&&waiting.length&&winner<0?(waiting.length>1?waiting.length+' cartones llenos · ¡Cantad bingo!':waiting[0]+', ¡canta bingo!'):
   !x&&news?news:final?'¡Última bola!':x?'El '+n+' no está en tu cartón':
   threat||'¡Que ruede el bombo!'
  const ticker=news||threat||'Marcadas · '+(x?.count||0)+'/12 · Líneas · '+(x?.claims||0)+'/3'
  const board=x&&!result?'':`<div class="bg-board">${repeat(30,i=>`<b class="${n===i+1?'now':s.drawn.includes(i+1)?'out':''}">${i+1}</b>`)}</div>`
  const rank=s.seats.map((y,i)=>`<div class="${i===p?'me ':''}${!result&&y.count===12&&!y.bingo?'bg-ready':''}"><b>${names[i]}</b><span>${y.bingo?'¡BINGO!':y.count===12?'¡Lleno!':y.count===11?'¡A una!':y.count+'/12'}</span><strong>◆ ${g.scores[i]}</strong></div>`).join('')
  return `<section class="bg-show ${x?'bg-private':'bg-hall'}">
   <div class="bg-stage">
   <div class="bg-label"><b>Bola ${s.drawn.length}/30</b><strong>${x?'◆ '+g.scores[p]+' fichas':'★ B I N G O ★'}</strong><b>${result?'Fin':final&&x?.card.includes(n)&&!x.marked.includes(n)?'Toca · '+manualLeft+' s':(final?'Final · ':'')+Math.ceil(left)+' s'}</b></div>
   <div class="bg-time"><i style="width:${100*Math.min(1,left/(final?8:interval))}%"></i></div>
   ${drum(n)}
   <div class="bg-call" role="status">${status}</div>
   ${x&&!result?card(x,n,s):board}
   ${x&&!result?'<div class="bg-news">'+ticker+'</div>':''}
   <div class="bg-rules">✓ Toca la bola en tu cartón (+2) · ○ Marca automática (+1). Primera línea +7, demás +4. Primer bingo +25, demás +15.</div>
   </div><div class="bg-side"><div class="bg-rank">${rank}</div><div class="bg-note">Gana quien más fichas sume · Sin valor real</div></div></section>`
 }
 globalThis.bingo={init,act,bot,tick,publicState,view}
})()

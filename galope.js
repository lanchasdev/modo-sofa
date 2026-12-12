;(()=>{
'use strict'
const colors=['#69fff1','#ff96af','#ffd65b','#bfa5ff','#baff63','#ff975c','#63b5ff','#fff3c4','#f778ff','#92e1b4','#ff6e61','#cfdbff']
const names=['Atajo','Pista','Oasis']
const places=['Cañón del sol','Meseta del trueno','El arco rojo','Paso del eclipse','Dunas de neón','La última estrella']
const blank=()=>({route:null,hit:null})
function next(g){
 const s=g.s
 s.round++
 s.stage='pick'
 s.start=12*(s.round-1)
 s.end=s.start+8
 s.choices=g.names.map(blank)
 s.bots=g.names.map(()=>[.7+Math.random()*2,3+Math.random()*4.6])
 s.runners.forEach(r=>{r.gain=0;r.route=null})
}
function init(g){
 g.limit=72
 g.s={round:0,runners:g.names.map(()=>({aura:0}))}
 next(g)
}
// Dos pasadas por la diana cada 3,2 segundos.
function marker(s,t){
 return 1-Math.abs(((t-s.start)/1.6)%2-1)
}
function act(g,p,a,v){
 const s=g.s,c=s.choices[p]
 if(!c||g.done||s.stage!=='pick'||g.t>=s.end)return
 if(a==='route'+s.round&&['0','1','2'].includes(v))c.route=Number(v)
 if(a==='boost'+s.round&&c.route!==null&&c.hit===null){
  c.stop=marker(s,g.t)
  const gap=Math.abs(c.stop-.5)
  c.hit=gap<=.155?8:gap<=.31?4:0
 }
}
function bot(g,p){
 const s=g.s,c=s.choices[p],age=g.t-s.start
 if(s.stage!=='pick'||g.done)return
 if(c.route===null&&age>=s.bots[p][0]){
  const r=s.runners[p]
  const route=Math.random()<1.25/g.names.length?0:!r.aura&&s.round<6&&Math.random()<.54?2:1
  act(g,p,'route'+s.round,String(route))
 }
 if(age>=s.bots[p][1])act(g,p,'boost'+s.round,'')
}
function tick(g){
 const s=g.s
 if(g.done||g.t<s.end)return
 if(s.stage==='dash'){
  if(s.round===6)g.done=true
  else next(g)
  return
 }
 s.stage='dash'
 s.end=s.start+12
 const crowd=s.choices.filter(c=>c.route===0).length
 s.runners.forEach((r,p)=>{
  const {route,hit}=s.choices[p]
  r.route=route
  r.base=route===null?5:route===0?(crowd===1?32:13):route===1?20:16
  r.bonus=r.aura&&route!==2&&route!==null?7:0
  r.aura=route===2?2:r.aura-Number(r.bonus>0)
  r.hit=hit||0
  r.gain=r.base+r.hit+r.bonus
  g.scores[p]+=r.gain
 })
}
function publicState(g,p){
 const {round,stage,start,end,runners,choices}=g.s
 return {round,stage,start,end,runners,mine:choices[p]||null,ready:choices.filter(c=>c.route!==null).length}
}
const ink='#160f2c',cream='#fff0c9',gold='#ffd46b',mint='#62ffe0'
const coats=['#f9deb2','#e18858','#ffb668','#dbb8fa','#f6f1f5','#de7663']
const skies=[
 ['#34217d','#ed5971','#ffc572','#ab4460','#572345'],
 ['#242366','#796bdc','#ffbe79','#833868','#39204f'],
 ['#541653','#fc6253','#ffd592','#b03246','#621b3f'],
 ['#20143f','#964999','#ff9664','#732d60','#351637'],
 ['#111752','#4b4ac6','#48ecd4','#4d388b','#231750'],
 ['#090f39','#293184','#e57cab','#492678','#1b123f']
]
const paths=new Map()
function shape(c,d,fill,stroke,width=2){
 if(!paths.has(d))paths.set(d,new Path2D(d))
 const path=paths.get(d)
 if(fill){c.fillStyle=fill;c.fill(path)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function label(c,str,x,y,size,color,align='left',max=900){
 c.font='italic 900 '+size+'px system-ui,sans-serif'
 c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y,max)
}
function fade(c,y,h,...colors){
 const grad=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
 return grad
}
function layout(g,p){
 const mobile=p>=0,n=g.names.length,split=!mobile&&n>6
 const rows=mobile?Math.min(n,3):split?Math.ceil(n/2):n
 const w=mobile?640:split?842:1060,row=mobile?94:rows<4?128:104
 const W=split?w*2+8:w,head=mobile?162:192
 return {mobile,rows,w,row,W,head,H:head+rows*row,left:mobile?138:180,right:mobile?79:100}
}
// Se pinta una sola vez por tramo. Los lienzos de fondo nunca se insertan en la sala.
function landscape(l,round){
 const {W,H,w,rows,row,head,left,right,mobile}=l
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d')
 const [zenith,mid,horizon,far,near]=skies[round-1],sun=round>4?mint:cream
 box(c,0,0,W,H,ink)
 box(c,0,0,W,head,fade(c,0,head,zenith,mid,horizon))
 for(let i=1;i<W/8;i++){
  const x=i*347%W,y=(i*i*31+17)%125
  box(c,x,y,2,2,cream)
  if(i%11===0){box(c,x-4,y,10,1,cream);box(c,x,y-4,1,10,cream)}
 }
 const sx=W*(mobile?.68:.64),sy=head*.52
 const halo=c.createRadialGradient(sx,sy,45,sx,sy,176)
 halo.addColorStop(0,sun+'99');halo.addColorStop(1,sun+'00')
 box(c,0,0,W,head,halo)
 c.save();c.translate(sx,sy);c.rotate(-.23)
 c.beginPath();c.ellipse(0,0,153,16,0,0,Math.PI*2);c.strokeStyle=sun;c.lineWidth=3;c.stroke()
 oval(c,0,0,65,65,fade(c,-65,130,cream,sun,horizon))
 if(round===4)oval(c,-5,-5,62,62,ink)
 if(round===6)shape(c,'M0 -47L9 -10L41 0L9 8L0 47L-9 9L-41 0L-9 -9Z',cream)
 c.restore()
 for(let i=0;i<6;i++)box(c,sx-80,sy+18+i*8,160,1+i*.7,mid+'99')
 for(let j=0;j<2;j++){
  const color=j?near:far
  for(let i=0;i<10;i++){
   c.save();c.translate(W*(i*.126-.06+j*.04),head)
   c.scale(W/1150,(j?.5:.82)*(.45+((i*17+round*3+j)%7)/9))
   shape(c,'M-45 0L0 -43L21 -49L32 -103L75 -106L81 -86L103 -80L111 -39L172 0Z',color)
   shape(c,'M32 -103L75 -106L50 -99L36 -57L21 -49ZM81 -86L103 -80L111 -39L94 -74Z',horizon+'80')
   shape(c,'M49 -69H61L56 -38L41 -21ZM64 -82L72 -88L76 -49L61 -16Z',ink+'40')
   c.restore()
  }
 }
 if(round===2){
  c.save();c.translate(sx-90,0)
  shape(c,'M20 0L-10 42H5L-28 105L24 30H8L35 0Z',cream)
  c.restore()
 }
 if(round===3){
  c.save();c.translate(sx,head)
  shape(c,'M-145 0L-104 -105L-58 -120L77 -117L105 -81L134 0H63Q64 -85 0 -89Q-59 -91 -66 0Z',near)
  c.restore()
 }
 if(round===5){
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(0,head-12)
   c.bezierCurveTo(W*.42,head-108+i*12,W*.63,head+44,W,head-67+i*8)
   c.lineTo(W,head);c.lineTo(0,head);c.fillStyle=near;c.fill()
   c.strokeStyle=mint;c.lineWidth=1.5;c.stroke()
  }
 }
 for(let i=0;i<8;i++){
  c.save();c.translate((i*239+64)%W,head-4);c.scale(.7+i%3*.22,.7+i%3*.22)
  shape(c,'M0 0V-52M0 -18H-13V-34M0 -27H12V-43',null,ink,7)
  c.restore()
 }
 const veil=c.createLinearGradient(0,0,W*.66,0)
 veil.addColorStop(0,ink);veil.addColorStop(.58,ink+'ce');veil.addColorStop(1,ink+'00')
 box(c,0,0,W,head,veil)
 label(c,'TRAMO  0'+round+'   /   06',23,39,mobile?24:28,gold)
 label(c,places[round-1],18,head*.57,mobile?43:58,cream,'left',W*.58)
 box(c,0,head-8,W,4,gold)
 for(let j=0;j<(W>w?2:1);j++)for(let k=0;k<rows;k++){
  const y=head+k*row,x=j*(w+8),finish=x+w-right-22
  box(c,x,y,w,row-3,fade(c,y,row,'#442449','#854056','#a75150','#662c47'))
  for(let i=0;i<w/4;i++)box(c,x+(i*83+k)% (w-24),y+9+(i*i*7+17*i+k)%(row-16),i%19+2,1.5,i%2?ink+'45':gold+'44')
  for(let i=x+left;i<finish-20;i+=65)box(c,i,y+row-9,24,3,'#ffb88c90')
  for(let i=0;i<Math.floor(row/10);i++)box(c,finish+i%2*10,y+i*10,10,10,cream+'aa')
  box(c,x,y,left,row-3,'#241831')
  box(c,x+w-right,y,right,row-3,'#251637')
 }
 return canvas
}
// Posturas en grados de hombro/cadera y caña, interpoladas durante una zancada.
// Los miembros del mismo par están desfasados. El corvejón pliega hacia atrás.
const fore=[[52,47],[25,24],[-6,-8],[-34,-38],[-48,-78],[-10,-100],[41,-65],[60,13]]
const hind=[[33,8],[12,-12],[-14,-28],[-43,-52],[-51,-75],[-26,-62],[16,-46],[43,-12]]
function limb(c,x,t,poses,color){
 const i=Math.floor(t),u=t-i,a=poses[i],b=poses[(i+1)%8]
 const angle=k=>-(a[k]+(b[k]-a[k])*u)*Math.PI/180
 c.save();c.translate(x,-23);c.rotate(angle(0))
 shape(c,'M-6 -4Q-7 6 -3 13L3 15L6 -3Z',color,ink,1.7)
 c.translate(0,13);c.rotate(angle(1)-angle(0))
 shape(c,'M-3 -1L-2 10H2L3 -1',color,ink,1.6)
 shape(c,'M-3 8L2 8L6 12H-4Z',ink)
 c.restore()
}
function horse(c,x,y,scale,i,t){
 const col=colors[i],coat=coats[i%coats.length],shade='#883c48',wave=Math.sin(t*Math.PI/4)
 c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round'
 oval(c,0,0,43,4,ink+'85')
 c.translate(0,-2+2*wave)
 limb(c,-19,(t+4.9)%8,hind,shade);limb(c,17,(t+1.1)%8,fore,shade)
 c.save();c.translate(-22,-29);c.rotate(wave*.24)
 shape(c,'M2 3Q-9 -11 -34 0L-21 -1L-35 7Q-12 9 2 3Z',ink)
 shape(c,'M-5 0Q-14 -6 -27 0L-15 -2Z',col)
 c.restore()
 shape(c,'M-28 -21Q-31 -37 -14 -34Q10 -28 18 -42L29 -36L26 -22Q22 -11 8 -13L-13 -16Q-24 -12 -28 -21Z',coat,ink,2.4)
 shape(c,'M-26 -21Q-12 -14 15 -21L13 -13L-21 -16Z','#9a425566')
 limb(c,-18,(t+3.8)%8,hind,coat);limb(c,17,t,fore,coat)
 shape(c,'M-16 -32H10L6 -20L-12 -18Z',col,ink)
 shape(c,'M-23 -29Q-20 -34 -13 -31L-20 -29Z',cream)
 c.save();c.translate(16,-31);c.rotate(-wave*.105)
 shape(c,'M-8 1L-15 -7L-6 -6L-11 -15L-2 -13L3 -19L16 -16L11 -6Z',ink)
 shape(c,'M-4 5L4 -15L3 -23L11 -17L17 -21L18 -13L33 -1Q35 5 27 7L13 1L6 10',coat,ink)
 shape(c,'M15 -13L28 -2L23 0Z',cream)
 shape(c,'M25 5L29 -4L34 -1L31 6Z',ink)
 shape(c,'M8 -11L17 -9L15 -6L10 -6Z','white',ink,1)
 oval(c,14,-8,1.6,1.6,ink)
 shape(c,'M26 -6L21 4L9 -4L-9 -6',null,col,2.5)
 c.restore()
 c.translate(0,wave*2)
 shape(c,'M-12 -34L6 -34L0 -23L7 -20L-7 -20L-4 -29L-14 -29Z',ink)
 shape(c,'M-13 -34L-7 -47L6 -49L16 -37L11 -34L3 -40L0 -32Z',col,ink)
 c.save();c.translate(-4,-46);c.rotate(.12*wave)
 shape(c,'M1 0L-27 4L-41 0L-30 -2L-46 -7L-17 -5L0 -8Z',col,ink)
 shape(c,'M-4 -4L-31 -5L-20 -2Z',cream)
 c.restore()
 shape(c,'M-4 -58H14L15 -49L9 -44L1 -46Z','#ffc089',ink)
 shape(c,'M-6 -51Q-10 -69 5 -69Q16 -69 17 -59L23 -56L4 -55L0 -50Z',col,ink)
 shape(c,'M-4 -60Q1 -70 9 -65L1 -61Z',cream)
 shape(c,'M5 -55H16L13 -50H7Z',ink)
 shape(c,'M9 -54H13L10 -52Z',mint)
 c.restore()
}
const jam=r=>r.route===0&&r.base===13
const routeName=r=>jam(r)?'Tapón':names[r.route]||'Sin ruta'
const short=name=>Array.from(name).slice(0,10).join('')
const escape=str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function traffic(g,p){
 const group=g.names.map((_,i)=>i).filter(i=>i!==p&&jam(g.s.runners[i]))
 const rivals=group.map(i=>'#'+(i+1)+(group.length<=3?' '+short(g.names[i]):''))
 return rivals.length?(p<0?'Tapón · ':'Con ')+rivals.join(', '):''
}
// El rival se fija por la distancia al iniciar el tramo. En empate, prioridad
// al corredor que tenemos delante y después al dorsal más bajo.
function rival(g,p){
 const start=i=>g.scores[i]-g.s.runners[i].gain
 let closest=-1,best=Infinity
 for(let i=0;i<g.names.length;i++){
  if(i===p)continue
  const gap=start(i)-start(p),cost=Math.abs(gap)*2+Number(gap<0)
  if(cost<best){closest=i;best=cost}
 }
 return closest
}
const margin=d=>d===0?'Empate':(d>0?'+':'−')+Math.abs(d)+' m'
function duel(g,p){
 const q=rival(g,p),after=g.scores[p]-g.scores[q]
 const before=after-g.s.runners[p].gain+g.s.runners[q].gain
 const title=before<0&&after>0?'¡Adelantas a':before>0&&after<0?'Te supera':'Duelo con'
 return `<div class="ga-duel">${title} #${q+1}${title.startsWith('¡')?'!':''} · ${margin(before)} → <strong>${margin(after)}</strong></div>`
}
function draw(c,l,g,p,time,reduce){
 const {mobile,rows,w,row,W,head,left,right}=l,s=g.s,dash=s.stage==='dash'
 const u=dash&&!reduce?Math.min(1,Math.max(0,(time-s.start-8)/2.65)):1
 const progress=u*u*(3-2*u),running=dash&&u<1
 // El impulso entra en la segunda mitad. El total sigue siendo el del árbitro.
 const surge=Math.max(0,Math.min(1,(u-.48)/.38))
 const kick=surge*surge*(3-2*surge)
 const dist=g.scores.map((v,i)=>{
  const r=s.runners[i]
  return dash?v-(1-progress)*(r.gain-r.hit)-(1-kick)*r.hit:v
 })
 const leading=Math.max(...dist),hero=mobile?p:dist.indexOf(leading)
 const ids=g.names.map((_,i)=>i),q=mobile?rival(g,p):-1
 if(mobile){
  const order=i=>i===p?0:i===q?1:2
  ids.sort((a,b)=>order(a)-order(b)||g.scores[b]-g.scores[a])
  ids.length=rows
 }
 const pace=reduce?0:(time-s.start)/1.22+progress*2.15
 if(!reduce){
  for(let j=0;j<3;j++){
   const x=W-((time*87+j*421)%(W+120)),y=17+j*24
   c.beginPath();c.moveTo(x,y);c.lineTo(x+84,y-15);c.lineTo(x+17,y)
   c.fillStyle=cream+'88';c.fill()
  }
 }
 const caption=mobile?'Duelo con #'+(q+1)+' · '+margin(Math.round(dist[p])-Math.round(dist[q])):
  dash?'+'+s.runners[hero].gain+' m  ·  '+short(g.names[hero]):'Rutas elegidas   '+s.ready+' / '+g.names.length
 label(c,caption,22,head-25,mobile?24:29,mint,'left',W*.56)
 horse(c,W-(mobile?100:156),head-15,mobile?1.7:2.22,hero,(pace%1)*8)
 const top=Math.max(1,leading)+22*(7-s.round-(dash?progress:0))
 ids.forEach((i,k)=>{
  const r=s.runners[i],color=colors[i],y=head+k%rows*row,x=Math.floor(k/rows)*(w+8)
  const scale=(row-13)/76,base=y+row-12
  const pos=x+left+54*scale+dist[i]/top*(w-left-right-110*scale-12)
  if(i===p)box(c,x,y,w,row-3,color+'18')
  box(c,x,y,7,row-3,dash&&jam(r)?'#ff765d':color)
  label(c,'#'+(i+1)+' '+short(g.names[i]),x+13,y+row*.4,mobile?26:27,color,'left',left-18)
  const state=dash?routeName(r)+' '+r.base:r.aura?'✦ Aura ×'+r.aura:dist[i]===leading&&leading?'Líder':'En pista'
  label(c,state,x+13,y+row*.75,mobile?22:23,dash&&jam(r)?'#ff9e7d':cream,'left',left-19)
  if(r.aura||dash&&r.bonus){
   oval(c,pos,base-32,42,37,mint+'28')
   for(let j=0;j<(dash&&r.bonus?1:r.aura);j++)label(c,'✦',pos-49-j*12,base-58+4*Math.sin(pace*4+j),18,mint)
  }
  if(running){
   for(let j=0;j<7;j++){
    const a=(pace*2+j*.39)%1,dx=pos-20-a*96
    if(dx<x+left+6)continue
    if(j%2)oval(c,dx,base-10*a-j,3+a*5,2+a*3,'#ffb67688')
    else box(c,dx,base-9*j,12+a*23,2,r.hit===8?gold:color)
   }
  }
  const flash=running&&r.hit?Math.sin(surge*Math.PI):0
  if(flash>.01){
   const length=(r.hit===8?90:54)*flash
   c.globalAlpha=flash
   for(let j=0;j<3;j++){
    const dx=Math.max(x+left,pos-length-26-j*12)
    box(c,dx,base-22-j*10,pos-dx,3,j===1?cream:gold)
   }
   c.globalAlpha=1
  }
  horse(c,pos,base,scale,i,((pace+i*.173+(dash?kick*r.hit/32:0))%1)*8)
  if(flash>.01){
   const badge=Math.max(x+left+28,pos-64*scale)
   oval(c,badge,base-48,26,17,ink)
   label(c,'+'+r.hit,badge,base-40,23,gold,'center')
  }
  const end=x+w-right/2
  label(c,Math.round(dist[i])+'',end,y+row*(dash?.38:.62),mobile?32:34,cream,'center',right-6)
  if(dash){
   label(c,'+'+r.gain,end,y+row*.68,24,color,'center')
   label(c,'★'+r.hit+'  ✦'+r.bonus,end,y+row*.91,17,gold,'center',right-5)
  }
 })
}
// La sala entrega 20 estados/s. Sólo interpolamos hasta el próximo paquete esperado.
let frame=0,latest,background,key,needle,motion,lastScene,lastCanvas,previous=0,cleanup
function release(){
 latest=background=key=needle=motion=lastScene=lastCanvas=null
}
function checkIdle(){
 cleanup=0
 if(!latest)return
 if(performance.now()-latest.stamp>1500&&!lastCanvas?.isConnected)release()
 else cleanup=setTimeout(checkIdle,2000)
}
function animate(now){
 frame=0
 const canvas=document.querySelector('.ga canvas')
 if(!canvas){release();return}
 const {g,p,l,stamp}=latest,s=g.s
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const age=Math.max(0,now-stamp),time=g.t+Math.min(age,50)/1000
 const star=document.querySelector('.ga-meter i')
 if(star){
  if(star!==needle){
   needle=star
   motion=star.animate([{transform:'translateX(0)'},{transform:'translateX(100%)'}],{duration:1000,fill:'both'})
   motion.pause()
  }
  motion.currentTime=1000*(s.mine.stop??marker(s,time))
 }
 const id=l.W+'/'+l.H+'/'+s.round
 const scene=id+'/'+s.stage+'/'+s.ready+'/'+reduce
 if(lastCanvas!==canvas||scene!==lastScene||!reduce&&now-previous>=30){
  lastCanvas=canvas
  lastScene=scene
  previous=now
  if(id!==key){background=landscape(l,s.round);key=id}
  const c=canvas.getContext('2d')
  c.drawImage(background,0,0)
  draw(c,l,g,p,time,reduce)
 }
 if(age<100&&(!reduce||star&&s.mine.stop===undefined))frame=requestAnimationFrame(animate)
}
function track(g,p){
 const l=layout(g,p),s=g.s
 if(typeof document!=='undefined'){
  latest={g,p,l,stamp:performance.now()}
  if(!cleanup)cleanup=setTimeout(checkIdle,2000)
  if(!frame)frame=requestAnimationFrame(animate)
 }
 return `<canvas width="${l.W}" height="${l.H}" role="img" aria-label="Tramo ${s.round}, ${places[s.round-1]}. ${s.stage==='pick'?s.ready+' rutas elegidas':g.scores.map((v,i)=>'Número '+(i+1)+', '+v+' metros').join('. ')}"></canvas>`
}
function view(g,p){
 const s=g.s,dash=s.stage==='dash',left=Math.max(0,Math.ceil(s.end-g.t))
 const scene=track(g,p)
 if(p<0)return `<div class="ga">${scene}<div class="ga-call">${dash?escape(traffic(g,p))||'¡Atajo sin tráfico!':'Ruta secreta  ·  Impulso al centro  ·  '+left+' s'}</div>
 <div class="ga-legend">${dash?'<span>★ Impulso  +0 / +4 / +8</span><span>✦ Aura aplicada  +7</span><span>Tapón en el atajo  −19 m</span>':'<span>Atajo  32 m solo · 13 con tráfico</span><span>Pista  20 m</span><span>Oasis  16 m · recarga 2 auras de +7</span>'}</div></div>`
 const r=s.runners[p],c=s.mine,delta=Math.max(...g.scores)-g.scores[p]
 const rank=1+g.scores.filter(v=>v>g.scores[p]).length
 const rankBar=`<div class="ga-rank"><span>${rank}º de ${g.names.length} · ${g.scores[p]} m</span><span>${delta?'A '+delta+' m del líder':'En cabeza'}</span></div>`
 const result=r.route===null?'Sin ruta':jam(r)?'Tapón en el atajo · 13 m en vez de 32':r.route===2&&s.round<6?'Oasis · aura recargada':routeName(r)
 if(dash)return `<div class="ga ga-dash">${scene}<div class="ga-panel ga-out">${rankBar}
 <strong>${result}</strong>
 ${jam(r)?'<div>'+escape(traffic(g,p))+'</div>':''}
 <b>+${r.gain} m</b>${duel(g,p)}
 <div class="ga-sum"><span>Ruta <strong>${r.base}</strong></span><span>★ Impulso <strong>+${r.hit}</strong></span><span>✦ Aura <strong>+${r.bonus}</strong></span></div>
 <div>${s.round===6?'¡Meta!':r.aura?'✦ Aura ×'+r.aura+' · +7 en pista o atajo':'Siguiente tramo en '+left+' s'}</div></div></div>`
 const hit=c.hit??0,bonus=(r.aura?7:0)+hit
 const msg=c.route===null?'1 · Elige ruta en secreto':c.hit===null?'2 · Pulsa al pasar por +8':['Fuera · +0 m','¡Cerca! +4 m','¡Perfecto! +8 m'][c.hit/4]
 const tip=r.aura?'✦ Aura ×'+r.aura+' · +7 ya sumados en atajo y pista':s.round===6?'Último tramo · gana quien sume más metros':s.round===5?'✦ Solo queda un tramo para gastar el aura':'✦ Oasis da +7 en los dos próximos atajos o pistas'
 return `<div class="ga ga-pick">${scene}
 <div class="ga-choice" data-hit="${hit}"><div class="ga-routes dual">${names.map((name,i)=>`<button data-a="route${s.round}" data-v="${i}" aria-pressed="${c.route===i}"><strong>${name}</strong><span>${[32+bonus+' m solo',20+bonus+' m',16+hit+' m'][i]}</span><span>${[13+bonus+' con tráfico','Seguro',s.round===6?'Sin extra':s.round===5?'1 uso útil':'Aura ×2'][i]}</span></button>`).join('')}</div>
 <div class="ga-tip">${tip}</div></div>
 <div class="ga-panel">${rankBar}<div class="ga-title"><b aria-live="polite">${msg}</b><strong>${left} s</strong></div>
 <div class="ga-meter" aria-hidden="true"><span>0</span><span>+4</span><span>+8</span><span>+4</span><span>0</span><i></i></div>
 <div class="dual"><button class="ga-boost" data-a="boost${s.round}" data-v="1" ${c.route===null||c.hit!==null?'disabled':''}>${c.hit===null?'★ IMPULSO':'<span>★ +'+hit+' m incluidos</span><small>Puedes cambiar de ruta</small>'}</button></div>
 </div></div>`
}
globalThis.galope={init,tick,act,bot,view,publicState}
})()

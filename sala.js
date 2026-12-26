;(()=>{
const $=s=>document.querySelector(s),root=$('#root'),status=$('#status'),url=new URL(location.href)
const selected=Number(url.searchParams.get('id')||31), engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
let games,ws,state={},stopped=false,code=url.searchParams.get('code')||'',key=sessionStorage.getItem('seat'+code),notice,oldPhase
const tones=['#5ae3c6','#ffb555','#ffc667','#ff896a','#6ad9ff','#80baff','#fa91ea','#ffce8f','#79dffc','#ffc869','#7ecaff','#fd8cde','#dbc287','#ff77e4','#a8b7ff','#f4ac78','#ff9274','#c596ff','#a0e9ce','#ecc267','#bd9fff','#f2ca78','#ff9eae','#ffaaff','#8cc8ff','#ffc183','#ffee68','#ffc755','#f995aa','#6eeccc','#7ddcac','#5be5d8','#ff84ed','#ffa979','#f6c477','#61dfeb','#6fd4ff','#ffbf67','#ffa577','#bc97ff','#ffad9d','#fed078','#94dbff']
tones.push('#ffb454','#ff89de','#59e2df','#f3c26c','#fca2ed','#76e5ba','#ffc252','#ffd384','#9df6e9','#d5b9ff','#ffdb51','#70ebff','#ff9476','#ffd87d')
let ctx,enabled=false,lastPoints=0
const tonesPlaying=new Set()
function silence(keepMusic=false){
 if(!keepMusic)musica.stop()
 globalThis.sonido?.stop()
 for(const osc of tonesPlaying)osc.stop()
 tonesPlaying.clear()
}
function tone(f=420,delay=0,duration=.11,end=f){
 if(!enabled||!ctx||document.hidden||!document.hasFocus()||!effects())return
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay
 osc.type=['sine','triangle','sine','triangle','sine','triangle','sine','triangle'][games[state.id]?.[0]||0]
 const shift=1+(state.id||0)%5*.05
 osc.frequency.setValueAtTime(f*shift,t)
 if(end!==f)osc.frequency.exponentialRampToValueAtTime(end*shift,t+duration)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.065*effects(),t+.009)
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 tonesPlaying.add(osc);osc.onended=()=>tonesPlaying.delete(osc);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)
}
function soundFor(action){
 if(!enabled)return
 // Las opciones privadas de una misma acción comparten sonido.
 switch(action.replace(/\d+$/,'')){
  case 'kick':case 'volley':case 'pass':
   tone(215,0,.135,55);tone(750,0,.035,140);break
  case 'jump':case 'magnet':tone(245,0,.18,780);break
  case 'gas':tone(92,0,.28,240);break
  case 'brake':tone(280,0,.16,70);break
  case 'put':case 'chip':
   tone(1300,0,.045,760);tone(820,.045,.04,530);break
  case 'lock':tone(392);tone(587,.09);break
  case 'bid':case 'raise':tone(830,0,.1);tone(1245,.045,.18);break
  case 'ok':tone(495,0,.09);tone(660,.065,.14);break
  case 'turn':case 'back':case 'road':tone(680,0,.05,160);break
  default:tone(290+(state.id%9)*24,0,.065)
 }
}
const effects=()=>Number($('#effects').value)/100
function mix(){
 musica.update(ctx,state,enabled&&ws?.readyState===1&&!stopped)
}
for(const input of [$('#music'),$('#effects')]){
 input.value=localStorage.getItem('mix-'+input.id)??input.value
 const update=()=>{
  input.previousElementSibling.value=input.value+' %'
  globalThis.sonido?.setVolume?.(effects())
 }
 update()
 input.oninput=()=>{update();localStorage.setItem('mix-'+input.id,input.value);mix()}
}
$('#mezcla').onclick=()=>{mix();$('#mezclador').showModal()}
$('#mixClose').onclick=()=>$('#mezclador').close()
$('#mezclador').onclick=e=>{if(e.target===$('#mezclador')&&!e.target.matches(':hover'))e.target.close()}
$('#mixPower').onclick=()=>$('#audio').click()
$('#audio').onclick=()=>{
 if(!window.AudioContext)return toast('Sonido no disponible en este navegador.')
 ctx??=new AudioContext();ctx.resume();enabled=!enabled;if(!enabled)silence()
 $('#audio').setAttribute('aria-pressed',String(enabled));$('#audio').setAttribute('aria-label',enabled?'Silenciar':'Activar sonido')
 $('#mixPower').textContent=enabled?'Silenciar':'Activar sonido'
 mix()
 tone(440);tone(660,.1);toast(enabled?'Sonido activado':'Sonido apagado')
}
const send=obj=>{if(ws?.readyState===1)ws.send(JSON.stringify(obj.type==='join'||obj.type==='create'?{...obj,clockFrames:true}:obj))}
function toast(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('#toast').hidden=true,3600)}
// Las portadas ocupan la primera columna de las láminas del catálogo.
const covers=[31,37,38,0,1,3,32,33,34,35,36,40,39,41,42,2,...Array.from({length:27},(_,j)=>j+4)]
function theme(id){
 const body=document.body,n=covers.indexOf(id),sheet=Math.floor(n/3)+1
 body.dataset.game=id
 body.dataset.kind=games[id][0]
 body.style.setProperty('--stage',tones[id])
 if(globalThis.portadas?.[id]){
  body.style.setProperty('--cover','url("'+portadas[id]+'")')
  body.style.setProperty('--crop','100% 100%')
  body.style.setProperty('--row','50%')
  return
 }
 body.style.setProperty('--cover','url("/visuales/web/'+String(sheet).padStart(2,'0')+'.webp")')
 body.style.setProperty('--crop',sheet===15?'305% 100%':'305% 305%')
 body.style.setProperty('--row',[.4,50,99.6][n%3]+'%')
}
const cover='<div class="game-cover" aria-hidden="true"></div>'
const packName=n=>sesiones.packs[n]?.name||'Modo fiesta'
const packArt=n=>sesiones.packs[n]?'<div class="game-cover set-art"><img src="'+portadas[sesiones.packs[n].ids[0]]+'" alt=""></div>':cupArt
const lengthName=n=>sesiones.packs[n]?'3 juegos':n===99?'Sin límite':n+' rondas'
const cupLabel=c=>'Ronda '+c.round+(c.total===99?'':' de '+c.total)
const cupArt='<div class="game-cover cup-art" aria-hidden="true"><span>★</span><b>Modo<br>fiesta</b></div>'
const partyOptions=()=>[0,3,5,8,99,...sesiones.packIds].map(n=>'<option value="'+n+'" '+(n===state.party?'selected':'')+'>'+(n?packName(n)+' · '+lengthName(n):'Partida individual')+'</option>').join('')
function cupResults(){
 const {cup:c,players,p}=state
 const order=players.map((x,i)=>({...x,i,pts:c.points[i]})).sort((a,b)=>b.pts-a.pts)
 const leaders=order.filter(x=>x.pts===order[0].pts)
 const single=c.options?.length===1
 const voting=c.options?`<div class="cup-vote"><small>${single?'Último juego':p<0?'Votad desde el móvil':'Vota el siguiente juego'}</small><h2>Siguiente ronda en <b id="cup-sec">${Math.ceil(c.remaining/1000)}</b> s</h2>
 <div class="cup-cards ${single?'one-game':''}">${c.options.map((id,j)=>`<button data-vote="${j}" aria-pressed="${c.vote===j}" ${single||p<0?'disabled':''}><img src="/revision/tv-${id}.jpg" alt=""><b>${games[id][1]}</b><span ${single?'hidden':''}>${c.vote===j?'✓ ':''}${c.counts[j]} ${c.counts[j]===1?'voto':'votos'}</span></button>`).join('')}</div>
 <p>${single?'El último juego empieza automáticamente.':'En caso de empate, decide el azar.'}</p></div>`:''
 const title=c.final?(leaders.length===1?'🏆 '+leaders[0].name+' gana la fiesta':'🏆 Empate en cabeza'):'Clasificación general'
 return `<section class="cup-results ${c.final?'cup-final':''}">${voting}<div><small>${packName(state.party)} · ${cupLabel(c)}</small><h2>${title}</h2><ol>${order.map(x=>`<li class="${x.i===p?'cup-me':''}"><b>${order.findIndex(y=>y.pts===x.pts)+1}</b>${avatares.icon(x.avatar,34)}<strong>${x.name}</strong><span>+${c.gain[x.i]}</span><b>${x.pts} pts</b></li>`).join('')}</ol>
 <p>Por puesto, 5, 3, 2 o 1 punto. Si todos empatan, 2 para cada uno.</p></div>${podio.premios(state)}</section>`
}
let tvPick
function roundChoices(){
 const {poll,p,admin}=state
 const choice=(p<0?tvPick:poll.mine)
 const selected=poll.options.includes(choice)?choice:poll.options[0]
 const votes=poll.counts.reduce((a,b)=>a+b,0)
 const heading=p<0?'Elige y confirma en la tele':admin?'Vota y confirma tu elección':'Vota desde tu móvil'
 return `<section class="next-round">
 <div class="next-heading"><strong>¿Otra partida?</strong><small aria-live="polite">${votes} ${votes===1?'voto':'votos'}</small></div>
 <div class="next-grid">${poll.options.map((id,i)=>{
 const [,name,,time,, ,kind]=games[id]
 const active=id===choice
 return `<button data-next="${id}" aria-pressed="${active}">
 <img src="/revision/tv-${id}.jpg" alt="" loading="lazy">
 <span><small>${['Revancha','Otra propuesta','Cambio de ritmo'][i]}</small><b>${name}</b><em>${kind} · ${time}</em></span>
 <strong aria-label="${poll.counts[i]} votos">${active?'✓ ':''}${poll.counts[i]}</strong></button>`
 }).join('')}</div>
 <p>${heading} · ${admin?'Se conservan los asientos':'El anfitrión decide'}</p>
 ${admin?`<div class="next-actions"><button class="primary start" data-launch="${selected}">${selected===state.id?'Revancha':'Jugar a '+games[selected][1]}</button><button data-lobby>Volver a la sala</button></div>`:''}</section>`
}
function refreshChoices(){
 const panel=$('.next-round')
 if(panel)morphdom(panel,roundChoices())
}
function results(){
 const {cup:c,admin,id}=state
 const controls=admin?`<button class="primary ${c?.options?'cup-next':'start'}">${c?.options?'Adelantar ronda':c?'Otra fiesta':'Revancha'}</button><button data-lobby>${c?'Volver a la sala':'Elegir otro juego'}</button>`:''
 const summary=podio.render(state,games[id][1])
 const html=state.poll&&!c?`<main id="root"><div class="after-game">${summary}${roundChoices()}</div></main>`:`<main id="root">${c?cupResults():summary}<div class="row end-actions">${controls}</div>${c?summary:''}</main>`
 morphdom(root,html,{childrenOnly:true})
 if(c?.options)voteEnd=Date.now()+c.remaining
}
let voteEnd=0
setInterval(()=>{
 const el=$('#cup-sec')
 if(el)el.textContent=Math.max(0,Math.ceil((voteEnd-Date.now())/1000))
},250)

const requested=Number(url.searchParams.get('party'))
const party=[3,5,8,99,...sesiones.packIds].includes(requested)?requested:0
function welcome(){
 const join=code||!url.searchParams.has('id'),game=games[selected]||games[31]
 document.body.dataset.phase='welcome'
 if(!join)theme(games[selected]?selected:31)
 root.innerHTML=`<form class="welcome ${join?'':'premiere'}">${join?'':party?packArt(party):cover}<small>${join?'Entrar en una sala':'Nueva sala · '+(party?sesiones.group(party):game[2])+' jugadores'}</small><h1 class="${join?'':'spoken'}">${join?'¡A jugar!':party?sesiones.packs[party]?.name||lengthName(party):game[1]}</h1>
 ${join?'<input id="code" required placeholder="Código de sala" maxlength="5" autocapitalize="characters" autocomplete="off">':'<p>'+(party?sesiones.packs[party]?.info||'Enlazad minijuegos, votad el siguiente desde el móvil y sumad puntos hasta la final.':game[4])+'</p><button id="tv" type="button" class="primary">Usar esta pantalla como tele</button><p>O juega desde este dispositivo con tu propio mando.</p>'}
 ${avatares.picker()}
 <input id="name" required placeholder="Tu nombre" maxlength="14" autocomplete="nickname">
 <button type="submit" class="${join?'primary':''}">${join?'Entrar':'Crear sala y jugar'}</button>
 <a href="${join?'/':'/sala?join=1'}">${join?'Ver catálogo':'Ya tengo un código'}</a></form>`
 avatares.mount(root)
 if(join)$('#code').value=code
 $('#name').value=localStorage.getItem('nickname')||''
 if(!join)$('#tv').onclick=()=>send({type:'create',tv:true,party,id:selected})
 $('form').onsubmit=e=>{e.preventDefault();const name=$('#name').value;localStorage.setItem('nickname',name);send({type:join?'join':'create',code:$('#code')?.value.trim().toUpperCase(),name,avatar:avatares.current(),party,id:selected})}
}
const fullTV=$('#fullTV')
function syncScreen(){
 const active=!!(document.fullscreenElement||document.webkitFullscreenElement)
 fullTV.title=active?'Salir de pantalla completa':'Pantalla completa'
 fullTV.setAttribute('aria-label',fullTV.title)
 fullTV.textContent=active?'↙':'⛶'
}
document.addEventListener('fullscreenchange',syncScreen)
document.addEventListener('webkitfullscreenchange',syncScreen)
fullTV.onclick=async()=>{
 try{
  const el=document.documentElement
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)
 }catch{toast('Activa pantalla completa desde el menú del navegador.')}
}
function connect(){
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws')
 ws.onopen=()=>{status.textContent='En línea';if(code&&key)send({type:'join',code,key});else {
  welcome()
  if(!code&&url.searchParams.get('tv')==='1'&&$('#tv')){
   url.searchParams.delete('tv')
   $('#tv').click()
  }
 }}
 ws.onmessage=e=>{
 const m=JSON.parse(e.data)
 if(m.tick!==undefined){
  if(state.phase==='play'){state.g={...state.g,t:m.tick};render()}
  return
 }
 if(m.pollUpdate){
  if(state.phase==='result'&&state.poll?.round===m.pollUpdate.round){state.poll=m.pollUpdate;refreshChoices()}
  return
 }
 if(m.phase!=='result'&&m.phase){state.poll=null;tvPick=null}
 if(m.echo!==undefined){mando.echo(m.echo);return}
 if(m.error){toast(m.error);if(key&&!state.phase){key=null;state={};sessionStorage.removeItem('seat'+code);welcome()}return}
 if(m.replaced){stopAll();stopped=true;root.textContent='La partida continúa en otra pestaña.';return}
 if(m.key){key=m.key;code=m.code;sessionStorage.setItem('seat'+code,key);history.replaceState(null,'','/sala?code='+code);return}
 Object.assign(state,m);render()
 }
 ws.onclose=()=>{status.textContent='Reconectando…';stopAll();if(!stopped)setTimeout(connect,1100)}
}
function leave(){stopAll();stopped=true;send({type:'leave'});sessionStorage.removeItem('seat'+code);location.href='/'}
$('#leave').onclick=leave;$('#home').onclick=e=>{e.preventDefault();leave()}
function groupChoices(){
 const {players,groups,admin}=state,n=players.length
 const recommended=n>=10?4:n===8?4:n>=6?3:n>=4?2:0
 const hint=admin&&recommended&&groups!==recommended?'<button id="recommend" data-value="'+recommended+'" class="crew-hint tiny">Probar '+recommended+' islas · '+n+' jugadores</button>':''
 const choices=players.map((x,j)=>'<option value="'+j+'">'+x.name+'</option>').join('')
 const pair=groups&&admin&&players.length>=2?'<div class="crew-pair"><select id="swapA" aria-label="Primer asiento">'+choices+'</select><select id="swapB" aria-label="Segundo asiento">'+choices+'</select><button class="tiny" id="pairSwap" aria-label="Intercambiar de isla">Cambiar ⇄</button></div>':''
 return oro.options(state)+hint+pair
}
function lobby(){
 const {id,players,p,url,online,admin,ready}=state,game=games[id]
 const link=url+'/sala?code='+code
 return `<div class="lobby"><div class="panel invite"><small>${online?'Escanea con la cámara':'Escanea en la misma wifi'}</small><img src="/qr?code=${code}" alt="QR para entrar a la sala"><strong>${code}</strong><a href="${link}" target="_blank">${url}/sala</a><p>Entra con el código o comparte el enlace.</p><button id="copy">Copiar enlace</button></div>
 <div class="panel"><div class="lobby-title">${state.party?packArt(state.party):cover}<div><small>${state.party?sesiones.group(state.party)+' jugadores · '+lengthName(state.party):game[2]+' jugadores · '+game[3]}</small><h1>${state.party?packName(state.party):game[1]}</h1></div></div><p>${state.party?sesiones.packs[state.party]?.info||'Vota desde el móvil al final de cada ronda. El juego más votado empieza a los 18 segundos. Suma puntos según tu puesto.':game[4]}</p>
 ${admin?'<select id="format" aria-label="Modo de partida">'+partyOptions()+'</select>':''}
 ${admin&&!state.party?'<select id="choose" aria-label="Cambiar juego">'+games.map((x,j)=>'<option value="'+j+'" '+(j===id?'selected':'')+'>'+x[1]+' · '+x[2]+'</option>').sort().join('')+'</select>':''}
 ${id===56&&!state.party?groupChoices():''}
 <p>${players.length} en la sala · ${p<0?'Pantalla compartida':'Eres '+players[p].name}</p>
 <div class="people">${players.map((x,j)=>'<span class="'+(p===j?'me':'')+(x.prepared&&x.online?' prepared':'')+'">'+avatares.icon(x.avatar,32)+(x.online||x.bot?'':'○ ')+x.name+(admin&&!x.online?'<button class="tiny" data-remove="'+j+'" aria-label="Quitar '+x.name+'">×</button>':'')+'</span>').join('')}</div>
 <div class="lobby-tools">${p>=0?'<button id="tryPad">Probar mando</button><button id="prepared" aria-pressed="'+!!players[p].prepared+'">'+(players[p].prepared?'✓ Estoy listo':'Estoy listo')+'</button>':'<small>'+players.filter(x=>x.prepared&&x.online).length+' de '+players.filter(x=>x.online).length+' mandos listos · Opcional</small>'}</div>
 ${admin?'<div class="row"><button id="bot">＋ Añadir bot</button><button id="fill">Completar con bots</button></div><button class="primary start" '+(ready?'':'disabled')+'>Empezar partida</button>':'<p>Esperando a que arranque la partida…</p>'}
 <p>${ready?'Todo listo. En acción puedes alternar entre tablero y mando.':id===56&&state.groups&&!state.party?'Faltan '+(state.groups*2-players.length)+' para formar los equipos. Puedes añadir bots.':'Se necesitan '+(state.party?sesiones.group(state.party):game[2])+' jugadores. Elige otro juego o ajusta el grupo.'}</p></div></div>`
}
// Cada perfil conserva las acciones del juego. Solo cambia el modo de introducirlas.
const profile={
 1:'Ir mueve al chef. Pasar mueve la bandeja. Añade fruta y saca en verde.',
 3:'Muévete con la palanca. Pide el pase o esprinta y tira a una esquina.',
 17:'Conduce o pedalea según tu papel en la vuelta.',
 20:'Cambia la puerta para dirigir los paquetes.',
 23:'Coordina la grúa con tu equipo.',
 25:'Desliza la palanca a los lados y golpea con el otro pulgar.',
 27:'Levanta tu lado si baja. Centra el flan para activar el turbo.',
 29:'Gira un cuarto de vuelta con cada toque.',
 31:'Suelta el gas en amarillo. Elige nitro en recta o agarre en curva.',
 32:'Piloto al carril, copiloto al imán. Cambiad tras el sexto puesto.',
 34:'Frena hasta cruzar en amarillo. Suelta para romper cajas.',
 36:'Usa la palanca para girar y pulsa para saltar.',
 37:'Centra la aceituna y estabiliza medio segundo para servir.'
}
const tiltHelp={
 27:'Levanta tu borde del móvil y nivélalo para soltar.',
 31:'Inclina el borde superior hacia delante para acelerar. Nivela para frenar.',
 34:'Inclina a izquierda o derecha para cambiar de pasillo. Nivela para volver al centro.',
 36:'Inclina para girar y nivela para seguir recto.',
 37:'Levanta tu borde del móvil y nivélalo para soltar.'
}
const controlValue=(a,v)=>send({type:'act',a,v:String(v)})
let modeOverride=null,stick=null,tilt=null,lastTilt=0,tiltTimer,activeSensor=0
const padMode=()=>modeOverride??!!state.tv
const hasStick=()=>[3,25,34,36].includes(state.id)
const supportsTilt=()=>isSecureContext&&typeof window.DeviceOrientationEvent==='function'
let reversed=localStorage.getItem('reverseStick')==='yes'
function toolbar(){
 const mode=padMode()
 return '<div class="game-tools"><button class="tiny" id="toggle-screen">'+(mode?'Ver tablero':'Solo mando')+'</button>'+
 (hasStick()?'<button class="tiny" id="swap-stick" aria-label="Palanca a la derecha" aria-pressed="'+reversed+'">Palanca '+(reversed?'D':'I')+'</button>':'')+
 (tiltHelp[state.id]?'<button id="tilt" class="tiny" aria-pressed="'+!!tilt+'">'+(tilt?'✓ Inclinación':'Inclinación')+'</button>'+
 (tilt?'<button class="tiny" id="center">Centrar</button>':''):'')+'</div>'
}
function controller(html,id,p){
 if(p<0||!profile[id])return html
 html=html.replace('Mantén las flechas.', 'Mueve la palanca.')
 const justPad=padMode()
 if(justPad&&id===31){
  const racer=state.g.s.racers[p]
  html+='<div class="stats">'+(state.g.s.training?'Ensayo · ':'')+Math.round(racer.v)+' · '+(racer.slip>state.g.t?'Derrape':'Velocidad')+'</div>'
 }
 if(justPad)html=html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/,'')
 const joystick=hasStick()?'<div id="joystick" role="group" aria-label="Palanca táctil" class="'+(id===3?'free':'side')+'"><i></i><b></b></div>':''
 if(joystick)html=html.replace(/<button data-a="(?:run|move|aisle|rudder)"[^>]*>[^<]*<\/button>/g,'')
 const hint=tilt?tiltHelp[id].replace('tu borde',p%2?'el borde derecho':'el borde izquierdo'):profile[id]
 const legend=justPad||tilt?'<div class="pad-legend">'+hint+'</div>':''
 return '<div class="console '+(justPad?'remote':'combined')+'">'+html.replace('<div class="pad">',legend+'<div class="deck '+(joystick?(reversed?'dual reverse':'dual'):'')+'">'+joystick+'<div class="pad">')+(html.includes('<div class="pad">')?'</div>':'')+'</div>'
}
function resetStick(){
 if(!stick)return
 clearInterval(stick.timer)
 if(state.id===3&&state.analog)controlValue('stick',360)
 stick.el.style.removeProperty('--x');stick.el.style.removeProperty('--y')
 stick.el.classList.remove('dragging')
 stick=null
}
function steer(x,y){
 const id=state.id
 if(id===3){
  const angle=(Math.round(Math.atan2(y,x)*180/Math.PI)+360)%360
  if(state.analog)controlValue('stick',Math.hypot(x,y)>.17?angle:360)
  else if(Math.hypot(x,y)>.17)controlValue('run',Math.round(angle/90)%4)
 }else if(id===34)controlValue('aisle',Math.abs(x)<.33?1:x<0?0:2)
 else if(Math.abs(x)>.2)controlValue(id===25?'move':'rudder',Math.sign(x))
}
function moveStick(e){
 if(!stick||stick.id!==e.pointerId)return
 const {r,el}=stick
 const radius=r.width*.31
 let x=(e.clientX-r.left-r.width/2)/radius,y=state.id===3?(e.clientY-r.top-r.height/2)/radius:0
 const m=Math.max(1,Math.hypot(x,y))
 stick.x=x/=m;stick.y=y/=m
 el.style.setProperty('--x',x*radius+'px');el.style.setProperty('--y',y*radius+'px')
 if(performance.now()-stick.last>45){steer(x*mando.prefs.sensitivity/100,y*mando.prefs.sensitivity/100);stick.last=performance.now()}
}
root.addEventListener('pointerdown',e=>{
 const el=e.target.closest('#joystick')
 if(!el||stick)return
 e.preventDefault();el.setPointerCapture(e.pointerId)
 el.classList.add('dragging')
 stick={id:e.pointerId,el,r:el.getBoundingClientRect(),last:-100}
 moveStick(e)
 stick.timer=setInterval(()=>{if(stick&&performance.now()-stick.last>=67){steer(stick.x*mando.prefs.sensitivity/100,stick.y*mando.prefs.sensitivity/100);stick.last=performance.now()}},40)
})
root.addEventListener('pointermove',moveStick)
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,e=>{if(stick?.id===e.pointerId)resetStick()})
function resetSensor(){
 activeSensor++
 clearInterval(tiltTimer);window.removeEventListener('deviceorientation',orientation)
 tilt=null
 document.body.style.removeProperty('--lean')
}
function orientation(e){
 if(!tilt||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
 const deg=screen.orientation?.angle??window.orientation??0,rad=deg*Math.PI/180
 const bx=e.beta*Math.PI/180,by=e.gamma*Math.PI/180
 const x=Math.sin(by)*Math.cos(bx),y=Math.sin(bx)
 const axis=state.id===31?y*Math.cos(rad)-x*Math.sin(rad):x*Math.cos(rad)+y*Math.sin(rad)
 if(tilt.zero===null||tilt.angle!==deg){tilt.zero=axis;tilt.angle=deg;tilt.v=0}
 tilt.v=tilt.v*.48+.52*Math.max(-1,Math.min(1,(axis-tilt.zero)*3.2*mando.prefs.sensitivity/100))
 lastTilt=performance.now()
 document.body.style.setProperty('--lean',tilt.v*40+'%')
}
async function toggleTilt(){
 if(tilt){resetSensor();render();return}
 if(!supportsTilt())return toast(isSecureContext?'Este navegador no ofrece sensores. Usa el mando táctil.':'El sensor requiere HTTPS. En esta red usa los controles táctiles.')
 const serial=++activeSensor
 try{
 const api=window.DeviceOrientationEvent
 if(typeof api.requestPermission==='function'&&await api.requestPermission()!=='granted')return toast('Permiso denegado. Puedes seguir por tacto.')
 }catch{return toast('No se pudo acceder al sensor. Sigue con los botones.')}
 if(serial!==activeSensor||state.phase!=='play')return
 toast('Sujeta el móvil en reposo para calibrar.')
 tilt={zero:null,v:0};lastTilt=performance.now()
 window.addEventListener('deviceorientation',orientation)
 render()
 tiltTimer=setInterval(()=>{
 if(!tilt)return
 const stale=performance.now()-lastTilt
 if(stale>2500){resetSensor();render();toast('Sin lectura del sensor. Mando táctil activo.');return}
 if(stale>450||stick||held.size||tilt.zero===null||state.phase!=='play')return
 const {v}=tilt
 if(state.id===31){if(v<-.32)controlValue('gas',1)}
 else if(state.id===27||state.id===37){if(v*(state.p%2?-1:1)>.32)controlValue('lift',state.id===27?0:1)}
 else steer(v,0)
 },90)
}
root.addEventListener('click',e=>{
 if(e.target.id==='swap-stick'){
  resetStick();reversed=!reversed;localStorage.setItem('reverseStick',reversed?'yes':'no');render()
 }
 if(e.target.closest('.landAudio'))$('#mezcla').click()
 if(e.target.id==='toggle-screen'){for(const id of held.keys())release(id);resetStick();modeOverride=!padMode();render()}
 if(e.target.id==='tilt')toggleTilt()
 if(e.target.id==='center'&&tilt){tilt.zero=null;tilt.v=0;toast('Posición centrada')}
})

// Solo la TV guarda el último segundo de juego público. La repetición usa la
// pausa del saque, sin cambiar el reloj del servidor ni los controles.
const jugada=[]
function tvField(engine,g,p){
 if(p!==-1||g.id!==3||matchMedia('(prefers-reduced-motion: reduce)').matches)return engine.view(g,p)
 const {hit,pause}=g.s
 if(g.t>=pause){
  if(g.t<=jugada.at(-1)?.t)jugada.length=0
  jugada.push(g)
  while(jugada[0].t<g.t-.72)jugada.shift()
 }else if(hit?.goal&&jugada.length>=5&&g.t-hit.t>=.5&&g.t-jugada.at(-1).t<1.7){
  const first=jugada[0]
  const time=first.t+(hit.t-first.t)*Math.min(1,(g.t-hit.t-.5)/.92)
  const i=jugada.findLastIndex(f=>f.t<=time)
  const a=jugada[Math.max(0,i)],b=jugada[i+1]
  const u=Math.min(1,Math.max(0,(time-a.t)/Math.max(.001,(b?.t??hit.t)-a.t)))
  const lerp=(x,y)=>({...x,x:x.x+(y.x-x.x)*u,y:x.y+(y.y-x.y)*u})
  const clip={...a,t:time,s:{...a.s,until:Infinity,note:'◉ REPETICIÓN  ·  '+hit.label,
   pawns:a.s.pawns.map((q,j)=>lerp(q,b?.s.pawns[j]??q)),ball:lerp(a.s.ball,b?.s.ball??hit)}}
  return engine.view(clip,p).replace('class="ac-wrap"','class="ac-wrap replay"')
 }
 return engine.view(g,p)
}

let lastMarkup=''
function render(){
 const {phase,p,g,id,admin}=state,game=games[id]
 const changed=oldPhase!==phase
 if(phase==='lobby'||changed)mando.check(id,phase)
 if(changed){
  lastMarkup='';jugada.length=0;oldPhase=phase;stopAll(true);if(phase==='lobby')modeOverride=null;window.scrollTo(0,0);lastPoints=0
  if(phase==='play'){$('#toast').hidden=true;if(p<0||!state.tv&&admin){tone(610);tone(880,.09)}}
  if(phase==='result'&&(p<0||!state.tv&&admin))[330,440,550,660].forEach((f,i)=>tone(f,.11*i,.27))
 }
 if(document.body.dataset.game!==String(id))theme(id)
 mix()
 if((p<0||!state.tv&&admin)&&enabled&&ctx&&!document.hidden&&document.hasFocus()&&ws.readyState===1)globalThis.sonido?.update(ctx,g,p,phase)
 if(changed)document.body.dataset.phase=phase
 if(phase==='play'&&p>=0&&g.scores[p]>lastPoints&&g.id<46&&![4,5,31,34,36,29].includes(g.id)){
  if(!state.tv){tone(720);tone(980,.08)}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)status.animate([{color:'#fff',transform:'scale(1.09)'},{color:'var(--stage)',transform:'scale(1)'}],{duration:380})
 }
 if(g)lastPoints=g.scores[p]||0
 fullTV.hidden=p>=0||!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
 $('#leave').hidden=false
 const statusLabel=code+' · '+(p<0?'TV':'#'+(p+1)+' '+state.players[p].name)
 if(status.textContent!==statusLabel)status.textContent=statusLabel
 if(phase==='lobby'){
 const previous=[document.activeElement?.id,$('#swapA')?.value,$('#swapB')?.value]
 root.innerHTML=lobby()
 if(p>=0){
  $('#prepared').onclick=()=>send({type:'prepared',value:!state.players[p].prepared})
  $('#tryPad').onclick=()=>mando.open({id,title:state.party?'Ensayo de mando':game[1],
   help:state.party?'Prueba tus pulsaciones. Cada juego te indicará sus propios controles.':profile[id]||game[5],
   mode:state.party?'Elegir':game[6],hasStick:!state.party&&hasStick(),tilt:!state.party&&tiltHelp[id],reverse:reversed,
   swap:v=>{reversed=v;localStorage.setItem('reverseStick',v?'yes':'no')},
   ready:()=>send({type:'prepared',value:true}),send,click:()=>tone(660)})
 }
 if(admin){
 if($('#recommend'))$('#recommend').onclick=e=>send({type:'groups',groups:+e.target.dataset.value})
 if($('#pairSwap')){
  const a=$('#swapA'),b=$('#swapB')
  a.selectedIndex=+previous[1]<state.players.length?+previous[1]:0
  b.selectedIndex=previous[2]!=null&&+previous[2]<state.players.length?+previous[2]:1
  $('#pairSwap').onclick=()=>{
   if(+a.value%state.groups===+b.value%state.groups)return toast('Elige dos personas de islas diferentes.')
   send({type:'swap',a:+a.value,b:+b.value})
  }
 }
 if(['swapA','swapB','choose','format','oroGroups','prepared'].includes(previous[0]))document.getElementById(previous[0])?.focus({preventScroll:true})
 $('#format').onchange=e=>send({type:'party',total:+e.target.value})
 if($('#oroGroups'))$('#oroGroups').onchange=e=>send({type:'groups',groups:+e.target.value})
 if($('#choose'))$('#choose').onchange=e=>send({type:'choose',id:+e.target.value})
 $('#bot').onclick=()=>send({type:'add'})
 $('#fill').onclick=()=>{
 const nums=(state.party?sesiones.group(state.party):game[2]).match(/\d+/g).map(Number),n=state.players.length
 if(!n&&p<0)return toast('Conecta al menos un móvil para jugar.')
 if(state.ready)return toast('Ya podéis jugar. Añade bots de uno en uno si quieres más.')
 const target=id===56&&!state.party&&state.groups?state.groups*2:nums.find(x=>x>n);if(!target)return toast('Hay demasiados jugadores para este juego.')
 for(let i=n;i<target;i++)send({type:'add'})
 }
 }
 $('#copy').onclick=async()=>{let link=state.url+'/sala?code='+code;try{await navigator.clipboard.writeText(link);toast('Enlace copiado')}catch{prompt('Copia este enlace',link)}}
 return
 }
 if(phase==='count'){
 if(changed)root.innerHTML='<div class="welcome center intro">'+cover+(state.cup?'<small>'+cupLabel(state.cup)+'</small>':'')+'<h2 class="spoken">'+game[1]+'</h2><p>'+(profile[id]||game[5])+'</p><div class="count"></div></div>'
 const counter=$('.count'),digit=String(Math.min(3,g.count??3)||'¡Ya!')
 if(counter.textContent!==digit){
  counter.textContent=digit
  if(p<0||!state.tv&&admin)tone(480,0,.06)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)counter.animate([{transform:'scale(.8)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:190})
 }
 return
 }
 const engine=globalThis[engines[game[0]]]
 if(phase==='result'){results();return}
 const sec=Math.max(0,Math.ceil((game[0]===0||id===46?g.s.end:g.limit)-g.t))
 const panel=p>=0&&profile[id]
 const timeLabel=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")
 const markup=`<main id="root"><div class="gamehead row"><button class="tiny landAudio" aria-label="Ajustar sonido">♫</button><strong>${state.cup?'<small class="cup-round">'+state.cup.round+' · </small>':''}${game[1]}</strong><span class="clock"></span>${admin?'<button class="tiny" data-lobby>Sala</button>':''}</div>${panel?toolbar():''}<div class="game ${p<0?'tv':'phone'}">${controller(tvField(engine,g,p),id,p)}</div></main>`
 // Evita volver a parsear y comparar mandos idénticos. Huevo y ruleta mantienen sus propios relojes.
 if(markup===lastMarkup&&id!==46&&id!==49){
  const clock=root.querySelector(".gamehead .clock")
  if(clock&&clock.textContent!==timeLabel)clock.textContent=timeLabel
  return
 }
 lastMarkup=markup
 morphdom(root,markup.replace('<span class="clock"></span>','<span class="clock">'+timeLabel+'</span>'),{childrenOnly:true,onBeforeElUpdated:(a,b)=>{
  if(a.isEqualNode(b)||a.id==='joystick'||(id===49||id===46)&&a.matches('.egg-sky,.rl-wheel'))return false
  if(held.size&&a.matches('button.pressed'))for(const [id,h] of held){
   if(h.button!==a)continue
   if(b.disabled||b.dataset.a!==h.a||b.dataset.v!==h.v||!b.hasAttribute('data-hold'))release(id)
   else b.classList.add('pressed')
  }
  return true
 }})
 if(id===46){
  const turn=g.s.round+'-'+g.s.phase+'-'+!!g.s.seats[p]?.locked
  if(p>=0&&root.dataset.spin!==turn)window.scrollTo(0,0)
  root.dataset.spin=turn
  rueda.mount(g)
 }
 if(id===49)animateEgg(g)
}
// Cada caída se dibuja y se puntúa con el mismo reloj local, entre mensajes de la sala.
let eggClock
function animateEgg(g){
 const svg=$('.egg-sky'),s=g.s
 if(eggClock?.svg===svg&&eggClock.round===s.round)return
 const clock=eggClock={svg,round:s.round,start:performance.now()-g.t*1000+(s.round-1)*5500,impact:s.impact}
 const shell=svg.querySelector('[data-shell]'),splat=svg.querySelector('[data-splat]'),spray=svg.querySelector('[data-spray]')
 let hit=false
 function frame(){
  if(!svg.isConnected||clock!==eggClock)return
  const dt=performance.now()-clock.start-s.impact
  const f=Math.max(0,Math.min(1,1+dt/s.fall))
  shell.setAttribute('transform','translate(400 '+(64+251*f*f)+') rotate('+12*Math.sin(f*Math.PI*2)+')')
  shell.setAttribute('visibility',dt<0?'visible':'hidden')
  splat.setAttribute('visibility',dt<0?'hidden':'visible')
  if(dt>=0){
   if(!hit){hit=true;if(dt<90){tone(190,0,.14,55);tone(720,.02,.08,130)}}
   const k=Math.min(1,dt/460)
   spray.setAttribute('transform','translate(0 '+(110*(1-2*k)**2)+')')
   spray.setAttribute('opacity',1-k)
  }
  if(dt<460)requestAnimationFrame(frame)
 }
 frame()
}
function tapEgg(b,time){
 const c=eggClock
 if(!c||c.sent||!c.svg.isConnected||state.phase!=='play')return
 const age=Math.max(0,Math.round(time-c.start))
 if(age>c.impact+500)return
 c.sent=true
 b.disabled=true;b.textContent='¡Hecho!'
 send({type:'act',a:'egg',v:String(c.round*10000+age)})
 tone(480,0,.08,900)
}
const held=new Map()
function release(id){const h=held.get(id);if(h){clearInterval(h.timer);h.button.classList.remove('pressed');held.delete(id)}}
function stopAll(keepMusic){silence(keepMusic===true);resetStick();resetSensor();for(const id of held.keys())release(id)}
function action(b){
 const {a,v=''}=b.dataset
 send({type:'act',a,v})
}
root.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 const key=e.target.closest('button[data-a]:not(:disabled)')
 if(key?.dataset.a==="egg")return tapEgg(key,e.timeStamp)
 if(key){mando.buzz();soundFor(key.dataset.a)}
 const quick=e.target.closest('.dual button[data-a]:not([data-hold])')
 if(quick&&!quick.disabled){action(quick);return}
 const b=e.target.closest('button[data-hold]');if(!b||b.disabled)return
 e.preventDefault();release(e.pointerId);action(b);b.classList.add('pressed')
 const id=e.pointerId,{a,v}=b.dataset
 if(b.hasPointerCapture?.(id)===false&&e.isTrusted)b.setPointerCapture(id)
 held.set(id,{button:b,a,v,timer:setInterval(()=>{
  if(!b.isConnected||b.disabled||b.dataset.a!==a||b.dataset.v!==v||state.phase!=='play')return release(id)
  action(b)
 },100)})
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>release(e.pointerId))
window.addEventListener('orientationchange',()=>{
 resetStick();for(const id of held.keys())release(id)
 if(tilt){tilt.zero=null;tilt.v=0}
})
window.addEventListener('blur',stopAll);window.addEventListener('pagehide',stopAll);window.addEventListener('focus',mix);document.addEventListener('visibilitychange',()=>document.hidden?stopAll():mix())
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 if(b.dataset.a==="egg"){if(e.detail===0)tapEgg(b,e.timeStamp);return}
 if(b.dataset.a&&(e.detail===0||(!b.dataset.hold&&!b.closest('.dual'))))action(b)
 if(b.matches('[data-vote]'))send({type:'vote',v:+b.dataset.vote})
 if(b.matches('.cup-next'))send({type:'next'})
 if(b.matches('[data-lobby]')&&((state.cup&&!state.cup.final)?confirm('¿Terminar la fiesta y volver a la sala?'):state.phase!=='play'||confirm('¿Volver a la sala para todos y terminar la ronda?')))send({type:'lobby'})
 if(b.matches('[data-next]')){
  const id=+b.dataset.next
  if(state.p<0){tvPick=id;refreshChoices()}
  else send({type:'pickNext',round:state.poll.round,id})
 }
 if(b.matches('[data-launch]'))send({type:'launchNext',round:state.poll.round,id:+b.dataset.launch})
 else if(b.matches('.start'))send({type:'start'})
 if(b.matches('[data-remove]'))send({type:'remove',p:+b.dataset.remove})
})
fetch('/games.json').then(r=>r.json()).then(data=>{games=data;connect()})
})()

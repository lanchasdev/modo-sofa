const order=[31,37,38,0,1,3,32,33,34,35,36,40,39,41,42,2,...Array.from({length:27},(_,j)=>j+4)]
const roomBase=location.protocol==='file:'?'http://localhost:3230':''
function launchGame(id){location.href=roomBase+'/sala?id='+id}
const party=document.getElementById('party')
party.onsubmit=e=>{
 e.preventDefault()
 location.href=roomBase+'/sala?id=31&party='+party.elements.rounds.value
}
function capture(i,col){
 const key=(col===1?'tv-':'')+i
 return window.captures?.[key]||'revision/'+key+'.jpg'
}
function paint(el,i,col){
 el.dataset.view=['Portada','Tele','Móvil'][col]
 if(col>0){
 const source=capture(i,col)
 el.style.background='url("'+source+'") center / contain no-repeat #0b1019'
 return source
 }
 const poster=globalThis.portadas?.[i]
 if(poster){
  el.style.background='url("'+poster+'") center / contain no-repeat #0b1019'
  return poster
 }
 const n=order.indexOf(i),sheet=Math.floor(n/3)+1,row=n%3,url=window.sheets?.[sheet]||'visuales/web/'+String(sheet).padStart(2,'0')+'.webp'
 el.style.backgroundImage='url('+url+')'
 el.style.backgroundSize=sheet===15?'304% 100%':'304% 304%'
 el.style.backgroundPosition=[0.35,50,99.65][col]+'% '+[0.35,50,99.65][row]+'%'
 return url
}
const $=s=>document.querySelector(s), categories=['Subastas','Acción','Puzles','Carreras','Fiesta','Prefiesta','Casino','Anime'],anchors=['subastas','cooperativos','puzles','fiesta','fiesta','previa','casino','anime']
const search=$('#search'),players=$('#players'),mode=$('#mode'),root=$('main'),tabs=$('#tabs'),hero=$('#hero'),pause=$('#pause')
let saved=new Set(),category=-1,listOnly=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
try{saved=new Set(JSON.parse(localStorage.sofa||'[]'))}catch{}
$('#chapters').innerHTML=chapters+sesiones.packIds.map((id,j)=>{
 const pack=sesiones.packs[id]
 const rules=pack.ids.map(i=>'<h3>'+games[i][1]+'</h3><p>'+games[i][4]+' '+games[i][5]+'</p>').join('')
 return '<details id="'+(id===64?'salon':anchors[games[pack.ids[0]][0]])+'"><summary>'+pack.name+'</summary><div><p>'+pack.info+'</p>'+rules+'</div></details>'
}).join('')
function openNotes(k,i){
 const d=$('#notes'),section=$('#'+(i>=50&&i<=52?'salon':anchors[k]))
 d.querySelectorAll('details').forEach(el=>el.open=el===section)
 d.showModal();d.scrollTop=section.offsetTop-69
 if(i!==undefined){
 const target=[...section.querySelectorAll('h3,tr,strong')].find(e=>e.textContent.startsWith(games[i][1]))
 if(target){target.scrollIntoView({block:'center'});target.closest('tr')?.scrollIntoView({block:'center',inline:'start'})}
 }
}
function toggleFavorite(i){
 saved.has(i)?saved.delete(i):saved.add(i)
 try{localStorage.sofa=JSON.stringify([...saved])}catch{}
 if(listOnly)render()
 else{document.querySelectorAll('[data-game="'+i+'"] em').forEach(e=>e.hidden=!saved.has(i));updateHeroSave()}
}
function createCard(i){
 const [k,n,g,t,,,control]=games[i],btn=document.createElement('button')
 btn.className='tile';btn.dataset.game=i
 btn.innerHTML='<span class="art"></span><strong>'+n+'</strong><small>'+g+' jugadores &nbsp;·&nbsp; '+t+'</small><span class="gesture">'+control+'</span><em>✓</em>'
 btn.querySelector('em').hidden=!saved.has(i)
 const art=btn.firstChild;paint(art,i,0)
 let timer,j=0
 function stop(){clearInterval(timer);if(j%3)paint(art,i,0);j=0}
 function preview(){stop();if(!paused&&btn.parentNode!==ideas)timer=setInterval(()=>{if(btn.parentNode===ideas||!btn.isConnected||document.hidden||paused||document.querySelector('dialog[open]'))return stop();paint(art,i,++j%3)},2400)}
 btn.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};btn.onfocus=preview;btn.onblur=btn.onpointerleave=stop
 btn.onclick=()=>{stop();openGame(i,btn.parentNode===ideas?comparison:0)}
 return btn
}
const featured=[56,54,31,0,1,37,3,2],dots=featured.map((id,j)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',games[id][1]);b.onclick=()=>{show(j,0);restart()};$('#sequence').append(b);return b
})
let slide=0,scene=0,cycle
function updateHeroSave(){$('#save').textContent=saved.has(featured[slide])?'✓ Mi lista':'＋ Mi lista'}
function show(j,c){
 slide=j;scene=c
 const id=featured[j],[k,n,g,t,desc]=games[id]
 const frame=document.createElement('div'),poster=$('#poster'),last=poster.lastElementChild
 paint(frame,id,c);poster.append(frame)
 if(last){frame.style.opacity=0;requestAnimationFrame(()=>requestAnimationFrame(()=>frame.style.opacity=1));setTimeout(()=>last.remove(),750)}
 $('#brand').textContent=(c?'Partida en TV':'Destacado')+'   /   '+categories[k]
 $('h1').textContent=n;$('#meta').textContent=g+' jugadores   ·   '+t;$('#desc').textContent=desc
 dots.forEach((b,x)=>b.setAttribute('aria-pressed',j===x))
 $('#play').onclick=()=>launchGame(id);$('#view').onclick=()=>openGame(id);$('#save').onclick=()=>toggleFavorite(id);updateHeroSave()
}
function restart(){
 clearInterval(cycle);pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Reanudar avances':'Pausar avances')
 if(!paused)cycle=setInterval(()=>{
 if(!hero.hidden&&!hero.matches(':focus-within,:hover')&&!document.hidden&&!document.querySelector('dialog[open]')&&hero.getBoundingClientRect().bottom>0)scene===0?show(slide,1):show((slide+1)%featured.length,0)
 },4400)
}
pause.onclick=()=>{paused=!paused;restart()}
for(let i=2;i<=12;i++)players.add(new Option(i+' jugadores',i))
const wirelessHelp=$('#wirelessHelp'),tvGame=$('#tvGame')
$('#wireless').onclick=()=>{
 const pool=current.length?current:catalog.filter(e=>e.fits(+players.value))
 tvGame.replaceChildren(...pool.map(({i})=>new Option(games[i][1],i)).sort((a,b)=>a.text.localeCompare(b.text,'es')))
 tvGame.value=ideas.firstChild?.dataset.game??(pool.includes(catalog[featured[slide]])?featured[slide]:pool[0].i)
 $('#tvHint').textContent=(current.length?'':'Sin coincidencias. Se muestran todos los juegos para este grupo. ')+(roomBase?'Antes de crear la sala, abre Iniciar Modo Sofa.command en el Mac.':'Escanead el QR con los móviles para jugar. Podéis cambiar de juego en la sala.')
 wirelessHelp.showModal()
}
$('#tvStart').onclick=()=>{location.href=roomBase+'/sala?id='+tvGame.value+'&tv=1'}

const duration=$('#duration'),picks=$('#picks'),ideas=$('#ideas')
const slugs=['subastas','accion','puzles','carreras','fiesta','prefiesta','casino','anime']
const shortcuts={
 0:'<path d="m4 8 6-6 7 7-6 6zM14 12l8 8M2 21h11M4 18h7"/>',
 7:'<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>'
}
for(const k of [-1,0,7,1,2,3,4,5,6]){
 const button=document.createElement('button')
 button.dataset.kind=k
 if(shortcuts[k]){
  button.className=k===0?'auctions':'manga'
  button.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+shortcuts[k]+'</svg>'
 }
 button.append(categories[k]||'Todos')
 button.onclick=()=>{
  category=k
  setHash()
  render()
 }
 tabs.append(button)
}
function norm(x){return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function maxSeconds(label){
 const nums=label.match(/\d+/g)?.map(Number)
 if(!nums)return Infinity
 if(/min$/i.test(label))return Math.max(...nums)*60
 if(/s\b/.test(label))return label.includes('+')?nums.reduce((a,b)=>a+b,0):Math.max(...nums)
 return Infinity
}
// Un verbo por portada para anticipar la primera decisión sin abrir otra pantalla.
const cues=[
 'Aconsejad al capitán','Pasad la bandeja','Leed pistas en voz alta','Pasad y rematad','Predecid el voto',
 'Ocultad el tiro','Consultad la previsión','Detectad el cambio','Repartid las plazas','Elegid locales',
 'Calculad la marea','Coordinad efectos','Reunid familias','Ordenad fechas','Unid los tramos',
 'Cumplid deseos','Descubrid al infiltrado','Pedalead en pareja','Defended vuestro piso','Girad las ruedas',
 'Desviad la carga','Combinad posiciones','Reconoced la imagen','Coordinad los ejes','Compartid pronósticos',
 'Saltad y golpead','Completad el remate','Equilibrad el flan','Adivinad la opinión','Girad para pintar',
 'Encajad muebles','Dosificad el gas','Guiad al piloto','Programad la marcha','Frenad a tiempo',
 'Sincronizad el relevo','Virad entre boyas','Nivelad la bandeja','Seguid al sospechoso','Tararead en grupo',
 'Colocaos para la foto','Imitad el gesto','Pasad el paquete','Actuad o pasad','Contad un chiste',
 'Responded o pasad','Colocad fichas','Guardad símbolos','Pedid carta','Calculad la caída',
 'Elegid caballo','Marcad el cartón','Detectad el farol','Recordad las poses','Elegid ruta e impulso',
 'Engañad al rival','Pujad por tesoros'
]
function groupCue(i){
 const p=+players.value
 if(i===56&&p>=6)return 'Probad '+([6,7,9].includes(p)?3:4)+' islas en equipo'
 if(i===3&&p===2)return '1 contra 1 · Regatead y rematad'
 if(i===3&&p)return p/2+' contra '+p/2+' · Pasad y rematad'
 if((i===32||i===17)&&p)return p/2+' parejas · '+cues[i]
 if(i===35&&p)return 'Dos equipos de '+p/2
 return cues[i]
}
const aliases=['pujar ofertas','cooperativo','puzzle acertijos','carrera','fiesta','previa beber tragos fiesta','apuestas fichas','manga']
const catalog=games.map(([k,n,g,t,tv,mobile,control],i)=>{
 const nums=g.match(/\d+/g).map(Number)
 const fits=p=>!p||(g.includes('–')?p>=nums[0]&&p<=nums[1]:nums.includes(p))
 const extra=({3:'futbol',5:'futbol',47:'tragaperras',48:'blackjack',54:'caballos'})[i]||''
 return {i,k,control,fits,seconds:maxSeconds(t),text:norm([n,categories[k],aliases[k],tv,mobile,control,cues[i],extra].join(' '))}
})
// Orden editorial de salida. El resto del catálogo también entra en la rotación.
function suggest(pool,p,seen){
 const lead=p>=9?[49,56,4,54]:p>=6?[56,32,4,53]:p>=4?[32,56,16,3]:p===3?[1,39,54,0]:[5,54,23,56]
 const priority=[...lead,49,31,55,18,19,3,37,2,27,53]
 const rank=i=>priority.includes(i)?priority.indexOf(i):priority.length+i
 const sorted=pool.slice().sort((a,b)=>rank(a.i)-rank(b.i))
 const ordered=sorted.filter(e=>!seen.has(e.i)).concat(sorted.filter(e=>seen.has(e.i)))
 const chosen=[]
 const distinct=(a,b)=>a.control!==b.control&&a.k!==b.k
 for(const pass of [ordered.filter(e=>!seen.has(e.i)),ordered])for(const accept of [distinct,(a,b)=>a.k!==b.k,(a,b)=>a.control!==b.control,()=>true]){
  for(const entry of pass){
   if(chosen.length===3)return chosen
   if(!chosen.includes(entry)&&chosen.every(item=>accept(item,entry)))chosen.push(entry)
  }
 }
 return chosen
}
const cards=new Map()
function cardFor({i,control}){
 if(!cards.has(i)){
  cards.set(i,createCard(i))
 }
 const card=cards.get(i)
 const gesture=card.querySelector('.gesture'),label=control+' · '+groupCue(i)
 if(gesture.textContent!==label)gesture.textContent=label
 const mark=card.querySelector('em')
 const hidden=!saved.has(i)
 if(mark.hidden!==hidden)mark.hidden=hidden
 return card
}
function reconcile(container,entries){
 const wanted=new Set(entries.map(cardFor))
 for(const child of [...container.children])if(!wanted.has(child))child.remove()
 let cursor=container.firstChild
 for(const card of wanted){
  if(card!==cursor)container.insertBefore(card,cursor)
  else cursor=cursor.nextSibling
 }
}
const results=document.createElement('div'),more=document.createElement('h2')
results.className='shelf-grid'
more.className='more-title'
let current=[],lastView=''
const seen=new Set()
// La comparación solo carga las capturas elegidas, sin sustituir las portadas.
let comparison=0
const compare=$('#compare')
function updateComparison(view){
 comparison=view
 ideas.dataset.compare=view
 Array.from(compare.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===view))
 for(const card of ideas.children){
  const i=+card.dataset.game
  let shot=card.querySelector('.compare-shot')
  if(!view){shot?.remove();continue}
  if(!shot){
   shot=document.createElement('img')
   shot.className='compare-shot'
   shot.decoding='async'
   card.append(shot)
  }
  if(shot.dataset.scene!==String(view)){
   shot.dataset.scene=view
   shot.alt=view===1?'Partida en TV':'Mando en el móvil'
   shot.src=capture(i,view)
  }
 }
}
Array.from(compare.children).forEach((button,j)=>button.onclick=()=>updateComparison(j))
function showResults(){
 const p=+players.value
 const selected=!picks.hidden?suggest(current,p,seen):[]
 const others=current.filter(entry=>!selected.includes(entry))
 $('#pickTitle').textContent=p?'Para '+p+' jugadores':'Para vuestro grupo'
 $('#pickHint').textContent=[mode.value||([...new Set(selected.map(e=>e.control))].length===1?selected[0]?.control:'Mandos variados'),duration.value?'Hasta '+duration.selectedOptions[0].text.slice(2)+' por juego, sin contar la sala.':'Duraciones orientativas por partida.'].join(' · ')
 $('#shuffle').hidden=current.length<=3
 for(const card of ideas.children){
  if(!selected.some(e=>e.i===+card.dataset.game))card.querySelector('.compare-shot')?.remove()
 }
 reconcile(ideas,selected)
 if(comparison)updateComparison(picks.hidden?0:comparison)
 reconcile(results,others)
 more.hidden=!selected.length||!others.length
 more.textContent='Más opciones · '+others.length
 results.hidden=!others.length
 if(results.parentNode!==root)root.replaceChildren(more,results)
}
$('#shuffle').onclick=()=>{
 const previous=[...ideas.children].map(card=>+card.dataset.game)
 previous.forEach(i=>seen.add(i))
 if(seen.size===current.length){
  seen.clear()
  previous.forEach(i=>seen.add(i))
 }
 showResults()
}
function render(){
 const p=+players.value,max=+duration.value,q=norm(search.value),terms=q.split(' ')
 const matches=(e,skip)=>e.fits(p)&&(!listOnly||saved.has(e.i))&&
  (skip==='category'||category===-1||category===e.k)&&
  (skip==='mode'||!mode.value||mode.value===e.control)&&
  (skip==='time'||!max||e.seconds<=max)&&
  (skip==='query'||terms.every(t=>e.text.includes(t)))
 current=catalog.filter(e=>matches(e))
 const planning=!!(p||mode.value||max)
 const grouped=!listOnly&&!q&&category===-1&&!planning
 hero.hidden=party.hidden=!grouped
 $('#clear').hidden=grouped||(listOnly&&!planning&&!q&&category===-1)
 $('#list').setAttribute('aria-pressed',listOnly)
 $('#home').setAttribute('aria-pressed',grouped)
 for(const b of tabs.children)b.setAttribute('aria-pressed',category===+b.dataset.kind)
 $('#count').textContent=current.length+(current.length===1?' juego':' juegos')
 picks.hidden=!planning||!current.length
 seen.clear()
 const special=!planning&&!q&&!listOnly&&(category===0||category>=5)
 const view=grouped?'home':special?'collection'+category:'grid'
 if(view==='grid'){
  showResults()
 }else if(view!==lastView){
  if(comparison)updateComparison(0)
  ideas.replaceChildren()
  renderRows(root,games,current.map(e=>e.i),createCard,grouped,category)
 }
 lastView=view
 if(!current.length){
  const empty=document.createElement('div'),action=document.createElement('button')
  empty.className='empty'
  empty.textContent=listOnly&&!saved.size?'Guarda tus juegos favoritos desde cada ficha.':'No hay juegos con esta combinación.'
  const recovery=[
   ['query','Quitar búsqueda',()=>search.value=''],
   ['time','Ver cualquier duración',()=>duration.value=''],
   ['mode','Probar otros mandos',()=>mode.value=''],
   ['category','Explorar todos los géneros',()=>{category=-1;setHash()}]
  ].find(([key])=>catalog.some(e=>matches(e,key)))
  action.textContent=recovery?recovery[1]:p?'Ver juegos para '+p:'Ver todos'
  action.onclick=()=>{
   if(recovery){recovery[2]();render()}
   else resetAll(false,true)
   players.focus()
  }
  empty.append(action);root.replaceChildren(empty)
 }
}
function setHash(){
 const hash=category<0?'':'#'+slugs[category]
 if(hash!==location.hash)history.pushState(null,'',location.href.split('#')[0]+hash)
}
function resetAll(savedOnly=false,keepPlayers=false){
 listOnly=savedOnly;category=-1;search.value=mode.value=duration.value=''
 if(!keepPlayers)players.value=''
 setHash();render();updateHeroSave();tabs.scrollLeft=0;window.scrollTo(0,0)
}
$('#clear').onclick=()=>{resetAll(listOnly);players.focus()}
function setList(){resetAll(!listOnly,true)}
players.onchange=mode.onchange=duration.onchange=render
let searchFrame
search.oninput=()=>{cancelAnimationFrame(searchFrame);searchFrame=requestAnimationFrame(render)}
function openSection(){
 category=slugs.indexOf(location.hash.slice(1))
 render()
 const active=tabs.querySelector('[aria-pressed=true]')
 if(active)tabs.scrollLeft=Math.max(0,active.offsetLeft-tabs.offsetLeft-12)
}
window.addEventListener('hashchange',openSection)
show(0,0);restart();openSection()

const http=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto')
const {WebSocketServer}=require('ws'),qr=require('qrcode'),games=require('./games.json')
const engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
for(const name of new Set(engines))require('./'+name+'.js')
const mod=id=>globalThis[engines[games[id][0]]]
const port=Number(process.env.PORT||3230)
const localIP=()=>Object.values(os.networkInterfaces()).flat().find(i=>!i.internal&&i.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address))?.address||'localhost'
const secure=!!(process.env.SOFA_CERT&&process.env.SOFA_KEY)
const protocol=secure?'https':'http'
// En un alojamiento, el proxy pone el HTTPS y la dirección pública. Render define RENDER_EXTERNAL_URL.
const publicURL=(process.env.SOFA_URL||process.env.RENDER_EXTERNAL_URL||'').replace(/\/+$/,'')
const outside=publicURL?new URL(publicURL).protocol.slice(0,-1):protocol
const base=()=>publicURL||`${protocol}://${process.env.SOFA_HOST||localIP()}:${port}`
const rooms=new Map()
const files=new Set('mando.js mando.css oro.js oro-vista.js oro.css anime.js anime.css galope.js galope.css musica.js rueda.js rueda.css ruleta.js ruleta.css derbi.js derbi.css bingo.js bingo.css dados.js dados.css previa.js previa.css casino.js casino.css sesiones.js portadas.js avatares.css avatares.js podio.css podio.js torneo.css revision.html index.html sofa.css filas.js ficha.js datos.js sofa.js sala.html sonido.js sala.css accion.css fiesta.css puzles.css subastas.css sala.js games.json subastas.js accion.js fiesta.js puzles.js'.split(' '))
// Los archivos de texto se comprimen una vez por versión, fuera del hilo de juego.
const zlib=require('node:zlib'),{promisify}=require('node:util')
const gzip=promisify(zlib.gzip),brotli=promisify(zlib.brotliCompress)
const staticCache=new Map()
async function resource(file,res,req,type){
 const src=path.join(__dirname,file)
 const text=/\.(js|css|html|json)$/.test(file)
 const cache=text?'no-cache':/\.(webp|mp3)$/.test(file)?'public,max-age=3600':'no-store'
 const headers={'Content-Type':type+(text?'; charset=utf-8':''),'Cache-Control':cache}
 if(!text){const body=await fs.promises.readFile(src);return res.writeHead(200,headers).end(body)}
 const stat=await fs.promises.stat(src)
 const tag='W/"'+stat.size+'-'+stat.mtimeMs+'"'
 headers.ETag=tag;headers.Vary='Accept-Encoding'
 if(req.headers['if-none-match']===tag)return res.writeHead(304,headers).end()
 let entry=staticCache.get(file)
 if(!entry||entry.tag!==tag){
  entry={tag,data:fs.promises.readFile(src)}
  staticCache.set(file,entry)
 }
 const accepted=(req.headers['accept-encoding']||'').toLowerCase().split(',').map(s=>s.trim())
 let content=entry.data
 if(accepted.includes('br')){
  entry.br??=entry.data.then(data=>brotli(data,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:6}}))
  headers['Content-Encoding']='br'
  content=entry.br
 }else if(accepted.includes('gzip')){
  entry.gz??=entry.data.then(data=>gzip(data,{level:7}))
  headers['Content-Encoding']='gzip'
  content=entry.gz
 }
 const body=await content
 res.writeHead(200,headers).end(body)
}
const serve=async(req,res)=>{
 try{
 const u=new URL(req.url,'http://localhost'),route=u.pathname.slice(1)||'index.html'
 if(route==='favicon.ico')return res.writeHead(204).end()
 if(route==='qr'){
  const code=u.searchParams.get('code')
  if(!rooms.has(code))return res.writeHead(404).end()
  const svg=await qr.toString(base()+'/sala?code='+code,{type:'svg',margin:3,errorCorrectionLevel:'M'})
  return res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'no-store'}).end(svg)
 }
 const file=route==='sala'?'sala.html':route==='morph.js'?'node_modules/morphdom/dist/morphdom-umd.min.js':route
 if(!files.has(file)&&route!=='morph.js'&&!/^musica\/[a-z]+\.mp3$/.test(file)&&!/^revision\/(?:tv-)?\d{1,2}\.jpg$/.test(file)&&!/^visuales\/(web|hd|lotes)\/\d{1,2}\.webp$/.test(file))return res.writeHead(404).end()
 const type={'.mp3':'audio/mpeg','.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg'}[path.extname(file)]
 await resource(file,res,req,type).catch(()=>res.writeHead(404).end())
 }catch{res.writeHead(400).end()}
}
const server=secure?require('node:https').createServer({
 cert:fs.readFileSync(process.env.SOFA_CERT),key:fs.readFileSync(process.env.SOFA_KEY)
},serve):http.createServer(serve)
const hub=new WebSocketServer({server,path:'/ws',maxPayload:2048,verifyClient:({origin,req})=>!origin||origin===outside+'://'+req.headers.host})
function send(ws,data){if(ws.readyState===1&&ws.bufferedAmount<100000)ws.send(JSON.stringify(data))}
function valid(id){return Number.isInteger(id)&&id>=0&&id<games.length}
const sobremesa=require('./sobremesa.cjs')
const sesiones=require('./sesiones.js')
const torneo=require('./torneo.cjs'),{allowed}=torneo
function newCode(){let c;do{c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join('')}while(rooms.has(c));return c}
function seat(name,bot=false){return {name,bot,key:crypto.randomBytes(20).toString('hex'),ws:null,off:0}}
function clean(name){return String(name||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,14)}
function tell(ws,error){send(ws,{error})}
function enough(r){return allowed(r.id,r.seats.length)&&(r.id!==56||r.seats.length>=2*(r.groups||0))}
function info(r){
 return {groups:r.groups||0,party:r.party||0,tv:!!r.tv?.ws,analog:true,code:r.code,url:base(),online:!!publicURL,id:r.id,phase:r.phase,players:r.seats.map(s=>({name:s.name,avatar:s.avatar,prepared:!!s.prepared,bot:s.bot,online:!!s.ws})),ready:r.party?sesiones.ready(r.party,r.seats.length):enough(r)}
}
function director(r){
 // El anfitrión móvil conserva sus permisos aunque se intercambien asientos.
 if(!r.director?.ws)r.director=r.seats.find(x=>x.ws)
 return r.director
}
function broadcast(r,full=true){
 const common=full?info(r):{}
 const g=r.g,engine=mod(r.id)
 for(const user of [r.tv,...r.seats]){
 if(!user?.ws)continue
 const p=r.seats.indexOf(user),admin=user===r.host||user===director(r)
 const state=g&&engine.publicState?{...g,s:engine.publicState(g,p)}:g
 const ws=user.ws
 // El reloj solo se envía por separado cuando el estado público del asiento es idéntico.
 if(ws.clockFrames&&!full&&r.phase==='play'&&![1,3].includes(games[r.id][0])){
  if(ws.readyState!==1||ws.bufferedAmount>=100000)continue
  const body=JSON.stringify({p,admin,phase:'play',g:{...state,t:undefined}})
  if(ws.previous===body)send(ws,{tick:g.t})
  else{ws.previous=body;send(ws,{p,admin,phase:'play',g:state})}
  continue
 }
 ws.previous=null
 send(ws,{...common,...(r.poll?{poll:sobremesa.project(r,p)}:{}),...(full||r.phase==="result"?{cup:torneo.view(r,p)}:{}),p,admin,g:state,phase:r.phase})
 }
}
function begin(r){
 r.poll=null
 const g={id:r.id,bots:r.seats.map(s=>s.bot),names:r.seats.map(x=>x.name),scores:r.seats.map(()=>0),t:0,limit:90,done:false,s:{}}
 if(g.id===56)g.groups=r.groups||0
 mod(g.id).init(g);r.g=g;r.phase='count';r.start=Date.now()+3200;r.frame=0
}
function lobby(r){r.poll=null;r.seats.forEach(x=>x.prepared=false);r.cup=null;r.phase='lobby';r.g=null}
function handle(ws,m){
 if(!ws.room){
 const create=m.type==='create'
 if(!create&&m.type!=='join')return
 if(create&&(!valid(m.id)||rooms.size>=100))return tell(ws,'No se pudo crear la sala.')
 const code=create?newCode():String(m.code).toUpperCase()
 const r=create?{code,party:torneo.formats.includes(m.party)?m.party:0,id:m.id,seats:[],phase:'lobby',g:null,active:Date.now()}:rooms.get(code)
 if(!r)return tell(ws,'No encuentro esa sala. Comprueba el código o vuelve a escanear.')
 let user=[r.tv,...r.seats].find(x=>x&&x.key===m.key&&!x.bot)
 if(!user){
 if(r.phase!=='lobby')return tell(ws,'Partida en curso. Entra cuando vuelvan a la sala.')
 if(create&&m.tv){user=r.tv=seat('Pantalla')}
 else{
 const name=clean(m.name);if(!name)return tell(ws,'Escribe un nombre.')
 if(r.seats.length>=12)return tell(ws,'La sala está llena.')
 if(r.seats.some(x=>x.name.toLowerCase()===name.toLowerCase()))return tell(ws,'Ese nombre ya está en uso.')
 user=seat(name);user.avatar=Number.isInteger(m.avatar)&&m.avatar>=0&&m.avatar<12?m.avatar:r.seats.length;r.seats.push(user)
 }}
 if(create){r.host=user;rooms.set(code,r)}
 if(user.ws){send(user.ws,{replaced:true});user.ws.close()}
 ws.clockFrames=m.clockFrames===true
 ws.user=user;ws.room=r;user.ws=ws;user.off=0
 send(ws,{key:user.key,code});broadcast(r);return
 }
 const r=ws.room,u=ws.user,p=r.seats.indexOf(u)
 if(u.ws!==ws)return
 if(m.type==='act'&&r.phase==='play'&&p>=0&&typeof m.a==='string'&&typeof m.v==='string'){
 mod(r.id).act(r.g,p,m.a.slice(0,40),m.v.slice(0,120));return
 }
 if(m.type==='leave'){
 if(r.phase==='lobby'&&p>=0)r.seats.splice(p,1)
 u.ws=null;u.off=Date.now();ws.close();broadcast(r);return
 }
 if(m.type==='pickNext'){
  if(sobremesa.vote(r,p,m))for(const x of [r.tv,...r.seats]){
   if(x?.ws)send(x.ws,{pollUpdate:sobremesa.project(r,r.seats.indexOf(x))})
  }
  return
 }
 if(m.type==='vote'){
  if(torneo.vote(r,p,m.v))broadcast(r)
  return
 }
 if(m.type==='probe'&&Number.isSafeInteger(m.stamp)){
  send(ws,{echo:m.stamp});return
 }
 if(m.type==='prepared'&&r.phase==='lobby'&&p>=0&&u.prepared!==!!m.value){
  u.prepared=!!m.value;broadcast(r);return
 }
 if(u!==r.host&&u!==director(r))return
 if(m.type==='launchNext'){
  if(r.phase!=='result'||!r.poll||m.round!==r.series||!r.poll.options.includes(m.id)||!allowed(m.id,r.seats.length))return
  if(m.id!==r.id)r.groups=0
  r.id=m.id;begin(r)
 }
 else if(m.type==='lobby')lobby(r)
 else if(m.type==='next'&&torneo.advance(r))begin(r)
 else if(m.type==='start'&&r.party&&sesiones.ready(r.party,r.seats.length)&&(r.phase==='lobby'||r.cup?.final)){
  torneo.start(r);begin(r)
 }
 else if(m.type==='start'&&!r.party&&['lobby','result'].includes(r.phase)&&enough(r))begin(r)
 else if(r.phase==='lobby'){
 if(['groups','party','choose'].includes(m.type))r.seats.forEach(x=>x.prepared=false)
 if(m.type==='party'&&[0,...torneo.formats].includes(m.total))r.party=m.total
 if(m.type==='swap'&&r.id===56&&!r.party&&r.groups){
   const {a,b}=m
   if(!Number.isInteger(a)||!Number.isInteger(b)||!r.seats[a]||!r.seats[b]||a%r.groups===b%r.groups)return
   ;[r.seats[a],r.seats[b]]=[r.seats[b],r.seats[a]]
   r.seats[a].prepared=r.seats[b].prepared=false
 }
 if(m.type==='groups'&&r.id===56&&!r.party&&[0,2,3,4].includes(m.groups))r.groups=m.groups
 if(m.type==='choose'&&valid(m.id)){r.party=0;r.id=m.id}
 if(m.type==='add'&&r.seats.length<12){let n=1;while(r.seats.some(s=>s.name==='Bot '+n))n++;r.seats.push({...seat('Bot '+n,true),avatar:r.seats.length})}
 if(m.type==='remove'&&Number.isInteger(m.p)&&m.p>=0&&r.seats[m.p]&&!r.seats[m.p].ws)r.seats.splice(m.p,1)
 }else return
 broadcast(r)
}
hub.on('connection',ws=>{
 ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>{})
 let n=0,since=Date.now()
 ws.on('message',raw=>{
 if(Date.now()-since>1000){n=0;since=Date.now()}
 if(++n>80)return
 try{const m=JSON.parse(raw);if(m&&typeof m==='object')handle(ws,m)}catch(e){if(!(e instanceof SyntaxError))console.error(e)}
 })
 ws.on('close',()=>{if(ws.user?.ws===ws){ws.user.ws=null;ws.user.off=Date.now();broadcast(ws.room)}})
})
setInterval(()=>{for(const ws of hub.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},12000).unref()
setInterval(()=>{
 const now=Date.now()
 for(const r of rooms.values()){
 if(!r.tv?.ws&&!r.seats.some(u=>u.ws)){if(now-r.active>600000)rooms.delete(r.code);continue}
 r.active=now
 try{
 if(r.phase==='result'&&r.cup?.options&&now>=r.cup.until&&r.seats.some(x=>x.ws)){
  if(torneo.advance(r)){begin(r);broadcast(r)}
  continue
 }
 if(r.phase==='count'){
 const count=Math.max(0,Math.ceil((r.start-now)/1000))
 if(count!==r.g.count||now>=r.start){
  r.g.count=count
  if(now>=r.start)r.phase='play'
  broadcast(r,now>=r.start)
 }
 continue
 }
 if(r.phase!=='play')continue
 const g=r.g,e=mod(r.id);g.t=++r.frame/20
 if(r.frame%8===0)r.seats.forEach((s,p)=>{if(s.bot||(!s.ws&&now-s.off>6000))e.bot(g,p)})
 e.tick(g)
 if(g.done||g.t>=g.limit){g.done=true;r.phase='result';torneo.settle(r,now);if(!r.party)sobremesa.prepare(r)}
 if(r.frame%2===0||g.done||r.id===54||[1,3].includes(games[r.id][0]))broadcast(r,false)
 }catch(e){console.error(r.id,e);lobby(r);broadcast(r)}
 }
},50)
server.listen(port,'0.0.0.0',()=>console.log('Modo Sofá · '+base()))

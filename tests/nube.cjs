// Arranca el servidor como en un alojamiento con proxy HTTPS y comprueba la sala.
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),path=require('node:path')
const {once}=require('node:events'),WebSocket=require('ws'),qr=require('qrcode')
const port=3297,host='sofa.example.org',site='https://'+host
const server=spawn(process.execPath,[path.join(__dirname,'../server.cjs')],{
 env:{...process.env,PORT:port,SOFA_URL:site+'/',SOFA_CERT:'',SOFA_KEY:''},stdio:['ignore','pipe','inherit']
})
const open=origin=>new WebSocket('ws://127.0.0.1:'+port+'/ws',{origin,headers:{Host:host}})
const until=(ws,test)=>new Promise((ok,fail)=>{
 const timer=setTimeout(()=>fail(new Error('Sin respuesta')),8000)
 ws.on('message',function read(raw){
  const m=JSON.parse(raw)
  if(test(m)){clearTimeout(timer);ws.off('message',read);ok(m)}
 })
})
;(async()=>{
 try{
  const [line]=await once(server.stdout,'data')
  assert(String(line).includes(site))
  for(const origin of ['https://otra.example.org','http://'+host]){
   const [error]=await once(open(origin),'error')
   assert.match(error.message,/401/)
  }
  const tv=open(site);await once(tv,'open')
  const lobby=until(tv,m=>m.phase==='lobby')
  tv.send(JSON.stringify({type:'create',id:31,tv:true}))
  const {code,url,online}=await lobby
  assert.equal(url,site);assert.equal(online,true)
  const svg=await (await fetch('http://127.0.0.1:'+port+'/qr?code='+code)).text()
  assert.equal(svg,await qr.toString(site+'/sala?code='+code,{type:'svg',margin:3,errorCorrectionLevel:'M'}))
  const phone=open(site);await once(phone,'open')
  const joined=until(tv,m=>m.players?.length===1)
  phone.send(JSON.stringify({type:'join',code,name:'Ana'}))
  await joined
  const play=until(phone,m=>m.phase==='play')
  tv.send(JSON.stringify({type:'add'}))
  tv.send(JSON.stringify({type:'start'}))
  await play
  tv.close();phone.close()
  console.log('Alojamiento: dirección pública, QR, origen y partida correctos')
 }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})

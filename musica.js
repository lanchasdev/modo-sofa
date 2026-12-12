;(()=>{
const pistas=[
 ['cometa','Cometa','Rock de apertura',[53,54,55]],
 ['salitre','Salitre','Percusión tropical',[0,1,8,9,10,35,36,56]],
 ['tribuna','Tribuna','Bajo de estadio',[3,5,17,25,29,50]],
 ['prisma','Prisma','Teclas suaves',[7,13,14,19,20,22,24,28]],
 ['disfraz','Disfraz','Funk de bolsillo',[4,12,16,21,26,27,38,40,41,49]],
 ['nitro','Nitro','Electrónica de pista',[2,31,32,33,34,42]],
 ['azotea','Azotea','Ritmo urbano',[6,11,15,39,43,44,45]],
 ['terciopelo','Terciopelo','Swing nocturno',[46,47,48,51,52]],
 ['paseo','Paseo','Pop de feria',[18,23,30,37]]
]
const byId=[]
for(const track of pistas)for(const id of track[3])byId[id]=track
const slider=document.querySelector('#music'),caption=document.querySelector('#track')
let context,master,playing,tail,request,current='',level=-1,failed=false,cached
let space,game=-1,nextAccent=0,nextClose=0
function hold(param,now){
 if(param.cancelAndHoldAtTime)return param.cancelAndHoldAtTime(now)
 const value=param.value
 param.cancelScheduledValues(now)
 param.setValueAtTime(value,now)
}
function dispose(channel){
 if(!channel)return
 channel.node.onended=null
 channel.node.stop()
 channel.node.disconnect()
 channel.fade.disconnect()
}
function cancel(){
 request?.abort()
 request=null
 current=''
 failed=false
}
function stop(){
 cancel()
 dispose(playing)
 dispose(tail)
 playing=tail=null
 space?.disconnect()
 space=null
 game=-1
 master?.disconnect()
 master=null
 level=-1
}
function start(name,buffer){
 const now=context.currentTime,node=context.createBufferSource(),fade=context.createGain()
 node.buffer=buffer
 node.loop=true
 node.connect(fade)
 fade.connect(space)
 fade.gain.setValueAtTime(0,now)
 fade.gain.linearRampToValueAtTime(1,now+.32)
 node.start(now)
 playing={node,fade}
 cached={name,buffer}
}
async function load(name){
 cancel()
 current=name
 dispose(tail)
 tail=playing
 playing=null
 if(tail){
  const {node,fade}=tail,now=context.currentTime
  hold(fade.gain,now)
  fade.gain.linearRampToValueAtTime(0,now+.22)
  node.stop(now+.23)
  node.onended=()=>{node.disconnect();fade.disconnect();tail=null}
 }
 if(cached?.name===name)return start(name,cached.buffer)
 const token=request=new AbortController()
 try{
  const res=await fetch('/musica/'+name+'.mp3',{signal:token.signal})
  if(!res.ok)throw Error('audio')
  const bytes=await res.arrayBuffer()
  if(request!==token)return
  const buffer=await context.decodeAudioData(bytes)
  if(request===token)start(name,buffer)
 }catch(e){
  if(request===token){failed=true;caption.textContent='Música no disponible'}
 }
}

// El efecto y el fondo comparten reloj. Esta ganancia multiplicativa
// deja intactos el control, el silencio de voz y el fundido de pista.
function accent(ctx,id,priority,strength){
 if(ctx!==context||game!==id||!space||level<=0||!(strength>0))return
 const now=ctx.currentTime
 if(now<(priority?nextClose:nextAccent))return
 const gain=space.gain
 const depth=(priority ? .48:.24)*Math.min(1,strength)
 const floor=1-depth
 const end=now+(priority ? .20:.085)
 // Fijar el valor actual evita saltos si un cierre interrumpe una subida.
 const value=gain.value
 gain.cancelScheduledValues(now)
 gain.setValueAtTime(value,now)
 gain.linearRampToValueAtTime(floor,now+.012)
 gain.setValueAtTime(floor,end)
 gain.linearRampToValueAtTime(1,end+(priority ? .34:.22))
 nextAccent=now+.78
 if(priority)nextClose=now+.32
}

// Solo fases y relojes públicos. Las decisiones y los aciertos privados
// nunca controlan la mezcla, ni siquiera en el teléfono anfitrión.
function score(id,g){
 const s=g?.s
 if(!s||g.done)return .44
 const stage=s.stage??s.phase, left=g.limit-g.t
 const finish=left<=10&&left>=0
 switch(id){
  case 39:return g.t%20<8.3||g.t%20>=19.8?0:s.show ? .72:.32
  case 43:case 44:case 45:return stage==='reveal' ? .48:0
  case 49:return 0
  case 4:case 16:case 26:case 28:return stage==='result' ? .58:0
  case 15:return stage==='bid'?0:.55
  case 18:return stage==='tour'?0:stage==='vote' ? .28:.65
  case 32:return s.show ? .65:0
  case 38:return g.t>=72||!s.show?0:.36
  case 52:return stage==='bet'||stage==='claim'?0:stage==='show' ? .6:.36
  case 51:return stage==='final'?0:stage==='result' ? .57:.29
  case 0:case 6:case 9:case 12:case 21:case 56:
   if(stage==='sold'||stage==='reveal')return .42
   if(stage==='storm'||stage==='sell')return .78
   if(stage==='bid'||stage==='open'||stage==='secret'){
    if(s.end-g.t<=3)return .26
    return stage==='secret'||stage==='bid'&&!s.open ? .46:.68
   }
   return .55
  case 2:case 7:case 10:case 13:case 19:case 22:case 24:case 30:
   if(stage==='result')return .64
   if(stage==='study')return .29
   return s.until-g.t<=4 ? .58:.39
  case 3:return s.pause>g.t ? .38:finish?1.25:1
  case 5:return s.show ? .34:s.end-g.t<=3 ? .42:.68
  case 31:return s.training ? .52:finish?1.25:1
  case 34:case 36:return s.show ? .64:finish?1.25:1
  case 33:return s.tile<0 ? .29:s.show ? .56:.78
  case 35:return g.t%9<4 ? .32:s.show ? .59:.88
  case 40:return s.show ? .62:.35
  case 41:return g.t%12>=4&&g.t%12<6.45 ? .18:s.show ? .75:.46
  case 46:return stage==='spin'?(s.end-g.t<1.6 ? .18:.72):stage==='result' ? .5:.43
  case 47:return stage==='rolling'||stage==='respin' ? .68:stage==='keep' ? .31:.48
  case 48:return stage==='dealer' ? .28:stage==='result' ? .61:.42
  case 50:return stage==='sprint'?1:stage==='run' ? .78:.4
  case 53:case 55:return stage==='show' ? .35:stage==='play'?(finish?1.25:.85):.45
  case 54:return stage==='dash'?(finish?1.25:1):.45
  case 1:return s.wave-g.t<2 ? .36:s.streak>=2 ? .79:.54
  case 8:return s.retry>g.t ? .22:s.end-g.t<3 ? .69:.38
  case 11:return s.until>g.t ? .32:s.end-g.t<=2 ? .74:.43
  case 14:return s.ride>g.t ? .28:s.end-g.t<=3 ? .67:.39
  case 17:return s.bikes.some(b=>b.x>=27) ? .94:s.bikes.some(b=>b.x>=16) ? .76:.52
  case 20:return s.until>g.t ? .24:s.batch>=3 ? .64:.42
  case 23:return s.bag!==-1 ? .34:s.rush>=0&&s.deadline>g.t ? .69:.51
  case 25:return s.rally>=5 ? .88:s.rally>=2 ? .69:.48
  case 27:return s.rest>g.t ? .2:s.rescue ? .32:s.boost>g.t ? .9:.57
  case 29:return finish ? .92:left<=25 ? .76:.56
  case 37:return s.fall>g.t ? .23:s.served>=2 ? .72:.4
  case 42:return s.to>=0 ? .62:s.event&&g.t-s.at<1 ? .26:.4
  default:return .75
 }
}
function update(ctx,state,enabled){
 const {id,phase,p,tv,admin,g}=state
 const track=byId[id],speaker=p<0||(!tv&&admin)
 const volume=Number(slider.value)/100
 const label=!track?'Elige una sala':!speaker?(tv?'Música en la TV':'Música en el móvil anfitrión'):failed&&current===track[0]?'Música no disponible':track[1]+' · '+track[2]
 if(caption.textContent!==label)caption.textContent=label
 const disabled=!!track&&!speaker
 if(slider.disabled!==disabled)slider.disabled=disabled
 if(!enabled||!ctx||!track||!speaker||!volume||document.hidden||!document.hasFocus()){
  if(current)stop()
  return
 }
 if(context!==ctx){stop();context=ctx;cached=null}
 if(!master){
  master=ctx.createGain()
  master.gain.value=0
  master.connect(ctx.destination)
  space=ctx.createGain()
  space.connect(master)
 }
 const active=phase==='play'&&!g?.done?id:-1
 if(game!==active){
  game=active
  nextAccent=nextClose=0
  const now=ctx.currentTime
  hold(space.gain,now)
  space.gain.setTargetAtTime(1,now,.025)
 }
 const intensity=phase==='play'?score(id,g):phase==='count' ? .22:phase==='result' ? .44:.75
 const next=volume*.54*intensity
 if(level!==next){
  const param=master.gain,now=ctx.currentTime
  hold(param,now)
  if(next===0)param.linearRampToValueAtTime(0,now+.04)
  else param.setTargetAtTime(next,now,next<level ? .06:.22)
  level=next
 }
 if(current!==track[0]&&(next||current))load(track[0])
}
globalThis.musica={update,stop,pistas,accent}
})()

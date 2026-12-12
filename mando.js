// Panel independiente del árbol que morphdom actualiza durante la partida.
;(()=>{
 const prefs={feedback:localStorage.sofaBuzz==='on',sensitivity:Number(localStorage.sofaSense)||100}
 const dialog=document.createElement('dialog')
 dialog.className='practice'
 dialog.setAttribute('aria-label','Ajustes del mando')
 document.body.append(dialog)
 const el=q=>dialog.querySelector(q)
 let raf,latencyTimer,dispose,activeId,pressed
 const buzz=(ms=12)=>{if(prefs.feedback&&!document.hidden)navigator.vibrate?.(ms)}
 function stop(){
  clearInterval(latencyTimer);cancelAnimationFrame(raf)
  dispose?.();dispose=null
 }
 dialog.addEventListener('close',stop)
 function check(id,phase){
  if(dialog.open&&(activeId!==id||phase!=='lobby'))dialog.close()
 }
 function echo(stamp){
  if(dialog.open&&stamp===pressed)el('.pr-ping').textContent=Math.max(1,Math.round(performance.now()-stamp))+' ms · ida y vuelta'
 }
 function open({id,title,help,mode,hasStick,reverse,swap,tilt,send,ready,click}){
  stop()
  activeId=id
  const bid=mode==='Puja',motor=[31,27,37,17].includes(id)
  const type=hasStick?'stick':motor?'hold':bid?'bid':'tap'
  dialog.innerHTML=`<div class="pr-head"><span>PRUEBA LOCAL</span><button class="tiny pr-close">Cerrar</button></div>
   <h2>${title}</h2><p>${help}</p>
   <div class="pr-test">
    <strong class="pr-tip" role="status"></strong>
    <div class="pr-zone"></div>
   </div>
   <div class="pr-options">
   ${hasStick?'<button class="pr-hand tiny"></button>':''}
   ${navigator.vibrate?'<button class="pr-buzz tiny"></button>':''}
   </div>
   ${hasStick||tilt?'<label>Respuesta de '+(hasStick&&tilt?'palanca y sensor':hasStick?'la palanca':'inclinación')+'<output></output><input type="range" min="65" max="150" step="5" value="'+prefs.sensitivity+'"></label>':''}
   ${tilt?'<p class="pr-sensor">'+(isSecureContext&&window.DeviceOrientationEvent?'Puedes activar y centrar la inclinación durante la partida.':'En esta conexión usa los botones. Para inclinar hace falta un navegador con sensor y una conexión segura.')+'</p>':''}
   <div class="pr-bottom"><span class="pr-ping">Midiendo conexión…</span><button class="primary">Estoy listo</button></div>`
  dialog.showModal()
  el('.pr-close').onclick=()=>dialog.close()
  el('.primary').onclick=()=>{ready();dialog.close()}
  function probe(){pressed=Math.floor(performance.now());send({type:'probe',stamp:pressed})}
  probe();latencyTimer=setInterval(probe,2400)
  const zone=el('.pr-zone'),tip=el('.pr-tip')
  function message(msg,ok=false){tip.textContent=msg;tip.classList.toggle('pr-ok',ok)}
  function confirm(){buzz(20);click()}
  function hand(){
   zone.classList.toggle('pr-invert',reverse)
   el('.pr-hand').textContent='Palanca a la '+(reverse?'derecha':'izquierda')+' ⇄'
  }
  if(hasStick){hand();el('.pr-hand').onclick=()=>{reverse=!reverse;swap(reverse);hand()}}
  if(el('input')){
   const input=el('input')
   input.oninput=()=>{prefs.sensitivity=Number(input.value);localStorage.sofaSense=input.value;el('output').value=input.value+' %'}
   el('output').value=input.value+' %'
  }
  if(el('.pr-buzz')){
   function label(){el('.pr-buzz').textContent='Vibración · '+(prefs.feedback?'Sí':'No');el('.pr-buzz').setAttribute('aria-pressed',String(prefs.feedback))}
   label();el('.pr-buzz').onclick=()=>{prefs.feedback=!prefs.feedback;localStorage.sofaBuzz=prefs.feedback?'on':'off';label();buzz(30)}
  }
  if(type==='stick'){
   const action={3:'Tirar',25:'Golpear',34:'Frenar',36:'Saltar'}[id]
   zone.innerHTML='<div class="pr-stick" role="group" aria-label="Palanca de práctica"><i></i></div><button class="pr-key">'+action+'</button>'
   let side=1,x=0,pointer=null
   const goal=()=>side===1?'derecha':'izquierda'
   message('Mueve a la '+goal()+' y pulsa '+action)
   const pad=el('.pr-stick'),knob=el('i')
   function move(e){
    if(pointer!==e.pointerId)return
    const r=pad.getBoundingClientRect(),radius=r.width*.31
    x=(e.clientX-r.left-r.width/2)/radius
    const y=id===3?(e.clientY-r.top-r.height/2)/radius:0
    const m=Math.max(1,Math.hypot(x,y))
    x/=m
    knob.style.transform='translate('+x*radius+'px,'+y/m*radius+'px)'
    pad.classList.toggle('pr-lit',side*x*prefs.sensitivity>33)
   }
   function release(e){
    if(e&&pointer!==e.pointerId)return
    pointer=null;x=0;knob.style.transform='';pad.classList.remove('pr-lit')
   }
   pad.onpointerdown=e=>{if(pointer===null){pointer=e.pointerId;pad.setPointerCapture(pointer);move(e)}}
   pad.onpointermove=move
   pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=release
   el('.pr-key').onpointerdown=()=>{
    if(side*x*prefs.sensitivity<=33)return message('Mantén la palanca a la '+goal())
    confirm();side*=-1;message('¡Bien! Ahora a la '+goal(),true);pad.classList.remove('pr-lit')
   }
   dispose=()=>release()
  }else if(type==='hold'){
   zone.innerHTML='<div class="pr-meter"><i></i></div><button class="pr-press">Mantén pulsado</button>'
   const key=el('.pr-press'),meter=el('.pr-meter i')
   message('Suelta dentro de la franja verde')
   let start=0,value=0,pointer=null
   function frame(now){
    const t=Math.max(0,now-start)/1050
    value=1-Math.abs(t%2-1)
    meter.style.left=value*100+'%'
    raf=requestAnimationFrame(frame)
   }
   key.onpointerdown=e=>{
    if(pointer!==null)return
    pointer=e.pointerId;key.setPointerCapture(pointer)
    start=performance.now();frame(start);message('Suelta en verde')
   }
   key.onpointercancel=key.onlostpointercapture=key.onpointerup=e=>{
    if(pointer!==e.pointerId)return
    cancelAnimationFrame(raf);pointer=null
    if(e.type!=='pointerup')return message('Prueba otra vez')
    const ok=value>=.58&&value<=.88
    message(ok?'¡Perfecto! Ya controlas el pulso':'Otra vez · suelta en verde',ok)
    if(ok)confirm()
   }
  }else{
   const buttons=bid?['+1','+2','+5']:['A','B','C']
   zone.innerHTML=buttons.map(x=>'<button>'+x+'</button>').join('')
   let step=0
   function prompt(){return bid?'Si van 4, ofrece '+[6,9,5][step%3]:'Toca la tecla '+buttons[(step+1)%3]}
   message(prompt())
   zone.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
    if(i!==(step+1)%3)return message('Prueba otra vez · '+prompt())
    confirm();step++;message('¡Bien! · '+prompt(),true)
   })
  }
 }
 globalThis.mando={open,check,echo,buzz,prefs}
})()

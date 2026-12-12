// Ruleta europea. Ángulos horarios medidos desde las doce.
;(()=>{
  'use strict'
  const orden=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
  const paso=360/37, rad=Math.PI/180
  const repetir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const fijo=x=>+x.toFixed(3)
  const punto=(a,r)=>fijo(r*Math.sin(a*rad))+' '+fijo(-r*Math.cos(a*rad))
  const giro=(a,html)=>`<g transform="rotate(${fijo(a)})">${html}</g>`
  const tono=c=>c.startsWith('#')?c:`url(#reu-${c})`
  const disco=(r,c,y=0)=>`<circle cy="${y}" r="${r}" fill="${tono(c)}"/>`
  const aro=(r,c,w=1)=>`<circle r="${r}" fill="none" stroke="${tono(c)}" stroke-width="${w}"/>`
  function sector(r,R,c){
    const h=paso/2
    return `<path fill="${tono(c)}" d="M${punto(-h,R)} A${R} ${R} 0 0 1 ${punto(h,R)} L${punto(h,r)} A${r} ${r} 0 0 0 ${punto(-h,r)} Z"/>`
  }
  function grad(id,colores,centro){
    const tag=centro?'radialGradient':'linearGradient'
    const attrs=centro?centro:'x2="90%" y2="65%"'
    return `<${tag} id="reu-${id}" ${attrs}>${colores.map((c,i)=>`<stop offset="${i/(colores.length-1)}" stop-color="#${c}"/>`).join('')}</${tag}>`
  }
  const centro='cx="50%" cy="50%"', luz='cx="32%" cy="24%" r="80%"'
  const defs='<defs>'+
    grad('oro',['865024','ffd882','fffbce','c68032','673416','eda74d','fffaca','cc8641','693415'])+
    grad('bronce',['31160e','b87538','ffce76','754524','311509','a6692e','f5bc5b','5b2b15'])+
    grad('caoba',['321308','993f1f','541d11','260c09','5d1e0e','b7602e','49150b'])+
    grad('canal',['131415','161317','130906','10090a','170e0e','29130a','120d0c','321d17','603b23','23120c'],centro)+
    grad('rojo',['ff5141','ca1726','90091e'])+
    grad('negro',['39404c','171b25','090c15'])+
    grad('verde',['45dc8f','00a36d','00513d'])+
    grad('cono',['070f13','142e33','214144','091b22','040c10'],centro)+
    grad('pomo',['fffde2','fff1a8','edb657','8c4c18','4d230f','ffa947'],luz)+
    grad('bola',['ffffff','ffffff','fffdf3','e2dacf','8d8490'],luz)+
    grad('halo',['fffdd9','ffcc6bb0','ffad3933','ffb94700'],centro)+
    grad('reflejo',['fffbdb00','fff8d82a','ffe6ba00','fff8d800','fff2d21c','ffd07800'])+
    grad('eje',['673312','f4aa43','fff9c6','d58a33','763715','ecad56'])+
    '</defs>'
  const marco=disco(396,'#00000066',4)+disco(394,'#24120c',3)+
    disco(393,'bronce')+aro(391,'oro',3)+disco(387,'caoba')+
    repetir(5,i=>aro(365+4*i,i%2?'#ffba632a':'#14050244',1.6))+
    aro(376,'oro',1.5)+aro(365,'#2c100b',9)+aro(366,'oro',6)+aro(362,'#fff2bc',1)+
    disco(360,'canal')+aro(357,'#130908',4)+aro(348,'#e6b77866',1.5)+
    repetir(16,i=>giro(i*22.5,`<g transform="translate(0 -376)">${disco(10,'bronce')}${disco(7,'#3f1b08')}${disco(19,'halo')}${disco(5,'#fff4bf')}${disco(3,'#fffef1')}</g>
      <path d="M0 -357 L6 -345 0 -334 -6 -345Z" fill="url(#reu-oro)"/><path d="M0 -357V-334L-6 -345Z" fill="#5c2f19"/>`))+
    aro(326,'#140907',6)+aro(323,'oro',6)
  const casillas=disco(320,'#160d0a')+
    orden.map((n,i)=>giro(i*paso,
      sector(262,319,!i?'verde':i%2?'rojo':'negro')+
      sector(214,261,!i?'#006440':i%2?'#77121d':'#060712')+
      `<text y="-279">${n}</text>`+
      giro(paso/2,'<path d="M0 -319V-214" stroke="#fdd896" stroke-width="1.6"/><path d="M-2 -262H2L4 -214H-4Z" fill="url(#reu-oro)"/>')
    )).join('')+aro(262,'oro',4)+aro(317,'#ffecb84d',2)+aro(256,'#00000055',7)+aro(218,'bronce',8)
  const centroRueda=disco(215,'oro')+disco(210,'cono')+aro(205,'bronce',2)+
    repetir(37,i=>giro(i*paso,`<path d="M0 -201 L5 -173 0 -93 -5 -173Z" fill="#d2c29220"/><path d="M0 -201L5 -173 0 -93Z" fill="#02060942"/>
      <path d="M0 -200 L3 -191 0 -182 -3 -191Z" fill="url(#reu-oro)"/>`))+
    aro(179,'#d7b87587',1.5)+aro(175,'#0006',2)+aro(101,'bronce',3)+aro(95,'oro',1)+
    disco(88,'#050a0d',5)+disco(86,'oro')+disco(80,'caoba')+aro(75,'bronce',3)+
    disco(68,'bronce')+disco(62,'oro')+disco(56,'#371909')
  const brazos=repetir(4,i=>giro(i*90+40,`<path d="M-10 -119H10L6 -85 14 -36H-14L-6 -85Z" fill="url(#reu-eje)"/>
    <rect x="-14" y="-112" width="28" height="9" rx="4" fill="url(#reu-oro)"/>
    ${disco(20,'bronce',-129)}${disco(18,'pomo',-130)}`))
  const pomo=disco(48,'oro')+disco(42,'bronce')+disco(38,'pomo')+disco(8,'#ffffeb88',-22)
  const base=`<svg xmlns="http://www.w3.org/2000/svg" class="rueda-eu" width="100%" viewBox="-400 -400 800 800" role="img" aria-label="Ruleta europea">${defs}<g transform="translate(0 -6) scale(1 .975)">${marco}`
  const rotor=casillas+centroRueda
  const limitar=x=>Math.min(1,Math.max(0,x))
  function position(t,number){
    const objetivo=Math.max(0,orden.indexOf(number))*paso
    const avance=limitar(t/4.7), giroRotor=720*(1-(1-avance)**2)
    // La bola pierde velocidad en sentido contrario y cae en la pista interior.
    const u=limitar(t/4.22), caida=limitar((t-3.23)/.99)
    const golpe=limitar((t-4.22)/.55)
    const rebote=Math.sin(golpe*Math.PI*3)*(1-golpe)**2
    const angulo=objetivo+giroRotor-720+(2148.75-objetivo)*(1-u)**1.85+rebote*3
    // Impactos contra la corona, después contra los separadores del bolsillo.
    const salto=Math.sin(caida*Math.PI)**2
    const radio=339-101*caida**2*(3-2*caida)+salto*11*Math.sin(caida*Math.PI*5)+Math.abs(rebote)*17
    const x=fijo(Math.sin(angulo*rad)*radio),y=fijo(-Math.cos(angulo*rad)*radio)
    return {x,y,giroRotor,objetivo,angulo,salto}
  }
  // Arco de luz afilado en la dirección opuesta al movimiento.
  const estela=repetir(8,i=>{
    const a=7*i,b=a+7,w=8-i
    return `<path fill="#fff5c3" opacity="${fijo(.62*(1-i/8)**2)}" d="M${punto(a,339-w)} L${punto(a,339+w)} L${punto(b,338+w)} L${punto(b,340-w)} Z"/>`
  })
  const premio=disco(91,'#06101399',5)+disco(89,'oro')+disco(82,'#08181f')+aro(76,'#e6b768',2)
  const rayos=repetir(12,i=>giro(i*30,'<path d="M-3 -94L0 -159 3 -94Z" fill="#ffdf95" opacity=".66"/>'))
  const mover=({x,y,salto})=>'translate('+x+' '+y+') scale('+fijo(1+.22*salto)+')'
  const rotar=a=>'rotate('+fijo(a)+')'
  globalThis.rueda=g=>{
    const {phase,number,start}=g.s
    const t=phase==='bet'?0:phase==='result'?5:Math.max(0,g.t-start)
    const pos=position(t,number)
    const bola=`<g class="reu-ball" transform="${mover(pos)}">${disco(25,'#0006',6)}${disco(43,'halo')}${disco(19,'#0009',4)}${disco(17,'bola')}<ellipse cx="-5" cy="-7" rx="7" ry="5" fill="#fff"/></g>`
    const brillo=`<g class="reu-mark" opacity="${t>=4.22?1:0}" transform="${rotar(pos.objetivo)}">`+
      sector(217,318,'#ffce4238')+aroGanador+disco(57,'halo',-238)+
      '<path d="M0 -216L-12 -179 0 -186 12 -179Z" fill="url(#reu-oro)"/></g>'
    const rotate=part=>'<g class="reu-spin" transform="'+rotar(pos.giroRotor)+'">'+part+'</g>'
    return base+rotate(rotor+brillo)+disco(322,'reflejo')+
      rotate(brazos)+pomo+'<g class="reu-trail" opacity="0">'+estela+'</g>'+bola+
      `<g class="reu-prize" opacity="${t>=4.48?1:0}" aria-hidden="true">${rayos}${premio}<text y="23">${t>=4.48?number:''}</text></g></g></svg>`
  }
  // Un único SVG durante espera, giro y liquidación. Sin lecturas de geometría.
  globalThis.rueda.mount=g=>{
    const el=document.querySelector('.rl-wheel')
    if(!el)return
    const {round,phase,start,number}=g.s,key=round+phase
    if(el.dataset.key===key)return
    el.dataset.key=key
    if(!el.firstElementChild)el.innerHTML=rueda(g)
    const rotors=el.querySelectorAll('.reu-spin'),ball=el.querySelector('.reu-ball'),mark=el.querySelector('.reu-mark')
    const trail=el.querySelector('.reu-trail'),prize=el.querySelector('.reu-prize'),label=prize.querySelector('text')
    const zero=performance.now()-(g.t-start)*1000
    const animate=phase==='spin'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    mark.setAttribute('transform',rotar(position(0,number).objetivo))
    label.textContent=''
    function frame(now){
      if(!el.isConnected||el.dataset.key!==key)return
      const t=animate?Math.max(0,(now-zero)/1000):phase==='result'?5:0
      const pos=position(t,number)
      rotors.forEach(part=>part.setAttribute('transform',rotar(pos.giroRotor)))
      ball.setAttribute('transform',mover(pos))
      if(t<3.25)trail.setAttribute('transform',rotar(pos.angulo))
      trail.setAttribute('opacity',fijo(limitar(t*5)*limitar((3.25-t)*1.6)))
      mark.setAttribute('opacity',limitar((t-4.22)*8))
      const reveal=limitar((t-4.42)*4)
      if(reveal&&!label.textContent)label.textContent=number
      prize.setAttribute('opacity',reveal)
      prize.setAttribute('transform','scale('+fijo(.72+.28*reveal+.12*Math.sin(reveal*Math.PI))+')')
      if(animate&&t<5)requestAnimationFrame(frame)
    }
    frame(performance.now())
  }
  const aroGanador=`<g fill="none" stroke="#fff5a0" stroke-width="5"><path d="M${punto(-paso/2,318)} L${punto(paso/2,318)} L${punto(paso/2,217)} L${punto(-paso/2,217)} Z"/></g>`
})()

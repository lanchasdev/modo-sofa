// Modo Sofá · El reloj es el del contexto compartido. Sin temporizadores ni fuentes permanentes.
;(() => {
  'use strict'
  const voices = new Set()
  const samples = new Map()
  let ctx, buffer, bus, volume = 1, scene, previous, lastTime, nextBed, nextCue, bar, level

  function stop() {
    for (const voice of voices) {
      voice.source.stop()
      voice.release()
    }
    samples.clear()
    bus?.disconnect()
    ctx = buffer = bus = scene = previous = null
  }

  function setVolume(value) {
    if (!Number.isFinite(value) || volume === value) return
    volume = Math.max(0, Math.min(1, value))
    if (!volume && ctx) return stop()
    if (bus) {
      bus.gain.cancelScheduledValues(ctx.currentTime)
      bus.gain.setTargetAtTime(volume, ctx.currentTime, .008)
    }
  }

  // Una misma muestra mono para viento, oleaje, fricción y percusión.
  function air() {
    if (!buffer) {
      buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1
    }
    return buffer
  }

  function play(hz, duration, volume, delay, type, end, attack, pan, q) {
    if (voices.size >= 12) return
    const t = ctx.currentTime + delay
    const source = type ? ctx.createOscillator() : ctx.createBufferSource()
    const filter = type ? null : ctx.createBiquadFilter()
    if (filter) {
      source.buffer = air()
      source.loop = duration >= 1
      filter.type = 'bandpass'
      filter.Q.value = q
      source.connect(filter)
    } else source.type = type
    const freq = (filter || source).frequency
    freq.setValueAtTime(hz, t)
    if (end !== hz) freq.exponentialRampToValueAtTime(end, t + duration)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(volume * level, t + Math.min(duration * .65, attack))
    env.gain.exponentialRampToValueAtTime(.00001, t + duration)
    ;(filter || source).connect(env)
    const stereo = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null
    if (stereo) {
      stereo.pan.value = pan
      env.connect(stereo)
    }
    ;(stereo || env).connect(bus)
    track(source, () => {
      filter?.disconnect()
      env.disconnect()
      stereo?.disconnect()
    })
    source.start(t)
    source.stop(t + duration + .005)
  }
  function track(source, clean) {
    const voice = {source, release() {
      source.onended = null
      source.disconnect()
      clean?.()
      voices.delete(voice)
    }}
    voices.add(voice)
    source.onended = voice.release
  }
  function note(hz, duration, volume, delay=0, type='sine', end=hz, attack=.009, pan=0) {
    play(hz, duration, volume, delay, type, end, attack, pan)
  }
  function noise(hz, duration, volume, delay=0, end=hz, q=1, attack=.012, pan=0) {
    play(hz, duration, volume, delay, null, end, attack, pan, q)
  }

  // Un solo búfer estéreo para muchos microimpactos. Cada golpe combina
  // fricción y dos modos resonantes distintos según el material.
  function cascade(duration, pattern, offset = 0, key = duration, speed = 1) {
    if (voices.size >= 12 || offset >= duration) return
    // Cada escena usa como máximo dos patrones fijos. Solo se conserva
    // el PCM de esta partida. Las fuentes se crean de nuevo en cada ataque.
    let sample = samples.get(key)
    if (!sample) {
      sample = renderHits(duration, pattern)
      samples.set(key, sample)
    }
    const source = ctx.createBufferSource()
    source.buffer = sample
    if(speed!==1)source.playbackRate.value=speed
    source.connect(bus)
    track(source)
    source.start(ctx.currentTime, Math.max(0, offset))
  }
  function renderHits(duration, pattern) {
    const rate = 22050
    const sample = ctx.createBuffer(2, Math.ceil(rate * duration), rate)
    const left = sample.getChannelData(0), right = sample.getChannelData(1)
    pattern((at, hz, decay, gain, roughness, pan) => {
      const start = Math.round(at * rate), end = Math.min(left.length, start + rate * decay * 6)
      const w = 2 * Math.PI * hz / rate, damp = Math.exp(-1 / (rate * decay))
      let amp = gain * level, air = 0
      for (let j=start; j<end; j++) {
        const angle = w * (j-start)
        air = air * .58 + (Math.random() - .5)
        const ring = Math.sin(angle) + .42 * Math.sin(angle * 2.71)
        const x = amp * ((1-roughness) * ring + roughness * air)
        left[j] += x * (.72 - pan * .4)
        right[j] += x * (.72 + pan * .4)
        amp *= damp
      }
    })
    return sample
  }
  function applause(delay=0) {
    cascade(1.45 + delay, hit => {
      for (let i=0; i<80; i++) {
        const t = Math.random() ** 1.4
        hit(delay + .09 + t, 640 + 410*Math.random(), .018, .046*(1-t*t), .95, Math.random()*2-1)
      }
    })
    noise(640, 1.35, .083, delay, 1400, .7, .23, -.42)
    noise(1050, 1.33, .066, delay+.09, 570, .8, .26, .42)
  }
  function impact(f, pan=0, delay=0, force=1) {
    noise(1750,.08,.105*force,delay,420,.82,.001,pan)
    note(f,.24,.065*force,delay,'sine',f*.36,.002,pan)
    note(f*2.35,.105,.032*force,delay+.004,'triangle',f*1.07,.002,pan)
  }
  function update(context, g, p, phase) {
    const current = scenes[g?.id]
    if (!volume || !context || context.state !== 'running' || phase !== 'play' || !current || !g.s || g.done) {
      if (ctx) stop()
      return
    }
    const now = context.currentTime
    const values = current.read(g, p)
    if (ctx !== context || scene !== current || g.t < lastTime) {
      stop()
      ctx = context
      bus = ctx.createGain()
      bus.gain.value = volume
      bus.connect(ctx.destination)
      scene = current
      previous = values
      bar = 0
      nextBed = now + .55
      nextCue = now
    }
    lastTime = g.t
    // Se descartan cambios intermedios sin acumular una cola al recuperar la conexión.
    // Los cierres no compiten con la última acción. Un cambio de fase
    // siempre se procesa aunque el golpe anterior siga decayendo.
    const transition = typeof values[0] === 'string' && values[0] !== previous[0]
    const priority = transition || (g.id === 3 && values[0] > previous[0])
      || (g.id === 51 && (values[1] !== previous[1] || values[2] !== previous[2]))
      || (g.id === 42 && values[1] > previous[1])
    if (priority || (now >= nextCue && values.some((v, j) => v !== previous[j]))) {
      level = p < 0 ? 1 : .8
      const count = voices.size
      scene.react(previous, values, g)
      if (voices.size > count) {
        nextCue = now + (scene.cooldown ?? .32)
        // Solo una vez por reacción audible, nunca por voz, ambiente o pulsación.
        globalThis.musica?.accent?.(ctx, g.id, priority, volume * level)
      }
    }
    previous = values
    if (scene.ambient && voices.size <= 2 && now >= nextBed && now >= nextCue) {
      level = p < 0 ? 1 : .65
      const interval = scene.ambient(bar++, values)
      nextBed = now + (interval ?? scene.every)
    }
  }

  const scenes = {
  56:{
   cooldown:.16, read:g=>[g.s.stage,g.s.stage==='secret'?0:g.s.price,g.s.round,Math.ceil(g.s.end-g.t)],
   react(a,b){
    if(b[0]==='sold'){
     if(a[0]!=='sold'){impact(164);impact(110,0,.13);if(b[1])applause(.2)}
    }else if(b[1]>a[1]){
     note(740,.16,.03);note(1109,.22,.025,.055)
    }else if(a[2]!==b[2])noise(700,.4,.042,0,3500)
    else if(b[3]>0&&b[3]<=3&&a[3]!==b[3]){
     const f=[0,554,494,440][b[3]]
     note(f,.13,.025,0,'triangle',f/2)
     if(b[3]===1)note(277,.12,.019,.16)
    }
   }
  },
  53:{
    read:g=>[g.s.stage,g.s.step,g.s.round],
    react(a,b){
      if(b[0]==='show'){
        noise(1150,.14,.035,0,7500)
        note([294,392,440,523,588][b[1]%5],.21,.03,.045,'triangle')
      }else if(b[0]==='play')impact(230)
      else applause(.08)
    }
  },
  54:{
    every:.61, read:g=>[g.s.stage,g.s.round],
    ambient(i,v){
      if(v[0]!=='dash')return
      const side=i%2?1:-1
      cascade(.58,hit=>{
        for(const t of [0,.105,.27,.39]){
          hit(t,147+t*80,.026,.045,.18,side*.3)
          hit(t+.003,870,.009,.038,.85,side*.3)
        }
      },0,side)
    },
    react(a,b){
      if(b[0]==='dash'){noise(280,.86,.08,0,2400);note(147,.37,.036,0,'triangle',588)}
      else note(587,.23,.032)
    }
  },
  55:{
    read:g=>[g.s.stage,g.s.round],
    react(a,b){
      if(b[0]==='reveal'){
        noise(3600,.36,.065,0,110);impact(245,0,.09)
        note(98,.48,.06,.12,'triangle',49)
      }else if(b[0]==='play')noise(150,.5,.055,0,2800)
      else note(392,.24,.036)
    }
  },
  // La reacción de la previa no depende de la respuesta privada.
  43:{
    read:g=>[g.s.stage],
    react(a,b){
      if(b[0]==='reveal') applause()
    }
  },
  44:{
    read:g=>[g.s.stage],
    react(a,b){
      if(b[0]!=='reveal')return
      // Redoble de remate y cola de platillo.
      cascade(.58,hit=>{
        for(const t of [0,.16]){
          hit(t,216,.023,.067,.25,-.32)
          hit(t+.003,1850,.024,.094,.92,-.32)
        }
        hit(.34,115,.037,.082,.24,.32)
        hit(.345,580,.012,.05,.79,.32)
      })
      noise(6700,1.65,.128,.33,4200,.55,.003,.32)
      noise(3300,.94,.068,.36,5800,1,.038,.49)
    }
  },
  45:{
    read:g=>[g.s.stage],
    react(a,b){if(b[0]==='reveal'){note(392,.21,.023);note(784,.4,.018,.12)}}
  },
  46:{
    read:g=>[g.s.phase],
    react(a,b,g){
      if(b[0]==='spin'){
        // La caída a los 4,22 s y los rebotes siguen el dibujo de rueda.js.
        cascade(4.84, hit => {
          for(let t=0;t<4.2;t+=.037+.014*t+.005*t*t) {
            const side = Math.sin(14*t-1.42*t*t)
            hit(t,1650-180*t,.009,.048+.007*t,.38,side)
            hit(t+.004,420,.018,.024,.52,side)
          }
          for (const [j,t] of [4.22,4.405,4.59].entries()) {
            hit(t,730,.026,.118/(j+1),.3,.16)
            hit(t,1920,.013,.067/(j+1),.51,.16)
          }
        }, g.t-g.s.start)
        noise(1240,3.8,.047,0,290,1.6,.24)
      }
      if(b[0]==='result'){
        note(1080,.48,.024,0,'sine',1078,.002)
        note(2680,.29,.012,.002)
      }
    }
  },
  47:{
    read:g=>[g.s.phase],
    react(a,b){
      if(['rolling','respin'].includes(b[0])){
        const duration=b[0]==='rolling'?1.6:2.2
        cascade(duration+.17, hit => {
          hit(0,315,.022,.097,.23,-.5)
          for(let j=0;j<3;j++){
            const end=duration-.34+.15*j
            for(let t=.06;t<end;t+=.071+.011*j) hit(t,630+j*123,.012,.026,.66,(j-1)*.86)
            hit(end,321+54*j,.023,.079,.35,(j-1)*.86)
          }
        })
        noise(650,duration,.053,0,1800)
      }
    }
  },
  48:{
    read:g=>[g.s.phase,g.s.house.length],
    react(){noise(1600,.19,.09,0,5300,1.3);note(212,.08,.019,.12,'triangle',92)}
  },
  // El impacto pertenece al reloj de la animación en sala.js.
  // El aceite se oye una vez cerrada la ventana de respuesta.
  49:{
    read:g=>[g.s.show],
    react(a,b){
      if(!b[0])return
      noise(4300,.57,.047,0,1600,.78,.024)
      cascade(.52,hit=>{
        for(let i=0;i<15;i++)hit(.41*(i/15)**1.4,950+Math.random()*1800,.004,.024,.72,Math.sin(i)*.45)
      })
    }
  },
  50:{
    every:.65,read:g=>[g.s.phase],
    ambient(i,v){
      if(!['run','sprint'].includes(v[0]))return
      const sprint=v[0]==='sprint'
      cascade(.58,hit=>{
        for(const [j,t] of [0,.16,.35].entries()){
          hit(t,120+j*14,.021,.051,.23,(j-1)*.36)
          hit(t+.004,890,.011,.036,.83,(j-1)*.36)
        }
      },0,'turf',sprint?1.24:1)
      return sprint ? .49:.65
    },
    react(a,b){
      if(b[0]==='run') [392,523,659].forEach((f,j)=>note(f,.22,.025,.17*j,'triangle'))
      if(b[0]==='sprint'){
        noise(520,.78,.061,0,1470,.66,.17)
        note(196,.42,.023,0,'triangle',392,.055)
      }
      if(b[0]==='result') applause()
    }
  },
  51:{
    every:4.5,read:g=>[g.s.drawn.length,g.s.firstBingo,g.s.firstLine,g.s.phase],
    ambient(i,b){if(b[3]==='play')noise(1340,.39,.042,0,470,1.6)},
    react(a,b){
      if(b[1]!==a[1]||b[2]!==a[2]) [523,659,784,1046].forEach((f,j)=>note(f,.28,.026,j*.1))
      else if(b[0]!==a[0])note(690,.14,.026,0,'triangle',470)
    }
  },
  52:{
    read:g=>[g.s.phase],
    react(a,b){
      if(b[0]==='roll') cascade(.99, hit=>{
        for(let j=0;j<2;j++) for(let k=0;k<8;k++){
          const t=.044*j+.21*k-.015*k*k
          hit(t,890+Math.random()*370,.014,.078-.007*k,.46,(j?1:-1)*k/9)
          hit(t+.006,285,.02,.036-.004*k,.17,0)
        }
      })
      if(b[0]==='show'){note(520,.24,.02,0,'triangle',640);impact(188,.15,.09,.55)}
    }
  },
  // Isla a martillazos · oleaje bajo y golpe de madera al cerrar el lote.
  0: {
    every: 6.7, read: g => [g.s.stage, g.s.round, g.s.open?g.s.price:0],
    ambient(i){
      noise(420,2.4,.052,0,1230,.65,.82,-.28)
      noise(1360,1.3,.03,1.1,540,.7,.25,.24)
    },
    react(a,b){
      if(b[0]==='storm'){noise(280,1.3,.07,0,970,.7,.35);note(99,.73,.027,.1,'triangle',62);return}
      if(b[0]==='bid'&&b[2]>a[2])return note(825,.18,.021,0,'triangle',658)
      if(b[0]!=='reveal')return
      impact(322,-.25)
      impact(315,-.2,.115,.39)
      noise(930,.41,.057,.024,490,2,.002,.22)
    }
  },
  // Chiringuito a la deriva · la ola cruza el estéreo, la vajilla suena al servir.
  1: {
    every: 5.2, read: g => [g.s.dir,g.s.total],
    ambient(i){
      const pan=i%2?.35:-.35
      noise(2400,.68,.036,0,1600,.6,.18,pan)
    },
    react(a,b){
      if(a[0]!==b[0]){
        noise(340,1.08,.089,0,1850,.55,.25,b[0]*.55)
        noise(1650,.93,.067,.32,410,.7,.22,-b[0]*.55)
      }
      if(b[1]>a[1]){
        note(880,.36,.025,0,'sine',880,.003)
        note(1451,.19,.012,.04)
      }
    }
  },
  // El último tren · juntas de los raíles y aviso de megafonía.
  2: {
    every: 6.2, read: g => [g.s.phase],
    ambient(i){
      const pan=i%2?.25:-.25
      for(const d of [0,.16]){
        noise(680,.13,.055,d,320,1,.005,pan)
        note(150,.14,.014,d,'triangle',90,.005,pan)
      }
      noise(220,1.7,.05,0,680,.6,.49,-pan)
    },
    react(a,b){
      if(b[0]==='result')return noise(1900,.78,.061,0,420,.8,.13)
      const hz=b[0]==='retry'?622:415
      note(hz,.57,.022)
      note(523,.63,.021,.23)
    }
  },
  // Gol de barrio · eco de la pista y público cuando se activa el doble o hay gol.
  3: {
    every: 5.6, cooldown:.14,
    read(g){
      let strike=0
      for(const pawn of g.s.pawns)strike=Math.max(strike,pawn.strike||0)
      return [g.s.pause,Math.max(...g.s.bonus),strike]
    },
    ambient(i){
      noise(470,1.38,.05,0,780,.65,.41,i%2?.3:-.3)
      noise(2600,.14,.031,.78,1050,3,.04)
    },
    react(a,b,g){
      if(b[0]>a[0]){
        applause()
        note(1910,.37,.012,.12,'sine',2160,.047)
        note(2010,.28,.009,.13,'sine',2168,.047)
      }else if(b[2]>a[2]){
        const ball=g.s.ball
        impact(ball.assist?238:174,Math.min(1,Math.max(-1,(ball.x-400)/410)),0,ball.power ? 1.38 : ball.assist ? .6 : 1)
      }else if(b[1]>a[1]){
        note(568,.18,.021,0,'sine',852,.026)
        noise(2020,.12,.045,0,1170,2)
      }
    }
  },
  // Ni de coña · turbinas en pista y señal de embarque al abrir la pregunta.
  4: {
    every: 8.6, read: g => [g.s.phase],
    ambient(i,b){
      if(b[0]==='play')return
      noise(240,2.2,.055,0,630,.66,.84,-.25)
    },
    react(a,b){
      if(b[0]!=='play'){
        noise(360,1.4,.069,0,1720,.65,.43,.3)
        note(120,.99,.02,0,'triangle',272,.29)
      }
    }
  },
  // Penalti de farol · latido y golpe sincronizado con la carrera ya revelada.
  5: {
    every: 4.7, read: g => [!!g.s.show && !!g.s.revealed],
    ambient(i){
      note(114,.22,.018,0,'sine',73,.022)
      note(102,.2,.014,.21,'sine',69,.02)
      noise(670,1.1,.04,.32,420,.7,.24,i%2?.22:-.22)
    },
    react(a,b){
      if(!b[0])return
      impact(190,0,.18)
      noise(490,.91,.089,.63,1240,.72,.16)
    }
  },
  // Festival a oscuras · bombo y acordes al revelar las ofertas.
  6: {
    read: g => [g.s.stage,g.s.weather],
    react(a,b){
      if(b[0]!=='reveal')return
      const f=[220,196,165][b[1]]
      note(156,.26,.034,0,'sine',65)
      note(f,.52,.021,.12,'triangle')
      note(f*1.5,.51,.017,.14,'triangle')
      note(f*2,.46,.014,.17)
    }
  },
  // El cambio de turno · persiana metálica igual en todos los puestos.
  7: {
    every: 9.1, read: g => [g.s.phase],
    ambient(i){
      noise(720,1.41,.039,0,420,.7,.42)
    },
    react(a,b){
      if(b[0]!=='guess')return
      noise(2300,.54,.07,0,410,.8,.07)
      for(let j=0;j<3;j++)note(442-66*j,.074,.019,.08*j,'triangle',204,.003)
      note(133,.15,.029,.31,'triangle',91)
    }
  },
  // El último ferry · oleaje, bocina y campanilla de embarque.
  8: {
    every: 7.3, read: g => [g.s.round,g.s.total,!!g.s.retry],
    ambient(i){
      noise(380,1.9,.06,0,910,.6,.48,.28)
    },
    react(a,b){
      if(a[0]===b[0]){
        if(b[2]&&!a[2])note(247,.27,.021,0,'triangle',165)
        return
      }
      note(147,.83,.027,0,'triangle',142,.085)
      note(220,.76,.019,.02,'sine',214,.083)
      if(b[1]>a[1])note(880,.58,.02,.56)
    }
  },
  // El último chiringuito · terraza y caja al pasar la oleada.
  9: {
    every: 7.7, read: g => [g.s.stage,g.s.market??0],
    ambient(i){
      noise(1800,.21,.03,.46,950)
    },
    react(a,b){
      if(b[0]==='reveal'){
        note(327,.16,.026,0,'triangle',299)
        note(392,.25,.022,.08,'triangle')
      }else if(b[0]==='sell'||b[1]>a[1]){
        noise(1750,.11,.061)
        note(988,.5,.022,.064)
        note(1235,.36,.014,.13)
      }
    }
  },
  // Marea baja · agua en las rocas y retirada grave al perder una cala.
  10: {
    every: 8.3, read: g => [g.s.phase],
    ambient(i){
      const pan=i%2?.4:-.4
      noise(620,2.31,.058,0,280,.73,.77,pan)
    },
    react(a,b){
      if(b[0]!=='result')return
      noise(1840,1.8,.086,0,230,.58,.28)
      note(218,1.06,.02,.17,'sine',110,.24)
      note(165,.83,.017,.34,'sine',82,.17)
    }
  },
  // Misión verbena · palmas a contratiempo y metales tras cada escena perfecta.
  11: {
    every: 4.8, read: g => [g.s.until,g.s.total],
    ambient(i){
      for(const d of [.3,.34,.75])noise(1300,.13,.047,d,950,.76,.004)
    },
    react(a,b){
      if(a[0]===b[0])return
      if(b[1]>a[1]){
        note(294,.23,.024,0,'triangle',330,.04)
        note(392,.16,.024,.15,'triangle')
        note(494,.45,.022,.29,'triangle')
        noise(2850,.52,.045,.29,1750)
      }else note(190,.38,.021,0,'triangle',147,.046)
    }
  },
  // Museo de los horrores · caja de música desafinada.
  12: {
    read: g => [g.s.stage],
    react(a,b){
      if(b[0]!=='reveal')return
      note(740,.62,.019,0,'sine',732)
      note(587,.8,.021,.18,'triangle',578)
      note(295,.92,.015,.37,'sine',290)
    }
  },
  // ¿Antes o después? · ruido de cinta, rebobinado al revelar.
  13: {
    every: 7.2, read: g => [g.s.phase],
    ambient(i){
      noise(4350,1.62,.03,0,3100,.74,.34)
    },
    react(a,b){
      if(b[0]==='result'){
        noise(2700,.5,.056,0,620,2)
        note(930,.41,.016,0,'sine',179,.065)
      }
      note(182,.092,.026,.32,'triangle',132,.003)
      noise(975,.078,.049,.35,425,1,.003)
    }
  },
  // Obras a medianoche · ralentí, freno neumático y timbre de parada.
  14: {
    every: 6.1, read: g => [g.s.end,g.s.total],
    ambient(i){
      noise(420,1.8,.052,0,265,.8,.54)
    },
    react(a,b){
      if(a[0]===b[0])return
      noise(2150,.57,.06,0,780,.8,.064)
      if(b[1]>a[1]){
        note(698,.41,.02,.15)
        note(523,.49,.022,.31)
      }else note(138,.43,.022,.14,'triangle',95)
    }
  },
  // Viaje de fin de curso. Rodadura del autocar y aviso de parada.
  15: {
    every: 7.6, read: g => [g.s.stage],
    ambient(i,b){
      if(b[0]==='bid')return
      noise(210,2.1,.053,0,410,.7,.42,-.33)
      noise(460,1.8,.046,.68,160,.8,.53,.35)
    },
    react(a,b){
      if(b[0]!=='reveal')return
      note(392,.33,.031)
      note(523.25,.51,.025,.18)
    }
  },
  // El crítico infiltrado. Copas de cristal al votar.
  16: {
    read: g => [g.s.phase],
    react(a,b){
      if(b[0]!=='vote')return
      note(1046.5,.51,.021,0,'sine',1044,.003,-.2)
      note(1530,.12,.009,0,'sine',1528,.002,-.2)
      note(1318.5,.73,.018,.155,'sine',1317,.003,.2)
    }
  },
  // Tándem de feria. Trinquete de rueda libre y campanilla al recoger banderín.
  17: {
    every: 5.8, read: g => [g.scores.reduce((x,y)=>x+y,0),g.s.bikes.some(b=>b.x>=16)],
    ambient(i){
      for(let j=0;j<4;j++)noise(1910+j*90,.049,.043,.066*j+.008*j*j,1180,1.4,.002,i%2?.28:-.28)
    },
    react(a,b){
      if(b[1]!==a[1]){
        note(659,.42,.023)
        note(988,.52,.021,.14)
      }else if(b[0]>a[0]){
        const f=[784,880,988,1175][b[0]/2%4]
        note(f,.29,.02,0,'sine',f,.003)
        note(f*2.35,.105,.008,0,'sine',f*2.34,.002)
      }
    }
  },
  // El piso de los colegas. Timbre de dos tonos.
  18: {
    read: g => [g.s.stage],
    react(a,b){
      if(b[0]==='vote'){
        note(659,.44,.03)
        note(523,.81,.029,.21) // Votación de la casa.
      }else if(b[0]==='reveal'){
        noise(1150,.065,.058,0,420,1,.002)
        note(330,.19,.026,.046,'triangle',247)
      }
    }
  },
  // La caja del museo. Cerrojo de latón y apertura.
  19: {
    read: g => [g.s.seq,g.s.phase],
    react(a,b){
      if(b[1]==='play')return
      cascade(.42,hit=>{
        for(const [j,t] of [0,.047,.097,.205].entries()) {
          hit(t,1120-j*155,.012,.065,.37,-.45+j*.28)
          hit(t+.004,340,.019,.045,.56,.14)
        }
      })
      impact(148,.32,.21,.65)
      if(b[1]==='result'){
        note(440,.68,.022,.15)
        note(660,.89,.018,.25)
      }
    }
  },
  // Aduana lunar. Radio orbital y deslizamiento magnético de las cajas.
  20: {
    read: g => [g.s.total,g.s.until,g.s.batch],
    react(a,b){
      if(b[0]>a[0]){
        note(330,.18,.027,0,'sine',660)
        note(880,.31,.019,.115)
      }else if(b[2]>a[2])note(220,.45,.023,0,'triangle',440,.06)
      else if(b[1]>a[1])note(280,.29,.024,0,'sine',107)
    }
  },
  // Vestuario imposible. Grada lejana y golpe doble de taquilla.
  21: {
    every: 6.7, read: g => [g.s.stage],
    ambient(i){
      noise(490,1.81,.056,0,850,.55,.49,-.25)
      noise(960,1.53,.036,.5,530,.73,.34,.25)
    },
    react(a,b){
      if(b[0]!=='reveal')return
      noise(790,.093,.069,0,350,.72,.002)
      note(145,.22,.036,0,'triangle',94,.003)
      noise(1830,.115,.063,.133,810,1,.002)
      note(329,.14,.02,.133,'triangle',305,.003)
    }
  },
  // Un píxel de más. Secuenciador de tres pasos por nivel de resolución.
  22: {
    read: g => [g.s.d.value,g.s.phase],
    react(a,b){
      if(b[1]!=='play'||b[0]>=a[0])return
      const f=b[0]===2?392:523.25
      note(f,.089,.024,0,'triangle')
      note(f*1.5,.089,.021,.071,'triangle')
      note(f*2,.17,.018,.142,'triangle')
    }
  },
  // La grúa de peluches. Servomotor y caja de música con tercera de pareja.
  23: {
    read: g => [g.s.total,g.s.bag!==-1],
    react(a,b){
      if(b[0]>a[0]){
        note(523,.31,.025)
        if(b[0]-a[0]>1){
          note(659,.38,.023,.084)
          note(784,.51,.021,.17)
        }
      }else if(b[1])note(170,.21,.023,0,'triangle',279,.038)
    }
  },
  // El parte del tiempo. Ráfagas y gotas cuando se publica la ruta.
  24: {
    every: 7.8, read: g => [g.s.phase],
    ambient(i){
      const pan=i%2?.42:-.42
      noise(365,2.38,.059,0,890,1.1,.61,pan)
      noise(910,2.22,.046,.86,325,1.3,.65,-pan)
    },
    react(a,b){
      if(b[0]!=='result')return
      noise(1850,1.62,.054,0,1170,.65,.28)
      for(let j=0;j<4;j++){
        const f=[620,480,810,530][j]
        note(f,.107,.022,j*.195,'sine',f*1.79,.003,j%2?.29:-.29)
      }
    }
  },
  // Vóley de azotea. Tela al viento y resonancia hueca del balón.
  25: {
    every: 5.4, read: g => [g.s.fly.start,g.s.fly.height,g.s.wind],
    ambient(i){
      noise(710,.83,.048,0,340,.63,.18,i%2?.36:-.36)
      noise(1100,.22,.038,.45,560,.8,.028)
    },
    react(a,b){
      if(a[0]===b[0])return
      const f=b[1]===105?230:b[1]===210?145:182
      impact(f)
      if(b[1]===243)noise(580,.61,.061,.084,1470,.88,.13,b[2]*.36)
    }
  },
  // Doblaje de saldo. Arrastre de película, claqueta y remate de caricatura.
  26: {
    every: 9.6, read: g => [g.s.phase],
    ambient(i,b){
      if(b[0]!=='result')return
      noise(540,.58,.04,0,430,.7,.12)
      for(let j=0;j<4;j++)noise(1270,.043,.042,.105*j,960,1,.002)
    },
    react(a,b){
      if(b[0]==='vote'){
        noise(1960,.078,.082,0,720,.74,.002)
        note(302,.076,.033,0,'triangle',156,.002)
        noise(1430,.06,.05,.077,560,.9,.002)
      }else if(b[0]==='result')note(570,.28,.024,0,'triangle',164)
    }
  },
  // El flan gigante. Rebote de gelatina.
  27: {
    read: g => [g.s.rest,g.s.bump,Math.floor(g.s.total/20)],
    react(a,b){
      if(b[0]>a[0]){
        note(280,.41,.036,0,'triangle',69)
        noise(390,.36,.065,.12,115,.71)
      }else if(b[2]>a[2]){
        note(587,.39,.022)
        note(880,.41,.018,.096)
      }else if(b[1]>a[1]){
        note(166,.15,.029,0,'sine',277)
        note(277,.24,.026,.118,'sine',165)
      }
    }
  },
  // El dial del grupo. Barrido solo con nota pública.
  28: {
    read: g => [g.s.phase,g.s.phase==='result'?g.s.d.target:null],
    react(a,b){
      if(b[0]!=='result'||!Number.isInteger(b[1]))return
      const f=220*2**(b[1]/6)
      note(220,.34,.026,0,'sine',f,.035)
      note(f,.52,.02,.245,'triangle')
      note(f*1.5,.46,.014,.29)
    }
  },
    // Patines y pintura · ruedas sobre juntas y salpicaduras por zonas cubiertas.
    29: {
      every: 4.7, read: g => [Math.floor((g.scores[0]+g.scores[1])/16)],
      ambient(i) {
        const side = i%2 ? .5 : -.5
        noise(1450,1.3,.048,0,490,.9,.36,side)
        noise(710,.18,.06,.36,300,1,.005,side)
        noise(710,.18,.05,.47,300,1,.005,side)
      },
      react() {
        noise(1800,.28,.085,0,520)
        note(325,.16,.028,.02,'sine',590)
        note(540,.115,.016,.105,'sine',900)
      }
    },
    // La mudanza imposible · diésel lejano y portón de carga.
    30: {
      every: 7.3, read: g => [g.s.phase],
      ambient(i) {
        noise(330,1.7,.049,.2,165,.7,.52)
      },
      react(a,b) {
        if (b[0]==='result') {
          note(162,.32,.039,0,'triangle',64)
          noise(430,.35,.095,0,180)
          note(242,.15,.022,.1,'triangle',137)
        } else noise(500,.65,.065,0,1500,1,.08)
      }
    },
    // Gran Premio · la tele sigue a quien va en cabeza.
    31: {
      every: 3.4,
      read(g,p) {
        const cars = g.s.racers
        const car = cars[p] || cars.reduce((a,b)=>a.d>b.d?a:b)
        return [car.slip>g.t, car.boost>g.t, g.s.training, Math.round(car.v/20)]
      },
      ambient(i,b) {
        const rpm = 76+14*b[3]
        note(rpm,1.65,.018,0,'triangle',rpm*.71,.39,-.3)
        noise(380+b[3]*110,1.55,.048,.12,230,.8,.42,.3)
      },
      react(a,b) {
        if (!a[0] && b[0]) {
          noise(1850,.64,.105,0,620,2,.055)
          note(950,.35,.017,0,'triangle',470,.042,-.26)
          impact(153,.36,.19,.8)
        } else if (!a[1] && b[1]) {
          noise(460,.72,.098,0,2300,.55,.18)
          note(97,.82,.035,0,'triangle',330,.18,-.34)
          noise(2860,.53,.077,.15,470,.88,.13,.46)
        }
        else if (a[2] && !b[2]) note(90,.8,.029,0,'triangle',189,.13)
      }
    },
    // Copiloto de feria · campana sin codificar color ni carril.
    32: {
      read: g => [g.s.show],
      react(a,b) {
        if (b[0]) { note(784,.51,.029); note(1569,.24,.009,.012) }
      }
    },
    // Rally de sobremesa · bisagras de madera y encaje de la pista.
    33: {
      every: 6, read: g => [g.s.tile>=0,g.s.show],
      ambient(i) {
        noise(950,.62,.045,0,410,1,.07)
        note(i%2?190:155,.19,.015,.21,'triangle',105)
      },
      react(a,b) {
        if (!a[0] && b[0]) {
          note(440,.13,.033,0,'triangle',220)
          note(313,.18,.036,.078,'triangle',145)
          noise(1160,.15,.07,.07,510)
        } else if (b[1]) noise(260,.61,.077,0,680,.7,.09)
      }
    },
    // Carritos cuesta abajo · vibración de la cesta y lector de caja.
    34: {
      every: 4.25, read: g => [g.s.show,g.s.breaker],
      ambient(i) {
        noise(620,1.1,.05,0,285,.65,.21)
        for(let k=0;k<3;k++) note(640+73*((k+i)%3),.12,.011,k*.123,'triangle',460)
      },
      react(a,b) {
        if (b[0]) {
          if (b[1]) note(1047,.17,.025)
          else { noise(670,.24,.08,0,240); note(215,.2,.031,0,'triangle',95) }
        }
      }
    },
    // Relevo en chanclas · pasos alternos sobre arena.
    35: {
      every: 4.5, read: g => [g.s.show],
      ambient(i) {
        for(const k of [0,1]) {
          const side = (i+k)%2 ? .33 : -.33
          noise(1100,.29,.052,k*.245,460,.8,.026,side)
          note(250,.11,.015,k*.245,'triangle',115,.004,side)
        }
      },
      react(a,b) {
        if (b[0]) {noise(1600,.19,.095,0,670); note(480,.15,.027,.02,'triangle',225)}
      }
    },
    // La última boya · estela estéreo y espuma de rompiente.
    36: {
      every: 4.9, read: g => [g.s.show,g.s.breaker],
      ambient() {
        noise(510,2.4,.05,0,1320,.65,.72,-.55)
        noise(950,1.9,.05,.66,320,.8,.57,.55)
      },
      react(a,b) {
        if (!b[0]) return
        if (b[1]) noise(2100,.92,.11,0,340,.53,.105)
        else {note(698,.53,.021);note(1430,.32,.009);noise(1250,.38,.07,.04,380)}
      }
    },
    // Camareros de vértigo · copas de cristal y aceituna que rebota.
    37: {
      read: g => [g.s.fall,g.s.served],
      react(a,b) {
        if (b[0]>a[0]) {
          note(340,.27,.029,0,'sine',105)
          note(196,.13,.021,.23,'sine',120)
          note(158,.1,.015,.34,'sine',100)
        } else if (b[1]>a[1]) { note(990,.7,.021);note(1490,.55,.014,.081) }
      }
    },
    // De incógnito en la plaza · viento y persianas al cierre.
    38: {
      every: 8.6, read: g => [g.s.show,g.t>=72],
      ambient(i,b) {
        if(!b[0]||b[1])return
        const side = i%2 ? .4 : -.4
        noise(1270,.73,.027,.61,530,.9,.16,side)
      },
      react(a,b) {
        if (b[1]&&!a[1]) note(392,.28,.021,0,'triangle')
        else if (b[0]) {
          noise(810,.53,.076,0,260,.8,.084)
          note(158,.19,.033,.31,'triangle',72)
        }
      }
    },
    // ¿Quién lleva el coro? · silencio durante el canto.
    39: {
      read: g => [g.t%20>=8,g.s.show],
      react(a,b) {
        if (b[1]&&b[0]) noise(1300,.47,.06,0,650,.55,.073)
        else if (b[0]) {note(294,.33,.023);note(392,.49,.019,.136)}
      }
    },
    // La foto de boda · enfoque y obturador de doble cortinilla.
    40: {
      read: g => [g.s.show],
      react(a,b) {
        if (!b[0]) return
        noise(2400,.095,.105,0,900,.8,.003)
        note(275,.093,.027,0,'triangle',132,.003)
        noise(1580,.18,.09,.078,390,.7,.005)
        note(1397,.42,.009,.087)
      }
    },
    // El director despistado · una misma batuta para ambos gestos.
    41: {
      read: g => [g.t%12>=5.2,g.s.show],
      react(a,b) {
        if (b[1]) note(220,.76,.024,0,'triangle',220,.08)
        else if (b[0]) { note(657,.098,.03,0,'triangle',400,.003);noise(1120,.1,.07) }
      }
    },
    // Paquete urgente · vuelo de papel y sello al recibir.
    42: {
      every: 5.8, read: g => [g.s.to>=0,g.s.delivered],
      ambient(i) {
        noise(i%2?1610:1320,.53,.047,0,720,1,.083)
        noise(910,.44,.037,.24,1840,1.4,.05)
      },
      react(a,b) {
        if (b[1]>a[1]) {
          note(194,.21,.038,0,'triangle',77)
          noise(860,.14,.088,0,380)
          note(335,.105,.017,.089,'triangle',164)
        } else if (b[0]) noise(580,.46,.085,0,2100,.8,.122)
        else noise(1300,.4,.06,0,420)
      }
    }
  }
  globalThis.sonido = {update, stop, setVolume}
})()

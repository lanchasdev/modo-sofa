;(() => {
  const ink='#192036', cream='#fff8e4'
  const circle=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="none"/>`
  const shape=(d,fill='none',w=3)=>`<path d="${d}" fill="${fill}" stroke-width="${w}"/>`
  const eyes=(x=20,y=34)=>`<g class="av-blink">${[x,64-x].map(a=>circle(a,y,4,ink)+circle(a+1,y-1,1.35,'white')).join('')}</g>`
  const blush=c=>circle(15,41,3.8,c)+circle(49,41,3.8,c)
  const grin=shape('M26 40 Q32 45 38 40 Q37 49 32 49 Q27 49 26 40Z','#ff717b',2.4)
  const smile=shape('M27 41 Q32 47 37 41')
  const shades=shape('M10 29H54L51 39Q41 44 36 37L34 32H30L28 37Q23 44 13 39Z',ink)+shape('M16 36L20 32M39 36L43 32','#fff',2).replace('<path','<path stroke="#bcefff"')
  // Cabezas, siluetas y accesorios únicos, sin referencias SVG compartidas.
  const cast=[
    ['Michi','#9470ef',
      shape('M7 32L9 8L24 17Q32 15 40 17L55 8L57 32Q62 55 32 56Q2 55 7 32Z','#ffb04e')+
      shape('M20 53Q22 38 32 39Q42 38 44 53Q32 56 20 53',cream,0)+eyes()+
      shape('M29 39H35L32 42Z',ink,2)+shape('M25 45Q28 48 32 43Q36 48 39 45M27 18V23M36 18V23', 'none',2.6)],
    ['Rana pop','#ff846b',
      shape('M7 34Q4 10 18 11Q28 10 32 20Q36 10 46 11Q60 10 57 34Q64 56 32 56Q0 56 7 34Z','#a0ef77')+
      circle(18,24,9,cream)+circle(46,24,9,cream)+eyes(18,24)+blush('#ff9784')+grin],
    ['Luna','#3fc6cf',
      shape('M8 32Q8 10 33 10Q18 32 55 34Q56 54 33 56Q8 57 8 32Z','#ffda5c')+
      shape('M45 6L48 14L57 16L50 21L50 29L43 24L35 27L38 19L33 13L41 13Z',cream,2.4)+
      eyes(21,36)+smile],
    ['Guaca','#e382b9',
      shape('M17 19Q20 5 32 5Q44 5 47 19L55 36Q61 58 32 58Q3 58 9 36Z','#78ca54')+
      shape('M22 20Q24 11 32 11Q40 11 42 20L50 37Q54 53 32 53Q10 53 14 37Z','#e7fa8f',0)+
      circle(32,45,9,'#a45439')+circle(30,42,3,'#ea9f58')+eyes(21,27)+shape('M29 30Q32 34 35 30')],
    ['Píxel','#eeab47',
      shape('M32 17V9M8 27H4V41H8M56 27H60V41H56')+circle(32,8,5,ink)+circle(32,8,3,'#ff7789')+
      shape('M8 26Q8 16 18 16H46Q56 16 56 26V43Q56 54 46 54H18Q8 54 8 43Z','#adcaff')+
      shape('M14 26H50V41H14Z',ink)+circle(22,33,4,'#70ffe6')+circle(42,33,4,'#70ffe6')+shape('M26 47H38')],
    ['Nube','#6ea6f2',
      shape('M15 52Q-4 44 10 28Q5 13 22 17Q30 2 42 15Q56 10 55 28Q68 48 49 52Q32 60 15 52Z',cream)+
      eyes()+blush('#ff9fb2')+smile+shape('M35 9L54 21L37 25Z','#ff77ac',2.3)+circle(45,12,4,'#ffdc5a')],
    ['Pulpo','#5dd3c8',
      shape('M10 34Q9 11 32 11Q55 11 54 34L58 46Q61 56 49 53Q42 62 32 53Q22 62 15 53Q3 56 6 46Z','#ff8097')+
      shape('M21 13L32 3L43 13Z','#ffe563',2.5)+eyes(21,31)+blush('#e85185')+circle(32,41,6,ink)+circle(32,41,3,'#ffd9d8')],
    ['Churro','#9b85fa',
      shape('M11 28L9 15Q6 6 20 11L31 16L45 11Q58 6 55 19L53 38Q55 55 32 56Q9 55 11 28Z','#dc9866')+
      shape('M16 13Q3 9 4 35Q15 45 19 14M48 13Q61 9 60 35Q49 45 45 14','#804c40')+
      circle(32,43,12,cream)+eyes(23,30)+shape('M27 39H37Q32 48 27 39Z',ink)+shape('M28 46Q32 48 36 46Q35 55 32 54Q29 55 28 46Z','#ff8a95',2)],
    ['Bola disco','#fa9778',
      shape('M32 12V6')+shape('M8 34A24 24 0 1 1 56 34A24 24 0 1 1 8 34Z','#81e6ef')+
      shape('M13 21H51M13 47H51M32 11V25M20 25L24 13M44 25L40 13M20 43L24 55M44 43L40 55','none',1.8)+shades+smile],
    ['Dino','#70a5f2',
      shape('M18 22L17 8L29 14L35 4L42 15L54 11L52 29Z','#ff995b')+
      shape('M9 34Q9 16 32 16Q55 16 55 34Q62 55 32 56Q2 55 9 34Z','#94edb1')+eyes(21,30)+
      shape('M10 42Q32 48 54 42')+shape('M16 44L21 51L25 45M48 44L43 51L39 45',cream,2)],
    ['Solazo','#60c8a9',
      shape('M32 4L40 12L52 11L53 23L61 32L53 41L52 53L40 52L32 60L24 52L12 53L11 41L3 32L11 23L12 11L24 12Z','#ffaf3d')+
      circle(32,32,20,'#ffe45d')+shades+grin],
    ['Fantasma','#8753be',
      shape('M10 31Q10 8 32 8Q54 8 54 31L57 51Q54 58 44 51Q37 60 30 51Q24 60 17 51Q5 58 7 51Z','#f3e7ff')+
      eyes(21,30)+blush('#ff9dba')+shape('M26 37Q32 41 38 37L37 46Q32 54 27 46Z','#ff798e',2.5)]
  ]
  const valid=i=>Number.isInteger(i)&&i>=0&&i<cast.length
  const storageKey='sofa.avatar'
  let selected=Math.floor(Math.random()*cast.length)
  try {
    const saved=localStorage.getItem(storageKey)
    if(saved!==null&&valid(+saved))selected=+saved
    else localStorage.setItem(storageKey,String(selected))
  } catch {}
  function icon(i,size=40){
    const [label,color,drawing]=cast[valid(i)?i:0]
    const dim=Number.isFinite(size)?Math.max(1,size):40
    return `<svg class="av-icon" role="img" aria-label="${label}" width="${dim}" height="${dim}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="32" fill="${color}"/><path d="M3 43Q26 57 62 25A31 31 0 0 1 3 43" fill="#171828" opacity=".14"/><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${drawing}</g></svg>`
  }
  const summary=()=>icon(selected,40)+`<span>Tu avatar <b>${cast[selected][0]}</b></span><i aria-hidden="true"></i>`
  function picker(){
    return `<details class="av-picker"><summary>${summary()}</summary><div role="group" aria-label="Elige tu avatar">${cast.map(([label],i)=>`<button type="button" aria-label="${label}" title="${label}" data-avatar="${i}" aria-pressed="${i===selected}">${icon(i,40)}</button>`).join('')}</div></details>`
  }
  function mount(root=document){
    const el=root.querySelector('.av-picker')
    if(!el)return
    const trigger=el.querySelector('summary')
    const close=()=>{el.open=false;trigger.focus({preventScroll:true})}
    el.onclick=event=>{
      const button=event.target.closest('button[data-avatar]')
      if(!button)return
      const i=+button.dataset.avatar
      if(!valid(i))return
      selected=i
      try{localStorage.setItem(storageKey,String(i))}catch{}
      trigger.innerHTML=summary()
      el.querySelectorAll('button[data-avatar]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      close()
    }
    el.onkeydown=e=>{if(el.open&&e.key==='Escape'){e.preventDefault();close()}}
  }
  globalThis.avatares={icon,picker,mount,current:()=>selected}
})()

/* Modo sofá · Carreras y fiesta. La simulación solo cambia en init, act y tick. */
(() => {
  'use strict';
  const C=['#ff7564','#68d7ff','#ffe05d','#95ed99','#efa3ff','#ffae60','#8df6eb','#b6adff'], ink='#17213a', white='#fffdf0', mint='#ccfc67';
  const rand=n=>Math.floor(Math.random()*n), cap=(v,l,h)=>Math.max(l,Math.min(v,h));
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)), rep=(n,f)=>arr(n,f).join('');
  const people=(g,f)=>arr(g.names.length,f), all=(g,f)=>people(g,f).join('');
  const elapsed=g=>Math.round(g.t*20)/20, stamp=(g,period)=>Math.round(g.t*20)%(period*20)/20;
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const box=(x,y,w,h,c,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const txt=(x,y,v,size=24,c=white,w=800)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${w}" text-anchor="middle">${v}</text>`;
  const shape=(d,c,st='none',sw=0)=>`<path d="${d}" fill="${c}" stroke="${st}" stroke-width="${sw}"/>`;
  const put=(x,y,v,r=0,z=1)=>`<g transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(r)}) scale(${z})">${v}</g>`;
  const sign=(x,y,label,w=180,c=ink,fg=white,h=42,size=21)=>box(x-w/2,y-h/2,w,h,c,h/2)+txt(x,y+size*.33,label,size,fg);
  const scene=(bg,fg,art)=>`<svg xmlns="http://www.w3.org/2000/svg" class="board" viewBox="0 0 840 450" style="display:block;width:100%;height:auto;max-height:58vh;margin:auto;border-radius:20px;font-family:system-ui,sans-serif"><defs><linearGradient id="fiestaSky${bg.slice(1)}" x2="0" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="${fg}"/></linearGradient></defs>${box(0,0,840,450,'url(#fiestaSky'+bg.slice(1)+')',0)}${art}</svg>`;
  const pin=(x,y,i,r=19)=>circle(x,y+3,r+2,'#11183188')+circle(x,y,r+2,ink)+circle(x,y,r,C[i])+circle(x-r*.48,y-r*.55,r*.15,'#ffffffaa')+txt(x,y+r*.36,i+1,r*1.1,ink,900);
  function face(i,hat=false){
    return box(-20,0,40,40,ink,15)+box(-17,3,34,32,C[i],12)+circle(0,-5,24,ink)+circle(0,-6,21,C[i])+
      shape('M-16 -16Q-11 -24 0 -24','none','#ffffff91',3)+
      rep(2,j=>put(j?8:-8,-6,circle(0,0,3.6,ink)+circle(1,-1,1,white)+circle(j?5:-5,7,3,'#bb304b55')))+
      shape('M-5 2Q0 9 5 2','none',ink,2.5)+(hat?box(-28,-26,56,8,'#a24d29')+box(-17,-41,34,17,'#ffcb6d',5)+box(-17,-32,34,6,'#cf453e',1):'');
  }
  const car=i=>box(-20,-17,40,34,'#0b1125',7)+box(-26,-14,52,28,C[i],9)+
    shape('M-19 -11H14L18 -8H-19Z','#ffffff88')+shape('M-20 8H18L14 12H-19Z','#11183155')+
    shape('M10 -10Q23 -13 18 10H10Q14 0 10 -10M-18 -9H-12V9H-18Z',ink)+
    box(-26,-13,4,26,ink,2)+txt(-2,7,i+1,19,ink,950)+box(20,-10,5,6,white,2)+box(20,4,5,6,white,2);
  const btn=(a,v,label,sel=false,hold=false)=>`<button data-a="${a}" data-v="${v}"${hold?' data-hold="1"':''}${sel?' class="fi-picked"':''}>${label}</button>`;
  const options=(a,labels,pick)=>labels.map((v,j)=>btn(a,j,v,j===pick)).join('');
  const names=(g,p,a,sel)=>all(g,i=>i===p?'':btn(a,i,a==='guess'?g.names[i]:`<span class="fi-seat" style="background:${C[i]}">${i+1}</span> ${g.names[i]}`,i===sel));
  const render=(g,p,art,hint,controls='',legend=true)=>{
    const info=typeof legend==='string'?legend:legend?`<div class="stats">${all(g,i=>`<span class="fi-score${p===i?' fi-self':''}" style="color:${C[i]}">${i+1} · ${g.names[i]}${[31,32,34,36,39,40,41].includes(g.id)?' · '+g.scores[i]+' pts':''}</span>`)}</div>`:'';
    return art+info+`<div class="hint">${hint}</div>`+(p<0||!controls?'':`<div class="pad">${controls}</div>`);
  };
  const isBot=(g,p)=>g.bots?.[p]??/^Bot [0-9]+$/.test(g.names[p]);
  const mask=(vs,p)=>vs.map((v,i)=>i===p?v:null);
  const throwVote=(s,p,v,n)=>{if(v>=0&&v<n&&p!==v)s.votes[p]=v};
  const votesFor=(s,i)=>s.votes.filter(v=>v===i).length;
  function tally(s,count){
    const votes=arr(count,i=>votesFor(s,i)),best=Math.max(...votes);
    return best>0&&votes.filter(x=>x===best).length===1?votes.indexOf(best):-1;
  }
  // Una ronda se resuelve antes de cambiar de escena. Se conserva el desenlace unos segundos.
  function phases(g,period,duration,rounds,onStart,onResult) {
    const s=g.s,r=Math.floor(elapsed(g)/period);
    if(r>=rounds){g.done=true;return}
    if(r!==s.round){s.round=r;s.show=false;onStart()}
    if(!s.show&&stamp(g,period)>=duration){s.show=true;onResult()}
  }
  const games={};
  // Una ronda dura 5,5 s. El móvil mide el toque sobre su propio reloj de animación.
  function eggRound(g,round){
    g.s={round,impact:round===1?1940:1650+rand(1051),fall:round===1?1050:710+rand(420),
      taps:people(g,()=>null),show:false}
  }
  const eggAge=g=>Math.round(g.t*1000)-(g.s.round-1)*5500
  const eggPoints=ms=>ms===null?0:Math.max(0,500-Math.abs(ms))
  const eggLabel=ms=>ms===null?'Sin toque':(ms>0?'+':'')+ms+' ms'
  const eggScene=`<svg class="egg-sky" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" aria-label="Un huevo cae sobre la sartén">
    <defs>
      ${[['dawn','663f98','fa7274','ffd587'],['shell','ffffff','fff6d8','ed9474'],['wood','ffb451','cf552e','743037'],['iron','777299','393354','201934']].map(([id,...colors])=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/2}" stop-color="#${c}"/>`).join('')}</linearGradient>`).join('')}
    </defs>
    <rect width="800" height="355" fill="url(#dawn)"/>
    <circle cx="596" cy="254" r="127" fill="#ffdf91" opacity=".18"/><circle cx="596" cy="254" r="91" fill="#ffefae"/>
    ${rep(24,i=>`<circle cx="${i*197%800}" cy="${i*47%134}" r="${i%3+1}" fill="#ffedbc" opacity=".55"/>`)}
    <g fill="#ffc59e" opacity=".55" class="egg-cloud">${rep(4,i=>`<path transform="translate(${i*256-52} ${115+i%2*65})" d="M0 0Q15-26 48-15Q69-71 121-27Q156-29 176 0Z"/>`)}</g>
    <path d="M0 246Q149 143 363 273T800 209V367H0" fill="#b35173"/>
    <path d="M0 245Q181 355 483 279T800 264V367H0" fill="#753963"/>
    <g fill="#48294f"><path d="M615 300V218L675 171L735 218V300M565 288L574 161H584L592 288"/>
    <path d="M598 226L620 191L675 161L730 191L750 226L675 183Z"/>
    <g class="egg-mill">${rep(4,i=>`<path transform="rotate(${i*90} 579 166)" d="M576 169V97L560 104V146H573V169Z"/>`)}</g></g>
    <circle cx="675" cy="214" r="10" fill="#ffbc5f"/><path d="M650 280V239H700V280" fill="#ed8057"/>
    <path fill="#392549" d="M0 265Q200 241 400 302Q590 224 800 296V355H0"/>
    ${rep(18,i=>`<path fill="#392549" d="M${i*48} 339v-50q8-11 16 0v50"/>`)}
    <path d="M0 308H800" stroke="#392549" stroke-width="12"/>
    <rect y="335" width="800" height="115" fill="url(#wood)"/>
    ${rep(16,i=>`<path d="M${i*55} 335l${(i-7)*13} 115" stroke="#682337" stroke-width="4" opacity=".35"/>`)}
    <g stroke="#452139" stroke-width="6" stroke-linejoin="round">
      <path d="M137 323v28h22m32-28v28h23" fill="none"/>
      <g class="egg-hen">
      <path fill="#fc4445" d="M148 207Q111 154 148 161Q166 116 186 159Q234 136 211 198"/>
      <path fill="url(#shell)" d="M106 260Q120 159 190 185Q225 193 224 238Q283 334 159 337Q70 337 61 235L98 257Q67 201 106 260Z"/>
      <path fill="#ffac27" d="M211 231l46 14-45 16Z"/>
      <circle cx="189" cy="222" r="9" fill="#321a30"/><circle cx="191" cy="219" r="3" fill="white" stroke="none"/>
      <path d="M118 281Q190 239 174 288Q159 328 118 281" fill="#ffdb9c"/>
      <ellipse cx="176" cy="246" rx="14" ry="7" stroke="none" fill="#ff977f"/></g>
    </g>
    <ellipse cx="423" cy="402" rx="193" ry="23" fill="#562139" opacity=".6"/>
    <path d="M512 367L720 319" stroke="#241934" stroke-width="33" stroke-linecap="round"/>
    <path d="M597 342L718 314" stroke="#78678a" stroke-width="10" stroke-linecap="round"/>
    <path d="M244 360Q250 420 400 415Q550 420 556 360" fill="url(#iron)"/>
    <ellipse cx="400" cy="360" rx="156" ry="36" stroke="#d4abaf" stroke-width="6" fill="#241934"/>
    <ellipse cx="400" cy="360" rx="90" ry="19" stroke="#ffca55" stroke-dasharray="10 8" stroke-width="4" fill="#fa863229"/>
    <g data-splat="" visibility="hidden">
      <path d="M239 360H199M561 360H601M267 322L232 298M533 322L568 298" stroke="#fff395" stroke-width="9" stroke-linecap="round"/>
      <path d="M307 357Q301 335 373 342Q418 320 451 344Q513 346 481 366Q462 388 394 376Q342 392 307 357" fill="#fff9cd"/>
      <ellipse cx="400" cy="351" rx="38" ry="21" fill="#ff9c14"/><ellipse cx="389" cy="344" rx="12" ry="5" fill="#fff88b"/>
      <g data-spray="">${rep(10,i=>`<circle cx="${290+i*25}" cy="${312-i*53%88}" r="${4+i%5}" fill="#fff7bf"/>`)}</g>
    </g>
    <g data-shell="" transform="translate(400 64)">
      <path d="M0-49C-40-49-69 45 0 45S40-49 0-49" fill="url(#shell)" stroke="#612443" stroke-width="5"/>
      <g fill="#412345"><circle cx="-15" r="5"/><circle cx="15" r="5"/><ellipse cy="15" rx="6" ry="8"/></g>
      <path d="M-25 12h7m36 0h7" stroke="#ff977c" stroke-width="6" stroke-linecap="round"/>
    </g>
  </svg>`
  games[49]={
    init(g){g.limit=38.5;eggRound(g,1)},
    act(g,p,a,v){
      const s=g.s,age=v-s.round*10000
      if(a!=='egg'||s.show||s.taps[p]!==null||age<0||age>s.impact+500||Math.abs(age-eggAge(g))>240)return
      s.taps[p]=age-s.impact
    },
    bot(g,p){
      const s=g.s
      if(!s.show&&s.taps[p]===null&&eggAge(g)>=s.impact+150)s.taps[p]=rand(351)-175
    },
    tick(g){
      const s=g.s
      if(!s.show&&eggAge(g)>=s.impact+750){
        s.show=true
        if(s.round>1)s.taps.forEach((v,i)=>g.scores[i]+=eggPoints(v))
      }
      if(eggAge(g)>=5500){
        if(s.round===7)g.done=true
        else eggRound(g,s.round+1)
      }
    },
    publicState(g,p){
      const s=g.s
      return {...s,taps:s.taps.map((v,i)=>s.show||i===p?v:null)}
    },
    view(g,p){
      const s=g.s,ms=s.taps[p],answered=p>=0&&ms!==null,closed=eggAge(g)>s.impact+500
      const best=Math.max(...s.taps.map(eggPoints))
      const marker=p<0&&s.show&&best?s.taps.find(v=>eggPoints(v)===best):ms
      const rank=people(g,i=>i).sort((a,b)=>s.show?eggPoints(s.taps[b])-eggPoints(s.taps[a]):g.scores[b]-g.scores[a])
      return `<section class="egg-game"><div class="egg-play">
        <div class="egg-info"><b>HUEVO ${s.round} / 7</b><span>${s.show?'Resultados':answered?'Toque registrado':s.round===1?'Ensayo sin puntos':'Pulsa al tocar la sartén'}</span></div>
        ${eggScene}
        ${p<0?'':`<button data-a="egg" ${answered||closed?'disabled':''}>${answered?eggLabel(ms)+' · '+(ms===0?'¡Clavado!':ms<0?'Antes':'Después'):closed?'Sin toque':eggAge(g)<s.impact-s.fall?'Al tocar la sartén':'¡PULSA!'}</button>`}
        <div class="egg-scale"><i style="left:${cap(50+(marker||0)/10,0,100)}%;opacity:${marker!=null?1:0}"></i></div>
        <div class="egg-label"><span>Antes</span><b>0 ms</b><span>Después</span></div></div>
        <aside><div class="egg-info"><b>${s.round===1?'Ensayo · 0 puntos':s.show?'Esta caída':'Clasificación'}</b><span>Total</span></div>
        ${rank.map(i=>`<div class="egg-row ${s.show&&best&&eggPoints(s.taps[i])===best?'top-egg':''}"><strong>${i===p?'Tú':g.names[i]}</strong><span>${s.show?eggLabel(s.taps[i]):''}</span><b>${g.scores[i]}</b></div>`).join('')}</aside></section>`
    }
  }

  // Gran Premio. Cada sector mantiene la distancia de carrera original.
  // Los mismos Bézier definen el asfalto y una tabla de distancia recorrida.
  const half=390+126*Math.PI,lap=half*2;
  const gpTurns={
    dock:[[607,80],[697,80,694,151,729,201],[783,278,761,370,581,370]],
    pass:[[555,80],[720,80,767,122,735,196],[708,258,644,224,644,296],[644,339,621,370,542,370]],
    esse:[[525,80],[626,80,600,175,691,199],[801,228,776,370,610,370]],
    cliff:[[647,80],[756,80,786,185,703,245],[634,295,649,370,543,370]],
    bay:[[603,80],[680,80,755,91,755,166],[755,218,719,221,719,274],[719,333,676,370,610,370]],
    quay:[[543,80],[666,80,748,123,748,221],[748,315,727,370,630,370]]
  };
  function gpSector(turn,start){
    const [[end],...curves]=turn,points=[[start,80,0],[end,80,end-start]];
    let total=end-start;
    for(const [a,b,c,d,e,f] of curves){
      const [x,y]=points.at(-1);
      for(let i=1;i<=128;i++){
        const t=i/128,u=1-t,[px,py]=points.at(-1);
        const X=u**3*x+3*u*u*t*a+3*u*t*t*c+t**3*e;
        const Y=u**3*y+3*u*u*t*b+3*u*t*t*d+t**3*f;
        total+=Math.hypot(X-px,Y-py);
        points.push([X,Y,total]);
      }
    }
    function position(z){
      const target=z*total/half;
      let l=0,h=points.length-1;
      while(h-l>1){
        const m=(h+l)>>1;
        if(points[m][2]<target)l=m;else h=m;
      }
      const [x,y,d]=points[l],[X,Y,D]=points[h],k=(target-d)/(D-d);
      return [x+k*(X-x),y+k*(Y-y),Math.atan2(Y-y,X-x)];
    }
    // Las horquillas exigen soltar antes. Las marcas y la simulación comparten la distancia.
    const [label,delta,brake]=turn===gpTurns.dock?['Espigón',4,64]:
      turn===gpTurns.pass?['Chicana',-7,91]:turn===gpTurns.cliff?['Horquilla',-9,94]:
      turn===gpTurns.bay?['Doble giro',-4,82]:turn===gpTurns.quay?['Curva abierta',7,60]:['Enlace en S',0,73];
    return {start,entry:(end-start)*half/total,position,label,delta,brake};
  }
  function gpCourse(name,right,left,ground,accent){
    const turns=[right,left],sectors=turns.map((turn,i)=>gpSector(turn,840-turns[1-i].at(-1)[4]));
    const path='M'+sectors[0].start+' 80'+turns.map((turn,i)=>turn.map((coords,j)=>
      (j?'C':'L')+coords.map((v,k)=>i?(k%2?450:840)-v:v).join(' ')).join('')).join('')+'Z';
    return {name,path,sectors,ground,accent};
  }
  const gpCourses=[
    gpCourse('Costa Coral',gpTurns.esse,gpTurns.esse,'#ffcb73','#7dce66'),
    gpCourse('Cañón Rojo',gpTurns.cliff,gpTurns.quay,'#d66840','#ffaf55'),
    gpCourse('Pinar Norte',gpTurns.bay,gpTurns.cliff,'#237569','#93cd65'),
    gpCourse('Puerto Índigo',gpTurns.dock,gpTurns.esse,'#567692','#399ab4'),
    gpCourse('Paso de Nieve',gpTurns.pass,gpTurns.bay,'#d7f4ff','#90b5d8')
  ];
  const gpCourseOf=s=>gpCourses[s.course??0];
  const gpSectorAt=(s,d)=>gpCourseOf(s).sectors[d%lap>=half?1:0];
  function track(s,d,offset){
    const [x,y,a]=gpSectorAt(s,d).position(d%half),m=d%lap>=half?-1:1;
    return [420+m*(x-420+Math.sin(a)*offset),225+m*(y-225-Math.cos(a)*offset),a*180/Math.PI+(m<0?180:0)];
  }
  const lane=(d,c,w,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const parasol=(x,y,c)=>put(x,y,circle(3,5,21,'#12324b38')+circle(0,0,20,white)+rep(4,j=>put(0,0,shape('M0 0L-8 -18Q0 -22 8 -18Z',c),j*90))+circle(0,0,4,ink));
  const beach=rep(16,i=>put(i%2?804:38,13+(i>>1)*61,shape('M-16 0q8 6 16 0t16 0','none','#f8fff8aa',3)));
  const warning=(s,d)=>{
    const sector=gpSectorAt(s,d);
    return d%half>=sector.entry-sector.brake;
  };
  const gpLimit=(s,v)=>gpDay(s,v).limit+gpSectorAt(s,v.d).delta;
  const takingGas=(g,v)=>v.gas>g.t;
  const gpCraft=(i,partner=i)=>box(-21,-17,13,34,'#0e1229',4)+box(10,-17,12,34,'#0e1229',4)+
    box(-27,-14,54,28,C[i],9)+box(-26,-13,7,26,C[partner],3)+box(-28,-15,4,30,ink,2)+
    shape('M7 -12Q19 -12 17 0Q19 12 7 12Z',ink)+shape('M9 -10L14 -7V3Z','#92e8ff')+
    box(-19,-11,24,22,white,8)+txt(-7,7,i+1,19,ink,950)+box(21,-10,5,6,white,2)+box(21,4,5,6,white,2);
  // Las estelas siguen el trazado incluso al pasar por meta.
  function gpWake(s,v,row,t,i){
    if(v.v<88||v.finished)return '';
    const boost=v.boost>t,pass=v.pass>t;
    const strength=cap((v.v-88)/96,0,1),length=42+strength*96;
    const color=pass?'#ffda54':boost?'#5affe6':v.draft?'#fff5b4':C[i];
    const point=(d,offset)=>{
      const [x,y]=track(s,v.d+lap-d,row+offset);
      return Math.round(x)+' '+Math.round(y);
    };
    const ribbon='M'+point(16,-12)+rep(6,j=>'L'+point(16+length*(j+1)/6,-10+j*2))+
      rep(6,j=>'L'+point(16+length*(5-j)/6,2+j*2))+'Z';
    return shape(ribbon,color+(boost||pass?'69':'32'))+
      rep(boost?6:2,j=>{
        const age=(t*2.7+j*.37+i*.21)%1,d=24+age*length,offset=(j%2?1:-1)*(12+(j>>1)*3);
        return lane('M'+point(d,offset)+'L'+point(d+8+strength*17,offset),j<2?'#ffffffba':color,2.5*(1-age)+.5);
      });
  }
  const gpBoat=(x,y,a)=>put(x,y,shape('M-16 -5L-40 -10L-27 0L-40 10L-16 5Z','#fff9')+
    shape('M-17 -7Q9 -12 22 0Q9 12 -17 7Z',white,'#197ba3',1.8)+box(-12,-5,18,10,'#ed7749',3)+box(1,-5,5,10,ink,2),a);
  const gpWeather=[
    {name:'SOL',limit:88,top:123,sky:'#19ddce',sea:'#0577b6'},
    {name:'LLUVIA',limit:72,top:117,sky:'#718cc5',sea:'#123564'},
    {name:'BRISA',limit:94,top:143,sky:'#ffb383',sea:'#8050ad'}
  ];
  const gpLap=v=>Math.min(2,Math.floor(v.d/lap));
  const gpDay=(s,v)=>gpWeather[s.days[gpLap(v)]];
  const gpRank=(a,b)=>b.d-a.d||a.finished-b.finished;
  function newCar(){return {d:0,v:42,gas:-1,slip:0,red:0,boost:0,finished:0,charge:true,shield:0,grip:0}}
  function gpUse(s,v,t,a){
    if(!v.charge||v.finished)return;
    if(a==='nitro'&&!warning(s,v.d)){
      v.boost=t+1.65;v.v=184;v.nitro=true;
    }else if(a==='grip'&&(warning(s,v.d)||v.slip>t)){
      v.slip=0;v.red=0;v.shield=t+3.4;
    }else return;
    v.charge=false;
  }
  // Una posición fija por dorsal. La TV conserva las indicaciones de los rezagados.
  const pitNumber=i=>'<b class="fi-number" style="background:'+C[i]+'">'+(i+1)+'</b>';
  const pitName=(g,i)=>pitNumber(i)+'<strong>'+g.names[i]+'</strong>';
  function raceStrip(g,p){
    const s=g.s;
    return '<div class="fi-pit gp-pit">'+all(g,i=>{
      if(p>=0&&i!==p)return '';
      const v=s.racers[i],sector=gpSectorAt(s,v.d),limit=gpLimit(s,v);
      const left=sector.entry-sector.brake-v.d%half,guard=v.shield>g.t;
      const done=v.finished||s.photo,slip=v.slip>g.t;
      const danger=left<=0&&!guard&&v.v>limit;
      const cue=done?(v.finished?'Meta':'Fin'):slip?'Derrape':guard?'Agarre':
        left>0?(p<0?'↘ ':'Frena en ')+Math.ceil(left/5)*5+' m':danger||v.v>=limit-10?'Suelta':'Toques';
      const color=done?white:slip||danger?'#ff9572':guard?mint:left>0?'#84ddff':'#ffdf67';
      // La barra avanza hasta las marcas amarillas. Después señala la zona de velocidad.
      const approaching=left>0;
      const fraction=approaching?1-left/(sector.entry-sector.brake):cap((v.v-limit+36)/48,0,1);
      const meter=done?'':'<i class="gp-guide '+(approaching?'approach':'corner')+'"><u style="left:'+Math.round(fraction*100)+'%"></u></i>';
      const pace=done?g.scores[i]+' pts':Math.round(v.v)+' <small>/ '+limit+'</small>';
      return '<div class="fi-pit-cell" style="--cue:'+color+'"><div>'+pitName(g,i)+
        '<em>'+(s.training?'':(v.place||1)+'º')+'</em></div><span>'+cue+'</span><b>'+pace+'</b>'+meter+'</div>';
    })+'</div>';
  }
  games[31]={
    init(g){
      const days=[0,1,2],first=days.splice(rand(3),1)[0];
      if(rand(2))days.reverse();
      g.limit=83;g.s={course:rand(gpCourses.length),racers:people(g,newCar),training:true,days:[first,...days]};
    },
    act(g,p,a){
      const v=g.s.racers[p];
      if(a==='gas'){v.gas=g.t+.18;v.assist=0}
      else gpUse(g.s,v,g.t,a);
    },
    tick(g){
      const s=g.s,t=g.t;
      if(s.training&&t>=8){
        s.training=false;
        s.racers=s.racers.map(v=>({...newCar(),gas:v.gas,assist:v.assist||0}));
      }
      // Todos leen las mismas distancias al calcular el rebufo y la ayuda.
      if(s.photo){if(t-s.photo>=2.6)g.done=true;return}
      const before=s.racers.map(v=>v.d),lead=Math.max(...before);
      s.racers.forEach((v,i)=>{
        if(v.finished)return;
        const z=v.d%half,round=gpLap(v),day=gpDay(s,v),limit=gpLimit(s,v);
        const entry=gpSectorAt(s,v.d).entry,bend=z>=entry,auto=v.assist>t,skill=(i*5+round*3+Math.floor(v.d/half))%11;
        if(auto&&v.charge){
          if(skill<5&&z>133&&z<180)gpUse(s,v,t,'nitro');
          else if(bend&&z>entry+70)gpUse(s,v,t,'grip');
        }
        const gas=auto?!warning(s,v.d)||v.v<limit-12-skill:takingGas(g,v);
        const guard=v.shield>t,boost=v.boost>t;
        // Mantenerse detrás durante 0,55 s conserva el empuje al ponerse en paralelo.
        let gap=100;
        v.tow=-1;
        if(!warning(s,v.d)&&gas&&v.slip<=t){
          for(let j=0;j<before.length;j++){
            const diff=before[j]-before[i];
            if(diff>2&&diff<gap&&before[j]<3*lap){gap=diff;v.tow=j}
          }
        }
        v.draft=v.tow>=0;
        v.follow=v.draft?Math.min(11,(v.follow||0)+1):0;
        if(v.follow===11&&!v.launched){v.launch=t+.85;v.launched=true}
        const surge=v.launch>t&&gas&&!warning(s,v.d);
        if(s.training&&bend&&v.exam==null)v.exam=guard?0:v.v>limit?1:v.v<limit-24?-1:0;
        if(guard)v.v=limit+15;
        else if(v.slip>t)v.v=23;
        else{
          const top=boost?184:day.top+(surge?33:v.draft?20:0);
          // El pedal tiene una zona de respuesta más suave al trazar la curva.
          const step=boost&&!warning(s,v.d)?6:gas?(bend?1.9:4)+(v.draft?2:0):v.v>limit?(v.v>120?-10:-6):bend?-2.4:-4;
          v.v=cap(v.v+step,42,top);
        }
        v.red=bend&&!guard&&v.v>limit?v.red+1:0;
        if(v.red>=11){
          v.red=0;v.slip=t+.8;v.v=23;v.missed=true;v.boost=0;
        }
        if(bend&&v.v>=limit-24&&(v.v<=limit||guard)&&!v.missed)v.grip++;
        const crossingSpeed=v.v;
        v.d+=crossingSpeed*.05;
        if(v.d%half<z){
          if(!v.missed&&v.grip>=36){
            v.clean=(v.clean||0)+1;
            v.boost=t+1.05;v.nitro=false;v.flash=t+.85;v.v=161;
          }
          v.grip=0;v.launched=false;v.follow=0;v.missed=false;v.red=0;v.shield=0;
          if(gpLap(v)>round)v.charge=true;
          else if(!v.charge&&lead-before[i]>155){v.charge=true;v.rescue=t+1.6}
        }
        if(v.d>=3*lap){
          v.finished=Math.round((t-(v.d-3*lap)/crossingSpeed)*1000)/1000;
          v.d=3*lap;v.v=0;v.boost=v.flash=0;
        }
      });
      if(s.training)return;
      const order=s.racers.slice().sort(gpRank);
      s.finish=order[0].finished;
      s.racers.forEach((v,i)=>{
        const place=order.indexOf(v)+1;
        if(v.place>place&&!v.finished&&t>8.6){v.pass=t+.85;v.passes=(v.passes||0)+v.place-place}
        v.place=place;
        g.scores[i]=v.finished?3000+order.length-order.findIndex(w=>w.finished===v.finished):Math.floor(v.d/lap*1000);
      });
      if(s.finish){
        if(!s.photo&&(order.every(v=>v.finished)||t-s.finish>=7))s.photo=t;
      }
    },
    bot(g,p){g.s.racers[p].assist=g.t+.42},
    // Escenografía fija y piezas reutilizables para la maqueta del paseo.
    island:(()=>{
      const grad=(id,a,b)=>'<linearGradient id="gp31'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
      const palm=circle(6,7,23,'#183b5944')+circle(0,0,10,'#794430')+
        rep(7,j=>put(0,0,shape('M0 0Q-12 -14 -2 -29L1 -18L5 -21L4 -14L8 -16Q9 -5 0 0Z',j%2?'#11864e':'#05a76c','#12634d',1.3)+shape('M0 -1Q-7 -14 -2 -28L2 -12Z','#91e462'),j*51))+circle(1,0,4,'#ffb94b');
      const stand=box(-54,-11,110,31,'#64374470',5)+box(-56,-16,112,31,ink,5)+
        rep(2,r=>box(-54,-13+r*13,108,11,'#627899',2)+rep(10,j=>put(j*10.4-47,-8+r*13,
          circle(0,2,5,C[(j*3+r)%8])+circle(0,-1,3.8,['#fcddb6','#be7252','#ffb18e'][(j+r)%3])+shape('M-4 -1a4 4 0 0 1 8 0Z',j%3?ink:white))))+
        box(-57,-18,114,5,white,1)+box(-57,10,114,5,'#ff5656',1)+rep(6,j=>box(-57+19*j,10,10,5,white,0));
      const tower=circle(6,9,24,'#5d414655')+circle(0,0,23,ink)+circle(0,0,20,white)+circle(0,0,16,'#ea4349')+
        rep(8,j=>put(0,0,box(-2,-20,4,5,'#a8413e',1),j*45))+circle(0,0,11,ink)+circle(0,0,8,'#ffc347')+circle(-2,-2,4,white);
      const use=(id,x,y,r=0,z=1)=>put(x,y,'<use href="#gp31'+id+'"/>',r,z);
      const pine=circle(5,7,18,'#00253a55')+rep(3,k=>put(0,-k*3,
        shape('M0 -21L18 11L7 9L0 19L-8 9L-18 11Z',['#113e43','#12654d','#279963'][k])+
        shape('M0 -21L0 7L-18 11Z','#bfff9555'),k*42,1-k*.19));
      const rock=shape('M-25 0L-11 -17L16 -16L29 3L12 24H-14Z','#883635')+
        shape('M-25 0L-11 -17L16 -16L23 -1L8 13H-13Z','#ffbc65')+
        shape('M-21 0L-10 -12L12 -13L19 -2L8 13H-13Z','#ec7740');
      const cactus=box(-6,-19,12,40,'#115640',6)+box(-5,-19,8,36,'#6ada7c',4)+
        lane('M0 5Q-16 5 -16 -4V-10M0 -1Q14 -1 14 -11V-15','#218853',8)+circle(0,-18,5,'#ff4960');
      const tent=shape('M-25 16L-7 -16H11L30 16Z','#462e41aa')+
        shape('M-25 12L-7 -19H11L26 12Z','#ff962b',ink,2)+shape('M-25 12L-7 -19L7 12Z','#ffdc6b')+
        shape('M-19 12L-7 -9L1 12Z',ink)+lane('M-6 -15L8 -15','#fff4ba',3);
      const crate=box(-20,-14,44,32,'#13284166',3)+box(-22,-17,44,32,'#de7239',3)+
        rep(5,k=>box(-19+8*k,-14,5,26,'#ffb960',1));
      const fir=pine+shape('M-16 7L0 -23L16 7L6 3L0 10L-7 3Z','#edffff')+circle(0,-17,4,white);
      const beacon=box(-10,-29,20,53,'#284468',3)+rep(3,k=>box(-9,-27+k*18,18,8,'#fff6b8',1))+
        circle(0,-32,14,'#ffad5288')+circle(0,-32,7,'#ffffca');
      const defs='<defs>'+grad('Road','#43526c','#222e47')+grad('Dial','#24425c','#091b30')+
        '<g id="gp31Palm">'+palm+'</g><g id="gp31Stand">'+stand+'</g><g id="gp31Tower">'+tower+'</g>'+
        '<g id="gp31Pine">'+pine+'</g><g id="gp31Rock">'+rock+'</g>'+
        '<pattern id="gp31Flag" width="18" height="18" patternUnits="userSpaceOnUse">'+box(0,0,18,18,ink,0)+box(0,0,9,9,white,0)+box(9,9,9,9,white,0)+'</pattern></defs>';
      return gpCourses.map(({path,sectors,ground,accent},course)=>{
        const id='gp31Route'+course,road=(color,width,dash='')=>
          '<use href="#'+id+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+(dash||'none')+'"/>';
        const scenery=['Palm','Rock','Pine','Cargo','Fir'][course];
        const local=course<3?'':'<g id="gp31'+scenery+'">'+(course===3?crate:fir)+'</g>';
        return defs+'<defs>'+local+'<path id="'+id+'" d="'+path+'"/></defs>'+
          shape(path,accent)+road('#fff9',164)+road(ground,155)+
          rep(2,j=>put(420,225,rep(9,k=>use(scenery,-402+(k*41)%80,-203+(k*43)%400,k*37,.65+k%3*.25))+
            rep(4,k=>use(scenery,-229+k*17,-40+(k*47)%92,k*47,.85))+
            use('Stand',-41,-218)+use('Stand',79,-218),180*j))+
          (course===0?parasol(237,246,'#ff4949')+parasol(603,204,'#178bff')+use('Tower',222,191)+use('Tower',618,259):
            course===3?put(230,220,beacon,-15)+put(610,230,beacon,15):
            course===4?use('Fir',244,240,30,1.4)+use('Fir',598,212,90,1.4):
            course===1?put(239,238,cactus)+put(610,191,cactus,-15):put(231,251,tent)+put(609,189,tent))+
          road('#69334166',137)+road('#17324c',126)+road(white,120)+road('#fc4945',119,'19 17')+
          road('#16263e',104)+road('url(#gp31Road)',99)+road('#ffffff35',89)+road('url(#gp31Road)',86)+
          road('#131d333d',56)+road('#ffffff67',3,'17 16')+
          rep(2,j=>rep(3,k=>{
            const [x,y,a]=track({course},half*j+sectors[j].entry-sectors[j].brake+k*21,0);
            return put(x,y,shape('M-7 -41L3 -30V30L-7 41','none','#ffda4b',8),a);
          }))+
          box(sectors[0].start-9,30,18,100,'url(#gp31Flag)',0);
      });
    })(),
    view(g,p){
      const s=g.s,t=g.t,order=people(g,i=>i).sort((a,b)=>gpRank(s.racers[a],s.racers[b]));
      const focus=p<0?order[0]:p,active=s.racers[focus],speed=Math.round(active.v);
      const place=1+s.racers.filter(v=>gpRank(v,active)<0).length;
      const day=gpDay(s,active),limit=gpLimit(s,active),guard=active.shield>t;
      const warn=warning(s,active.d),hot=warn&&active.v>limit&&!guard;
      const bend=active.d%half>=gpSectorAt(s,active.d).entry,drift=active.slip>t,clean=active.flash>t;
      const tide=3*Math.sin(t*2),teal='#5affe6',gold='#ffda54';
      const course=s.course??0,route=gpCourseOf(s),asphalt=route.path;
      let art=course?rep(16,k=>circle((k*137)%840,(k*83)%450,36+k%4*11,'#ffffff0d')):put(tide*2,tide,beach)+
        gpBoat(56+20*Math.sin(t*.5),36+tide,-23)+gpBoat(788+16*Math.sin(t*.7),417-tide,154);
      art+=games[31].island[course];
      if(!course)art+=rep(2,j=>put(j?618:222,j?259:191,shape('M0 0L51 -12Q54 0 51 12Z','#fff2ab55')+circle(0,0,6,'#fffada'),t*105+j*180));
      else art+=rep(10,k=>put(k%2?801:39,(k*57+t*17)%450,shape('M-6 0Q0 -7 6 0Q0 6 -6 0Z',course===4?white:course===3?'#7bfff5aa':course===1?'#ffe9a877':'#dafa77aa'),k*29+t*85));
      if(day.name==='LLUVIA'){
        art+=box(0,0,840,450,'#17307430',0)+lane(asphalt,'#80cfff33',78,'52 15 18 42')+
          rep(55,k=>put((k*137+840-t*120%840)%840,(k*73+t*290)%450,lane('M0 0l-7 16','#b8ecff99',2)));
      }else if(day.name==='BRISA'){
        art+=box(0,0,840,450,'#ff76221a',0)+rep(2,j=>put(420,225,rep(7,k=>
          put(-176+(k*53+t*150)%318,-161+k*11,lane('M0 0h36q10 0 7 -6','#fff7',2))),j*180));
      }
      const passing=active.pass>t,boosting=active.boost>t;
      const sector=gpSectorAt(s,active.d),surge=active.launch>t&&!warn&&takingGas(g,active);
      const next=order[order.indexOf(focus)-1],gap=next==null?0:s.racers[next].d-active.d;
      const rival=gap>0?' · #'+(next+1)+' a '+Math.ceil(gap)+' m':'';
      const brief=sector.label+' · '+(limit-24)+'–'+limit;
      const coach=s.training&&active.exam!=null?(active.exam===0?'✓ Entrada limpia':active.exam<0?'Más gas':'Suelta antes') :
        active.draft&&!warn&&!active.launched?'Tras #'+(active.tow+1)+' · '+Math.min(100,Math.floor(active.follow*100/11))+' %':brief;
      const status=drift?'DERRAPE':guard?'AGARRE':hot?'SUELTA':warn?(active.v<limit-10?'TOQUES':'SUELTA'):
        active.pass>t?'¡ADELANTAS!':surge?'¡IMPULSO!':active.rescue>t?'¡RECARGA!':clean&&!active.nitro?'¡LIMPIA!':boosting?active.nitro?'NITRO':'TURBO':active.draft?'REBUFO':'ACELERA';
      const tint=drift||hot?'#ff8864':passing&&!warn?gold:guard||clean||boosting||active.draft?teal:warn?gold:mint;
      const rowFor=i=>(i-(g.names.length-1)/2)*Math.min(31,76/(g.names.length-1));
      art+=all(g,i=>gpWake(s,s.racers[i],rowFor(i),t,i));
      art+=box(263,169,314,123,'#1b243d55',32)+box(263,163,314,123,white,32)+box(267,167,306,115,'url(#gp31Dial)',29);
      if(active.finished||s.photo){
        const second=s.racers[order[1]],gap=second?.finished?Math.round((second.finished-s.finish)*1000):null;
        art+=txt(420,195,'META  ·  #'+(order[0]+1)+'  ·  '+(s.finish-8).toFixed(2).replace('.',',')+' s',24,gold)+
          txt(420,234,gap===null?(s.photo?'¡Victoria!':'Quedan '+Math.max(0,Math.ceil(7+s.finish-t))+' s'):gap?'+'+(gap/1000).toFixed(3).replace('.',',')+' s':'¡EMPATE!',30)+
          txt(420,267,'Puesto '+place+'º  ·  '+(active.passes||0)+' adelantamientos',18,teal);
        art+=rep(34,k=>put(150+(k*89)%540,42+((t-s.finish)*107+k*23)%366,box(-3,-6,6,12,C[k%8],1),t*270+k*17));
      }else{
        if(passing||boosting){
          const color=passing?gold:teal;
          const left=passing?(active.pass-t)/.85:(active.boost-t)/(active.nitro?1.65:1.05);
          art+=shape('M295 165H545Q575 165 575 195V254Q575 284 545 284H295Q265 284 265 254V195Q265 165 295 165Z','none',color,5)+
            rep(2,j=>put(j?584:256,225,rep(3,k=>put((k*13+(t*85)%13),0,
              shape('M0 -19L11 0L0 19','none',color,6))),j?0:180))+
            box(300,278,240*cap(left,0,1),5,color,2);
        }
        art+=pin(292,191,focus,19)+txt(430,198,s.training?'ENSAYO  ·  '+Math.ceil(8-t):day.name+'  ·  '+(gpLap(active)+1)+'/3',24)+
          txt(545,199,s.training?'':place+'º',23,gold)+box(271,216,185,40,tint,10)+txt(363,245,status,status.length>9?22:27,ink,950)+
          txt(513,247,speed,40,hot?'#ff9572':white,950)+
          rep(23,j=>box(282+j*12,264,10,10,active.v>8*j?(8*j>=limit?'#ff785f':8*j>=limit-24?teal:mint):'#425971',2))+
          box(282+limit*1.5,261,3,16,white,1);
        art+=sign(420,144,coach,264,ink,gold,32,19);
        if(bend)art+=box(279,207,282,5,ink,2)+box(279,207,282*(active.red?active.red/11:Math.min(1,active.grip/36)),active.red?6:5,active.red?C[0]:teal,2);
      }
      art+=order.slice().sort((a,b)=>Number(a===p)-Number(b===p)).map(i=>{
        const v=s.racers[i],slide=v.slip>t,boost=v.boost>t,flash=v.flash>t;
        const row=rowFor(i);
        const [x,y,a]=track(s,v.d,row+(slide?5:0));
        const scale=g.names.length>4?.67:g.names.length===4?.82:.97;
        const flame=boost?teal:v.draft?gold:'#ffaa4b',tail=(boost||v.draft?55:26)+5*Math.sin(t*32+i);
        const exhaust=v.v>100?rep(2,k=>put(-25,k?8:-8,shape('M0 -5L-'+tail+' 0L0 5Z',flame)+shape('M0 -3L-21 0L0 3Z',white))):'';
        const ring=v.shield>t?shape('M-34 0A34 22 0 1 0 34 0A34 22 0 1 0 -34 0','#75ffff55',teal,4):
          v.pass>t?lane('M-39 -13L-31 0L-39 13M-51 -13L-43 0L-51 13',gold,5):'';
        const smoke=slide||v.red?lane('M-10 -10H-58M-10 10H-58','#10172d85',5)+rep(slide?7:4,k=>{
          const age=(t*2+k*.29)%1;
          return circle(-22-age*45,(k%2?1:-1)*(8+age*7),(slide?12:6)*age+3,slide?'#ffe9c9ae':'#ffb366a8');
        }):'';
        const stars=flash||v.finished&&t-v.finished<1?rep(7,k=>put(-25-k*7,Math.sin(t*9+k*2)*22,shape('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z',k%2?gold:white),k*13)): '';
        return put(x,y,smoke+exhaust+stars+ring+
          put(0,0,box(-27,-11,58,33,'#06152c88',10)+(i===p?box(-32,-20,64,40,mint,11):'')+
          gpCraft(i)+shape('M-21 -12H17L24 -8H-18Z','#fff8')+box(-27,-11,5,22,hot&&i===focus?'#ff3229':C[i],2)+
          put(-6,0,i===p?circle(0,0,19,ink)+circle(0,0,16,mint)+txt(0,10,i+1,28,ink,950):
            circle(0,0,12,white)+txt(0,8,i+1,22,ink,950),-a-(slide?31:0)),slide?31:0),a,scale);
      }).join('');
      const end=active.finished||s.photo;
      const hint=end?(s.racers[order[1]]?.finished===s.finish?'Empate en cabeza': 'Gana '+g.names[order[0]])+' · '+(s.finish-8).toFixed(3).replace('.',',')+' s.':
        s.finish?'Últimos '+Math.ceil(7+s.finish-t)+' s para cruzar la meta.':
        s.training?active.exam==null?route.name+' · Suelta en amarillo. Entra a '+(limit-24)+'–'+limit+'.':
          (active.exam===0?'✓ Entrada limpia.':active.exam<0?'Da más gas.':'Entraste rápido. Suelta antes.')+' Salida en '+Math.ceil(8-t)+' s.':
        passing&&!warn?'¡Adelantas! Vas '+place+'º · '+active.passes+' en total.':
        active.rescue>t?'¡Carga extra para remontar! Usa nitro en la recta.':
        warn?day.name+' · Mantén entre '+(limit-24)+' y '+limit+' para salir con turbo.':
        surge?'¡Impulso de rebufo!'+rival:active.draft&&!active.launched?'Mantén tras #'+(active.tow+1)+' para ganar impulso.':
        brief+(rival||' · Vas en cabeza');
      const pedal=drift?'Recuperando':guard?'Agarre activo':hot||warn&&active.v>=limit-10?'Suelta · '+limit:warn?'Toques · '+limit:'Mantén gas';
      // El segundo dedo dispara en pointerdown. Al gastar la carga se deshabilita el botón.
      const power=(a,label,enabled)=>'<button data-a="'+a+'" data-v="1" data-hold="1"'+(enabled&&active.charge?'':' disabled')+'>'+label+'</button>';
      const controls=btn('gas',1,'<span class="gp31-pilot" style="background:'+C[focus]+'">'+(focus+1)+'</span>'+pedal,takingGas(g,active),true)+
        power('nitro',boosting&&active.nitro?'<span class="gp31-turbo">Nitro</span>':'Nitro',!warn)+power('grip','Agarre',warn||drift);
      return render(g,p,scene([day.sky,'#d75b3b','#409d75','#273567','#6582ba'][course],[day.sea,'#7f2935','#073447','#085675','#c4f6ff'][course],art),hint,end?'':controls,raceStrip(g,p));
    }
  };
  // Feria. El imán vale doble, o triple en el tramo dorado. Un pulso por puesto.
  const lanterns=['Rojo ●','Azul ◆','Oro ★'],symbols=['●','◆','★'],fairColors=['#ff655b','#58d6ff','#ffd050'];
  const role=(g,p)=>p%2===Math.floor(g.s.round/6)%2;
  function pairStart(g){
    const s=g.s;
    s.target=rand(3);
    s.lanes=[0,1,2];
    for(let i=2;i>0;i--){const j=rand(i+1);[s.lanes[i],s.lanes[j]]=[s.lanes[j],s.lanes[i]]}
    s.gold=2.2+rand(5)*.4;
    s.span=s.round<6?1.4:1;
    s.turn=[3,5,7,9,10,11].includes(s.round);
    s.turned=false;
    s.teams.forEach(t=>Object.assign(t,{magnet:false,hit:0,power:1,moved:-1,from:t.pos,driven:false}));
  }
  const fairStar='M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z';
  const fairDefs='<defs><linearGradient id="fairStrip" x2="0" y2="1"><stop stop-color="#613276"/><stop offset="1" stop-color="#34194f"/></linearGradient>'+
    '<linearGradient id="fairFast"><stop stop-color="#962770"/><stop offset="1" stop-color="#55246c"/></linearGradient>'+
    '<pattern id="fairCheck" width="18" height="18" patternUnits="userSpaceOnUse">'+box(0,0,9,9,'#fff5',0)+box(9,9,9,9,'#fff5',0)+'</pattern>'+
    '<radialGradient id="fairGlow"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#ff78bd" stop-opacity="0"/></radialGradient>'+
    fairColors.map((c,k)=>'<g id="fairLamp'+k+'">'+circle(0,0,36,'url(#fairGlow)')+
      lane('M-9 -18Q0 -37 9 -18M0 17V29','#ffc556',3)+box(-11,-22,22,44,'#ffd989',4)+
      box(-20,-19,40,38,c,14)+box(-16,-16,32,31,'#fff4',11)+
      lane('M-17 -9Q0 -13 17 -9M-17 9Q0 13 17 9','#450e512f',2)+
      (k===0?circle(0,0,10,'#311339'):shape(k===1?'M0 -13L12 0L0 13L-12 0Z':fairStar,'#311339'))+
      box(-11,-16,16,3,'#fff9',2)+shape('M0 21L-4 29H4Z',c)+'</g>').join('')+'</defs>';
  const fairTent=shape('M-65 0Q-16 -23 0 -66Q14 -23 65 0Z','#eb4677')+
    shape('M-32 0Q-8 -26 0 -66Q8 -26 32 0Z','#ffcf89')+lane('M0 -60V-91','#ffc476',3)+
    shape('M1 -91L34 -82L1 -73Z','#83ffe7')+box(-64,-1,128,45,'#602058',0)+
    rep(8,j=>box(-64+j*16,-4,16,18,j%2?'#e3528b':'#ffe699',6));
  function fairNight(t,top){
    const z=top/165;
    return fairDefs+'<g transform="translate(0 '+top+') scale(1 '+z+')">'+
      rep(30,i=>circle(i*113%835,-8-i*137%161,1.7+Math.sin(i+t*2),'#ffdfec'))+
      shape('M0 -23Q134 -100 272 -48T541 -46Q724 -131 840 -56V6H0Z','#522063')+
      shape('M133 -154A25 25 0 1 0 161 -119Q132 -119 133 -154Z','#fff2c2')+
      put(717,-67,lane('M-42 76L0 0L42 76','#fd83c5',9)+
        '<circle r="69" fill="#93298355" stroke="#ff9ccc" stroke-width="5"/>'+
        put(0,0,rep(6,i=>put(0,0,lane('M0 -68V68','#ff9ccc',2)+circle(0,-54,3,white)+circle(0,54,3,white),i*30)),t*20)+
        rep(12,i=>{
          const a=i*Math.PI/6+t*.35,x=69*Math.cos(a),y=69*Math.sin(a);
          return put(x,y,box(-10,-5,20,16,C[i%3],6)+box(-7,-3,14,6,ink,2)+circle(0,-5,3,white));
        })+circle(0,0,17,'#fc4e95')+shape(fairStar,'#ffe35e'))+
      put(22,-6,fairTent,0,.7)+put(108,-13,fairTent,0,1.18)+put(201,-11,fairTent,0,.83)+put(819,-8,fairTent,0,.77)+
      lane('M0 -163Q210 -65 420 -163Q630 -65 840 -163','#efa2dc',2)+
      rep(21,i=>put(i*42,-158+1.96*(i%10)*(10-i%10),circle(0,0,13,'url(#fairGlow)')+circle(0,0,5,C[(i+Math.floor(t*2))%3])))+'</g>';
  }
  const fairKart=(i,j)=>box(-34,-13,70,31,'#170c29a6',15)+box(-33,-17,65,32,'#250d44',14)+
    box(-30,-16,59,28,C[i],13)+box(-32,-13,22,22,C[j],9)+
    lane('M-20 -13H14Q24 -13 26 -6','#fff9',3)+box(-19,-11,35,20,'#301849',9)+
    shape('M9 -10Q24 0 9 10L6 0Z','#8bdcfc')+circle(-10,-2,8,C[j])+circle(-10,-2,5,C[i])+
    box(-31,-22,5,16,'#ffe8aa',2)+circle(-29,-22,4,'#fffac5')+box(25,-8,5,12,white,2);
  function fairTrack(g,i,height,dt){
    const s=g.s,t=s.teams[i],h=(height-10)/3,driver=i*2+Math.floor(s.round/6),mate=driver^1;
    const k=cap((g.t-t.moved)/.22,0,1),y=3+h*(.5+t.pos+(t.from-t.pos)*(1-k)**2);
    const dx=776-Math.min(1,dt/5.6)*487,zoom=Math.min(h/50,1.3);
    const result=cap((dt-5.6)/1.4,0,1),shine=t.power===3?'#ffe872':'#8efaff';
    let a=box(10,0,820,height-4,'#200f3d',15)+box(15,3,121,height-10,'url(#fairStrip)',13)+
      rep(2,j=>{
        const cy=(height-4)/2+(j?1:-1)*Math.min(38,height*.23);
        return pin(39,cy,j?mate:driver,Math.min(18,height*.17))+
          txt(94,cy+6,j?'Imán':'Piloto',19,j?'#ffe285':'#91f7ff');
      })+
      rep(3,j=>{
        const chosen=j===t.pos,cy=3+(j+.5)*h;
        return box(141,cy-h/2+1,683,h-2,chosen?s.show?t.hit?'#117665':'#9a2c46':'url(#fairFast)':'#372554',6)+
          lane('M148 '+cy+'H816','#ffffff24',3,'17 16')+
          (chosen?lane('M147 '+(cy-h/2+2)+'H818M147 '+(cy+h/2-2)+'H818','#ff99cb',2):'')+
          put(793,cy,shape('M-8 -8L0 0L-8 8M2 -8L10 0L2 8','none',chosen?white:'#795091',4),180,Math.min(1,h/28));
      })+box(269,4,18,height-12,'url(#fairCheck)',0)+
      put(211,y+(s.show&&!t.hit?Math.sin(result*30)*6*(1-result):0),
        shape('M-31 -8L-49 -5L-40 -1L-51 5L-31 7Z',t.magnet?shine:'#ff9671')+
        fairKart(driver,mate)+(t.magnet?lane('M49 -11H40A11 11 0 1 0 40 11H49',shine,7)+
          rep(2,j=>lane('M'+(54+6*j)+' -12q8 12 0 24',shine,2)):''),
        (t.pos-t.from)*13*(1-k)+(s.show&&!t.hit?-12:0),zoom);
    a+=rep(3,j=>{
      const lamp=s.lanes[j],correct=s.show&&lamp===s.target;
      const turn=s.turned?((j+2)%3-j)*cap(1-(dt-2.6)/.45,0,1):0;
      const cy=3+(j+turn+.5)*h;
      return (correct?circle(dx,cy,17*zoom+8,'#ceff5377'):'')+
        put(dx,cy,'<use href="#fairLamp'+lamp+'"/>',Math.sin(4*g.t+j)*7,Math.min(h/54,1.45));
    });
    if(s.show){
      a+=put(dx,y,rep(12,j=>put(0,0,t.hit?box(-3,19+result*78,6,12,C[j%5],2):
        lane('M-5 36L5 46M-5 46L5 36','#ff9785',4),j*30+result*95)),0,1-result*.5)+
        sign(533,height/2-3,t.hit?(t.hit===3?'¡Perfecto!  +3':'¡Acierto!  +'+t.hit):'Fallo  ×',250,t.hit?mint:'#ff9d8c',ink,55,31);
    }else if(t.magnet)a+=sign(346,y,'×'+t.power,56,shine,ink,Math.min(38,h-1),23);
    return a;
  }
  const laneNames=['Arriba','Centro','Abajo'];
  function fairStrip(g,p){
    const s=g.s;
    return '<div class="fi-pit fair-pit">'+s.teams.map((team,i)=>{
      if(p>=0&&i!==(p>>1))return '';
      const pilot=i*2+Math.floor(s.round/6),mate=pilot^1;
      const chosen=symbols[s.lanes[team.pos]]+' '+laneNames[team.pos];
      let call=chosen;
      // La instrucción de voz se calcula solo en la pantalla privada del copiloto.
      if(p===mate&&!s.show&&s.target!=null){
        const lane=s.lanes.indexOf(s.target);
        call=s.turn&&!s.turned&&stamp(g,7)>=1.15?'Luego '+laneNames[(lane+1)%3]:
          lane===team.pos?'✓ '+chosen:'Di «'+laneNames[lane]+'»';
      }
      return '<div class="fi-pit-cell">'+pitName(g,pilot)+'<span>'+call+'</span>'+
        pitName(g,mate)+'<em>'+(team.magnet?'Imán ×'+team.power:'Imán')+'</em><b>'+g.scores[pilot]+' pts</b></div>';
    }).join('')+'</div>';
  }
  games[32]={
    init(g){g.limit=84;g.s={round:0,show:false,teams:arr(Math.ceil(g.names.length/2),()=>({pos:1}))};pairStart(g)},
    act(g,p,a,v){
      const s=g.s,t=s.teams[Math.floor(p/2)],dt=stamp(g,7);
      if(s.show||dt>=5.6)return;
      if(role(g,p)&&a==='lane'&&v>=0&&v<3&&v!==t.pos){
        t.from=t.pos;t.moved=g.t;t.pos=v;
      }
      if(!role(g,p)&&a==='magnet'&&!t.magnet){
        t.magnet=true;t.power=dt>=s.gold&&dt<=s.gold+s.span?3:2;
      }
    },
    tick(g){
      const s=g.s;
      phases(g,7,5.6,12,()=>pairStart(g),()=>{
        s.teams.forEach((t,j)=>{
          t.hit=s.lanes[t.pos]===s.target?t.power:0;
          for(let k=2*j;k<Math.min(2*j+2,g.names.length);k++)g.scores[k]+=t.hit;
        });
      });
      if(s.turn&&!s.turned&&stamp(g,7)>=2.6){
        s.turned=true;s.lanes.unshift(s.lanes.pop());
      }
    },
    publicState(g,p){return g.s.show||p>=0&&(!role(g,p)||isBot(g,p^1))?g.s:{...g.s,target:null}},
    bot(g,p){
      const dt=stamp(g,7),s=g.s,t=s.teams[p>>1];
      if(role(g,p)){
        if(dt>3.45&&!t.driven){
          games[32].act(g,p,'lane',Math.random()<.14?rand(3):s.lanes.indexOf(s.target));
          t.driven=true;
        }
      }else if(!t.magnet&&dt>=s.gold-.6&&(dt>=s.gold||Math.random()<.4))games[32].act(g,p,'magnet',1);
    },
    view(g,p){
      const s=g.s,dt=stamp(g,7),focus=p>=0,top=focus?159:s.teams.length===2?128:76;
      const pilot=focus&&role(g,p),t=s.teams[p>>1],height=(425-top)/(focus?1:s.teams.length);
      const ready=dt>=s.gold&&dt<=s.gold+s.span,warning=s.turn&&dt>=1.15&&dt<3.25;
      const clue=lanterns[s.target],bot=focus&&isBot(g,p^1);
      const crossing=s.turned?'¡Cambio!':'¡Cruce en breve!';
      const status=s.show?'Era '+clue:!focus?crossing:pilot?bot?'Busca '+clue:'Elige carril':'Di «'+clue+'»';
      // El resultado del sexto puesto sirve de parada. El séptimo conserva sus 5,6 s.
      if(s.round===5&&s.show){
        const driver=focus&&!pilot;
        const task=driver?'ELIGE CARRIL':'DI EL COLOR';
        const note=driver?'Ahora pilotas. Escucha a '+g.names[p^1]+'.':'Ahora eres copiloto. Avisa a '+g.names[p^1]+' y activa el imán.';
        const pause=fairNight(42,76)+box(90,36,660,378,'#211039',34)+
          txt(420,94,focus?'AHORA · '+(driver?'PILOTO':'COPILOTO'):'CAMBIO DE ROLES',36,'#ffe285')+
          (focus?txt(420,232,task,56,driver?'#91f7ff':'#ffe285')+
            txt(420,310,'Último puesto · +'+t.hit,28):
            s.teams.map((team,i)=>put(420,146+i*65,pin(-210,0,2*i+1)+txt(-112,9,'Piloto',27,'#91f7ff')+
              pin(25,0,2*i)+txt(111,9,'Imán',27,'#ffe285')+txt(225,9,'+'+team.hit,27))).join(''))+
          box(156,384,528*cap((7-dt)/1.4,0,1),8,'#ffe285');
        return render(g,p,scene('#130c3f','#fc407c',pause),focus?'<b class="fair-handover">'+task+'</b>'+note:'Intercambiad tareas. El imán vale triple en dorado.');
      }
      const roleName=pilot?'PILOTO':'COPILOTO';
      const switching=s.round===6&&dt<1.6;
      const header='VUELTA '+(1+Math.floor(s.round/6))+' / 2   ·   '+(s.round%6+1)+' de 6';
      const label=switching?'¡Cambio de roles!':warning&&!s.show?crossing:(s.round+1)+' / 12';
      let a=fairNight(g.t,top)+(focus?
        sign(291,33,roleName,222,pilot?'#91f7ff':'#ffe285','#28123b',48,30)+
        sign(535,33,label,254,'#211039',warning||switching?'#ffce61':white,48,25):
        sign(420,37,switching?label:s.show||warning?status:header,348,'#211039','#ffe69a',46,25));
      if(focus)a+=box(217,64,406,76,'#ffb977',25)+box(221,68,398,68,'#301343',22)+
        rep(2,i=>rep(3,j=>circle(235+i*370,85+17*j,4,j===Math.floor(g.t*5)%3?'#fff5b3':'#ed693e')))+
        txt(420,114,status,37,s.target==null?white:fairColors[s.target],900);
      a+=s.teams.map((team,i)=>focus&&i!==(p>>1)?'':put(0,top+(focus?0:i*height),fairTrack(g,i,height,dt))).join('');
      const progress=Math.min(1,dt/5.6);
      a+=box(20,428,800,15,'#201336')+box(20,428,800*progress,15,'#dd66b0')+
        box(20+800*s.gold/5.6,428,800*s.span/5.6,15,'#ffdc62',4)+circle(20+800*progress,435,10,white);
      const hint=s.show?(focus?(t.hit?'¡+'+t.hit+' puntos! ':'¡Se escapó! '):'')+'Era '+clue+'.':
        !focus?'El piloto elige carril. El copiloto canta el color y activa el imán. En la franja dorada vale triple.':
        pilot?(bot?g.names[p^1]+' pide '+clue+'.':'Piloto · escucha a '+g.names[p^1]+'.')+(warning?' ¡Cambian los carriles!':' Elige carril.'):
        'Copiloto · di «'+clue+'» a '+g.names[p^1]+'. '+(t.magnet?'Imán ×'+t.power+' listo.':'Toca en dorado para triplicar.');
      const gauge='<span class="fair-meter"><i style="left:'+s.gold/5.6*100+'%;width:'+s.span/5.6*100+'%"></i><b style="left:'+progress*100+'%"></b></span>';
      const controls=s.show||!focus?'':pilot?s.lanes.map((k,j)=>btn('lane',j,
        '<b class="fair-sign" style="color:'+fairColors[k]+'">'+(s.turn&&!s.turned&&warning?symbols[k]+'<span style="color:'+fairColors[s.lanes[(j+2)%3]]+'">→'+symbols[s.lanes[(j+2)%3]]+'</span>':symbols[k])+'</b>'+['↑ ','— ','↓ '][j]+laneNames[j],j===t.pos)).join(''):
        t.magnet?'<button disabled>Imán activo · ×'+t.power+'</button>':btn('magnet',1,(ready?'¡Ahora! ×3':'Activar imán ×2')+gauge,ready);
      return render(g,p,scene('#130c3f','#fc407c',a),hint,controls,fairStrip(g,p));
    }
  };
  // Rally de sobremesa · piezas de madera y un circuito de desayuno.
  const tiles=['Curva','Puente','Salto'], gears=['Lenta','Media','Rápida'];
  const rallyUse=(id,x=0,y=0,r=0,z=1)=>put(x,y,'<use href="#rally'+id+'"/>',r,z);
  const rallyRoad=['M-112 31H-74Q-44 31 -24 0T26 -31H112','M-112 5H112','M-112 24H-77L-27 4M28 24H112'];
  const rallyWood='#542b30',rallyCream='#ffeed1';
  const rallyCookie=circle(0,2,15,'#914027')+circle(0,0,15,'#ffb74e')+circle(-1,-2,13,'#ffda80')+
    rep(6,k=>put(0,0,circle(1,8+k%2,2.4,'#743528')+circle(4,4,1,'#da893b'),60*k))+circle(-1,-1,3,'#713632');
  const rallyToast=box(-32,-22,64,59,'#a64c27',10)+box(-28,-20,56,52,'#ffce70',8)+
    box(-39,-38,78,32,'#a64c27',16)+box(-34,-34,68,28,'#ffce70',14)+box(-26,-22,52,48,'#ffe7a4',6)+
    put(2,-7,box(-14,-10,28,21,'#ec9431',4)+box(-14,-13,28,21,'#ffe24b',4)+box(-11,-11,21,4,white,2),-12);
  const rallyBerry=shape('M-16 -5C-16 -24 25 -17 16 -1Q0 30 -9 9Z','#cf2443','#941e38',2)+
    shape('M-1 -9L-17 -14L-5 -15L-3 -23L3 -15L14 -19L8 -10L0 -5Z','#328454')+
    rep(5,k=>circle(-9+5*k,k%2?4:-3,1.7,'#ffd583'))+circle(-9,-7,3,'#ffffffaa');
  const rallyMint=rep(3,k=>put(0,0,shape('M0 0Q-16 -11 0 -29Q16 -12 0 0','#258351')+shape('M0 -3V-25L7 -15Z','#a5d954'),k*115));
  const rallyTiles=rep(3,i=>{
    const d=rallyRoad[i];
    const land=[
      put(-66,-20,rallyMint,-23,1.1)+put(-49,-24,rallyBerry,21)+put(61,26,rallyMint,82)+put(78,18,rallyBerry,-25)+
        rep(3,k=>circle(33+k*10,34-k%2*9,8,'#414979')+circle(31+k*10,31-k%2*9,3,'#939fd4')),
      lane('M-29 -80L31 80','#c96732',92)+lane('M-29 -80L31 80','#aa1e46',81)+lane('M-50 -80L10 80','#ff7985',5,'21 7')+
        rep(10,k=>box(-61+12*k,-23,11,56,'#9b4a2d',2)+box(-61+12*k,-25,11,55,'#ffb642',2))+
        put(-83,-38,rallyBerry,-31,.87)+put(82,39,rallyBerry,39,.88),
      rep(3,k=>box(23,43-k*9,64,17,'#974125',8)+box(24,41-k*9,62,11,'#ffba51',6))+
        put(75,-24,rallyToast,17,.6)+put(-74,-28,rallyCookie,-25,1.12)+
        shape('M-76 21L-28 -1V56H-76Z','#b75628')+lane('M-22 0Q0 -32 23 10',white,4,'5 5')
    ][i];
    return '<g id="rallytile'+i+'" clip-path="url(#rallyFrame)">'+
      box(-110,-65,220,130,['#99d88d','#ffdc8c','#eda166'][i],0)+
      rep(20,k=>circle(k*53%212-106,k*47%122-61,k%4+1,'#fff5b47a'))+land+
      put(0,4,lane(d,'#491a2e59',43))+lane(d,white,40)+lane(d,'#f35245',40,'12 12')+
      lane(d,'#332d47',31)+lane(d,'#fff0bd',3,'10 8')+'</g>';
  });
  const rallyTable='<defs><pattern id="rallyCloth" width="54" height="54" patternUnits="userSpaceOnUse">'+
    box(0,0,54,54,'#ffe3bd',0)+box(0,0,27,54,'#e3473d63',0)+box(0,0,54,27,'#e3473d63',0)+
    lane('M3 0V54M0 3H54','#fff4d666',2)+'</pattern><clipPath id="rallyFrame">'+box(-108,-61,216,122,white,12)+'</clipPath>'+
    rallyTiles+'<g id="rallycookie">'+rallyCookie+'</g></defs>'+box(0,0,840,450,'url(#rallyCloth)',0)+
    put(58,15,circle(3,8,59,'#76352444')+circle(0,0,57,white)+box(27,-11,31,22,'#d7b69c')+box(29,-14,31,22,white)+
      circle(0,4,43,'#bc896d')+circle(0,0,42,white)+circle(0,0,36,'#713726')+circle(0,0,32,'#a8693a')+
      shape('M0 21Q-38 -5 -18 -14Q-11 -18 0 -6Q12 -20 20 -13Q35 -4 0 21','#fff0c4'),-22)+
    put(780,10,circle(4,6,60,'#78332d55')+circle(0,0,60,'#fff2dc')+circle(0,0,52,'#edd0ab')+rallyToast,18)+
    rep(22,j=>circle(132+j*159%572,11+j*37%295,j%3+2,'#aa642a'));
  function rallyToaster(active,t){
    const c=active?'#ff634d':'#65bebb',rise=active?34+5*Math.sin(t*7):5;
    return box(-63,-37,126,76,'#522a31',23)+box(-51,-32,102,18,'#ffcc9a')+box(-45,-28,90,10,rallyWood)+
      put(0,-rise,rallyToast,active?-8:0)+box(-65,-22,130,65,rallyWood,18)+box(-65,-25,130,61,c,17)+
      box(-53,-20,96,6,'#ffffff82')+box(57,-6,19,10,rallyWood)+circle(73,-3,8,'#ffce5b')+
      rep(2,k=>circle(k?42:-42,8,7,rallyWood)+circle(k?42:-42,7,4,active?'#ffff95':'#90e9cb'))+
      txt(0,20,active?'+1':'=',36,rallyWood);
  }
  // En las rondas doradas se evalúa únicamente la última pulsación de marcha.
  function setupRally(g){
    const s=g.s;
    s.votes=people(g,()=>-1);s.gear=people(g,()=>-1);s.gold=people(g,()=>false);
    s.tile=s.need=-1;s.boost=rand(2);s.special=s.round>=2&&(s.round%2===0||s.round===9);
    s.center=6+rand(5)*.4;
  }
  games[33]={
    init(g){g.limit=120;g.s={round:0,show:false};setupRally(g)},
    act(g,p,a,v){
      const s=g.s;if(v<0||v>2||s.show)return;
      if(a==='piece'&&s.tile<0)s.votes[p]=v;
      if(a==='gear'&&s.tile>=0){
        s.gear[p]=v;
        s.gold[p]=s.special&&Math.abs(stamp(g,12)-s.center)<=.55;
      }
    },
    tick(g){
      const s=g.s;
      phases(g,12,9,10,()=>setupRally(g),()=>s.gear.forEach((v,i)=>{if(v===s.need)g.scores[i]+=s.gold[i]?2:1}));
      if(s.tile===-1&&stamp(g,12)>=4){
        const counts=tiles.map((_,j)=>votesFor(s,j)),best=Math.max(...counts);
        const pool=[0,1,2].filter(j=>counts[j]===best);
        s.tile=pool[rand(pool.length)];s.need=(s.tile+s.boost)%3;
      }
    },
    publicState(g,p){return g.s.show?g.s:{...g.s,gear:mask(g.s.gear,p),gold:mask(g.s.gold,p),votes:mask(g.s.votes,p)}},
    bot(g,p){
      const s=g.s;
      if(s.tile<0&&s.votes[p]===-1)s.votes[p]=rand(3);
      if(s.tile>=0&&!s.show&&s.gear[p]===-1&&stamp(g,12)>5.4+(p%4)*.5)
        games[33].act(g,p,'gear',rand(4)?s.need:rand(3));
    },
    view(g,p){
      const s=g.s,vote=s.tile<0,dt=stamp(g,12),time=Math.ceil((vote?4:s.show?12:9)-dt);
      const bonus=s.special&&!vote&&!s.show,hot=bonus&&Math.abs(dt-s.center)<=.55;
      let a=rallyTable+sign(420,34,'TRAMO  '+(s.round+1)+' / 10   ·   '+time+' s',317,rallyWood,rallyCream,48,25)+
        rep(2,k=>put(k?600:240,33,rallyUse('cookie'),(k?1:-1)*g.t*32,1.28))+
        rep(2,k=>put(48+k*16,9,shape('M0 12q-10 -9 0 -17t0 -20','none','#fffc',4),Math.sin(g.t*3+k)*18));
      if(vote){
        a+=rep(3,i=>{
          const mine=s.votes[p]===i;
          return put(152+i*268,156+(mine?-6:Math.sin(g.t*3+i)*2),
            box(-119,-79,238,184,'#6d202650',17)+box(-120,-84,240,182,rallyWood,17)+
            box(-120,-89,240,181,mine?'#ffe15a':white,17)+rallyUse('tile'+i,0,-18)+
            txt(0,78,tiles[i],29,rallyWood)+(mine?sign(91,-59,'✓',45,rallyWood,white,45,29):''),i*2-2);
        });
      }else{
        const tile=s.tile,u=cap((dt-(s.show?9:4))/(s.show?2.45:5),0,1);
        const x=184*u-92,jump=tile===2&&x>-32&&x<34;
        const y=tile===0?cap(-x*1.05,-31,31):tile===1?5:jump?6+18*(x+32)/66-42*Math.sin(Math.PI*(x+32)/66):cap(24-(x+77)*.4,6,24);
        const driver=s.show?(p>=0&&s.gear[p]===s.need?p:s.gear.indexOf(s.need)):-1;
        const token=driver<0?rallyUse('cookie',0,0,u*360,1.22):gpCraft(driver);
        a+=box(28,66,784,194,rallyWood,24)+box(28,62,784,193,rallyCream,24)+
          txt(147,114,tiles[tile],34,rallyWood)+txt(147,156,'Marcha base',21,rallyWood)+
          sign(147,202,gears[tile],175,rallyWood,white,52,28)+
          put(420,158,rallyUse('tile'+tile)+circle(x,y+(jump?19:3),14,'#29172961')+
            put(x,y,token,tile===0&&Math.abs(x)<32?-39:jump?x:0,jump?.83:.68),0,1.48)+
          put(691,152,rallyToaster(s.boost,g.t))+
          txt(691,231,s.boost?gears[tile]+' → '+gears[s.need]:'Sin cambio',s.boost?21:26,rallyWood);
      }
      if(bonus){
        const mark=dt=>226+116*(dt-4);
        a+=box(24,265,792,48,rallyWood,21)+txt(122,297,s.gold[p]?'×2 listo':hot?'¡Ahora!':'Zona ×2',24,'#ffdb68')+
          box(226,282,580,14,'#936257')+box(mark(s.center-.55),274,127.6,30,hot?'#ffef9a':'#ffb22f')+
          circle(mark(dt),289,14,ink)+circle(mark(dt),289,10,white);
      }else a+=sign(420,288,vote?'Lenta → Media → Rápida → Lenta':s.show?'Marcha correcta · '+gears[s.need]:s.boost?'Tostadora · Sube una marcha':'Elige la marcha base',544,rallyWood,white,46,25);
      a+=box(0,321,840,129,'#302539',0)+box(0,326,840,69,'#48405a',0)+
        lane('M0 328H840M0 395H840','#fff0ce',5,'17 8');
      a+=all(g,i=>{
        const won=s.show&&s.gear[i]===s.need,t=cap(dt-9,0,3),bounce=Math.sin(Math.PI*cap(t/.8,0,1));
        const x=420+(i-(g.names.length-1)/2)*Math.min(149,812/g.names.length);
        const drift=won?10:s.show?-8:0;
        return put(x,360,(p===i?box(-44,-27,88,56,'#ffdb65',17):'')+
          (won?shape('M-14 -12L-48 -8L-35 0L-49 10L-12 12Z','#ffba39'):'')+
          put(drift,(won?-14*bounce:0)+Math.sin(g.t*10+i)*1.3,box(-29,-14,60,37,'#130d2399')+gpCraft(i),s.show&&!won?20+360*cap(t/.75,0,1):0,1.14)+
          (s.show&&t<1?rep(6,k=>put(drift,0,circle(0,20+t*27,4*(1-t),won?'#ffe080':'#ff8a6e'),60*k+t*30)):'')+
          (won&&t<.8?rallyUse('cookie',34,27-61*bounce,t*250,.75):'')+
          box(-43,41,86,44,s.show?(won?'#236555':'#962c40'):rallyWood,16)+rallyUse('cookie',-21,63)+
          txt(13,72,s.show?(won?(s.gold[i]?'+2':'+1'):'×'):g.scores[i],26,won?'#fff39a':white));
      });
      const hint=vote?'Vota la pieza. La tostadora avanza una posición en la rueda.':
        s.show?(p<0?s.gear.filter(v=>v===s.need).length+' de '+g.names.length+' acertaron.':s.gear[p]===s.need?(s.gold[p]?'¡Doble galleta!':'¡Una galleta!'):(s.gear[p]<0?'Se acabó el tiempo.':'Elegiste '+gears[s.gear[p]]+'.')+' Tocaba '+gears[s.need]+'.'):
        (s.boost?'Sube una marcha. Tras rápida vuelve a lenta.':'Usa la marcha base.')+
        (bonus?' Último toque en dorado para doblar.':' Puedes cambiar hasta el final.');
      return render(g,p,scene('#deb07b','#b87545',a),hint,s.show?'':vote?options('piece',tiles,s.votes[p]):options('gear',gears,s.gear[p]));
    }
  };
  // Una misma proyección de tres carriles para el supermercado y la regata.
  const lx=j=>190+230*j;
  const seaArtAction=(action,label,locked,active=false)=>locked
    ?btn(action,1,label,active).replace('<button ','<button disabled ')
    :btn(action,1,label,active);
  const seaArtUse=(id,x,y,angle=0,z=1)=>put(x,y,'<use href="#'+id+'"/>',angle,z);
  const seaArtPalm=shape('M-3 -8Q14 -47 51 -39L16 -22Q45 -24 49 12L11 0Q40 15 27 46L0 9Q-14 40 -42 29L-15 3Q-42 10 -54 -14L-9 -10Q-29 -17 -16 -49Z','#0a715c','#09575a',4)+shape('M0 0L42 -35L13 -12L42 5L8 -2L25 39L-3 5L-32 26L-8 -3L-47 -13L-4 -9L-16 -40Z','#80db6a')+circle(0,0,6,'#ffe085');
  function seaArtRiver(t){
    const bank=shape('M-3 -4H51Q88 58 47 108T53 224H-3Z','#ffdf8a','#9ef9e3a8',19)+
      shape('M-3 -4H51Q88 58 47 108T53 224','none','#fffcce',6)+
      shape('M-3 -4H38Q68 58 32 108T39 224H-3Z','#369b55')+
      rep(3,i=>put(29+15*i,116-i*11,circle(0,6,16,'#36566c')+circle(0,0,15,'#709591')+shape('M-14 3L-6 -13L9 -10L4 -4Z','#bcdace'),i*77))+
      put(30,40,seaArtPalm,14,.91)+put(8,162,seaArtPalm,-48,.78)+
      rep(3,i=>put(22+i*12,74+(i%2)*10,circle(0,0,6,'#fa604a')+circle(-1,0,3,'#ffec6e')));
    const pier=box(-16,-37,106,82,'#063b5477')+rep(7,i=>box(-12+i*14,-41,13,76,i%2?'#b16a3d':'#d18b50',2))+
      rep(4,i=>put(7+i%2*67,i<2?-35:28,circle(0,0,9,'#694738')+circle(-1,-2,6,'#ffcd81')))+
      circle(44,-5,20,white)+circle(44,-5,11,'#af643b')+lane('M44 -20a15 15 0 1 1 -.1 0','#fc5442',10,'12 12');
    const ray=shape('M0 -16Q12 -6 33 -4Q17 4 5 15L1 39L-3 15Q-14 6 -33 -4Q-9 -6 0 -16Z','#00477566');
    return '<defs><g id="riverBank">'+bank+'</g><g id="riverPier">'+pier+'</g></defs>'+
      rep(2,j=>'<g transform="translate('+840*j+' 0) scale('+(j?-1:1)+' 1)">'+
        shape('M0 0H192Q106 121 161 289T120 470H0Z','#3ffcd32b')+
        rep(4,k=>seaArtUse('riverBank',0,k*220+(t*94+j*125)%220-220))+
        seaArtUse('riverPier',0,(t*94+j*482)%960-94)+'</g>')+
      rep(3,i=>put(180+i*42+38*Math.sin(t+i),(t*51+130+i*46)%720-72,ray,14*Math.cos(t+i),i===0?1:.68))+
      rep(28,i=>put(104+(i*197+60)%630,(i*83+t*94)%470,shape('M-16 0q8 6 16 0t16 0','none','#e1ffff50',3)))+
      rep(2,i=>lane('M'+(305+230*i)+' '+((t*94)%55-55)+'v610','#9aeff47a',4,'26 29'));
  }
  // Carritos cuesta abajo · mosaico de la tienda, expositores y pasos de caja.
  const marketDefs=(()=>{
    const rack=(j,goods)=>'<g id="cartRack'+j+'">'+box(-40,-39,80,85,'#193d49',6)+box(-36,-36,72,68,'#916640',4)+goods+
      box(-39,27,78,13,'#ec6143',2)+box(-39,27,78,3,'#ffb15e',1)+box(-15,28,30,10,'#fff6b8',1)+lane('M-9 33H8',ink,4,'3 2')+'</g>';
    const produce=rep(9,k=>put(k%3*22-22,Math.floor(k/3)*20-24,
      circle(1,4,11,'#45253780')+circle(0,0,11,['#f34738','#a7d734','#ffb22f'][k%3])+
      shape('M0 -7Q-9 -6 -8 -13Q0 -13 0 -7','#217747')+circle(4,-4,3,'#fff6')));
    const bread=rep(4,k=>put(k*16-24,0,box(-8,-33,16,61,'#ef953c',8)+
      rep(4,l=>lane('M-5 '+(l*13-19)+'l9 -5','#ffe6a9',4)),8));
    const bottles=rep(6,k=>put(k%3*22-22,Math.floor(k/3)*31-18,
      box(-4,-15,8,7,white,1)+box(-9,-10,18,24,k%2?'#48cfe4':'#e585bb',5)+box(-9,-3,18,12,white,1)+circle(0,3,4,'#f47430')));
    const rail=box(-91,-19,182,44,'#16374666',9)+rep(2,i=>put(i?69:-69,0,
      box(-12,-27,24,57,ink,5)+box(-9,-24,18,51,'#ff8541',4)+circle(0,-18,5,'#fff799')))+
      box(-91,-17,182,38,'#852e3e',6)+box(-91,-17,182,31,'#ed4b32',5)+
      rep(6,i=>lane('M'+(-82+i*29)+' 12l16 -27','#fff5d5',12))+circle(0,0,22,white)+circle(0,0,18,'#c42539')+box(-12,-4,24,8,white,2);
    return '<defs>'+rack(0,produce)+rack(1,bread)+rack(2,bottles)+'<g id="cartRail">'+rail+'</g>'+
      '<pattern id="cartTile" width="115" height="115" patternUnits="userSpaceOnUse">'+
      box(1,1,112,112,'#fff8df',3)+shape('M0 0H115L0 115Z','#fffcf0')+
      shape('M47 58L57 48L67 58L57 68Z','#d4e4d7')+'</pattern></defs>';
  })();
  function seaArtMarket(t){
    const shift=t*140;
    return marketDefs+box(74,shift%115-115,692,575,'url(#cartTile)',0)+
      rep(2,i=>put(40+760*i,0,box(-45,0,90,450,'#244053',0)+
        rep(9,k=>seaArtUse('cartRack'+(k+i)%3,0,k*84+shift%252-207))+
        box(i?-60:44,0,16,450,'#31405125',0)))+
      rep(2,i=>put(305+230*i,0,box(-7,0,14,450,'#539b94',0)+
        lane('M0 '+(shift%45-45)+'v540','#f9ffec',6,'29 16')))+
      rep(3,i=>put(lx(i),0,rep(4,k=>put(0,k*133+shift%133-60,lane('M-30 8L0 -9L30 8','#16827829',10)))));
  }
  const seaArtGoods=[
    box(-18,-23,36,46,'#ffb73a',4)+box(-17,-18,34,10,'#c53543',2)+shape('M-14 3H14Q10 25 -14 3',white)+rep(4,i=>circle(i*6-9,1,3,'#894430')),
    shape('M-15 -12L-9 -23H10L16 -12V22H-15Z',white,ink,2)+box(-15,-8,31,22,'#60bcf0',1)+txt(0,8,'L',16),
    shape('M0 -13C-31 -26 -23 27 0 20C24 27 30 -26 0 -13','#eb4147','#982e44',2)+shape('M0 -12Q-1 -28 18 -25Q13 -12 0 -12','#348c41')+circle(-10,-5,4,'#fff6')
  ];
  const marketCross=2.35,marketSmash=1.3;
  const marketX=r=>lx(r.x)+r.offset;
  function marketRound(g){
    const s=g.s,top=Math.max(...g.scores);
    s.target=s.round?(s.target+1+rand(2))%3:rand(3);
    s.breaker=[2,5,8,11,14,17,19].includes(s.round);
    s.alt=s.breaker&&s.round>2?(s.target+1+rand(2))%3:-1;
    s.scare=[3,7,10,13,16,18].includes(s.round);
    s.swap=s.scare?(s.target+1+rand(2))%3:-1;
    s.crate=!s.breaker&&!s.scare&&s.round?(s.target===1?rand(2)*2:1):-1;
    s.broken=false;
    s.riders.forEach((r,i)=>{
      Object.assign(r,{hit:'',charge:0,brake:0,crash:false,bump:0,kick:0,loot:false,
        coupon:top-g.scores[i]>=3,choice:-1});
    });
  }
  // El freno ancla el carro. Con carga gana el más pesado a igual frenada.
  function marketBumps(s,t){
    for(let i=0;i<s.riders.length;i++)for(let j=i+1;j<s.riders.length;j++){
      const a=s.riders[i],b=s.riders[j],dx=marketX(b)-marketX(a);
      if(a.bump||b.bump||Math.abs(dx)>62||Math.abs(a.v-b.v)<.04||
        dx*(a.v-b.v)<=0)continue;
      const mass=r=>r.weight+(r.brake>t?5:0),d=Math.sign(dx);
      a.bump=b.bump=t;
      a.kick=mass(a)>mass(b)?0:-d*.24;
      b.kick=mass(b)>mass(a)?0:d*.24;
    }
  }
  const marketBox=box(-72,-29,144,65,'#65342066',7)+box(-72,-34,144,64,'#733921',6)+
    box(-68,-30,136,55,'#ee9444',4)+rep(4,k=>box(-65+k*33,-27,30,49,'#ffc16a',2))+
    shape('M-65 -24L-8 20M65 -24L8 20','none','#ac5424',8)+sign(0,-2,'+1',63,'#ad3025',white,44,28);
  function marketCart(r,i,t,self,burst){
    const braking=r.brake>t,turn=cap(r.to-r.x,-1,1);
    const shock=r.bump?Math.max(0,1-(t-r.bump)/.45):0;
    const frame=rep(2,j=>put(j?21:-21,0,
      box(-5,-33,10,15,ink,3)+box(-5,17,10,18,ink,3)+
      box(-3,-29,6,56,'#9bafb9',2)))+
      shape('M-21 -31H21L28 25H-28Z',C[i],ink,4)+
      shape('M-18 -26H18L21 -6H-21Z','#143953aa')+
      rep(4,j=>box(-16+9*j,-25,4,18,'#fff7',1))+
      (r.weight?put(13,-22,seaArtGoods[1],13,.54):'')+
      (r.shield?put(-10,-24,seaArtGoods[0],-12,.68):'')+
      circle(0,5,17,C[i])+txt(0,15,i+1,28,ink,950)+
      box(-32,21,64,13,ink,6)+box(-29,24,58,7,braking?'#ff3e37':white,4)+
      (braking?box(-29,24,58*r.charge,7,mint,4):'');
    const fx=r.hit?rep(7,k=>put(0,0,box(-3,-34-19*burst,7,12*(1-burst),r.crash?'#ee4325':k%2?'#0c9773':'#ffa410',2),k*51+burst*45))+
      sign(0,(i%2?1:-1)*(47+burst*9),r.hit,50,r.crash&&r.hit!=='✓'?'#b12735':'#075759',white,30,20):'';
    return (braking?lane('M-20 23v49M20 23v49','#43453652',7):'')+
      circle(4,8,32,'#18384040')+(self?circle(0,0,39,ink)+circle(0,0,36,white):'')+
      put(0,r.hit?-8*Math.sin(burst*Math.PI):0,frame,turn*15+(r.crash?18*Math.sin(burst*10):0)+shock*Math.sin(t*35)*23)+
      (shock?rep(5,k=>put(0,0,box(-3,-48,6,14*shock,'#ff7326',2),72*k+shock*90)):'')+
      (r.loot&&!r.hit?sign(0,-48,'+1',45,'#ad3025',white,26,18):'')+fx;
  }
  games[34]={
    init(g){
      g.limit=60;g.scores.fill(10);
      const n=g.names.length;
      g.s={round:0,show:false,riders:people(g,i=>({x:1,to:1,shield:0,weight:0,
        offset:(i-(n-1)/2)*Math.min(48,170/n)}))};
      marketRound(g)
    },
    act(g,p,a,v){
      const r=g.s.riders[p];
      if(a==='aisle'&&v>=0&&v<=2)r.to=v;
      if(a==='brake'&&!g.s.show)r.brake=g.t+.23;
    },
    tick(g){
      const s=g.s;
      phases(g,3,marketCross,20,()=>marketRound(g),()=>{
        s.riders.forEach((r,i)=>{
          const safe=s.alt>=0&&Math.abs(r.x-s.alt)<.43;
          if(!safe&&(Math.abs(r.x-s.target)>=.43||s.breaker&&r.charge<1)){
            r.crash=true;
            if(r.shield){r.shield=0;r.hit='✓'}
            else{r.hit=g.scores[i]?'−1':'×';g.scores[i]=Math.max(0,g.scores[i]-1)}
          }else{
            const points=(!safe&&s.breaker?2:1)+Number(r.coupon);
            if(!safe&&!s.breaker&&s.round%3===0)r.shield=1;
            g.scores[i]+=points;r.hit='+'+points;
            if(!safe&&!s.breaker&&s.round%3===1)r.weight=Math.min(3,r.weight+1);
            else if(safe)r.weight=Math.max(0,r.weight-1)
          }
        })
      });
      if(s.show||g.done)return;
      const dt=stamp(g,3);
      if(s.swap>=0&&dt>=.95){s.target=s.swap;s.swap=-1}
      s.riders.forEach(r=>{
        const held=r.brake>g.t,rate=(held ? .066 : .136)/(1+.16*r.weight);
        const old=r.x;
        r.x=cap(old+(Math.abs(r.kick)>.01?r.kick:cap(r.to-old,-rate,rate)),0,2);
        r.v=r.x-old;r.kick*=.55;
        r.charge=cap(r.charge+(held?1/(6+3*r.weight)+1e-12:-.22),0,1)
      });
      if(dt<1.7)marketBumps(s,g.t);
      if(s.crate>=0&&dt===marketSmash)s.riders.forEach((r,i)=>{
        if(Math.abs(r.x-s.crate)<.43&&r.brake<=g.t){
          s.broken=r.loot=true;g.scores[i]++;
        }
      });
    },
    bot(g,p){
      const s=g.s,r=s.riders[p],dt=stamp(g,3);
      if(s.show||dt<.35)return;
      if(r.choice<0)r.choice=rand(10);
      if(s.crate>=0&&dt<marketSmash&&r.choice<5)r.to=s.crate;
      else if(r.choice===9)r.to=(s.target+1)%3;
      else if(!s.scare||dt<.95||dt>=1.15+p*.08)r.to=s.alt>=0&&r.choice<3?s.alt:s.target;
      if(s.breaker&&dt>1.2&&r.to===s.target&&r.choice!==8)r.brake=g.t+.46;
    },
    view(g,p){
      const s=g.s,r=s.riders[p],dt=stamp(g,3),t=g.t,progress=Math.min(1,dt/marketCross);
      const y=104+242*progress,burst=cap((dt-marketCross)/.65,0,1);
      const yellow='#ffcc39',green='#006451',cream='#fff9dc';
      let a=seaArtMarket(t)+lane('M85 346H755',ink+'66',6,'13 9');
      a+=rep(3,j=>{
        const main=j===s.target,stop=main&&s.breaker;
        if(!main&&j!==s.alt)return seaArtUse('cartRail',lx(j),y)+
          (j===s.swap?sign(lx(j),y+53,'¡AQUÍ!',134,ink,yellow,38,23):'');
        const item=stop||!main?2:s.round%3;
        const color=stop?yellow:mint;
        return put(lx(j),0,box(-107,0,214,450,stop?'#ffc31855':'#5bf79c4f',0)+
          rep(2,k=>box(k?99:-105,0,6,450,stop?'#e98c22':'#16ab85',0))+
          (s.show?'':put(0,y,
            box(-95,-21,190,49,ink,12)+box(-92,-19,184,42,color,9)+
            txt(-63,10,stop?'+2':'+1',24,ink)+txt(63,9,stop?'STOP':item===0?'✓':'+1',stop?17:24,ink)+
            circle(0,0,40,ink)+circle(0,0,36,color)+circle(0,0,31,cream)+
            put(0,0,seaArtGoods[item],Math.sin(6*t)*8,1.08))));
      });
      if(s.crate>=0){
        const f=dt-marketSmash;
        if(f<.6)a+=put(lx(s.crate),346+f*124,s.broken?
          rep(10,k=>put(Math.cos(k*2.4)*(30+f*120),-f*(135+k*14)+180*f*f,
            box(-12,-5,24,10,k%2?'#b6471f':'#ffb03d',2),k*35+f*410,1-f/.6)):
          marketBox,Math.sin(t*9)*3);
      }
      const drawCart=i=>{
        const q=s.riders[i],n=g.names.length;
        return put(marketX(q),346+(i%2?28:-28),
          marketCart(q,i,t,i===p,burst),0,n>4 ? .81 : .97);
      };
      a+=all(g,i=>i===p?'':drawCart(i))+(r?drawCart(p):'');
      const title=s.scare?(s.swap>=0?'¡CAMBIO INMINENTE!':'¡CAMBIO DE PASILLO!'):
        s.crate>=0?(dt<marketSmash?'ROMPE LA CAJA · +1':'¡VUELVE AL VERDE!'):s.breaker?s.alt<0?'FRENA · +2':'FRENA +2  /  VERDE +1':['CEREALES · ESCUDO','LECHE · +1 Y PESO','MANZANA · +1'][s.round%3];
      a+=box(167,6,506,60,ink,15)+sign(224,33,(s.round+1)+' / 20',97,cream,ink,38,21)+
        txt(469,41,title,24,s.breaker?yellow:mint)+box(183,54,474,6,'#506372',3)+box(183,54,474*progress,6,s.breaker?yellow:mint,3);
      if(r?.coupon)a+=sign(710,428,'CUPÓN +1',133,ink,mint,36,19);
      if(r&&s.breaker&&!s.show)a+=box(252,411,336,29,ink,13)+box(257,416,326*r.charge,19,r.charge===1?mint:yellow,10);
      const controls=options('aisle',['Izquierda','Centro','Derecha'],r?.to)+btn('brake',1,s.breaker?r?.charge===1?'¡Mantén!':'Frena '+Math.floor((r?.charge||0)*100)+' %':s.crate>=0&&dt<marketSmash?'Suelta · caja':'Frenar',r?.brake>t,true);
      const drill=p<0?'':s.round===0?'Lleva la palanca al verde. Los cereales dan escudo.':s.round===1?'Pasa por la caja sin frenar y vuelve al verde.':
        s.breaker?'Carga '+r.weight+'/3 · Mantén el freno '+(0.3+.15*r.weight).toFixed(2).replace('.',',')+' s en amarillo (+2).'+(s.alt>=0?' Verde +1.':''):'';
      const hint=drill||(s.scare?'El verde cambia de sitio. Sigue el aviso amarillo.':
        s.crate>=0?'Rompe la caja sin frenar y vuelve al verde antes de la barrera.':s.breaker?(s.alt>=0?'Amarillo +2 si mantienes el freno. Verde +1 y aligera el carro.':'Mantén el freno hasta cruzar en amarillo. La leche alarga la frenada.'):'Verde +1. Los cereales protegen. Frena para resistir los choques.');
      return render(g,p,scene(green,'#24887e',a),hint,controls)
    }
  };
  const seaArtStar=shape('M0 -27L8 -9L28 -8L13 6L17 25L0 15L-17 25L-13 6L-28 -8L-8 -9Z','#ffdf40','#a04a17',3)+shape('M-17 -5L-5 -6L0 -20V-1Z',white);
  const riverBuoy=shape('M-23 13Q0 24 23 13','none','#dcffff',6)+
    box(-18,-24,36,43,'#963130',12)+box(-18,-28,36,41,'#ff5e39',12)+box(-18,-17,36,13,white,2)+
    box(-13,-21,5,26,'#ffffff77')+circle(0,-29,9,'#bd3c30')+circle(0,-31,6,'#ffeb69');
  const riverHull=i=>shape('M0 -46Q28 -26 22 33L16 38H-16L-22 33Q-28 -26 0 -46Z',ink)+
    shape('M0 -41Q24 -22 18 31H-18Q-24 -22 0 -41Z',C[i])+
    shape('M0 -36L-13 22H-17Q-20 -17 0 -36M14 -18L14 25H18Z','#fff9')+
    shape('M-17 -12Q0 -30 17 -12L13 -3Q0 -9 -13 -3Z',ink)+
    shape('M-13 -13Q-7 -19 2 -18L-6 -11Z','#91eafa')+
    box(-11,27,22,12,ink,3)+box(-7,29,14,4,'#7898ab',1)+txt(0,20,i+1,28,ink,950);
  const riverWave=shape('M-28 4Q-24 -25 0 -23Q26 -23 28 4Q8 31 -28 4Z','#4cbef6','#dafeff',6)+
    shape('M-21 7Q0 -19 22 6Q4 -4 -21 7','#137acc')+circle(-8,25,4,white)+circle(6,19,3,white);
  function gate(g){
    const s=g.s;
    s.target=s.round?(s.target+1+rand(2))%3:rand(3);
    s.breaker=s.round%4===2||s.round%5===4;
    s.riders.forEach(v=>{v.recover=v.hit&&!v.hit.startsWith('+')?g.t+1.15:0;v.jump=0;v.hit='';v.direction=0;v.hold=0});
  }
  games[36]={
    init(g){
      g.limit=80;
      g.s={round:0,show:false,riders:people(g,()=>({x:1,streak:0}))};
      gate(g);
    },
    act(g,p,a,v){
      const s=g.s,r=s.riders[p];if(s.show)return;
      if(a==='rudder'&&Math.abs(v)===1){r.direction=v;r.hold=g.t+.18}
      if(a==='jump'&&!r.jump)r.jump=g.t+.87;
    },
    tick(g){
      const s=g.s;
      phases(g,4,3.35,20,()=>gate(g),()=>{
        s.riders.forEach((v,i)=>{
          const on=Math.abs(v.x-s.target)<.43;
          if(s.breaker&&v.jump<g.t){
            v.hit=g.scores[i]?'−1':'×';g.scores[i]=Math.max(0,g.scores[i]-1);v.streak=0;
          }else if(on){
            v.streak++;
            const gain=(s.breaker?2:1)+(v.streak%3===0?1:0);
            g.scores[i]+=gain;v.hit='+'+gain;
          }else{v.hit='×';v.streak=0}
        })
      });
      if(s.show)return;
      s.riders.forEach(v=>{
        v.x=cap(v.x+(v.hold>g.t?v.direction*.064:0),0,2);
      })
    },
    bot(g,p){
      const s=g.s,r=s.riders[p],d=stamp(g,4);
      if(d<.6||s.show)return;
      r.direction=Math.abs(r.x-s.target)>.18?Math.sign(s.target-r.x):0;r.hold=g.t+.42;
      // Un piloto impaciente puede gastar el salto antes de la ventana amarilla.
      if(s.breaker&&((d>=2.35&&d<2.5&&!rand(6))||(d>2.65&&rand(5))))games[36].act(g,p,'jump',1);
    },
    view(g,p){
      const s=g.s,t=g.t,dt=stamp(g,4),y=76+269*dt/3.35,tx=lx(s.target),r=s.riders[p];
      const ready=s.breaker&&!s.show&&dt>=2.5,win=r?.hit.startsWith('+');
      const drift=s.show?(dt-3.35)/.65:0;
      let a=seaArtRiver(t)+box(tx-99,0,198,450,'#bfff6b23',0)+
        rep(2,i=>lane('M'+(tx-99+i*198)+' 0v450','#deff9c86',4))+
        lane('M80 345H760',ink+'8a',5,'10 9')+
        rep(3,i=>put(tx,(t*94+i*152)%456,shape('M-24 9L0 -5L24 9','none','#d9ffae69',8)));
      if(s.breaker)a+=put(75,y,rep(16,i=>put(i*46,Math.sin(i+t*7)*4,riverWave)));
      a+=put(tx,y,rep(2,i=>put((i-.5)*198,0,riverBuoy,Math.sin(t*5+i)*9))+
        (s.show?'':circle(0,0,39+4*Math.sin(t*7),'#fffca642')+put(0,0,seaArtStar,Math.sin(t*4)*10,1.22)));
      const n=g.names.length,z=n>6?.76:n>4?.85:1;
      const riderX=i=>lx(s.riders[i].x)+(i-(n-1)/2)*Math.min(32,165/n);
      const riderY=i=>345+(i%2?1:-1)*(n>4?33:23);
      a+=all(g,i=>put(riderX(i),riderY(i),shape('M-17 11L-40 96L-6 63L0 108L9 63L40 96L17 11Z','#e7ffff63')+
        lane('M-14 32L-25 98M14 32L25 98',C[i],4,['5 5','14 5','3 5 12 5','22 6'][i%4])+
        rep(2,j=>circle((j?1:-1)*17,26+(t*160+j*29)%72,i<4?4:7,'#ffffffad')),0,z));
      // El piloto local siempre queda por delante al cruzarse dos estelas.
      a+=all(g,k=>{
        const i=p<0?k:(p+1+k)%n,v=s.riders[i],jump=Math.max(0,Math.sin(cap((v.jump-t)/.87,0,1)*Math.PI));
        const good=v.hit.startsWith('+'),aligned=Math.abs(v.x-s.target)<.43;
        const spray=s.show?rep(7,j=>put(0,0,circle(0,-32-drift*37,5*(1-drift),good?'#ffeb65':white),j*51)):'';
        return put(riderX(i),riderY(i),circle(2,7,24,'#0e304c55')+spray+
          put(0,-37*jump,(p===i?circle(0,0,37,aligned?mint:white):'')+riverHull(i)+
          rep(2,j=>circle(j?7:-7,34,4,j<v.streak%3?'#ffee5c':'#546482')),
          v.hold>t?v.direction*11:s.show&&!good?Math.sin(drift*13)*18:0,z*(1+jump*.2))+
          (v.hit?sign(0,-47-drift*15,v.hit,45,good?mint:'#ff8771',ink,33,23):''));
      });
      if(r&&r.recover>t)a+=put(riderX(p),riderY(p),lane('M-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0',mint,5,'12 5')+sign(0,-62,'TÚ · '+(p+1),87,ink,mint,31,20));
      if(r&&!s.show){
        const aim=lx(r.x),aligned=Math.abs(r.x-s.target)<.43;
        a+=put(aim,431,shape('M-15 10L0 -12L15 10Z',aligned?mint:white,ink,4));
      }
      const title=s.show?(p<0?'PASO DE BOYAS':win?'¡BIEN!  '+r.hit:s.breaker&&r.jump<4*s.round+3.35?'¡AL AGUA!  '+r.hit:'FUERA DE BOYAS'):ready?(r?.jump?(r.jump<4*s.round+3.35?'SALTO TEMPRANO':'¡EN EL AIRE!'):'¡SALTA YA!'):s.breaker?'SE ACERCA UNA OLA':'ENTRE LAS BOYAS';
      a+=sign(420,31,(s.round+1)+' / 20   ·   '+title,396,ready?C[2]:ink,ready?ink:white,46,23)+
        box(236,51,368,11,ink)+box(240,53,360*cap(dt/3.35,0,1),7,ready?C[2]:mint);
      const controls=btn('rudder',-1,'◀',false,true)+seaArtAction('jump',r?.jump?'Usado':ready?'¡Ya!':'Saltar',s.show||r?.jump,ready||r?.jump>t)+btn('rudder',1,'▶',false,true);
      return render(g,p,scene('#06538d','#00bebf',a),'Mantén las flechas. Salta en amarillo. Tres aciertos seguidos dan una estrella extra.',controls);
    }
  };
  // Relevo en chanclas. Las señales, la ventana dorada y el vuelo usan el reloj de la sala.
  const relayDefs='<defs>'+
    '<linearGradient id="rfSea" x2="0" y2="1"><stop stop-color="#0377ab"/><stop offset="1" stop-color="#50f7d8"/></linearGradient>'+
    '<linearGradient id="rfSand" x2=".2" y2="1"><stop stop-color="#fff5b9"/><stop offset="1" stop-color="#f9b565"/></linearGradient>'+
    '<linearGradient id="rfTrack" x2="0" y2="1"><stop stop-color="#edaa5b"/><stop offset=".18" stop-color="#ffd587"/><stop offset="1" stop-color="#ffe4a8"/></linearGradient>'+
    '<g id="rfSun">'+rep(8,j=>put(0,0,box(-2,-24,4,8,'#ffb619',2),45*j))+circle(0,0,13,'#ff9b0f')+circle(-1,-2,11,'#ffdf45')+'</g>'+
    '<g id="rfShade">'+shape('M0 -16V15Q0 24 8 17','none','#0f556d',4)+shape('M-24 2Q-22 -18 0 -18Q22 -18 24 2Q18 -2 12 3Q0 -2 -12 3Q-18 -2 -24 2','#0578ac')+shape('M-10 1Q-9 -14 0 -18Q9 -14 10 1Q0 -3 -10 1','#80efff')+'</g>'+
    '<g id="rfStar">'+shape('M0 -13L4 -4L14 -4L6 3L9 13L0 7L-9 13L-6 3L-14 -4L-4 -4Z','#fff059','#e57a18',2)+circle(-2,-3,2,white)+'</g>'+
    '<g id="rfFlip">'+shape('M-14 -8C-16 -32 18 -30 15 -7L11 14C9 29 -15 26 -12 11Z','#008b9b',ink,3)+shape('M-12 -11C-12 -30 15 -27 13 -9L9 12C8 23 -12 22 -10 10Z','#ff6640','#ffde7a',2)+rep(3,i=>box(-6,6+i*3,12,1,'#ffab56'))+shape('M-11 5L0 -10L12 3','none',ink,7)+shape('M-11 3L0 -12L12 1','none','#fff7cd',4)+circle(0,-12,3,'#ffdf45')+'</g>'+
    '<g id="rfShell">'+shape('M0 10Q-21 -1 -12 -7Q-8 -14 -3 -10Q0 -16 5 -10Q17 -12 13 -2Z','#ffb18d','#cb6b51',2)+shape('M0 8L-9 -6M0 8V-10M0 8L9 -6','none','#fff5cd',2)+'</g>'+
    '<g id="rfBoat">'+shape('M-32 6H34L21 18H-19Z','#ed5140','#073e66',2)+box(-33,4,67,5,white)+box(-2,-32,4,38,'#0e5778')+shape('M-4 -30L-27 1H-4Z',white)+shape('M2 -26Q20 -18 24 1H2Z','#ffe256')+shape('M-1 -32L-17 -28L-1 -24Z','#ff6544')+'</g>'+
    '<g id="rfCrab">'+rep(2,i=>'<g transform="scale('+(i?-1:1)+' 1)">'+shape('M6 4Q17 2 17 10M5 8Q11 7 11 14M8 3L17 -6','none','#973c36',3)+shape('M18 -17Q6 -8 17 -4Q30 -4 24 -16L20 -10Z','#f65531')+'</g>')+box(-12,-5,24,16,'#eb4624',8)+rep(2,i=>circle(i?5:-5,-4,5,white)+circle(i?6:-4,-4,3,ink))+'</g></defs>';
  const relayIcon=(id,x,y,r=0,z=1)=>put(x,y,'<use href="#rf'+id+'"/>',r,z);
  const relayBeach=relayDefs+box(0,0,840,450,'url(#rfSand)',0)+box(0,0,840,108,'url(#rfSea)',0)+
    rep(36,i=>circle(i*191%840,105+i*47%344,i%3+1,'#dc894e88'))+
    rep(7,i=>relayIcon(i%2?'Shell':'Star',99+i*106,430+(i%3)*5,19*i,.72))+
    rep(2,i=>put(i?840:0,445,seaArtPalm,i?70:-65,1.52));
  function seaArtBeach(t){
    const surf='M-10 0Q48 20 130 1T297 1T462 1T633 1T850 0V30H-10Z';
    return relayBeach+rep(15,i=>box((i*177+t*23)%925-65,8+i*37%75,25+i%4*11,3,'#ceffff81'))+
      put(0,94+5*Math.sin(t*2),shape(surf,'#ffe495','#bbfbef99',21)+shape(surf,'#ffe495','#fffdf0',7))+
      relayIcon('Boat',76+Math.sin(t*.6)*26,46+4*Math.sin(t*3),6*Math.sin(t*2))+
      rep(3,i=>put(664+i*43,30+(i%2)*18+Math.sin(t*2+i)*6,shape('M-14 0Q-5 -3 0 6Q4 -3 14 0','none',white,3),i*10-8))+
      relayIcon('Crab',660+72*Math.cos(t*1.3),265+2*Math.sin(t*13),6*Math.sin(t*12),.86)+
      relayIcon('Shell',90,266,-25,.88)+relayIcon('Star',173,269,20,.75);
  }
  function seaArtRunner(i,time,running,me,failed){
    const step=running?Math.sin(time*17):0;
    const body=rep(2,j=>put(0,18,box(j?2:-14,5,12,21,ink,6)+box(j?3:-13,19,17,8,white,4),(j?1:-1)*step*39))+
      rep(2,j=>put(j?16:-16,6,box(-6,0,13,22,ink,7)+circle(0,16,5,C[i]),(j?-1:1)*(failed?120:48+step*30)))+
      face(i)+box(-14,11,28,21,white,5)+txt(0,28,i+1,19,ink,950)+
      shape('M-23 -14Q-19 -37 6 -31Q19 -29 23 -14L-9 -9Z',i%2?'#0785bb':'#ff6234',ink,3)+
      shape('M-4 -16Q17 -21 29 -15Q33 -10 9 -10Z','#ffdf61',ink,2)+box(-16,-23,10,4,white)+
      (failed?shape('M-12 -10L-5 -3M-5 -10L-12 -3M5 -10L12 -3M12 -10L5 -3','none',ink,3):'');
    return box(-30,37,64,10,'#95442b55')+(me?shape('M-11 -50H11L0 -38Z',white,ink,3):'')+
      put(0,-Math.abs(step)*6,body,failed?-18:running?8:Math.sin(time*4)*3);
  }
  function relayStart(g){
    const s=g.s;
    s.route=rand(2);s.avoid=s.round>0&&rand(3)===0;s.gold=4.4+.25*rand(5);
    s.vote=people(g,()=>-1);s.cheer=people(g,()=>0);
    s.team.forEach((t,j)=>{
      const members=people(g,i=>i).filter(i=>i%2===j);
      t.launch=t.grab=null;t.pass=false;t.catch=false;t.result=0;t.boost=false;t.fast=false;
      t.runner=members[s.round%members.length];
      t.next=members[(s.round+1)%members.length];
    });
  }
  const relayGold=(s,d)=>d>=s.gold&&d<s.gold+.9;
  games[35]={
    init(g){g.limit=90;g.s={team:[{d:0,streak:0},{d:0,streak:0}],round:0,show:false};relayStart(g)},
    act(g,p,a,v){
      const s=g.s,t=s.team[p%2],d=stamp(g,9);
      if(s.show)return;
      if(a==='route'&&(v===0||v===1)&&d<4)s.vote[p]=v;
      if(a==='pass'&&p===t.runner&&!t.pass&&d>=4&&d<6.9){
        t.pass=true;t.launch=d;t.fast=relayGold(s,d);
      }
      if(a==='catch'&&p===t.next&&t.pass&&!t.catch&&d>=4&&d<7.1){
        t.catch=true;t.grab=d;
      }
      if(a==='cheer'&&p!==t.next&&p!==t.runner&&!s.cheer[p]&&d>=4&&d<7.1){
        s.cheer[p]=relayGold(s,d)?1:-1;
        if(s.cheer[p]>0)t.boost=true;
      }
    },
    tick(g){
      const s=g.s;
      if(s.finish){if(elapsed(g)>=s.finish)g.done=true;return}
      phases(g,9,7.1,10,()=>relayStart(g),()=>{
        s.team.forEach((t,j)=>{
          const players=people(g,i=>i).filter(i=>i%2===j);
          const vs=players.map(i=>s.vote[i]).filter(v=>v>=0);
          t.right=vs.filter(v=>v===s.route).length>vs.length/2;
          t.streak=t.catch?t.streak+1:0;
          t.result=3+(t.right?2:0)+(t.catch?5+Number(t.fast)+Number(t.boost):t.pass?1:0);
          t.d+=t.result;players.forEach(i=>g.scores[i]=t.d)
        });
        if(s.team.some(t=>t.d>=80))s.finish=s.round*9+8.95;
      });
    },
    bot(g,p){
      const s=g.s,t=s.team[p%2],d=stamp(g,9);
      if(d<4&&s.vote[p]<0)games[35].act(g,p,'route',rand(4)?s.route:1-s.route);
      if(d>4.65&&(p!==t.next||t.pass&&d-t.launch>=.2)&&rand(3))games[35].act(g,p,t.runner===p?'pass':t.next===p?'catch':'cheer',0);
    },
    publicState(g,p){return {...g.s,vote:mask(g.s.vote,p),cheer:mask(g.s.cheer,p)}},
    view(g,p){
      const s=g.s,d=stamp(g,9),t=s.team[p%2],vote=d<4&&!s.show,gold=relayGold(s,d);
      const phase=vote?'RUTA':s.show?'RELEVO':gold?'¡ORO!':'¡PASE!';
      const route=['Sol','Sombra'][s.avoid?1-s.route:s.route];
      const order=(s.avoid?'Evita ':'Busca ')+route;
      const left=Math.max(0,(vote?4:s.show?9:7.1)-d);
      let a=seaArtBeach(g.t)+sign(420,46,'TRAMO '+(s.round+1)+'  ·  '+phase+'  ·  '+Math.ceil(left)+' s',392,gold?'#ffde53':ink,gold?ink:white,57,25)+
        box(258,65,324*left/(vote?4:s.show?1.9:3.1),5,gold?ink:mint,3);
      a+=s.team.map((team,i)=>{
        const color=i?'#61e1ff':'#ff8963',bad=s.show&&!team.catch;
        const x=225+cap(d/4,0,1)*126;
        const finish=team.catch?Math.min(218,(d-team.grab)*(45+7*Math.min(4,team.streak))):0;
        const progress=cap((d-4)/3.1,0,1),flight=team.pass?cap((d-team.launch)/.5,0,1):0;
        const label=vote?order:s.show?(bad?'Fallo ':'Tramo ')+ '+'+team.result:team.catch?(team.fast?'¡Perfecto!':'¡Limpio!'):team.pass?'¡Atrapa!':d>=6.9?'Tarde':'¡Suelta!';
        let line=box(19,-61,802,130,'#cc7a41',54)+box(19,-67,802,130,white,54)+box(24,-62,792,120,'url(#rfTrack)',50)+
          lane('M174 18H775','#be653656',3,'13 10')+
          box(301,-60,265,117,vote?'#ffac4f':bad?'#ff9776':gold?'#ffe652':'#95e8a4',22)+
          rep(3,k=>put(398+25*k,-6,shape('M-7 -16L6 0L-7 16','none','#ffffff91',8)))+
          box(36,-44,153,87,'#12324a',26)+txt(112,-17,i?'CORAL':'PLAYA',21,color)+txt(112,13,team.d+' / 80',25,white)+
          box(55,23,114,8,'#061b32')+box(55,23,114*Math.min(1,team.d/80),8,color);
        if(!vote&&!s.show)line+=box(311,35,246,16,ink)+box(315+238*(s.gold-4)/3.1,38,238*.9/3.1,10,'#ffcf24')+
          circle(315+238*progress,43,9,ink)+circle(315+238*progress,43,6,white);
        if(vote)line+=box(571,-33,230,57,s.avoid?'#ab263d':'#074461',29)+txt(706,3,label,21)+
          circle(603,-5,24,white)+relayIcon(route==='Sol'?'Sun':'Shade',603,-5,0,.84);
        else line+=sign(695,-50,label,183,bad?'#a42239':ink,bad?white:team.fast?'#ffe358':mint,42,23)+
          (s.show?sign(254,-53,team.right?'Ruta +2':'Ruta +0',122,team.right?'#086653':'#a42239',white,35,20):'');
        if(s.show&&team.catch)line+=sign(429,41,'Racha ×'+team.streak,139,ink,white,32,19);
        if(vote||finish>0)line+=rep(4,k=>{
          const u=(g.t*2.7+k*.25)%1;
          return circle((vote?x:507+finish)-21-u*39,42-16*Math.sin(u*Math.PI),6*(1-u),'#fff7dd');
        });
        line+=put(x,-4,seaArtRunner(team.runner,g.t,vote,p===team.runner,bad))+
          put(507+finish,-4,seaArtRunner(team.next,g.t,finish>0,p===team.next,bad));
        const sx=team.catch?538+finish:team.pass?383+86*flight:x+32;
        const sy=bad?33:team.catch?-18:team.pass?-7-33*Math.sin(flight*Math.PI):-7;
        line+=relayIcon('Flip',sx,sy,bad?81:team.catch?25:team.pass?flight*360+18:22,.91);
        if(team.catch&&d-team.grab<.8){
          const u=(d-team.grab)/.8;
          line+=rep(7,k=>relayIcon('Star',sx+Math.cos(k*.9)*(16+50*u),sy+Math.sin(k*.9)*(16+41*u),k*44+u*90,1-u));
        }
        if(team.boost&&!s.show)line+=relayIcon('Star',575,-45,15,1.4);
        if(bad)line+=relayIcon('Crab',sx+37,32,-8);
        if(s.show){
          const clock=v=>v==null?'—':(v-4).toFixed(2).replace('.',',');
          const mark=v=>217+528*(v-4)/3.1;
          line+=box(203,18,563,41,ink,13)+box(mark(s.gold),20,153,6,'#ffd64b')+
            (team.pass?circle(mark(team.launch),23,6,white):'')+(team.catch?circle(mark(team.grab),23,6,mint):'')+
            txt(485,50,'#'+(team.runner+1)+' suelta '+clock(team.launch)+' s    →    #'+(team.next+1)+' atrapa '+clock(team.grab)+' s',21);
        }
        return put(0,181+i*165,line);
      }).join('');
      const controls=p<0||s.show?'':vote?options('route',['☀ Sol','☂ Sombra'],s.vote[p])
        :p===t.runner?seaArtAction('pass',t.pass?t.fast?'¡Pase de oro!':'Pase enviado':d>=6.9?'Tiempo agotado':gold?'¡Soltar +1!':'Soltar',t.pass||d>=6.9,t.pass||gold)
        :p===t.next?seaArtAction('catch',t.catch?'¡Hecho!':t.pass?'¡Atrapa!':'Espera el pase',!t.pass||t.catch,t.pass)
        :seaArtAction('cheer',s.cheer[p]?s.cheer[p]>0?'¡Impulso!':'Fuera de oro':gold?'¡Animar +1!':'Anima en oro',!!s.cheer[p],gold);
      const role=p<0?'':p===t.runner?'Te toca soltar.':p===t.next?'Te toca atrapar.':'Te toca animar.';
      const hint=vote?order+'. '+role+' La mayoría decide la ruta (+2).':s.show&&t?(!t.pass?'Faltó soltar.':!t.catch?'Faltó atrapar antes de 3,10 s.':
          'Recepción en '+Math.round((t.grab-t.launch)*1000)+' ms · '+(t.fast?'Oro +1':t.launch<s.gold?'Pase antes del oro':'Pase después del oro')):
        s.show?'Marcas desde la salida. La franja señala el oro.':
        p<0?'Soltad en oro y atrapad antes de que acabe el tiempo.':p===t.runner?'Suelta en oro (+1) y deja tiempo para atrapar.':p===t.next?'Atrapa en cuanto suelte '+g.names[t.runner]+'.':'Anima una vez en oro. Si el pase llega, sumáis 1 extra.';
      return render(g,p,scene('#0caccd','#ffcb7c',a),hint,controls);
    }
  };
  // La terraza · cabaré sobre los tejados
  const loungeGold='#ffcc77',loungeDark='#301636';
  const loungeStar=shape('M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z','#fff2ab');
  const loungeBackdrop='<defs><linearGradient id="velvet"><stop stop-color="#4c0c39"/><stop offset=".48" stop-color="#cc2557"/><stop offset="1" stop-color="#660f3c"/></linearGradient>'+
    '<linearGradient id="brass" x2="0" y2="1"><stop stop-color="#fffdd5"/><stop offset=".45" stop-color="#ffc554"/><stop offset=".6" stop-color="#b75c27"/><stop offset="1" stop-color="#ffdc8a"/></linearGradient>'+
    '<pattern id="hotel" width="21" height="27" patternUnits="userSpaceOnUse">'+box(6,5,8,14,'#ffc07959',1)+'</pattern></defs>'+
    circle(629,109,66,'#ffb7621a')+circle(629,109,50,'#ffb7622f')+circle(629,109,39,'#ffe9b0')+
    rep(12,i=>{
      const h=65+i*77%123;
      return put(72+i*61,341,box(-30,-h,60,h,'#442657',2)+box(-20,-h-12,40,13,'#442657',2)+box(-28,-h,56,h,'url(#hotel)',0)+
        (i%3?'':box(-1,-h-56,3,44,'#4c305d')+circle(0,-h-56,3,'#ff7474')));
    })+
    box(0,297,840,153,'#321938',0)+rep(22,i=>box(3+i*39,306,32,55,'#512341',4))+
    box(0,297,840,7,'url(#brass)')+box(0,362,840,88,'#78334b',0)+
    rep(17,i=>lane('M'+(118+i*38)+' 362l'+((i-8)*23)+' 96','#421738',3))+
    rep(2,i=>'<g transform="translate('+840*i+' 0) scale('+(i?-1:1)+' 1)">'+
      rep(4,j=>put(j*29,0,shape('M-42 -3H55Q55 86 -31 233Q30 314 17 381Q-28 402 -54 381V0Z','url(#velvet)','#591039',3)+
        shape('M-32 233Q0 304 -3 367','none','#f95d6244',6)))+
      shape('M0 199Q46 234 76 212L74 233Q39 253 0 224Z','url(#brass)')+
      lane('M67 232Q101 258 72 273',loungeGold,5)+shape('M74 267l12 35h-26Z','url(#brass)')+circle(74,268,7,loungeGold)+
      box(166,0,3,58,loungeGold)+shape('M151 64L166 49L181 64L166 93Z','#ffbf6a','#8e4046',3)+circle(166,67,8,'#fff6bb')+'</g>')+
    box(0,394,840,56,loungeDark,0)+box(0,392,840,5,'url(#brass)');
  function loungeDrink(order){
    const juice=['#fc5470','#ffac28','#0edcc3'][order],rim=['#ffcc6d','#ceff89','#ff8199'][order];
    const glass=['M-27 -68H27L18 -6H-18Z','M-33 -67H33L0 -23Z','M-19 -82H19Q34 -42 10 -27H-10Q-34 -42 -19 -82Z'][order];
    const fill=['M-22 -50H22L15 -9H-15Z','M-22 -56H22L0 -28Z','M-19 -64H19Q24 -35 8 -30H-8Q-24 -35 -19 -64Z'][order];
    return box(-20,-7,40,6,white)+box(-3,-34,6,30,white)+shape(glass,'#c6f6ff64',white,4)+shape(fill,juice)+
      lane('M-5 -43L-14 -82L-28 -88',white,5)+circle(20,-68,15,white)+circle(20,-68,13,rim)+
      rep(3,k=>put(20,-68,lane('M0 -12V12',white,2),k*60))+
      circle(-8,-43,4,'#fff7')+circle(4,-51,3,'#fff9')+lane('M-16 -57L-13 -50',white,3);
  }
  const loungeOlive=circle(0,2,27,loungeDark)+circle(0,0,24,'#608624')+circle(-2,-4,20,'#b1da32')+
    circle(7,-6,11,'#647219')+circle(9,-7,9,'#ff4a35')+circle(11,-11,3,'#ffbc74')+
    shape('M-19 -6Q-17 -18 -5 -18Q-12 -13 -14 -5Z','#f3ffac');
  games[37]={
    init(g){g.limit=45;g.s={lift:people(g,()=>0),angle:0,olive:0,served:0,progress:0,fall:0,toast:0,spill:0}},
    act(g,p,a){if(a==='lift')g.s.lift[p]=g.t+.2},
    tick(g){
      const s=g.s;if(s.fall>g.t)return;
      let force=0;
      s.lift.forEach((v,i)=>{if(v>g.t)force+=(i%2?-1:1)/Math.ceil((g.names.length-i%2)/2)});
      const wave=Math.sin(g.t*1.52)*14+Math.cos(g.t*.82)*8+(Math.floor(g.t/7)%2?-9:9);
      // La inercia se acorta al soltar. Cada pedido añade algo más de vaivén.
      s.angle+=(force*32+wave*(.95+s.served*.14)-s.angle)*.135;
      s.olive+=s.angle*.33;
      if(Math.abs(s.olive)>=242){
        s.spill=Math.sign(s.olive);s.olive=s.angle=0;s.progress=Math.max(0,s.progress-3);s.fall=g.t+1.5;
      }else{
        const distance=Math.abs(s.olive);
        // El último medio segundo exige detener la aceituna en la zona central.
        if(s.progress<9.5)s.progress=Math.min(9.5,s.progress+(distance<65?.06:distance<150?.044:.006));
        else if(distance<65&&Math.abs(s.angle)<12)s.progress=Math.round((s.progress+.05)*100)/100;
        else s.progress=9.5;
        if(s.progress>=10){
          s.served++;g.scores.fill(s.served);s.progress=s.olive=0;s.toast=g.t+1.2;
          if(s.served===3)g.done=true;
        }
      }
    },
    bot(g,p){const s=g.s;if((s.olive+s.angle*3)*(p%2?1:-1)>23)s.lift[p]=g.t+.43},
    view(g,p){
      const s=g.s,t=g.t,fall=s.fall>t,ok=s.toast>t,order=Math.min(2,s.served);
      const serve=s.progress>=9.5;
      const tilt=Math.round(cap(s.angle*.49,-14,14)),low=s.olive+s.angle*2.6;
      const side=fall||Math.abs(low)<65?-1:Number(low>0),center=Math.abs(s.olive)<65;
      let a=loungeBackdrop+rep(2,i=>put(i?674:166,73,shape('M0 0L-70 400H121Z','#ffeb9a15'),(i?28:-28)+Math.sin(t*1.6)*7))+
        rep(10,i=>put(196+i*50,83+(i*29)%65,loungeStar,0,.52+.31*Math.sin(t*3+i)))+
        box(224,10,392,64,loungeDark,19)+box(228,14,384,56,'url(#brass)',16)+box(232,18,376,48,loungeDark,13)+
        txt(420,50,ok?'¡SERVIDO!   '+s.served+' / 3':['FRESA','MANGO','MENTA'][order]+'   ·   PEDIDO '+(order+1)+' / 3',24,loungeGold,900)+
        rep(14,i=>circle(257+i*25,72,8,loungeDark)+circle(257+i*25,72,5,i<s.progress*1.4?'#fff5b4':'#844355'));
      a+=all(g,i=>{
        const team=i%2,count=Math.ceil((g.names.length-team)/2),lift=s.lift[i]>t;
        const x=420+(team?1:-1)*(150+(Math.floor(i/2)-(count-1)/2)*62);
        const y=341-(lift?12:0)+Math.sin(t*5+i)*2;
        const reach=242+(x-420+(team?22:-22))*Math.tan(tilt*Math.PI/180)-y;
        const hand=team?23:-23;
        const sleeve=lane('M'+hand+' 18V'+reach,ink,13)+lane('M'+hand+' 10V'+reach,lift?C[i]:'#60516d',7)+
          box(hand-7,reach+5,14,9,white,2)+circle(hand,reach,10,white);
        return put(x,y,box(-25,32,50,8,'#1a0b2577')+(i===p?circle(0,0,33,mint):'')+
          sleeve+put(-hand,18,box(-6,-32,12,35,ink)+circle(0,-32,8,white),(team?1:-1)*(lift?12:145))+
          face(i)+box(-20,-27,40,8,ink)+box(-14,-42,28,17,ink,3)+box(-14,-33,28,6,C[i],1)+
          shape('M-12 5L0 10L12 5V17L0 12L-12 17Z',ink)+txt(0,32,i+1,19,ink));
      });
      const danger=Math.abs(s.olive)>150;
      a+=put(420,223,box(-269,-6,538,25,loungeDark)+box(-266,-7,532,20,'url(#brass)')+
        box(-248,-2,496,9,danger?'#ff3e47':'#b33143')+box(-150,-2,300,9,'#60d7a1')+box(-65,-3,130,11,mint)+
        rep(2,i=>put(i?210:-210,0,loungeDrink(order),-tilt*.23,.87))+
        (fall?'':put(s.olive,-31,(danger?circle(0,0,32+3*Math.sin(t*18),'#ff434984'):center?circle(0,0,31,'#eeff8750'):'')+loungeOlive,s.olive*2.28)),tilt);
      if(fall){
        const d=1.5-s.fall+t;
        a+=put(420+s.spill*(242+100*d),193+580*d*d,loungeOlive,d*400)+sign(420,164,'¡AL SUELO!',282,'#ff7b71',ink,52,26);
      }
      if(serve)a+=sign(420,109,center&&Math.abs(s.angle)<12?'¡Quietos!':'Centra y estabiliza',306,ink,mint,46,25)+
        box(282,132,276,8,ink)+box(282,132,552*(s.progress-9.5),8,mint);
      if(ok&&!fall)a+=rep(16,i=>put(184+i*31,96+(1.2-s.toast+t)*(89+i*51%170),loungeStar,i*57+t*122,1.3));
      a+=rep(2,i=>sign(245+i*350,422,(side===i?'↑ ':'')+(i?'DERECHA':'IZQUIERDA'),224,side===i?loungeGold:loungeDark,side===i?loungeDark:white,42,24))+
        txt(420,430,fall?'¡AY!':center?'EXTRA':danger?'¡OJO!':'BIEN',23,danger?'#ff8271':mint);
      return render(g,p,scene('#20144a','#ff8373',a),serve?'Medio segundo en el centro y sin balanceo para servir.':'Levantad el lado indicado y soltad al centrar. En verde lima servís más rápido.',
        btn('lift',1,serve&&center&&Math.abs(s.angle)<12?'Suelta · sirve':p%2?'Subir derecha ↗':'↖ Subir izquierda',s.lift[p]>t,true));
    }
  };
  // La plaza. La identidad y el destino de cada participante salen del servidor por separado.
  const shops=['Pan','Flores','Helado','Fruta'];
  const plazaArtShadow=(x,y,r,c='#25132740')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.26}" fill="${c}"/>`;
  const marketColors=['#be492d','#147664','#764cb0','#b32658'];
  const marketGoods=[
    put(0,0,box(-24,-11,48,22,'#893a1c')+box(-23,-10,46,17,'#ffb342')+rep(3,k=>put(-14+10*k,0,shape('M0 -9Q8 -6 9 2Q3 1 0 -9','#fff0ad'))),-32),
    shape('M-2 21V-5M0 19Q20 21 18 5Q3 5 0 19','#9acf43','#245e38',3)+rep(8,k=>put(0,-5,box(-5,-17,10,16,k%2?'#ff9023':'#ffdf55'),k*45))+circle(0,-5,8,'#743b26')+circle(-2,-7,3,'#b86b34'),
    shape('M-13 -2L0 22L13 -2Z','#ea9642','#7d3b20',2)+shape('M-7 1L4 10M6 1L-3 10','none','#ffda7c',2)+circle(0,-8,14,'#ff759e')+box(-16,-5,32,8,'#ffafce')+shape('M-8 -10Q-6 -17 1 -16','none',white,3)+circle(4,-20,4,'#c53047'),
    put(0,0,shape('M-22 -8A22 22 0 0 0 22 -8Z','#38ad69','#184f46',2)+shape('M-19 -8A19 19 0 0 0 19 -8Z','#ecf6b2')+shape('M-16 -8A16 16 0 0 0 16 -8Z','#ff5148')+rep(3,k=>box(-9+8*k,k===1?0:-5,3,5,ink)),16)
  ];
  const marketIcon=j=>`<svg width="30" height="30" viewBox="-25 -25 50 50" aria-hidden="true" style="vertical-align:middle;pointer-events:none">${marketGoods[j]}</svg>`;
  const plazaArtStalls=(()=>{
    const tile=shape('M0 12L24 0L48 12L24 24Z','#ffd195','#ad5d47',1)+shape('M17 12L24 8L31 12L24 16Z','#d6835a');
    let a=`<defs><pattern id="plazaTile" width="48" height="24" patternUnits="userSpaceOnUse">${tile}</pattern>
      <linearGradient id="plazaLight" x2=".28" y2="1"><stop stop-color="#c88a59"/><stop offset=".25" stop-color="#ffe2aa"/><stop offset="1" stop-color="#ffc079"/></linearGradient>
      ${rep(4,j=>'<g id="goods'+j+'">'+marketGoods[j]+'</g>')}</defs>`+box(0,0,840,450,'url(#plazaTile)',0);
    a+=rep(4,j=>{
      const color=marketColors[j];
      return put(12+j%2*425,7+Math.floor(j/2)*227,
        box(0,5,391,202,'#914634',15)+box(0,0,391,202,'#713c37',15)+box(6,6,379,190,'url(#plazaLight)',12)+
        rep(4,i=>shape('M'+(7+i*95)+' 60v130','none','#9a4d2922',2))+
        box(5,178,381,18,'#9b5031',6)+box(6,177,379,6,'#e58a42',3)+
        rep(10,i=>put(24+38*i,173,'<use href="#goods'+j+'"/>',i%2?12:-9,.73))+
        rep(14,k=>{
          const x=10+k*26.5,c=k%2?white:color;
          return box(x,22,26.5,35,'#632d2840',10)+box(x,2,26.5,48,c,9)+box(x,11,26.5,26,c,0)+box(x,30,26.5,19,'#6d202328',10)
        })+
        sign(195,26,'',174,ink,white,43)+put(137,26,'<use href="#goods'+j+'"/>',0,.85)+txt(215,35,shops[j],26)
      )
    });
    return a+rep(6,i=>put(420,26+i*79,plazaArtShadow(3,10,19)+circle(0,0,17,'#994a36')+circle(0,-4,14,'#2d7053')+circle(-4,-9,10,'#88bd55')+circle(4,-4,4,'#ff944b')));
  })();
  function plazaSetup(g){
    const s=g.s;
    s.closed=rand(4);s.goals=people(g,()=>rand(4));s.moves=people(g,()=>-1);
  }
  const marketBackup=(s,i)=>(s.goals[i]+1+s.round%3)%4;
  const marketTarget=(s,i)=>s.goals[i]===s.closed?marketBackup(s,i):s.goals[i];
  function marketPlaces(spots){
    const used=[0,0,0,0];
    return spots.map(j=>{
      const n=used[j]++,count=spots.filter(x=>x===j).length;
      return [58+j%2*425+n%4*94+(4-Math.min(4,count))*47,
        107+Math.floor(j/2)*227+Math.floor(n/4)*42-(count>4?20:0)-(count>8?13:0)]
    })
  }
  games[38]={
    init(g){
      g.limit=90;
      const order=arr(12,i=>i);
      g.s={round:0,show:false,guide:rand(g.names.length),avatar:people(g,()=>order.splice(rand(order.length),1)[0]),spots:arr(12,i=>i%4),votes:people(g,()=>-1),history:[],closures:[]};
      plazaSetup(g);
    },
    act(g,p,a,v){
      const s=g.s;
      if(g.t>=72&&g.t<86&&a==='guess'&&p!==s.guide)throwVote(s,p,v,g.names.length);
      else if(g.t<72&&!s.show&&a==='walk'&&v>=0&&v<4)s.moves[p]=v;
    },
    tick(g){
      const s=g.s;
      if(g.t>=72){
        if(!s.reveal&&g.t>=86){s.reveal=true;s.votes.forEach((v,i)=>{if(v===s.guide)g.scores[i]+=2});if(tally(s,g.names.length)!==s.guide)g.scores[s.guide]+=2}
        return;
      }
      phases(g,12,8,6,()=>plazaSetup(g),()=>{
        s.from=s.spots;s.spots=arr(12,()=>rand(4));
        s.moves.forEach((v,i)=>{
          if(v>=0){s.spots[s.avatar[i]]=v;if(v===marketTarget(s,i))g.scores[i]++}
        });
        s.history=[...s.history.slice(-2),s.spots];
        s.closures=[...s.closures.slice(-2),s.closed];
      });
    },
    bot(g,p){
      const s=g.s;
      if(g.t>=72){if(s.votes[p]<0)games[38].act(g,p,'guess',rand(g.names.length));return}
      if(stamp(g,12)>3&&!s.show&&s.moves[p]===-1)s.moves[p]=p===s.guide||isBot(g,s.guide)?marketTarget(s,p):s.goals[p];
    },
    publicState(g,p){
      const s=g.s;
      const clue=isBot(g,s.guide)&&g.t<72&&!s.show&&stamp(g,12)>3?'Se rumorea que cierra '+shops[s.closed]+'.':'';
      return {...s,clue,guide:s.reveal||p===s.guide?s.guide:-2,closed:s.show||p===s.guide?s.closed:-1,avatar:mask(s.avatar,p),goals:mask(s.goals,p),moves:mask(s.moves,p),votes:mask(s.votes,p),
        replay:s.reveal?people(g,i=>s.history.map(row=>row[s.avatar[i]])):null,caught:s.reveal&&tally(s,g.names.length)===s.guide}
    },
    view(g,p){
      const s=g.s.clue==null?games[38].publicState(g,p):g.s,voting=g.t>=72,identify=p>=0&&p===s.guide,d=stamp(g,12);
      const success=p>=0&&s.show&&s.moves[p]===marketTarget(s,p);
      let a=plazaArtStalls;
      if(voting&&!s.reveal){
        // Solo trayectos ya vistos, incluidos los figurantes. Ninguna clave de asiento.
        a+=box(0,0,840,450,'#321b29ec',0)+txt(185,49,'Cierres  4 → 5 → 6',27)+
          s.closures.map((shop,j)=>sign(424+j*153,40,shops[shop],141,'#a63345',white,44,22)).join('');
        a+=rep(12,i=>put(116+i%4*203,119+Math.floor(i/4)*110+(i>=4?42:0),
          box(-95,-39,191,80,'#fce5b8',14)+circle(-68,0,21,ink)+txt(-68,7,i+1,19)+
          s.history.map((row,j)=>put(-23+j*45,0,
            (row[i]===s.closures[j]?circle(0,0,22,'#ee7772')+lane('M-16 -16L16 16M-16 16L16 -16','#871c39',5):'')+'<use href="#goods'+row[i]+'"/>',0,.91)).join('')));
      }else if(voting){
        a+=box(0,0,840,450,'#321b29bb',0);
        const cols=Math.ceil(g.names.length/2);
        a+=all(g,i=>{
          const guide=s.reveal&&s.guide===i,sel=p>=0&&s.votes[p]===i;
          const marks=s.replay?.[i];
          return put(420+(i%cols-(cols-1)/2)*202,110+Math.floor(i/cols)*210,
            box(-95,-88,190,176,guide?mint:sel?'#ffd356':white,16)+box(-89,-82,178,164,ink,13)+
            put(0,-44,face(i,true),0,.87)+txt(0,13,g.names[i].slice(0,11),19,C[i])+
            (marks?marks.map((j,k)=>put(-52+k*52,49,'<use href="#goods'+j+'"/>',0,g.t-86>=k?.94:.45)).join(''):
              txt(0,55,sel?'✓ Tu voto':p===i?'Tú':'?',23,sel?mint:white)))
        })
      }else{
        const travel=s.show?cap((d-8)/1.1,0,1):1,places=marketPlaces(s.spots),start=s.show?marketPlaces(s.from):places;
        if(s.show)a+=put(12+s.closed%2*425,7+Math.floor(s.closed/2)*227,
          '<g transform="translate(0 50) scale(1 '+travel+')">'+rep(10,k=>box(6,k*14,379,13,'#754354ed',3))+'</g>'+
          sign(332,27,'CERRADO',105,'#951838',white,33,15));
        else if(p>=0){
          const j=s.moves[p], [x,y]=places[s.avatar[p]];
          if(j>=0)a+=lane('M'+x+' '+y+'Q420 225 '+(207+j%2*425)+' '+(34+Math.floor(j/2)*227),ink,5,'5 7')+
            sign(338+j%2*425,34+Math.floor(j/2)*227,'✓',52,ink,mint,38,28);
        }
        a+=places.map(([tx,ty],i)=>{
          const mine=p>=0&&s.avatar[p]===i,hop=Math.sin(travel*Math.PI);
          const x=start[i][0]*(1-travel)+tx*travel,y=start[i][1]*(1-travel)+ty*travel;
          const tone=mine&&s.show&&!success?'#ff947d':mint;
          return plazaArtShadow(x,y+21,22)+put(x,y-hop*20+Math.sin(g.t*4+i)*2,
            (mine?circle(0,-2,26+Math.sin(g.t*6)*2,tone):'')+
            put(0,0,face(i%8,true),hop*Math.sin(d*18)*15,.61)+
            sign(24,2,mine&&s.show&&travel===1?(success?'+1':'×'):i+1,36,mine?tone:ink,mine?ink:white,31,20)+
            (mine&&success&&travel===1?rep(5,k=>put(0,0,txt(0,-30,'✦',17,'#fff'),k*72+g.t*45)):''))
        }).join('');
      }
      const title=voting?s.reveal?'Guía · '+g.names[s.guide]:'¿Quién era el guía?  '+Math.ceil(86-g.t)+' s':s.show?'Cerrado · '+shops[s.closed]:'Paseo '+(s.round+1)+' de 6 · '+Math.ceil(8-d)+' s';
      a+=sign(420,voting&&!s.reveal?195:225,title,s.reveal?490:358,ink,white,39,23);
      let hint='Si cierra tu destino, elige tu alternativa. Solo el guía sabe qué puesto cerrará. ¡Pedid pistas!';
      if(p>=0&&!voting)hint='Turista '+(s.avatar[p]+1)+' · '+(s.show?
        (success?'¡Compra hecha! +1':'Sin punto. Tocaba '+shops[marketTarget(s,p)]+'.') :
        '<strong>'+shops[s.goals[p]]+'</strong>. Si cierra, ve a <strong>'+shops[marketBackup(s,p)]+'</strong>. '+(identify?'Eres guía. Cierra '+shops[s.closed]+'. Da pistas.':'Busca al guía.'));
      if(voting)hint=s.reveal?(s.caught?'¡Guía descubierto!':'El guía escapa y suma 2.')+' Estos fueron los tres últimos destinos.':identify?'¡Disimula! El grupo busca al guía.':'Números de turista · × si visitó un cierre. Vota por nombre según las pistas.';
      return render(g,p,scene('#b75d42','#d77c53',a),hint+(s.clue?' '+s.clue:''),voting?!identify&&!s.reveal?names(g,p,'guess',s.votes[p]):'':s.show?'':options('walk',shops.map((name,j)=>marketIcon(j)+' '+name),s.moves[p]),false);
    }
  };
  const songs=[['Luna de miel','Cuna de piel'],['Baila la foca','Baila la loca'],['Sol y canela','Soy la abuela'],['Dame jamón','Dame jabón'],['Ven a mi lado','Ven a mi lago'],['Canta el gallo','Salta el rayo'],
    ['Mueve los pies','Llueve otra vez'],['Dame un beso','Dame un queso'],['Gira la bola','Mira la ola'],
    ['Bajo la luna','Trajo la tuna'],['Con mi vecino','Con mi pepino'],['Vuela la cometa','Suena la trompeta']];
  function band(g){const s=g.s;const pool=people(g,i=>i).filter(i=>!s.solos.includes(i));s.alt=pool[rand(pool.length)];s.solos.push(s.alt);s.swap=rand(2);s.votes=people(g,()=>-1)}
  const plazaArtStage=box(0,255,840,195,'#281946',0)+
    rep(19,i=>shape('M'+(230+i*21)+' 255L'+(i*111-579)+' 450','none','#cb7fea70',1.5))+
    rep(8,i=>box(0,255+i*i*4,840,1.5,'#dc7ffc65',0))+
    rep(2,i=>put(38+i*764,101,box(-35,-14,70,166,'#140f30',6)+box(-30,-9,60,155,'#392454',6)+
      rep(2,j=>circle(0,30+74*j,29,'#170f32')+circle(0,30+74*j,25,i?'#6ae9ff':'#fe84ba')+circle(0,30+74*j,22,'#251d44')+circle(0,30+74*j,11,'#44306a'))))+
    rep(19,i=>put(i*47,439,circle(0,0,17,'#17112c')+box(-19,12,38,28,'#17112c')+box(12,-27-i%3*5,6,36,i%2?'#73daff':'#ff739e',3),i%2?19:-13));
  const plazaArtMic=put(33,8,box(-5,-5,10,37,ink,4)+box(-3,6,6,13,'#6a5a9a',1)+circle(0,-6,12,ink)+circle(0,-6,10,'#c9bbff')+box(-10,-8,20,4,'#736890'),-24);
  function plazaArtConcert(d,singing){
    const power=singing?1:.35;
    return plazaArtStage+
      rep(28,i=>{
        const h=12+Math.round(power*(70+55*Math.cos(d*7+i*.65)));
        return box(87+i*24,243-h,18,h,i%2?'#ed72dc88':'#6febffc0',4)
      })+
      rep(6,i=>put(34+i*154,0,shape('M-16 0H16L79 371H-79Z',i%2?'#6ffaff24':'#ff87ec32')+
        box(-22,-7,44,30,ink,6)+box(-16,17,32,8,white),Math.sin(i*2+d*2)*22))+
      rep(8,i=>circle(90+i*94,6,4,(Math.floor(d*4)+i)%4?white:mint));
  }
  games[39]={
    init(g){g.limit=60;g.s={round:0,show:false,base:rand(songs.length),solos:[]};band(g)},
    act(g,p,a,v){if(!g.s.show&&a==='vote'&&stamp(g,20)>=8)throwVote(g.s,p,v,g.names.length)},
    tick(g){
      const s=g.s;
      phases(g,20,16,3,()=>band(g),()=>{
        s.found=tally(s,g.names.length)===s.alt;
        if(!s.found)g.scores[s.alt]+=2;
        else s.votes.forEach((v,i)=>{if(i!==s.alt)g.scores[i]+=v===s.alt?2:1})
      });
    },
    bot(g,p){if(g.s.votes[p]<0)games[39].act(g,p,'vote',rand(g.names.length))},
    publicState(g,p){
      const s=g.s;
      const line=p<0?'':songs[(s.base+s.round)%songs.length][s.swap^(p===s.alt?1:0)];
      const chorus=people(g,i=>isBot(g,i)&&stamp(g,20)>=3&&stamp(g,20)<8?g.names[i]+' · «'+songs[(s.base+s.round)%songs.length][s.swap^(i===s.alt?1:0)]+'»':'').filter(Boolean).join('   /   ');
      const pair=songs[(s.base+s.round)%songs.length];
      return {round:s.round,show:s.show,line,chorus,total:s.votes.filter(v=>v>=0).length,
        counts:s.show?people(g,i=>votesFor(s,i)):null,normal:s.show?pair[s.swap]:'',odd:s.show?pair[1-s.swap]:'',alt:s.show?s.alt:-1,found:s.show&&s.found,votes:mask(s.votes,p)}
    },
    view(g,p){
      const s=g.s.line==null?games[39].publicState(g,p):g.s,d=stamp(g,20),line=s.line;
      const singing=d>=3&&d<8,beat=(d-3)*[2,1.6,2.4][s.round],style=['Como un robot','A lo ópera','A ritmo de rap'][s.round];
      const title=s.show?(s.found?'¡Pillado! ':'Se escapó · ')+g.names[s.alt]:d<3?style+' · '+Math.ceil(3-d):singing?'¡Todos! · '+style:'¿Quién cantaba diferente? · '+Math.ceil(16-d)+' s';
      const neon=['#68edff','#ffcd57','#fc8be8'][s.round];
      let a=plazaArtConcert(d,singing)+
        rep(2,i=>put(i?741:99,62,circle(0,0,38,ink)+circle(0,0,32,neon)+circle(0,0,27,ink)+
          put(0,0,rep(4,k=>put(0,0,shape('M-3 -23L-1 -14H2L4 -23Z','#bfbeff88'),k*90)),90*d)+circle(0,0,11,neon)+circle(0,0,4,ink)))+
        box(147,16,546,72,neon,22)+box(152,21,536,62,'#191536',18)+txt(420,61,title,25)+
        rep(16,k=>box(183+k*30,94,23,7,k<(d<3?d/3:singing?(d-3)/5:s.show?1:(16-d)/8)*16?neon:ink));
      if(d<8){
        // Cuatro pulsos por frase, aun si una letra tiene más palabras que la otra.
        const count=singing?Math.floor(beat)%4:Math.floor(d);
        a+=rep(4,j=>put(348+j*48,205,circle(0,0,17,ink)+circle(0,0,14,j===count?mint:'#65517e')+
          txt(0,6,j+1,17,j===count?ink:white)));
        if(p>=0){
          const words=line.split(' '),step=beat%4*words.length/4;
          let cursor=420-(line.length+1)*10;
          a+=box(146,118,548,70,'#150c30ed',19)+words.map((word,j)=>{
            const w=(word.length+1)*20,x=cursor+w/2;cursor+=w;
            const on=singing&&Math.floor(step)===j;
            return (on?circle(x,129-10*Math.sin(step*Math.PI%Math.PI),7,mint):'')+txt(x,167,word,32,on?mint:white);
          }).join('')
        }else a+=sign(420,153,singing?'¡Otra vez al uno!':'Tema '+(s.round+1)+' de 3 · Mirad vuestra letra',490,ink,white,53,25);
      }else if(s.show){
        a+=sign(420,151,'«'+s.normal+'»   /   «'+s.odd+'»',620,ink,white,55,25)+
          rep(38,k=>put((k*89+12*d)%840,(k*53+125*(d-16))%450,box(-3,-6,6,12,C[k%8],1),d*190+k*11))
      }else a+=sign(420,148,s.total+' de '+g.names.length+' votos',246,ink,white,46,24);
      a+=all(g,i=>{
        const active=s.show&&i===s.alt,x=420+(i-(g.names.length-1)/2)*Math.min(166,770/g.names.length);
        const sel=p>=0&&s.votes[p]===i;
        const y=275+(singing?Math.sin(beat*Math.PI*2+i)*10:3*Math.sin(d*4+i));
        const hair=[
          shape('M-23 -13Q-18 -38 3 -32L-1 -40L24 -23L19 -11L5 -20L-5 -14L-4 -21Z',ink),
          box(-24,-31,47,15,ink,6)+box(-28,-20,56,5,white)+circle(0,-24,4,C[i]),
          rep(5,k=>circle(-18+k*9,-19-Math.sin(k*.8)*9,9,ink)),
          shape('M-21 -15Q-22 -35 2 -32Q27 -30 20 -15Z',ink)+box(-13,-21,43,6,neon)
        ][i%4];
        return plazaArtShadow(x,339,46)+put(x,y,
          (active?shape('M-13 -87H13L53 72H-53Z','#ffe68077'):'')+
          (s.show?sign(0,-79,(active?'★ ':'')+s.counts[i],72,active?mint:ink,active?ink:white,35,22):
            d>=8?txt(0,-67,sel?'✓':'?',37,sel?mint:C[i]):'')+
          (sel?circle(0,0,45,mint):'')+
          put(0,0,face(i)+hair+
            box(-26,-13,7,18,neon,4)+box(19,-13,7,18,neon,4)+
            shape('M-17 14L0 22L17 14V33H-17Z',ink)+txt(0,32,i+1,15,white)+
            (singing?circle(0,5,5+2*Math.cos(beat*6),ink):''),singing?Math.sin(d*7+i)*6:0,1.36)+
          plazaArtMic+circle(36,21,7,C[i])+
          (singing?put(-36,-41+10*Math.sin(d*6+i),txt(0,0,'♪',28,white),-18):''))+
          sign(x,375,g.names[i].slice(0,8),92,active?mint:C[i],ink,34,15);
      });
      a+=rep(18,k=>put(18+k*48,445+Math.sin(d*7+k)*6,box(-5,-33,10,42,ink)+box(-3,-32,6,29,k%2?neon:'#ff88ab'),24*Math.sin(d*4+k)));
      const hint=s.show?(s.found?'¡El coro acierta! ':'¡Gana la voz distinta! ')+g.names[s.alt]+' cantaba «'+s.odd+'».':
        p<0?s.chorus||(d<8?'Cantad vuestro estribillo a la vez. Una persona tiene otra letra.':'Votad en el móvil a quien llevaba otra letra.'):
        d<8?(singing?'¡Canta!':'Prepara tu voz')+' <strong>«'+line+'»</strong>'+(s.chorus?'<br>'+s.chorus:''):
          s.votes[p]>=0?'Voto registrado. Puedes cambiarlo.':'Vota a quien llevaba otra letra.';
      return render(g,p,scene('#140e3d',['#4345b9','#b13850','#ab318f'][s.round],a),hint,d>=8&&!s.show?names(g,p,'vote',s.votes[p]):'');
    }
  };
  const poses=['Detrás','Delante','Agachado'];
  const plazaArtGroup=j=>String.fromCharCode(65+j);
  const gardenRose=rep(5,k=>put(0,0,circle(0,-7,7,'#ffb8a5'),k*72))+circle(0,0,8,'#de6681')+circle(0,0,4,'#ffe4a8');
  const gardenHeart=shape('M0 9C-24 -6 -6 -16 0 -7C6 -16 24 -6 0 9','#ff627c',white,2);
  const gardenLens=box(-32,-17,64,39,'#462d42',7)+box(-29,-14,58,18,'#ffce87',5)+box(-16,-23,32,12,'#462d42',3)+
    circle(0,2,20,white)+circle(0,2,17,ink)+circle(0,2,11,'#396481')+circle(-4,-2,5,white)+circle(22,-7,3,'#eb425a');
  const plazaArtGarden=(()=>{
    const villa=box(-44,-36,88,36,'#ffe8bd',0)+shape('M-51 -36L-40 -47H39L50 -36Z','#c6604b')+
      box(-12,-66,24,66,'#ffce91',0)+shape('M-17 -64L0 -80L17 -64Z','#a94e49')+
      circle(0,-53,7,white)+lane('M0 -58V-53L5 -52',ink,2)+rep(5,j=>box(-37+j*16,-24,10,26,'#79465b',5));
    return shape('M0 166Q182 46 386 148T840 106V215H0Z','#7cb7a3')+
      shape('M0 135Q168 113 385 196Q701 108 840 153V200H0Z','#458e86')+
      put(218,190,villa)+rep(9,i=>put(111+i*70+(i===2?36:0),189,shape('M-9 0Q-7 -94 0 -84Q8 -62 12 0Z','#216660')+shape('M0 -84Q-7 -78 -10 -10L0 -21Z','#4a9778'),0,.38+i%3*.17))+
      box(0,186,840,94,'#56b2b9',0)+rep(12,j=>box(536+j*23%120,189+j*7,62-j*4,4,'#ffefb199'))+
      box(0,269,840,181,'#87b77d',0)+shape('M358 269H482L712 450H128Z','#efc098')+
      box(0,243,840,8,white)+rep(28,j=>box(30*j,246,11,30,white,1))+box(0,274,840,8,'#ffeace')+
      rep(2,i=>put(i?795:45,0,box(-14,50,28,338,white,5)+box(-9,55,7,310,'#efd2c1')+
        rep(9,j=>put(Math.sin(j*2)*13,47+j*41,
          shape('M0 0Q-28 -8 -21 -34Q6 -29 0 0Q12 -31 31 -21Q27 0 0 0','#286954')+gardenRose,j*79,.9+(j%3)*.25))));
  })();
  function photo(g){
    const s=g.s;
    s.pose=people(g,()=>-1);s.win=people(g,()=>false);
    const order=people(g,i=>i);s.place=people(g,()=>order.splice(rand(order.length),1)[0]);
    s.hidden=rand(3);s.refocus=s.round>=2;
  }
  games[40]={
    init(g){g.limit=45;g.s={round:0,show:false};photo(g)},
    act(g,p,a,v){if(a==='pose'&&v>=0&&v<3&&!g.s.show)g.s.pose[p]=v},
    tick(g){
      const s=g.s;
      phases(g,9,6,5,()=>photo(g),()=>{
        s.pose.forEach((v,i)=>{
          const other=s.place.indexOf(s.place[i]^1);
          s.win[i]=v>=0&&v!==s.hidden&&v!==s.pose[other];
          if(s.win[i])g.scores[i]++
        })
      });
      if(s.refocus&&stamp(g,9)>=2.25&&!s.show){
        s.hidden=(s.hidden+1+rand(2))%3;s.refocus=false;
        s.pose=s.pose.map(v=>v===s.hidden?-2:v);
      }
    },
    bot(g,p){const s=g.s;if(!s.show&&s.pose[p]<0&&stamp(g,9)>3)s.pose[p]=(s.hidden+1+s.place[p]%2+(rand(5)?0:1))%3},
    publicState(g,p){return g.s.show?g.s:{...g.s,pose:mask(g.s.pose,p)}},
    view(g,p){
      const s=g.s,n=Math.ceil(g.names.length/2),other=s.place.indexOf(s.place[p]^1);
      const d=stamp(g,9),myGroup=p<0?-1:Math.floor(s.place[p]/2),t=s.show?6:d;
      const column=j=>165+(j+.5)*610/n,row=v=>138+v*101;
      let a=circle(619,102+17*s.round,72,'#fff2c385')+circle(619,102+17*s.round,52,'#fff9d9')+plazaArtGarden+
        put(300+58*s.round+t*8,222+2*Math.sin(t*4),shape('M-25 0H25L15 9H-17Z','#7d3a40')+shape('M-1 -39V-3H-21ZM3 -30V-3H22Z',white))+
        box(0,0,840,450,['#fff0','#ff993322','#fb683131','#81306655','#29124988'][s.round],0)+
        shape('M40 23Q420 121 800 23','none','#ac7059',3)+
        rep(19,j=>put(42+j*42,23+49*(1-((j-9)/9)**2),box(-3,-1,6,12,'#ac7059')+circle(0,14,10+Math.sin(j+t*4)*2,'#fef1b670')+circle(0,14,5,white)))+
        rep(15,i=>put(60+(i*181+t*20)%720,32+(i*67+t*35)%369,shape('M0 0Q-10 -5 0 -12Q10 -5 0 0','#fff3e0ce'),t*65+i*47));
      a+=rep(3,v=>{
        const hidden=v===s.hidden;
        return put(0,row(v),box(38,-44,762,92,hidden?'#38132acd':'#fff8dd21',9)+
          (hidden?lane('M52 -40H788M52 44H788','#ffb691',3,'10 8'):rep(n,j=>put(column(j),0,lane('M-44 -15V-37H-22M22 -37H44V-15M-44 15V37H-22M22 37H44V15',j===myGroup?mint:white,4)+put(0,0,gardenHeart,0,.8))))+
          sign(104,0,(hidden?'× ':'')+poses[v],132,hidden?'#ad2646':ink,white,39,20))
      });
      a+=rep(n,j=>sign(column(j),row(s.hidden)-31,plazaArtGroup(j),40,j===myGroup?mint:ink,j===myGroup?ink:white,28,20));
      a+=all(g,i=>{
        const v=s.show||i===p?s.pose[i]:-1,waiting=v<0||v===s.hidden;
        const x=column(Math.floor(s.place[i]/2)),fail=s.show&&!s.win[i];
        const overlap=s.show&&s.pose[s.place.indexOf(s.place[i]^1)]===v;
        const dx=overlap||waiting?((s.place[i]%2)*2-1)*32:0;
        const pulse=s.show?Math.max(0,1-(d-6)*1.5):0;
        const hat=i%2?box(-21,-27,42,6,ink,3)+box(-14,-41,28,15,ink,4)+box(-14,-32,28,4,'#ffd174'):put(15,-24,gardenRose,0,.8);
        return put(x+dx+(fail?pulse*8*Math.sin(d*30):0),row(waiting?s.hidden:v)+(waiting?7:0)+(s.show?0:Math.sin(t*4+i)*2),
          plazaArtShadow(0,38,31)+(i===p?circle(0,0,38,'#dcff9abc'):'')+
          face(i)+hat+shape('M0 14L-9 10V18ZM0 14L9 10V18Z',ink)+txt(0,32,i+1,19,ink)+
          (fail?circle(0,4,6,C[i])+lane('M-6 6Q0 -2 6 6',ink,3):'')+
          (s.show?sign(dx<0?-30:30,-20,fail?'×':'+1',33,fail?'#9b2248':mint,fail?white:ink,33,21):''),fail?(dx>0?10:-10):0,waiting?.83:1);
      });
      const collisions=[];
      if(s.show)s.place.forEach((seat,i)=>{
        const v=s.pose[i];
        if(seat%2||v<0||v===s.hidden||s.pose[s.place.indexOf(seat+1)]!==v)return;
        const j=seat>>1;
        collisions.push(plazaArtGroup(j));
        a+=put(column(j),row(v),lane('M-25 37H25M-22 30L-30 37L-22 44M22 30L30 37L22 44','#ae2142',6)+
          sign(0,-29,'×2',43,'#ae2142',white,27,17));
      });
      const visible=s.win.filter(Boolean).length;
      a+=box(0,395,840,55,'#fff6dd',0)+shape('M9 9H831V441H9Z','none',white,18)+shape('M14 14H826V436H14Z','none','#d19462',2)+
        txt(420,423,s.show?(collisions.length?'Se tapan · '+collisions.join(' + '):visible===g.names.length?'¡Foto perfecta!':visible+' de '+g.names.length+' en el álbum'):s.refocus?'¡Cambio de objetivo en '+Math.ceil(2.25-d)+' s!':'Fuera de plano · '+poses[s.hidden],24,'#7e293d')+
        sign(420,47,s.show?'¡Foto!   '+visible+' visibles':'FOTO '+(s.round+1)+' / 5 · '+Math.ceil(6-d)+' s',292,d>=5&&!s.show?'#ae2142':ink,white,48,25)+put(282,47,gardenLens)+
        rep(5,k=>put(638+k*31,414,k<s.round+Number(s.show)?gardenHeart:circle(0,0,6,'#dfbb99')));
      if(s.show&&d>=6&&d<6.35)a+='<g opacity="'+(6.35-d)*2+'">'+box(0,0,840,450,white,0)+'</g>';
      if(s.show&&visible&&!collisions.length)a+=rep(visible*3,i=>put(25+i*131%785,17+(i*103+(d-6)*114)%364,gardenHeart,i*71+d*24,.6));
      const hint=p<0?'Elegid alturas distintas dentro de cada pareja.':s.show?(s.win[p]?'¡Has salido en la foto! +1':s.pose[p]===-2?'El cambio te dejó fuera de plano.':s.pose[p]<0?'Se acabó el tiempo.':s.pose[p]===s.hidden?'Te quedaste fuera de plano.':'Tú y '+g.names[other]+' elegisteis '+poses[s.pose[p]]+'. Repartid alturas.') :
        'Grupo '+plazaArtGroup(myGroup)+' · '+(s.pose[p]===-2?'¡Cambió el encuadre! Elige otra altura.':other>=0?'Elige una altura distinta a la de '+g.names[other]+'.':'Elige cualquier altura visible.');
      const controls=poses.map((name,v)=>v===s.hidden?'<button disabled>× '+name+'</button>':btn('pose',v,name,s.pose[p]===v)).join('');
      return render(g,p,scene(['#61bfdf','#6fa9db','#ac80cf','#694092','#221648'][s.round],'#ffe6cc',a),(s.refocus?'Cambiará el encuadre. ':'')+hint,s.show?'':controls);
    }
  };
  // El anuncio es público. Solo la batuta sabe si cambió el gesto antes del foco.
  const pitGold='#ffd078',pitRed='#ff8b79';
  const pitInstruments=[
    shape('M-16 -9Q-25 -5 -17 5Q-11 10 -16 16C-26 33 15 38 14 20Q11 14 7 11Q9 7 12 3Q14 -10 -3 -9Z','#ce592b','#7a2c2d',3)+
      box(-6,-33,6,54,'#532442',1)+box(-9,-36,12,10,pitGold,3)+lane('M-4 -28V23M-1 -28V23',white,1)+lane('M-12 9L-9 16M5 8L8 16',ink,3),
    lane('M-22 -8H6Q18 -8 18 2T6 12H-6Q-18 12 -18 2T-6 -8',pitGold,5)+
      shape('M4 -10Q23 -11 27 -23V6Q23 -5 4 -5Z',pitGold)+box(25,-24,6,32,white)+rep(3,k=>box(-12+k*7,-18,4,24,pitGold,1)),
    box(-22,-7,44,27,'#c53353',3)+lane('M-21 -6L-14 17L-7 -6L0 17L7 -6L14 17L21 -6',pitGold,3)+box(-23,-10,46,6,white)+box(-23,17,46,6,pitGold)+
      lane('M-27 -30L8 -10M27 -30L-8 -10',white,4)+circle(8,-10,4,pitGold)+circle(-8,-10,4,pitGold),
    box(-5,-36,10,63,'#321538',2)+shape('M-5 19L-13 30H13L5 19Z',pitGold)+rep(6,k=>circle(0,-18+6*k,2.4,white))+box(-7,-27,14,4,pitGold)
  ];
  function orchestra(g){
    const s=g.s;s.director=(s.first+s.round)%g.names.length;s.fake=-1;s.signal=rand(2);s.changed=false;
    s.guess=people(g,()=>-1);s.early=people(g,()=>false);
  }
  games[41]={
    init(g){g.limit=60;g.s={first:rand(g.names.length),round:0,show:false,concert:[]};orchestra(g)},
    act(g,p,a,v){
      const s=g.s,d=stamp(g,12);if(v!==0&&v!==1)return;
      if(p===s.director&&d<4&&a==='cue'&&!s.changed){
        if(s.fake>=0&&s.fake!==v)s.changed=true;
        s.fake=v;
      }
      if(p!==s.director&&d>=2&&d<9&&!s.show&&a==='play'&&!s.early[p]){
        s.guess[p]=v;s.early[p]=d<5.2;
      }
    },
    tick(g){
      const s=g.s;
      phases(g,12,9,5,()=>orchestra(g),()=>{
        if(s.fake<0)s.fake=s.signal;
        let hits=0;
        s.guess.forEach((v,i)=>{if(i!==s.director&&s.fake===v){hits++;g.scores[i]+=s.early[i]?2:1}});
        s.won=hits>(g.names.length-1)/2;s.concert.push(s.won);
        if(!s.won)g.scores[s.director]+=2;
      });
      if(stamp(g,12)>=4&&s.fake<0)s.fake=s.signal
    },
    bot(g,p){
      const s=g.s,d=stamp(g,12);
      if(d<4&&s.fake<0)games[41].act(g,p,'cue',rand(3)?s.signal:1-s.signal);
      if(s.guess[p]<0){
        if(d>3&&d<5.2&&!rand(12))games[41].act(g,p,'play',s.signal);
        if(d>6)games[41].act(g,p,'play',rand(3)?s.fake:1-s.fake);
      }
    },
    publicState(g,p){
      const s=g.s,d=stamp(g,12);
      return {...s,changed:p===s.director||s.show?s.changed:null,fake:p===s.director||s.show||(d>=5.2&&d<6.45)?s.fake:-1,guess:s.show?s.guess:mask(s.guess,p),early:s.show?s.early:mask(s.early,p)}
    },
    view(g,p){
      const s=g.s,d=stamp(g,12),boss=p===s.director,cue=d>=5.2&&d<6.45,bet=d>=2&&d<5.2;
      const light=cue||s.show?(s.fake?pitRed:mint):pitGold;
      const phaseEnd=!boss&&d<2?2:boss&&d<4?4:d<5.2?5.2:cue?6.45:d<9?9:12;
      const tempo=4+s.round,beat=Math.sin(d*tempo);
      const title=s.show?(s.won?'¡Gana la orquesta!':'¡Gana la batuta!')+' · '+(s.fake?'Finta':'Real'):
        d<5.2?'Anuncio · '+(s.signal?'Ⅱ Finta':'▶ Real')+(bet?' · ×2':''):cue?s.fake?'Ⅱ   FINTA':'▶   REAL':'¿Seguir o esperar?';
      let a='<defs><linearGradient id="pitBrass"><stop stop-color="#79383f"/><stop offset=".24" stop-color="#ffbf59"/><stop offset=".4" stop-color="#fff3ba"/><stop offset=".65" stop-color="#c27433"/><stop offset="1" stop-color="#662640"/></linearGradient></defs>'+
        box(0,296,840,154,'#55233b',0)+rep(15,i=>lane('M420 190L'+(i*100-280)+' 450','#ffc77930',2));
      a+=rep(2,j=>'<g transform="translate('+(j?840:0)+' 0) scale('+(j?-1:1)+' 1)">'+
        rep(9,i=>put(86+i*29,40+75*Math.sin(i*.48)+i*12,
          box(0,0,26,260,'url(#pitBrass)',4)+box(0,0,26,6,'#ffe4a3')+shape('M3 27L13 14L23 27Z','#492639')+
          box(-1,196,28,5,pitGold)+box(-1,201,28,4,'#653044')))+
        shape('M0 0H330Q183 148 64 165L132 309H0Z','#a61440')+
        rep(4,i=>shape('M'+(80+i*67)+' 0Q91 153 '+(16+i*13)+' 164L'+(27+i*27)+' 310H'+(i*23)+'Q15 144 '+(26+i*65)+' 0','#560f34'))+
        lane('M0 164Q183 163 330 0M0 174Q192 169 348 0','#f8b969',5)+
        rep(8,k=>put(25+k*30,174-0.00155*(25+k*30)**2,lane('M0 0V22',pitGold,2)+shape('M0 14L6 34L0 40L-6 34Z',pitGold),beat*6))+
        put(210,0,shape('M-16 0H16L340 304H-19Z',light+(cue?'66':'35')),5*Math.sin(3*d))+'</g>');
      a+=rep(18,k=>circle(120+k*139%600,290-(k*41+d*19)%241,1.8+Math.sin(k+d*3),'#ffe7c0ac'))+
        circle(420,156,111,'#32152e')+circle(420,156,106,'url(#pitBrass)')+circle(420,156,101,'#31183e')+
        rep(17,i=>circle(420-94*Math.cos(i*Math.PI/16),156-94*Math.sin(i*Math.PI/16),i<=16*d/9?6:4,i<=16*d/9?light:'#754157'))+
        sign(420,31,'COMPÁS '+(s.round+1)+' / 5  ·  '+g.names[s.director],495,ink,white,42,g.names[s.director].length>10?18:21);
      const swing=cue?(s.fake?0:71):51+32*beat;
      a+=put(420,155+4*beat,put(0,0,face(s.director),0,1.9)+
        rep(2,k=>put(k?19:-19,-12,circle(0,0,15,'#ffffff25')+lane('M0 -15A15 15 0 1 1 -0.1 -15',ink,3)))+lane('M-5 -14H5',ink,3)+
        shape('M-36 32L0 44L36 32L42 82H-42Z',ink)+shape('M-19 34L0 70L19 34Z',white)+
        shape('M-14 34L14 48V34L-14 48Z','#f55661')+
        put(40,19,box(-3,-93,6,95,white,3)+circle(0,-93,cue?13:6,light)+circle(0,0,13,C[s.director]),swing)+
        (cue?sign(-150,-8,s.fake?'Ⅱ':'▶',80,light,ink,80,40)+sign(150,-8,s.fake?'Ⅱ':'▶',80,light,ink,80,40):''));
      a+=all(g,i=>{
        if(i===s.director)return '';
        const x=420+((i<s.director?i:i-1)-(g.names.length-2)/2)*Math.min(156,740/(g.names.length-1));
        const hit=s.guess[i]===s.fake,fail=s.show&&!hit,chosen=i===p&&s.guess[p]>=0;
        const color=s.show?(hit?mint:pitRed):chosen?C[i]:pitGold;
        const dy=fail?7:s.show?-10*Math.abs(beat):3*Math.sin(d*tempo+i);
        return put(x,331,plazaArtShadow(0,69,46)+
          put(-9,dy,face(i)+shape('M-18 12L0 19L18 12V39H-18Z',ink)+txt(0,35,i+1,19,C[i]),fail?14:0)+
          put(22,9+dy,pitInstruments[(s.round+i)%4],fail?62:10+beat*6,.83)+
          (s.show?put(25,-28-(d-9)*5,txt(0,0,hit?'♫':'×',29,color),beat*10):'')+
          sign(0,60,s.show?(hit?(s.early[i]?'+2':'+1'):s.guess[i]<0?'—':'×'):chosen?(s.guess[i]?'Ⅱ':'▶'):'♪',74,color,ink,33,24));
      });
      const wins=s.concert.filter(Boolean).length;
      a+=sign(420,253,title,465,light,ink,52,27)+box(0,415,840,35,'#25132c',0)+
        txt(247,440,'Orquesta · '+wins,21,mint)+txt(593,440,'Batuta · '+(s.concert.length-wins),21,pitRed)+
        rep(5,k=>circle(356+k*32,432,10,k<s.concert.length?(s.concert[k]?mint:pitRed):'#754157'));
      const help=s.show?(boss?(s.won?'Te han leído el gesto.':'¡Les engañaste! +2'):p<0?'El primer bando con tres compases gana.':s.guess[p]===s.fake?'¡A tiempo! +'+(s.early[p]?2:1):s.guess[p]<0?'Se acabó el tiempo.':'Te despistó la batuta.'):boss?
        (d<4?s.changed?'Gesto cerrado · '+(s.fake?'Finta':'Real'):s.fake<0?'Confirma o contradice el anuncio.':'Puedes cambiar una vez.':'Tu gesto es '+(s.fake?'una finta.':'real.')):s.early[p]?'Apuesta cerrada · '+(s.guess[p]?'Esperar':'Seguir'):bet?'Predice por 2 o espera al foco por 1. Real → seguir. Finta → esperar.':d<2?'La batuta puede mentir. Predice antes del foco por 2.':'Real → seguir. Finta → esperar.';
      return render(g,p,scene('#180e32','#c14249',a),help+' · '+Math.ceil(phaseEnd-d)+' s',
        boss&&d<4?(s.changed?'<button disabled>✓ '+(s.fake?'Finta':'Real')+'</button>':options('cue',['▶ Real','Ⅱ Finta'],s.fake)):p>=0&&!boss&&d>=2&&!s.show?(s.early[p]?'<button disabled>×2 · '+(s.guess[p]?'Esperar':'Seguir')+'</button>':options('play',['▶ Seguir','Ⅱ Esperar'],s.guess[p])):'');
    }
  };
  // Paquete urgente · correo aéreo entre islas. El mazo solo vive en el servidor.
  const conditions=[
    'Tiene un gato','Ha comido pizza esta semana','Ha viajado en tren este año','Prefiere playa a montaña',
    'Sabe silbar','Toma café por la mañana','Ha dormido en una tienda de campaña','Tiene hermanos',
    'Lleva algo azul','Se sabe una canción entera','Ha visto un amanecer este mes','Prefiere dulce a salado',
    'Ha venido andando','Cumple años en verano','Ha hecho una tortilla de patatas','Puede guiñar los dos ojos por separado',
    'Lleva cordones','Duerme con dos almohadas','Ha cantado hoy','Prefiere el invierno al verano',
    'Ha montado en barco','Se sabe un chiste de memoria','Es capaz de tocarse los pies sin doblar las rodillas',
    'Tiene una planta en casa','Le gusta la piña en la pizza','Ha ganado un peluche en una feria',
    'Puede imitar a un animal','Ha perdido alguna vez un paraguas','Ha hecho pan','Lleva un reloj',
    'Prefiere madrugar a trasnochar','Sabe decir hola en tres idiomas','Ha visto una estrella fugaz',
    'Lleva algo a rayas','Sabe hacer un avión de papel','Puede mover las orejas'
  ];
  function postalDraw(s){
    if(!s.deck.length)s.deck=arr(conditions.length,i=>i).filter(i=>i!==s.condition);
    s.condition=s.deck.splice(rand(s.deck.length),1)[0];
    s.hands.fill(false);
  }
  function postalReturn(g,event){
    const s=g.s;
    s.from=s.to;s.hands[s.to]=false;s.to=-1;s.at=g.t;s.event=event;s.streak=0;
  }
  const postalCloud=shape('M-97 15Q-95 -1 -70 4Q-64 -23 -37 -14C-29 -64 38 -65 41 -18Q70 -25 76 1Q100 -2 112 15Z','#fffae4')+
    shape('M-87 15Q-53 11 -43 -3Q-24 10 -7 2Q25 -15 45 4Q61 0 94 15Z','#ffe0c0');
  const postalVista=`<defs>
    <radialGradient id="postGlow"><stop stop-color="#fff3a6"/><stop offset="1" stop-color="#ffec99" stop-opacity="0"/></radialGradient>
    <linearGradient id="postHill" x2="0" y2="1"><stop stop-color="#39728b"/><stop offset="1" stop-color="#a1cdc0"/></linearGradient>
    <linearGradient id="postRock" x2="0" y2="1"><stop stop-color="#ae6351"/><stop offset="1" stop-color="#483450"/></linearGradient>
    <pattern id="postStripe" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
    <rect width="48" height="48" fill="#fff5dc"/><rect width="13" height="48" fill="#e94a42"/><rect x="24" width="13" height="48" fill="#227198"/></pattern>
    </defs>`+circle(111,95,223,'url(#postGlow)')+circle(111,95,58,'#fffada56')+circle(111,95,47,'#ffffcd')+
    rep(5,i=>put(74+i*179,301+i%3*16,
      shape('M-138 73L-74 -17L-66 -12L-14 -110L0 -125L84 -13L95 -23L153 74Z','#858db0')+
      shape('M-138 73L-74 -17L-66 -12L-14 -110L0 -125L-22 -35L-16 -42L-59 73Z','#c6bdc2')+
      shape('M-45 -52L-14 -110L0 -125L42 -69L17 -82L20 -70L-7 -91L-22 -71L-21 -81Z','#ffe9cf'),0,.83+i%2*.33))+
    shape('M0 245L75 266L201 333L236 303L286 316L329 262L397 342L533 289L593 313L732 249L840 276V450H0Z','url(#postHill)')+
    rep(2,i=>put(i?774:50,i?355:338,
      shape('M-92 -2Q-53 -38 38 -16L128 64L186 144H-92Z','#215666')+
      rep(9,j=>put(j*21-83,Math.max(0,j-5)*12-14,shape('M-14 3L0 -51L13 3Z',j%2?'#2e7a70':'#184963')+shape('M-14 3L0 -51L-3 -1Z','#639d77')))+
      rep(4,j=>put(-57+j*31,-15+j%2*10,box(-15,-24,31,26,'#ffdea4',1)+box(4,-24,12,26,'#cf8362',0)+
        shape('M-20 -21L-9 -36H8L20 -21Z','#ae3a3f')+shape('M-20 -21L-9 -36H8L-1 -21Z','#ff7045')+
        box(-9,-16,6,9,ink,1)+box(7,-14,5,14,ink,1)))));
  const postalAirship=shape('M36 -6L65 -26L59 -3L69 14L37 10Z','#ae3b39',ink,2)+
    box(-18,10,38,19,ink,6)+rep(3,i=>circle(i*10-10,23,3,'#ffda78'))+
    shape('M-58 -2C-56 -38 35 -31 56 -2C33 31 -56 32 -58 -2Z','#ef5940',ink,3)+
    shape('M-57 -2Q-19 -25 54 -2Q-14 15 -57 -2Z','#fff2c4')+
    shape('M-53 7Q-5 24 54 -2Q24 28 -38 18Z','#571f4455')+circle(-8,-4,10,ink)+txt(-8,1,'★',14,'#ffc347');
  const postalIsland=shape('M-56 17L-34 46L-20 43L-11 60L9 51L15 41L32 44L56 17Z','url(#postRock)',ink,3)+
    shape('M-50 24L-35 42L-30 30L-10 56L-14 31L10 28L15 40L30 26Z','#f3ab6b')+
    box(-56,10,112,19,'#1b574f',10)+box(-57,7,114,15,'#99d755',8)+box(-50,8,98,5,'#fff79a')+
    rep(2,i=>put(i?39:-39,10,circle(0,-5,9,'#25866c')+circle(-5,-4,6,'#65bf60')+circle(4,-8,3,'#ffe79d')));
  const postalParcel=shape('M-23 -14L8 -21L24 -11V14L-7 21L-23 13Z','#cd793f',ink,3)+
    shape('M-22 -13L-7 -5L22 -11V13L-7 19V-5Z','#f7a43c')+shape('M-22 -13L8 -20L22 -11L-7 -5Z','#ffe28c')+
    shape('M-11 -16L4 -7V17L11 16V-9L-4 -18ZM-1 -18L-18 -10V15L-13 17V-8L6 -20Z','#cd3741')+
    put(16,3,box(-4,-5,8,10,white,1)+box(-3,-3,6,2,ink),-10);
  function postalPilot(i,active,hand,t){
    const bob=Math.sin(t*4+i)*2;
    return postalIsland+(active?circle(0,-7,42+2*bob,'#fff37388')+circle(0,-7,38,'#fff293'):'')+
      (hand?put(-42,-17,lane('M0 26V-32',ink,4)+circle(0,-26,19,ink)+circle(0,-26,16,mint)+lane('M-9 -26L-2 -19L10 -33',ink,5),bob*3):'')+
      put(0,bob-5,shape('M12 5Q28 -7 44 0L37 4L43 12Q29 5 15 16Z','#ee473b',ink,2)+
        face(i)+box(-24,-27,48,8,'#743631',4)+box(-20,8,40,7,'#e03a35',3)+
        rep(2,j=>put(j?11:-11,-23,circle(0,0,11,ink)+circle(0,0,8,'#59beda')+shape('M-7 0L-1 -7H4L-5 5Z',white)))+
        txt(0,33,i+1,21,ink,950),active?bob*2:0);
  }
  games[42]={
    init(g){
      g.limit=75;
      g.s={sender:rand(g.names.length),to:-1,delivered:0,at:0,previous:-1,deck:[],hands:people(g,()=>false),event:'',streak:0};
      postalDraw(g.s);
    },
    act(g,p,a,v){
      const s=g.s;
      if(s.to<0){
        if(p!==s.sender){
          if(a==='hand')s.hands[p]=v===1;
          return;
        }
        if(a==='send'&&v>=0&&v<g.names.length&&v!==p){s.to=v;s.at=g.t;s.event=''}
        if(a==='skip'&&g.t-s.at>1){postalDraw(s);s.at=g.t;s.event='Nueva pista';s.streak=0}
      }else if(p===s.to&&a==='answer'&&g.t-s.at>.25&&g.t-s.at<6){
        if(v===0)return postalReturn(g,'Devuelto');
        if(v!==1)return;
        s.previous=s.sender;s.sender=s.to;s.delivered++;g.scores.fill(s.delivered);
        s.streak++;s.event=s.streak>1?'¡Racha de '+s.streak+'!':'¡Entregado!';
        postalDraw(s);s.to=-1;s.at=g.t;
        if(s.delivered===8)g.done=true;
      }
    },
    tick(g){if(g.s.to>=0&&g.t-g.s.at>=6)postalReturn(g,'Sin respuesta')},
    bot(g,p){
      const s=g.s;
      if(s.to===-1&&p===s.sender&&g.t-s.at>2.25){
        const ready=people(g,i=>i).filter(i=>s.hands[i]);
        games[42].act(g,p,'send',ready.length?ready[rand(ready.length)]:(p+1+rand(g.names.length-1))%g.names.length);
      }else if(s.to===p&&g.t-s.at>1.3)games[42].act(g,p,'answer',rand(6)?1:0)
    },
    publicState(g,p){
      const {deck,...s}=g.s;
      return {...s,condition:p>=0&&(p===s.sender||p===s.to)?s.condition:-1}
    },
    view(g,p){
      const s=g.s,t=g.t,age=t-s.at,wait=s.to>=0,active=wait?s.to:s.sender;
      const feedback=s.event&&age<1.6,back=feedback&&(s.event==='Devuelto'||s.event==='Sin respuesta'),hit=feedback&&s.streak>0;
      const xy=i=>[420+303*Math.sin(i*Math.PI*2/g.names.length),212-141*Math.cos(i*Math.PI*2/g.names.length)];
      const [x,y]=xy(back?s.from:s.sender),[xx,yy]=xy(active),k=cap(age*2.7,0,1);
      const left=cap(6-age,0,6),urgent=wait&&left<2;
      let a=postalVista+rep(6,i=>put((i*177+(3+i%3)*t)%1110-130,104+(i*79)%160,postalCloud,0,.4+i%4*.15))+
        put(746-20*Math.sin(t*.25),56+Math.sin(t)*6,postalAirship,-6)+
        rep(8,i=>put(i*134-38+10*Math.sin(i+t*.45),435+12*Math.sin(i+t*.6),postalCloud,0,1.3))+
        lane('M420 71A303 141 0 1 1 419 71','#1444659c',6)+lane('M420 71A303 141 0 1 1 419 71',white,3,'10 11');
      if(wait||back)a+=lane('M'+x+' '+y+'L'+xx+' '+yy,back?'#dc3437':'#ffc447',6,'11 8');
      if(wait)a+=put(xx,yy,circle(0,0,56,'#ffec8170')+
        lane('M-49 0a49 49 0 1 1 98 0a49 49 0 1 1 -98 0',urgent?'#ff785f':'#fff4a8',7,'18 6'));
      a+=all(g,i=>put(...xy(i),postalPilot(i,active===i,!wait&&s.hands[i],t)));
      const headline=feedback?s.event:s.delivered+' / 8 entregas';
      a+=box(263,153,314,127,ink,18)+box(266,151,308,122,'url(#postStripe)',16)+box(274,159,292,106,'#fff7dd',10)+
        txt(420,196,headline,30,back?'#bc2d3f':hit?'#02755e':ink,900)+
        rep(8,i=>put(301+i*34,225,
          box(-15,-15,30,30,i<s.delivered?'#13806c':'#eed6b1',5)+
          (i<s.delivered?lane('M-9 -1L-2 7L10 -7',white,4):shape('M-11 -7H11V7H-11Z','#fff7dd')+lane('M-11 -6L0 1L11 -6','#c69062',2)),
          i<s.delivered?i%2?5:-5:0,hit&&i===s.delivered-1?1+.4*Math.max(0,1-age*3):1))+
        (wait?box(291,247,258,10,ink)+box(293,249,254*left/6,6,urgent?'#f43639':'#21bbab'):lane('M304 252H536','#c59b7b',2,'4 5'));
      const arc=Math.sin(k*Math.PI),px=x+(xx-x)*k+66,py=y+(yy-y)*k-26-35*arc+3*Math.sin(5*t);
      if(hit||back)a+=rep(12,i=>put(xx,yy,put(0,-45-35*age,box(-3,-8,6,14,back?'#ef4e37':C[i%5],2),age*180,Math.max(0,1-age)),i*30));
      a+=put(px,py,rep(2,i=>put(0,0,shape('M18 0Q27 -17 44 -15Q43 -6 33 -4L39 -3Q36 6 21 9Z',white,ink,2),i?180:0))+postalParcel,arc*28-9,.88);
      const status=(wait?'Confirma':'Envía')+' · '+g.names[active]+(wait?' · '+Math.ceil(left)+' s':'');
      a+=sign(420,425,status,504,urgent?'#b1273d':ink,white,44,status.length>27?21:24);
      const hint=p<0?'Ocho entregas antes del cierre. Levanta la mano en el móvil si cumples la pista.':
        p===s.sender||p===s.to?(p===s.to?'<b class="post-arrival">De '+g.names[s.sender]+' · '+Math.ceil(left)+' s</b> ':'')+'<strong>'+conditions[s.condition]+'.</strong> '+(p===s.to?'¿La cumples?':wait?'Esperando confirmación…':back?'Prueba con otra persona.':'Lee en voz alta y elige destinatario.'):
        wait?'Esperando a '+g.names[s.to]+'.':'Escucha a '+g.names[s.sender]+'. Si cumples la pista, avisa.';
      const buttons=!wait&&s.sender===p?all(g,i=>i===p?'':btn('send',i,'<span class="fi-seat" style="background:'+C[i]+'">'+(i+1)+'</span> '+g.names[i]+(s.hands[i]?' ✓':''),s.hands[i]))+
        (age>1?btn('skip',0,'Otra pista'):'<button disabled>Otra pista</button>'):
        wait&&s.to===p?(age>.25?btn('answer',1,'¡Sí, recibo!',true)+btn('answer',0,'Devolver'):'<button disabled>En camino…</button>'):
        !wait&&p>=0?btn('hand',s.hands[p]?0:1,s.hands[p]?'✓ Avisado · Bajar la mano':'¡Yo cumplo! · Levantar la mano',s.hands[p]):'';
      return render(g,p,scene('#2289ba','#ffe1a3',a),hint,buttons);
    }
  };
  function init(g){games[g.id].init(g)}
  function tick(g){if(!g.done){games[g.id].tick(g);if(elapsed(g)>=g.limit)g.done=true}}
  function act(g,p,a,v){
    if(g.done||!Number.isInteger(p)||p<0||p>=g.names.length||!Number.isInteger(+v))return;
    games[g.id].act(g,p,a,+v)
  }
  function view(g,p){return games[g.id].view(g,p)}
  function bot(g,p){if(!g.done)games[g.id].bot(g,p)}
  function publicState(g,p){return games[g.id].publicState?.(g,p)??g.s}
  globalThis.fiesta={init,act,tick,view,bot,publicState};
})();

/* Acción en el salón. Coordenadas de tablero independientes del dispositivo. */
(() => {
  const games = {}, C = ['#ff7966','#68d7ff','#fbc658','#87e989','#ceadff','#ff9fc6','#8affdd','#ffb776'];
  const ink='#102038', snow='#fcfcff', sun='#ffdd67', mint='#a2ffd8';
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const map=(n,fn)=>seq(n,fn).join('');
  const rand=n=>Math.floor(Math.random()*n), clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const rect=(x,y,w,h,c,r=10,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
  const dot=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
  const path=(d,c,w=3,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
  const line=(x,y,X,Y,c,w=3)=>path(`M${x} ${y}L${X} ${Y}`,c,w);
  const txt=(x,y,t,z=22,c=snow)=>`<text x="${x}" y="${y+z*.33}" font-size="${z}" fill="${c}">${t}</text>`;
  const group=(a,g)=>`<g transform="${a}">${g}</g>`;
  const chip=(x,y,t,w=125,c=ink,fg=snow,z=20)=>rect(x-w/2,y-18,w,36,c,18)+txt(x,y,t,z,fg);
  const badge=(x,y,i,p,c=C[i],r=19)=>dot(x,y,r+3,i===p?snow:ink)+dot(x,y,r,c)+txt(x,y,i+1,r,ink);
  const btn=(a,v,label,on=false,hold=false)=>`<button data-a="${a}" data-v="${v}"${hold?' data-hold="1"':''}${on?' class="ac-lit"':''}>${label}</button>`;
  const waves=(t,c='#ffffff47')=>map(27,i=>path(`M${(i*137+t*10)%840-40} ${45+(i*59)%309}q11 6 22 0t22 0`,c,3));
  const night=()=>map(46,i=>dot((31+i*131)%800,(i*113)%320,i%3+1,'#ffffff6b'));
  const skyline=(tint,lights)=>map(17,i=>{
    const y=180+Math.sin(i*31.8)*47;
    return rect(48*i,y,46,360-y,tint,3)+rect(48*i+6,y-9,13,16,tint,3)+
      map(4,j=>rect(48*i+9+j%2*17,y+14+Math.floor(j/2)*18,10,9,(i+j*7)%4===1?lights:'#ffffff23',2));
  });
  const player=(g,i)=>`#${i+1} ${g.names[i]}`;
  function notice(g,msg,time=1.5){g.s.note=msg;g.s.until=g.t+time}
  function echo(m,t,label){m.echo=label;m.echoUntil=t+.85}
  function coop(g,n=1){g.s.total+=n;g.scores.fill(g.s.total)}
  function team(g,k,n=1){for(let i=k;i<g.names.length;i+=2)g.scores[i]+=n}
  const teams=g=>`🟥 ${g.scores[0]}　·　${g.scores[1]} 🟦`;
  const side=i=>i%2?'Azul':'Rojo';
  const within=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const step=(g,p,a,v)=>act(g,p,a,String(v));
  function init(g){
    g.s={n:g.names.length,total:0,until:0,note:'',bots:{}};
    g.scores.fill(0);
    g.limit=games[g.id].limit;
    games[g.id].start(g,g.s);
  }
  function act(g,p,a,v){
    if(g.done||!within(p,g.s.n)||!/^[-]?\d{1,3}$/.test(String(v)))return;
    games[g.id].act(g,g.s,p,a,Number(v));
  }
  function tick(g){if(!g.done)games[g.id].tick(g,g.s)}
  function bot(g,p){
    if(!g.done&&within(p,g.s.n)){
      g.s.bots[p]=g.t;
      games[g.id].bot(g,g.s,p);
    }
  }
  const automatic=(g,p)=>g.t-(g.s.bots[p]??-10)<.8;
  const ferryAuto=g=>g.names.some((_,i)=>role(g.s,i)>=2&&automatic(g,i));
  // Evitar transmitir al navegador selecciones y pistas ajenas.
  function publicState(g,p){
    const s=g.s;
    if(g.id===5){
      return {...s,choice:s.show?s.choice:s.choice.map((v,i)=>[s.kicker,s.keeper][i]===p?v:-1),
        picks:s.picks.map((v,i)=>i===p?v:-1),runs:s.runs.map((v,i)=>i===p?v:0)};
    }
    if(g.id===8){
      const r=role(s,p);
      return {...s,safe:p>=0&&(r>=2||ferryAuto(g))?s.safe:-1,gates:s.gates.map((v,i)=>p>=0&&i+2===r?v:-1)};
    }
    if(g.id===11){
      return {...s,target:s.target.map((v,i)=>p>=0&&(i===(p+1)%s.n||i===p&&automatic(g,(s.n+p-1)%s.n))?v:-1)};
    }
    if(g.id===20&&p!==s.n-1&&!(p>=0&&automatic(g,s.n-1)))return {...s,code:[]};
    return s;
  }
  // En modo mando la sala retira el SVG. Los indicadores del jugador se
  // mantienen fuera de él y solo dependen del estado público de su asiento.
  function gauge(g,p){
    const s=g.s;
    if(g.id===29&&p>=0){
      const m=s.skaters[p],dir=arrows[(m.d+m.queued+4)%4];
      return `<div class="ac-compass"><span>Rumbo <b>${arrows[m.d]}</b></span><meter min="0" max="18" low="5" high="12" optimum="18" value="${m.ink}" aria-label="Tinta"></meter><span>Próximo <b>${dir}</b></span></div>`;
    }
    const target={1:8,8:12,11:6,14:5,17:32,20:20,23:24,27:100}[g.id];
    if(!target)return '';
    const progress=g.id===17?(p<0?Math.max(...s.bikes.map(b=>b.x)):s.bikes[Math.floor(p/2)].x)
      :g.id===27?s.walk:g.id===23?sum(s.count):s.total;
    return `<div class="ac-track" aria-hidden="true" style="--steps:${g.id===27?5:g.id===17?2:target};--progress:${clamp(progress/target*100,0,100).toFixed(1)}%"></div>`;
  }
  function view(g,p){
    const s=g.s;
    const [bg,art,headline,help,buttons]=games[g.id].draw(g,s,p);
    const me=g.id===1?s.chefs[p]:g.id===3?s.pawns[p]:null;
    const receive=g.id===3&&p>=0&&s.ball.assist&&s.ball.receiver===p;
    const queued=receive&&me.ready>=g.t;
    const personal=p>=0&&(g.id===17||g.id===23||g.id===25&&s.fly.pass>=0||g.id===27&&s.rescue||g.id===20&&s.code.length);
    const feedback=!receive&&g.t<me?.echoUntil?me.echo:'';
    const flash=g.t<s.until||!!feedback;
    const who=p<0?'':`<b style="--seat:${C[p]}">#${p+1}</b>`;
    return `<div class="ac-wrap"><div class="ac-hud${flash?' ac-flash':''}${receive?' ac-receive':''}${queued?' ac-queued':''}">${who}<span>${!receive&&!personal&&g.t<s.until?s.note:feedback||headline}</span></div>${gauge(g,p)}<svg class="board" viewBox="0 0 800 360" stroke-linecap="round" stroke-linejoin="round" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" xmlns="http://www.w3.org/2000/svg">${rect(0,0,800,360,bg,22)}${art}</svg><div class="hint">${help}</div>${p>=0&&!g.done?`<div class="pad">${buttons}</div>`:''}</div>`;
  }

  // Los pedidos viajan con la bandeja. Dos puestos contiguos pueden intercambiarla.
  const food=['🍉','🧊','🍍','🥝','🍓','🥥'];
  const wash=(id,a,b)=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const lagoon=t=>wash('lagoon','#045d8a','#30dec1')+rect(0,0,800,360,'url(#lagoon)',18)+
    map(8,i=>group(`translate(${(i*143+t*24)%900-50} ${40+(i*91)%286+Math.sin(t*3+i)*5})`,
      path('M-16 -5L-9 -1Q2 -9 14 0Q2 8 -9 1L-16 5Z','none',0,'#02487755')))+waves(t);
  const lockKey=(html,locked)=>locked?html.replace('<button ','<button disabled '):html;
  // Fruta recortada a mano. Los iconos del mando siguen siendo texto accesible.
  const slices=[
    path('M-25 -9A26 26 0 0 0 25 -9Z','#164e43',3,'#60d03e')+
    path('M-22 -8A23 23 0 0 0 22 -8Z','#ffffb0',3,'#ff424e')+
    map(5,i=>dot(-14+7*i,5-Math.abs(i-2)*4,1.9,ink)),
    path('M-20 -13L5 -22L22 -12V13L-3 22L-20 11Z','#176499',3,'#88ebff')+
    path('M-18 -12L-3 -3L20 -12L5 -20Z',snow,2,'#d7ffff')+
    path('M-3 -2V20L20 12V-11Z','#baffff',2,'#32aff7')+path('M-14 -4V5L-9 9M6 4L13 1',snow,3),
    path('M-8 -9L-19 -23L-6 -18L-3 -30L4 -17L15 -25L10 -6Z','#126146',2,'#59c34c')+
    rect(-16,-11,32,36,'#aa4b13',15)+rect(-14,-10,28,32,'#ffbf18',13)+
    map(3,i=>path('M-11 '+(i*8-5)+'l6 5 6 -5 6 5 5 -5','#dd7316',2)),
    dot(0,0,23,'#805134')+dot(0,0,20,'#b1da32')+dot(0,0,10,'#fff6b8')+
    map(12,i=>group('rotate('+30*i+')',line(0,9,0,13,ink,2))),
    path('M0 24Q-34 -8 -12 -15Q0 -20 13 -15Q34 -6 0 24Z','#9f2345',3,'#ff4059')+
    path('M-18 -14L-5 -19L1 -26L6 -19L17 -14L5 -13L0 -7L-5 -13Z','#166038',2,'#87d834')+
    map(6,i=>dot(i<3?-10+i*10:i<5?-5+(i-3)*10:0,i<3?-3:i<5?5:12,1.6,'#ffe9a4')),
    path('M-23 -7C-23 32 23 32 23 -7Z','#592e32',3,'#a85b32')+
    '<ellipse cy="-7" rx="23" ry="12" fill="#ffffdc" stroke="#602f23" stroke-width="3"/><ellipse cy="-6" rx="15" ry="7" fill="#d2f3ee"/>'+
    path('M2 -6L11 -24H22','#f6504b',4)
  ];
  const snack=(x,y,i,k=1)=>group('translate('+x+' '+y+') scale('+k+')',slices[i]);
  // Tres horas del día. El horizonte se ve entre los listones de cada puesto libre.
  const cabana=[
    null,
    ['#48c9f9','#fff1ac','#0789bb','#2ae7bf','#ffe29c','#db8a46','#ff6351','#fff4d2','#208779'],
    ['#b14781','#ffb76d','#bb426d','#ffac64','#ffc178','#bd553c','#883767','#ffcf69','#582a56'],
    ['#172557','#8553a6','#154696','#20cbcb','#9576b0','#473066','#253358','#426297','#172448']
  ];
  function beachWindow(w,i,t,level){
    const r=w/2-11,moon=level===3,h=level===2?21:15;
    const x=(i%2?-1:1)*r*.51,land=cabana[level][8];
    return rect(-r,131,2*r,140,'#133454',15)+rect(-r,137,2*r,134,'url(#pool1)',15)+
      rect(-r,137,2*r,54,'url(#sky1)',14)+
      (moon?map(7,j=>dot(-r*.8+j*r*.25,145+(j*19+i*7)%27,1.3+Math.sin(j+t),snow)):'')+
      dot(x,164,h+6,'#fff2b042')+dot(x,164,h,moon?'#b9fff5':'#fff4af')+
      (moon?dot(x-6,159,12,'#423775'):path('M-16 153q6 -5 11 1q5 -7 11 -3',land,2))+
      group('translate(0 179) scale('+(i%2?-1:1)+' 1)',
        path('M'+(-r)+' 0v-8q13 -6 22 -2q14 -11 29 10Z','none',0,land)+
        group('translate('+(25-r)+' -7) rotate('+Math.sin(t*2+i)*6+')',
          path('M0 4Q3 -9 -3 -17',land,4)+path('M-3 -17q-9 -10 -17 0l14 -1q-11 0 -11 11l15 -10q8 0 11 10q2 -8 -9 -12l13 -2q-8 -8 -16 4Z',land,1,land)))+
      rect(-r,179,2*r,21,'url(#pool1)',0)+line(-r,179,r,179,'#fff7c87d',2)+
      map(12,j=>{
        const y=182+(j*17)%78,dx=(r-18)*Math.sin(i+j*8+t*.36);
        return line(dx-9,y,dx+8,y,moon?'#93fbff93':'#fff7d285',2);
      })+group('translate(0 220)',beachGuest(i,t));
  }
  function beachGuest(i,t){
    const skin=['#ffbe83','#b36343','#ffdb95','#e99263'][i%4];
    return group('translate(0 '+(Math.sin(3*t+i)*3)+')',
      '<ellipse cy="28" rx="49" ry="14" fill="#02527377"/>'+
      rect(-43,6,86,33,'#bd4354',17)+rect(-43,1,86,30,C[i],16)+
      rect(-26,6,52,15,'#803744',8)+rect(-22,-29,44,47,skin,19)+
      map(2,j=>dot(j?28:-28,10,9,skin)+dot(j?10:-10,-9,10,snow)+dot(j?10:-10,-9,8,ink)+line(j?8:-12,-8,j?12:-8,-12,'#9bdeff',3))+
      path('M-5 5Q0 10 5 5','#7f3344',3)+rect(-32,-32,64,7,'#c36a29',4)+rect(-21,-47,42,19,'#ffcf5a',9)+rect(-21,-36,42,6,C[i],2)+
      path('M-46 29q12 6 23 0m35 3q13 6 27 0','#a0fff0',3));
  }
  function crab(t,warn){
    return group('translate(255 '+(334+Math.sin(t*5)*2)+')',
      path('M-24 12L-17 2H17L24 12M-17 14L-9 5H9L17 14M-10 4L-28 -7M10 4L28 -7','#982e39',5)+
      map(2,i=>group('scale('+(i?-1:1)+' 1)',path('M-21 -10Q-26 -21 -34 -19L-29 -11L-39 -14Q-39 1 -24 -2Z','#ad302c',2,'#ff583e')))+
      rect(-19,-8,38,21,'#ff6238',10)+map(2,i=>dot(i?8:-8,-7,7,snow)+dot(i?9:-7,-7,4,ink))+
      path('M-4 4Q0 8 4 4',ink,2)+(warn?line(32,-3,32,-44,ink,3)+path('M33 -44L62 -34L33 -24Z',snow,2,'#ff3a22'):''));
  }
  // La fruta pertenece al puesto. Los cocineros pueden compartirlo.
  const shift=s=>s.total<2?1:s.total<5?2:3;
  const missingFruit=(b,i)=>b&&b.items.includes(i)&&!b.made.includes(i);
  const blockedTray=b=>b&&(b.crab||b.burnt||b.ready);
  function order(s,t){
    const first=s.total?rand(s.n):0,second=s.total?(first+1+rand(s.n-1))%s.n:1;
    const window=7+s.n*1.6+(s.total>=2?4:0);
    return {items:[first,second].sort((a,b)=>a-b),made:[],tip:t+window,window,hot:s.total>=2};
  }
  function serve(g,s,p){
    const b=s.trays[p];
    if(!b||blockedTray(b)||b.made.length!==2||(b.hot&&!b.done)||(p!==0&&p!==s.n-1)||g.done)return;
    const fast=g.t<=b.tip;
    s.trays[p]=null;coop(g);s.next=g.t+1.25;
    s.streak=fast?s.streak+1:0;s.best=Math.max(s.best,s.streak);
    const bonus=fast&&s.streak%3===0;
    if(bonus){
      s.wave+=5;
      for(const tray of s.trays)if(tray)tray.tip+=5;
    }
    s.sent={p,t:g.t,fast};
    notice(g,(bonus?'¡Combo! Ola aplazada 5 s':fast?'¡Exprés! ★ ×'+s.streak:'¡Pedido servido!')+' · '+s.total+' / 8',1.25);
    if(s.total>=8)g.done=true;
  }
  // Dos manos distintas en tres segundos ponen hielo alrededor de la plancha.
  function prepareFruit(g,b,i,p){
    b.made.push(i);b.pop=g.t;
    echo(g.s.chefs[p],g.t,food[i]+' ✓ · '+b.made.length+'/2');
    if(b.made.length===1){b.firstChef=p;b.firstAt=g.t}
    else if(b.hot&&b.firstChef!==p&&g.t-b.firstAt<=3){
      b.iced=true;
      notice(g,'❄ Dúo #'+(b.firstChef+1)+' y #'+(p+1)+' · 3 s más para sacar',1.3);
    }
  }
  const burnAt=b=>b.ready+(b.iced?6:3);
  function kitchenAction(b,t){
    if(!b)return '';
    if(b.crab||b.burnt)return 'rescue';
    if(b.ready)return t>=b.ready?'flip':'';
    if(b.hot&&!b.done&&b.made.length===2)return 'grill';
    return '';
  }
  const kitchenLabel=(b,t)=>b.crab?'Espantar':b.burnt?'Enfriar':b.ready?
    (t<b.ready?'Espera '+(b.ready-t).toFixed(1):'Sacar '+Math.ceil(burnAt(b)-t)):'Asar';
  // Da tiempo a pasar la primera bandeja antes de que el bot lance el hielo.
  const tossDue=(b,t)=>b.made.length===1&&t-b.firstAt>=2;
  function trayTarget(s,b,i){
    return b.items.filter(f=>!b.made.includes(f)).sort((a,c)=>Math.abs(a-i)-Math.abs(c-i))[0]??(i<s.n/2?0:s.n-1);
  }
  games[1]={
    limit:120,
    start(g,s){
      s.trays=seq(s.n,i=>i===0?order(s,g.t):null);
      s.chefs=seq(s.n,i=>({at:i}));
      s.next=0;s.wave=11;s.dir=1;s.best=s.streak=0;s.spawn=0;s.pinch=0;
    },
    act(g,s,p,a,v){
      const chef=s.chefs[p],i=chef.at,b=s.trays[i],t=g.t;
      if(a==='walk'&&Math.abs(v)===1&&within(i+v,s.n)){
        chef.at+=v;chef.move=t;chef.dir=v;return;
      }
      if(a==='toss'&&within(v,s.n)&&v!==i){
        const dest=s.trays[v];
        if(!missingFruit(dest,i)||blockedTray(dest))return;
        prepareFruit(g,dest,i,p);chef.shot={t,i,v};
        serve(g,s,v);return;
      }
      if(a==='splash'&&within(v,s.n)&&v!==i){
        const dest=s.trays[v];
        if(!dest?.crab&&!dest?.burnt)return;
        dest.crab=dest.burnt=false;dest.splash=t;
        chef.shot={t,i,v,water:true};
        notice(g,'¡Al rescate! #'+(p+1)+' despejó el puesto '+(v+1),1);
        return;
      }
      if(!b)return;
      if(a&&a===kitchenAction(b,t)){
        if(a==='rescue'){b.crab=b.burnt=false;b.splash=t}
        if(a==='grill')b.ready=t+1.6;
        if(a==='flip'){b.done=true;b.ready=0;b.pop=t}
      }else if(blockedTray(b))return;
      else if(a==='add'&&missingFruit(b,i)){
        prepareFruit(g,b,i,p);
      }else if(a==='slide'&&Math.abs(v)===1&&within(i+v,s.n)){
        const other=s.trays[i+v];
        if(blockedTray(other))return;
        s.trays[i]=other;s.trays[i+v]=b;
        if(missingFruit(b,i))b.missing={p:i,t};
        b.move=t;b.dir=v;
        echo(chef,t,'Bandeja al puesto '+(i+v+1));
        if(other){other.move=t;other.dir=-v}
        serve(g,s,i+v);
      }
      serve(g,s,i);
    },
    tick(g,s){
      const t=g.t,l=shift(s);
      for(const b of s.trays)if(b?.ready&&t>=burnAt(b)){
        b.burnt=true;b.ready=0;s.streak=0;
        notice(g,'¡Chamuscado! Enfría y vuelve a asar');
      }
      if(t>=s.wave){
        s.trays=s.dir===1?[s.trays.pop(),...s.trays]:s.trays.slice(1).concat(s.trays[0]);
        s.surge=t;s.dir*=-1;s.wave=t+[0,19,14,9][l];serve(g,s,0);serve(g,s,s.n-1);
        if(!g.done&&t>=s.until)notice(g,'¡Ola! Bandejas '+(s.dir<0?'→':'←'),1);
      }
      if(t>=s.next&&s.trays.filter(Boolean).length<Math.min(8-s.total,l===1?1:l===2?2:Math.min(3,s.n))){
        const q=s.spawn?s.trays.lastIndexOf(null):s.trays.indexOf(null);
        if(q>=0){s.trays[q]=order(s,t);s.spawn^=1;s.next=t+1.5}
      }
      if(l===3&&t>=s.pinch){
        const victim=s.trays.find(b=>b&&!blockedTray(b));
        if(victim){victim.crab=true;s.pinch=t+8}
      }
    },
    bot(g,s,p){
      const i=s.chefs[p].at,b=s.trays[i],a=kitchenAction(b,g.t);
      if(a)return step(g,p,a,0);
      if(missingFruit(b,i))return step(g,p,'add',0);
      const target=s.trays.findIndex((tray,j)=>j!==i&&missingFruit(tray,i)&&!blockedTray(tray));
      if(target>=0&&(s.total>0||tossDue(s.trays[target],g.t)))return step(g,p,'toss',target);
      if(!b||blockedTray(b)||g.t-(b.move??-1)<.45)return;
      const dir=Math.sign(trayTarget(s,b,i)-i),other=s.trays[i+dir];
      if(!other||(!missingFruit(other,i+dir)&&!kitchenAction(other,g.t)))step(g,p,'slide',dir);
    },
    draw(g,s,p){
      const w=744/s.n,due=Math.ceil(s.wave-g.t),t=g.t;
      const station=s.chefs[p]?.at,current=s.trays[station],add=missingFruit(current,station);
      const level=shift(s),title=['','Barra fría','Plancha','Mar brava'][level];
      const center=i=>28+(i+.5)*w;
      const [skyA,skyB,seaA,seaB,woodA,woodB,stripe,cream]=cabana[level];
      let art=(level===1?lagoon(t):wash('surf1',seaA,seaB)+rect(0,0,800,360,'url(#surf1)',18)+waves(t))+
        wash('pool1',seaA,seaB)+wash('sky1',skyA,skyB)+wash('plank',woodA,woodB)+
        rect(0,0,800,46,'#14354366',5)+map(20,i=>{
          const c=i%2?stripe:cream;
          return rect(i*40,7,40,34,level===3?'#1a173e':i%2?'#b94344':'#e5be95',16)+rect(i*40,0,40,35,c,15)+rect(i*40,0,40,18,c,0)+line(i*40+5,4,i*40+5,23,'#ffffff52',4)
        })+
        map(4,j=>group('translate('+(200*j)+' 39)',
          path('M0 0q100 35 200 0','#492437',2)+
          map(5,k=>{
            const x=20+k*40,y=35*(x/200)*(1-x/200)*2;
            return dot(x,y,7+2*Math.sin(t*3+k),'#fff7bb57')+dot(x,y,4,k%2?mint:sun);
          })))+
        chip(143,31,level+' · '+title,210)+chip(655,31,'Pedidos  '+s.total+' / 8',190)+chip(400,31,'Ola '+(s.dir>0?'→':'←')+'  '+due+' s',178,due<=5?sun:ink,due<=5?ink:snow,24)+
        line(6,102,794,102,'#6c3930',14)+line(6,102,794,102,'#ffe297',6);
      art+=map(s.n,i=>{
        const x=28+(i+.5)*w,b=s.trays[i],ready=b?.items.includes(i)&&!b.made.includes(i);
        return group('translate('+x+' '+(Math.sin(t*2+i)*2)+')',
          rect(-w/2+6,76,w-12,222,'#06354f80',18)+rect(-w/2+4,70,w-8,219,'#8e422f',16)+
          map(5,j=>rect(-w/2+6,66+j*43,w-12,41,'url(#plank)',6)+
            path('M'+(13-w/2)+' '+(75+j*43)+'q18 -5 38 0t21 0m-43 13q10 3 19 0','#a553243d',2))+
          map(2,j=>dot(15-w/2,80+j*190,4,'#814331')+dot(w/2-15,80+j*190,4,'#814331'))+
          (i===station?rect(4-w/2,64,w-8,225,'none',14,'stroke="white" stroke-width="5"'):'')+
          rect(-47,71,94,50,ready?mint:'#73392e',24)+badge(-22,96,i,station)+snack(21,96,i,.8)+
          (!b?beachWindow(w,i,t,level):''));
      });
      art+=map(s.n,i=>{
        const b=s.trays[i];if(!b)return '';
        const slide=(b.dir||0)*Math.max(0,1-(t-(b.move??-1))/.24)**2;
        const x=28+(i+.5-slide)*w,half=Math.min(110,w/2-9),u=Math.min(42,half/2);
        return group('translate('+x+' 200) rotate('+(-6*slide)+')',
          rect(-half,-65,half*2,143,'#924b34',18)+rect(-half,-70,half*2,141,b.iced?'#72faff':'#fffbe6',18)+
          rect(5-half,-65,half*2-10,131,b.burnt?'#523644':b.ready?'#77374b':'#ffedbf',14)+
          (b.ready||b.burnt?map(7,j=>rect(10-half,-59+j*9,half*2-20,5,b.burnt?'#291d29':j%2?'#ff8141':'#df4933',2)):'')+
          b.items.map((f,j)=>{
            const a=j?u:-u,ok=b.made.includes(f),pop=f===b.made.at(-1)?Math.max(0,1-(t-b.pop)/.5):0;
            return dot(a,-23,25,ok?'#81eab3':snow)+snack(a,-24,f,.88+.36*pop)+
              dot(a,25,20,ok?'#75e0a0':C[f])+txt(a,25,ok?'✓':f+1,24,ink)+
              (pop?map(7,k=>group('translate('+a+' -23) rotate('+k*51+')',dot(0,46-20*pop,5*pop,'#ff8920'))):'')
          }).join('')+
          (t-b.splash<.6?map(10,k=>group('rotate('+k*36+')',dot(0,20+(t-b.splash)*85,6-10*(t-b.splash),'#28bfff'))):'')+
          (b.crab?group('translate(-255 -310)',crab(t,false))+chip(0,-52,'¡Fuera!',94,'#bb3142',snow,17):
          b.burnt?map(4,j=>dot(-30+j*20,-42-(t*32+j*13)%32,11,'#443347b0'))+chip(0,23,'Enfriar',94,'#532838',snow,19):
          b.ready?map(3,j=>group('translate('+(j*26-28)+' '+(-46-(t*24+j*7)%13)+')',path('M0 0q-7 -8 0 -15t0 -13','#fff9',4)))+
            chip(0,21,kitchenLabel(b,t),100,t>=b.ready?mint:sun,ink,16)+
            rect(-43,47,86*clamp((burnAt(b)-t)/(b.iced?7.6:4.6),0,1),8,'#ff5533',4):
          b.hot&&b.made.length===2?chip(0,23,b.done?'¡Lista!':b.iced?'❄ Asar':'♨ Asar',94,b.done?mint:'#bc3522',b.done?ink:snow,18):
          b.missing&&t-b.missing.t<.85&&!b.made.includes(b.missing.p)?
            chip(0,49,'Falta #'+(b.missing.p+1),93,'#ad3434',snow,17):
          rect(11-half,53,half*2-22,7,'#be9b6d',4)+rect(11-half,53,(half*2-22)*clamp((b.tip-t)/b.window,0,1),7,'#ff8324',4)));
      });
      const crews=seq(s.n,()=>[]);
      for(const chef of s.chefs)crews[chef.at].push(chef);
      art+=map(s.n,j=>{
        const c=s.chefs[j],crew=crews[c.at];
        const dx=(crew.indexOf(c)-(crew.length-1)/2)*Math.min(39,(w-32)/Math.max(1,crew.length-1));
        const hop=Math.max(0,1-(t-(c.move??-1))/.28);
        const x=center(c.at)+dx-w*(c.dir||0)*hop;
        return group('translate('+x+' '+(289-25*Math.sin(hop*Math.PI))+')',
          dot(-10,-15,8,snow)+dot(10,-15,8,snow)+dot(0,-20,9,snow)+rect(-13,-16,26,10,snow,2)+badge(0,0,j,p,C[j],15));
      });
      for(const {shot} of s.chefs)if(shot&&t-shot.t<.44){
        const k=(t-shot.t)/.44;
        const x=center(shot.i+(shot.v-shot.i)*k),y=174-92*Math.sin(k*Math.PI);
        art+=group('translate('+x+' '+y+') rotate('+(360*k)+')',shot.water?
          path('M0 -26C-60 40 60 40 0 -26Z',snow,3,'#27bfff')+dot(-7,6,5,snow):snack(0,0,shot.i,1.3));
      }
      const swell=t-(s.surge??-5);
      if(swell<1)art+=group('translate('+(s.dir===-1?swell:1-swell)*930+' 0)',map(15,j=>dot(-65+Math.sin(j)*13,j*25,36,'#bcfffa82')+dot(-42,j*25,7,snow)));
      art+=chip(98,332,'← Entrega',148)+chip(702,332,'Entrega →',148)+crab(t,due<=5)+chip(457,332,'★ Racha '+s.streak+'   ·   Récord '+s.best,292,ink,sun,19);
      if(s.sent&&t-s.sent.t<1.2){
        const k=(t-s.sent.t)/1.2,x=28+(s.sent.p+.5)*w;
        art+=map(10,j=>group('translate('+x+' 192) rotate('+36*j+')',dot(0,25+k*96,8*(1-k),j%2?sun:snow)))+
          chip(x,201-k*37,s.sent.fast?'★ +1':'+1',96,mint,ink,26);
      }
      // La comanda sigue a la bandeja incluso después de una ola o un intercambio.
      const source=!s.total?s.trays.findIndex(Boolean):-1,first=source>=0;
      const tray=s.trays[source],goal=first?trayTarget(s,tray,source):-1;
      const local=first&&missingFruit(tray,source);
      const lesson=local?'Puesto '+(source+1)+' · Añadir '+food[source]:
        first?'Puesto '+(source+1)+' · Pasar '+(goal>source?'→':'←')+' al '+(goal+1):'';
      if(first){
        const x=center(goal),d=Math.sign(goal-source),a=center(source);
        art+=rect(x-w/2+5,65,w-10,196,'none',17,'stroke="'+mint+'" stroke-width="5"')+
          (d?group('translate('+(a+d*w/2)+' 188) scale('+d+' 1)',
            path('M-25 -9H0V-21L26 0L0 21V9H-25Z',ink,4,sun)):'');
      }
      const tvHelp=first?lesson+(local?(tray.made.length?' · ¡Último ingrediente!':' · Lanzad '+food[1-source]+' desde el '+(2-source)+'.'):
        tray.made.length===2?' · Servid por el extremo.':' · También podéis lanzar '+food[goal]+' desde el '+(goal+1)+'.'):
        level===1?'Juntad las dos frutas y pasad la bandeja a un extremo. Tres exprés retrasan la ola.':
        level===2?'Dos chefs en 3 s dan 3 s extra de plancha. Asad y sacad en verde.':'¡Lanzad agua para ayudar con cangrejos o quemados! Servid por los extremos.';
      const forecast=due<=5?' · Ola '+(s.dir>0?'→':'←')+' '+due+' s':'';
      // Si dos dúos coinciden, guiar al chef hacia el que puede completar ya.
      let duo=-1,priority=Infinity;
      for(let i=0;i<s.n;i++){
        const b=s.trays[i];
        if(!b?.hot||b.made.length!==1||blockedTray(b)||t>=b.firstAt+3||p===b.firstChef)continue;
        const rank=b.firstAt+(missingFruit(b,station)?0:4);
        if(rank<priority){priority=rank;duo=i}
      }
      const duoTray=s.trays[duo];
      const hud=duo>=0&&due>5&&p!==duoTray.firstChef?
        '❄ Dúo · '+food[duoTray.items.find(i=>!duoTray.made.includes(i))]+' al '+(duo+1)+' · '+Math.ceil(duoTray.firstAt+3-t)+' s':
        title+' · '+s.total+'/8'+forecast;
      if(p<0)return ['#118caa',art,hud,tvHelp,''];
      const action=kitchenAction(current,t),locked=blockedTray(current);
      const toss=duo>=0&&duo!==station&&missingFruit(duoTray,station)&&duoTray.firstChef!==p?duo:
        s.trays.findIndex((b,i)=>i!==station&&missingFruit(b,station)&&!blockedTray(b));
      const rescue=s.trays.findIndex((b,i)=>i!==station&&(b?.crab||b?.burnt));
      const target=current?trayTarget(s,current,station):-1;
      const task=action||locked?kitchenLabel(current,t):'Añadir '+food[station];
      const best=s.trays.findIndex((b,i)=>b&&(kitchenAction(b,t)||missingFruit(b,i)));
      const next=station+Math.sign(target-station);
      const jam=current&&!locked&&!action&&!add&&blockedTray(s.trays[next]);
      const assist=duo>=0&&missingFruit(duoTray,station)&&(duo===station||rescue<0);
      const hint=assist?(duo===station?'Añade ':'Lanza ')+food[station]+' con #'+(duoTray.firstChef+1)+' para enfriar.':
        first&&add?(current.made.length?'Añade '+food[station]+(station===0||station===s.n-1?' para servir.':' y pasa al extremo.'):'Añade '+food[station]+' a la bandeja.'):
        first&&toss>=0?'Lanza '+food[station]+' al '+(toss+1)+'.':
        first&&!current&&station===goal?'Espera aquí la bandeja.':
        first&&!current?'Ve al '+(goal+1)+' para ayudar.':
        current?.burnt?'Enfría y vuelve a asar.':current?.crab?'Espanta al cangrejo.':
        current?.ready?'Saca en verde antes de que se queme.':action?'Asa las frutas juntas.':
        add?(current.hot?'Añade. Dúo en 3 s = hielo.':'Añade tu ingrediente.'):rescue>=0?'Lanza agua al puesto '+(rescue+1)+'.':toss>=0?'Lanza '+food[station]+' al puesto '+(toss+1)+'.':
        jam?'Puesto '+(next+1)+' ocupado. Ve a ayudar.':current?(current.made.length===2?'Lista. Sirve por el extremo.':'Pasa hacia '+food[target]+' en '+(target+1)+'.'):
        best>=0?'Ve al puesto '+(best+1)+' para ayudar.':'Camina para ayudar en otro puesto.';
      const way=d=>{
        const j=station+d,edge=!within(j,s.n);
        return lockKey(btn(edge?'wall':'slide',d,d<0?'← Pasar':'Pasar →',!!current&&next===j&&!action&&!locked&&!add&&!jam),
          edge||!current||locked||blockedTray(s.trays[j]));
      };
      const walk=d=>lockKey(btn('walk',d,d<0?'← Ir':'Ir →',jam?next===station+d:first&&!current&&toss<0?Math.sign(goal-station)===d:!first&&!current&&toss<0&&best>=0&&Math.sign(best-station)===d),!within(station+d,s.n));
      const teamKey=(key,active)=>active?key.replace('>',' data-duo="1">'):key;
      return ['#118caa',art,hud,'Puesto '+(station+1)+' · '+hint,
        way(-1)+teamKey(lockKey(btn(action||'add',0,task,!!action||!!add),!action&&!add),assist&&duo===station)+way(1)+
        walk(-1)+(rescue>=0?btn('splash',rescue,'Agua a '+(rescue+1),true):
          teamKey(lockKey(btn('toss',toss,toss<0?'Lanzar':'Lanzar '+food[station]+' a '+(toss+1),toss>=0),toss<0),assist&&toss===duo))+walk(1)];
    }
  };

  const dirs=[[1,0],[0,1],[-1,0],[0,-1]], arrows=['→','↓','←','↑'];
  const streetRules=['Escuadra ×2','Campo propio ×2','De primeras ×2'];
  function kickoff(g,s,receive=-1){
    const row=rand(Math.ceil(s.n/2)),owner=receive<0?-1:2*row+receive;
    s.pawns=seq(s.n,i=>({x:i%2?555:245,y:20+320*(Math.floor(i/2)+1)/(Math.ceil(s.n/2)+1),
      d:i%2?2:0,until:-1,dash:0,reload:0,power:0,first:0,ready:-1}));
    if(owner>=0)Object.assign(s.pawns[owner],{x:receive?426:374,y:180});
    s.ball={x:400,y:180,vx:0,vy:0,owner,last:-1,free:g.t+.5,assist:false,source:-1};
    s.bonus=[0,0];s.pause=g.t+(owner<0?0:1.55);
  }
  const goalX=p=>p%2?24:776;
  function streetHit(g,s,x,y,color,label=''){
    s.hit={x,y,color,label,t:g.t};
  }
  function streetDouble(g,s,p,kind){
    const m=s.pawns[p];
    if(s.rule===0)return kind===1&&s.bonus[p%2]>g.t;
    if(s.rule===1)return p%2?m.x>=400:m.x<=400;
    return m.first>g.t;
  }
  function streetCaller(g,s,p){
    return s.pawns.findIndex((m,i)=>i!==p&&i%2===p%2&&m.call>g.t);
  }
  // Misma elección para la previsualización y el golpe. La petición tiene prioridad.
  function passTo(g,s,p){
    const caller=streetCaller(g,s,p);
    if(caller>=0)return caller;
    const m=s.pawns[p],[dx,dy]=m.vector||dirs[m.d];
    let best=-1,min=Infinity;
    for(let i=p%2;i<s.n;i+=2){
      if(i===p)continue;
      const x=s.pawns[i].x-m.x,y=s.pawns[i].y-m.y;
      const score=Math.hypot(x,y)-.8*(x*dx+y*dy);
      if(score<min){min=score;best=i}
    }
    return best;
  }
  function kick(g,s,p,kind){
    const b=s.ball,m=s.pawns[p],stats=s.stats[p];
    if(kind===3){
      if(g.t+1e-6<m.reload)return;
      m.dash=g.t+.2;m.reload=g.t+2.4;m.power=g.t+.7;
      if(b.owner===p){
        stats.dribbles++;b.free=Math.max(b.free,g.t+.3);
        if(s.rule===0)s.bonus[p%2]=g.t+3;
      }
      streetHit(g,s,m.x,m.y,mint,b.owner===p?'¡Regate!':'');
      return;
    }
    if(kind===0&&b.owner>=0&&b.owner!==p&&b.owner%2===p%2){
      // La última petición tiene prioridad hasta que sale el pase.
      for(let j=p%2;j<s.n;j+=2)s.pawns[j].call=0;
      m.call=g.t+1.6;
      echo(m,g.t,'¡Pase pedido!');
      return;
    }
    if(b.owner!==p){
      m.request=kind;m.ready=g.t+(b.last<0&&b.owner<0?1.4:.85);
      echo(m,g.t,kind?'Tiro al recibir':s.n===2?'Toque al recibir':'Pase al recibir');
      return;
    }
    const [dx,dy]=m.vector||dirs[m.d],power=kind!==0&&g.t<m.power;
    let x=goalX(p),y=kind===1?138:222,receiver=-1;
    if(kind===0){
      receiver=passTo(g,s,p);
      if(receiver>=0){
        const q=s.pawns[receiver],[vx,vy]=q.vector||dirs[q.d];
        const lead=g.t<q.until?Math.min(45,Math.hypot(q.x-m.x,q.y-m.y)*.28):0;
        x=clamp(q.x+lead*vx,48,752);y=clamp(q.y+lead*vy,37,323);
      }else{x=m.x+dx*90;y=m.y+dy*90}
    }else stats.shots++;
    const distance=Math.hypot(x-m.x,y-m.y);
    const speed=kind===0?(s.n===2?13:Math.min(25,16+distance*.017)):power?33:24;
    const ratio=speed/Math.max(1,distance);
    const double=kind!==0&&streetDouble(g,s,p,kind);
    Object.assign(b,{owner:-1,last:p,free:g.t+.045,vx:(x-m.x)*ratio,vy:(y-m.y)*ratio,
      x:m.x,y:m.y,receiver,assist:kind===0,power,double,rule:s.rule});
    for(let j=p%2;j<s.n;j+=2)s.pawns[j].call=0;
    m.ready=-1;m.strike=g.t+.2;m.power=0;
    const label=kind===0?(s.n===2?'¡Toque!':'¡Pase!'):power?'¡Cañón!':double?'¡Tiro ×2!':'¡Tiro!';
    echo(m,g.t,label);
    streetHit(g,s,m.x,m.y,double?sun:power?mint:snow,label);
  }
  function streetGoal(g,s,k){
    const b=s.ball,p=b.last,own=p%2!==k,pass=!own&&b.source>=0&&b.source!==p;
    const n=!own&&b.double&&(b.rule!==0||b.y<158)?2:1;
    if(!own)s.stats[p].goals++;
    if(pass)s.stats[b.source].assists++;
    team(g,k,n);
    const label=own?'En propia puerta':(b.power?'Cañonazo':'Gol')+' de #'+(p+1)+(pass?' · Pase de #'+(b.source+1):'');
    kickoff(g,s,1-k);
    streetHit(g,s,goalX(k),b.y,C[k]);
    Object.assign(s.hit,{goal:true,k,n,label});
    notice(g,'¡Gol '+side(k)+'!  '+g.scores[0]+' – '+g.scores[1],1.55);
    if(g.limit>90)g.done=true;
    else if(g.t>=90&&g.scores[0]===g.scores[1])g.limit=110;
  }
  function streetPickup(g,s){
    const b=s.ball;
    if(g.t<b.free)return;
    const near=s.pawns.map((q,i)=>({i,d:Math.hypot(q.x-b.x,q.y-b.y)}))
      .filter(o=>o.d<27&&(b.owner<0?o.i!==b.last||g.t>b.free+.18:o.i%2!==b.owner%2)).sort((a,b)=>a.d-b.d);
    if(!near.length)return;
    const tied=near.filter(o=>o.d-near[0].d<.01);
    const {i}=tied[rand(tied.length)],m=s.pawns[i],last=b.owner>=0?b.owner:b.last;
    const pass=b.owner<0&&b.assist&&last!==i&&last%2===i%2;
    if(pass){
      s.stats[last].passes++;
      echo(s.pawns[last],g.t,'✓ Pase a #'+(i+1));
      echo(m,g.t,'¡Tu balón! · Tira');
      // Primera pared con la máquina. El jugador puede preparar el remate al vuelo.
      if(g.bots?.[i]&&g.bots[last]===false&&s.stats[last].passes===1&&s.rule===0){
        s.pawns[last].call=g.t+1.2;
        echo(s.pawns[last],g.t,'¡De vuelta! · Tira arriba');
      }
      if(s.rule===0)s.bonus[i%2]=g.t+3;
      if(s.rule===2)m.power=g.t+.65;
      streetHit(g,s,b.x,b.y,sun,s.rule===0?'Pase ★ ×2':s.rule===2?'¡Volea!':'¡Pase!');
    }else if(last>=0&&last%2!==i%2){
      const save=b.owner<0&&!b.assist&&Math.abs(goalX(last)-m.x)<130;
      s.stats[i][save?'saves':'steals']++;
      s.bonus[last%2]=0;
      streetHit(g,s,b.x,b.y,C[i%2],save?'¡Paradón!':b.owner>=0?'¡Robo!':'¡Corte!');
    }
    m.first=last>=0&&last!==i?g.t+.65:0;
    Object.assign(b,{owner:i,free:g.t+.36,assist:false,source:pass?last:-1,vx:0,vy:0,double:false,power:false});
    if(m.ready>=g.t)kick(g,s,i,m.request);
  }
  function streetFlight(g,s){
    const b=s.ball;
    // Subpasos para detectar bloqueos incluso con un tiro a máxima potencia.
    const last=b.last,steps=Math.ceil(Math.hypot(b.vx,b.vy)/9)||1;
    for(let j=0;j<steps;j++){
      b.x+=b.vx/steps;b.y+=b.vy/steps;
      if(b.y<36||b.y>324){
        b.y=clamp(b.y,36,324);b.vy*=-.85;
        const wall=s.rule===0&&s.n===2&&b.last>=0&&b.assist;
        if(wall)s.bonus[b.last]=g.t+3;
        streetHit(g,s,b.x,b.y,wall?sun:mint,wall?'Pared ★ ×2':'');
      }
      const k=b.x>400?0:1,dx=b.x-goalX(k),dy=b.y-(b.y<180?111:249);
      const d=Math.hypot(dx,dy),normal=(b.vx*dx+b.vy*dy)/(d||1);
      if(d<18&&normal<0){
        b.vx-=1.85*normal*dx/d;b.vy-=1.85*normal*dy/d;
        streetHit(g,s,b.x,b.y,sun,'¡Palo!');
      }
      if(b.x<=24||b.x>=776){
        if(b.y>111&&b.y<249){streetGoal(g,s,k);return}
        b.x=clamp(b.x,24,776);b.vx*=-.78;
        streetHit(g,s,b.x,b.y,mint);
      }
      streetPickup(g,s);
      if(b.owner>=0||b.last!==last)return;
    }
    b.vx*=.976;b.vy*=.976;
    // Un pase desviado puede seguir vivo. Retira el aviso al rebasar al compañero.
    if(b.receiver>=0){
      const q=s.pawns[b.receiver];
      if((q.x-b.x)*b.vx+(q.y-b.y)*b.vy<0)b.receiver=-1;
    }
  }
  const sportsFade=(id,colors,horizontal=false)=>'<defs><linearGradient id="'+id+'" '+(horizontal?'':'x2="0" y2="1"')+'>'+map(colors.length,i=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+colors[i]+'"/>')+'</linearGradient></defs>';
  const soccerBall=(x,y,r,angle)=>group('translate('+x+' '+y+') scale('+r/14+') rotate('+angle+')',
    dot(0,0,14,snow,'stroke="#102038" stroke-width="2"')+path('M0 -6L6 -2L4 5H-4L-6 -2Z',ink,1,ink)+
    map(5,i=>group('rotate('+72*i+')',path('M0 -4V-12',ink,1)+path('M-4 -13L0 -10L4 -13',ink,1,ink))));
  // Tres murales estáticos. Sólo las luces, los copos y los avisos se mueven.
  const streetFloors=[
    [['#311c59','#813768','#c45769','#672957','#291e53'],
      '<clipPath id="disc3">'+dot(400,157,126,snow)+'</clipPath><g clip-path="url(#disc3)">'+
      rect(274,30,252,69,'#ffcb7c',0)+map(10,j=>rect(274,103+j*15,252,13-j,'#ffad77',0))+'</g>'+
      map(2,k=>group('translate('+(k?800:0)+' 0) scale('+(k?-1:1)+' 1)',
        map(15,j=>{
          const x=24+j*25,y=78+(j*67)%63+j*5;
          return rect(x,y,27,246-y,'#24184499',1)+line(x+6,y,x+6,y-12,'#271a4d',2)+
            path('M'+(x+6)+' '+(y+8)+'h6m4 0h4m-14 8h4','#ffa48377',3);
        })))+
      rect(24,222,752,114,'#22174ce3',0)+
      map(13,i=>line(400+(i-6)*28,222,400+(i-6)*62,336,'#ff96f54f',1.5))+
      map(7,i=>line(24,222+i*i*3,776,222+i*i*3,'#ff96f55c',1.5))],
    [['#093060','#338ba4','#175881','#0b285a'],
      map(2,k=>group('translate(0 '+(k?360:0)+') scale(1 '+(k?-1:1)+')',
        map(10,j=>{
          const x=24+j*75,y=56+j*79%75;
          return path('M'+x+' 24l34 '+y+' 43 -'+y+'Z','none',0,'#83ecff30')+
            path('M'+x+' 24l34 '+y+' -8 -'+y+'Z','none',0,'#ddffff35');
        })))+
      map(8,j=>line(60+j*87,233,128+j*87,125,'#ddffff19',5))],
    [['#064544','#20915a','#177047','#053438'],
      map(6,j=>rect(24+j*125,24,63,312,'#abffb21f',0))+
      map(2,k=>group('translate(400 180) rotate('+(k*180)+')',
        path('M-108 -156L-87 -77L-163 -97L-93 -44L-188 0L-93 44L-163 97L-87 77L-108 156L0 101L108 156L87 77L163 97L93 44L188 0L93 -44L163 -97L87 -77L108 -156L0 -101Z','none',0,'#06283c1e')))],
  ];
  const courtArt=streetFloors.map(([palette,floor],index)=>{
    const chalk='#c9fff1c9',edge='stroke="'+chalk+'" stroke-width="3"';
    const fence=rect(-368,-8,362,16,'#071630',3)+
      map(6,j=>group('translate('+(-365+j*60)+' 0)',
        rect(0,-6,57,12,'#233254',2)+path('M3 3L9 -3H51L45 3Z','#7186ae',1,'#182439')+
        path('M7 3L13 -3M14 3L20 -3M21 3L27 -3','#a0bfd4',3)));
    return sportsFade('street'+index,palette)+
      sportsFade('kit3r',['#ffbd91','#ff735d','#f83d5d'])+sportsFade('kit3b',['#caffff','#6ce5ff','#3283fe'])+
      '<defs><pattern id="crackle3" width="172" height="133" patternUnits="userSpaceOnUse">'+
        path('M0 39L23 45L33 41L68 62L69 82L95 96M68 62L89 57L111 72M144 33L153 31L172 39','#031b333b',1.6)+
        path('M12 9l21 8m-19 -3l8 3m71 71l23 13m-11 -1l9 5','#ffffff10',3)+
        map(30,i=>dot((31+i*131)%172,(i*113)%133,.5+i%3*.45,i%2?'#ffffff24':'#040f233d'))+
      '</pattern><pattern id="net3" width="11" height="11" patternUnits="userSpaceOnUse">'+path('M0 0L11 11M0 11L11 0','#e4ffff8c',1.4)+'</pattern>'+
      '<radialGradient id="lamp3"><stop stop-color="#fffdd5" stop-opacity=".85"/><stop offset=".19" stop-color="#ffebbc" stop-opacity=".38"/><stop offset="1" stop-color="#ffe8c9" stop-opacity="0"/></radialGradient></defs>'+
      rect(0,0,800,360,'#0a1a34',0)+rect(0,0,800,360,'url(#net3)',0)+rect(24,24,752,312,'url(#street'+index+')',0)+floor+
      map(2,i=>group('translate('+goalX(i)+' 180) scale('+(i?-1:1)+' 1)',
        path('M0 -156H-265L-176 -85L-245 -97L-112 0L-240 100L-172 89L-260 156H0Z','none',0,i?'#ff77522d':'#3ca5ff30')+
        path('M-80 -152L-43 -122L-48 -141L-5 -113M-79 152L-43 122L-48 141L-5 113',C[1-i]+'80',5)+
        path('M-197 -146L-138 -122M-193 146L-123 122M-270 -141L-172 -100M-269 139L-183 106',C[1-i]+'3d',7)+
        rect(-111,-101,111,202,i?'#b5345154':'#2547a968',0,edge)+path('M-111 -45Q-145 0 -111 45M0 -53H-41V53H0',chalk,3)+dot(-77,0,4,chalk)+
        map(3,k=>path('M'+(-175-k*25)+' -24l17 24 -17 24','#afffef38',10))+
        map(2,j=>group('translate(0 '+(j?167:-167)+')',fence+rect(-192,-5,57,10,C[1-i],1)+
          map(4,k=>line(-185+k*11,3,-178+k*11,-3,ink,3))))+
        rect(0,-69,20,138,i?'#973854':'#166bb5',1)+rect(0,-69,20,138,'url(#net3)',1)+path('M1 -69H18V69H1',snow,4)+
        map(2,j=>group('translate(0 '+(j?69:-69)+')',line(5,0,11,0,C[1-i],4)+dot(0,0,5,snow)))))+
      line(400,24,400,336,chalk)+dot(400,180,69,'#102b44',edge)+
      map(2,i=>group('translate(400 180) rotate('+i*180+')',
        path('M-59 8Q-65 -43 -14 -58L-34 -21L-19 -26Z','none',0,C[i]+'7a')+
        path('M-51 -6L-27 -43M-57 15L-35 -5',chalk,2)))+
      path('M421 121L374 190H395L381 237L427 169H405Z','none',0,'#ffd48485')+
      rect(24,24,752,312,'url(#crackle3)',0)+rect(24,24,752,312,'none',3,edge)+
      map(4,k=>group('translate('+(k%2?705:95)+' '+(k<2?14:346)+')',dot(0,0,96,'url(#lamp3)')+
        rect(-30,-6,60,12,'#373453',2)+map(5,j=>rect(-26+j*11,-4,9,8,'#ffffcd',2))));
  });
  function streetWeather(g,s){
    if(s.rule===1)return map(27,j=>dot(30+(j*167+g.t*26)%740,26+(j*43+g.t*(31+j%4*10))%306,1+j%3*.55,'#ffffff8c'))+
      map(2,k=>group('translate(400 '+(k?310:50)+')',
        rect(-58,-23,116,46,'#053949',9,'stroke="'+mint+'" stroke-width="2"')+
        map(2,j=>group('scale('+(j?-1:1)+' 1)',map(3,h=>path('M'+(19+h*11)+' -10l7 10 -7 10',mint,4-h+Math.sin(g.t*9-h)))))+
        path('M5 -17L-11 3H-2L-6 17L11 -4H2Z',sun,2,sun)));
    return map(2,k=>group('translate('+(k?800:0)+' 0) scale('+(k?-1:1)+' 1)',
      map(10,j=>dot(42+j*37,12,2+Math.sin(g.t*6-j),j%2?snow:C[k]))+
      (s.rule===0?map(8,j=>line(36+j*43,40+(j*19)%50,49+j*43,40+(j*19)%50,'#ffd39766',2)):'') ));
  }
  function streetPlayer(g,s,p,i){
    const m=s.pawns[i],own=s.ball.owner===i;
    const [dx,dy]=m.vector||dirs[m.d],run=g.t<m.until?Math.sin(25*g.t+i)*6:0;
    const skin=['#ffc69d','#c37949','#955333','#ffe2ad'][i%4],kit=i%2?'url(#kit3b)':'url(#kit3r)';
    return group('translate('+m.x+' '+m.y+')',
      (m.dash>g.t?map(3,j=>line(-dx*13-dy*(j-1)*11,-dy*13+dx*(j-1)*11,
        -dx*(48+j%2*17)-dy*(j-1)*11,-dy*(48+j%2*17)+dx*(j-1)*11,mint,4)):'')+
      (m.power>g.t?dot(0,0,33,'none','stroke="'+mint+'" stroke-width="3" stroke-dasharray="9 6"'):'')+
      dot(2,7,23,'#04132488')+
      (own?dot(0,0,29+Math.sin(g.t*12)*2,'#ffec6e24','stroke="#ffe475" stroke-width="3"'):'')+
      group('rotate('+Math.atan2(dy,dx)*180/Math.PI+')',
        map(2,j=>group('scale(1 '+(j?1:-1)+')',
          rect((j?-run:run)-10+(j&&m.strike>g.t?17:0),6,23,10,ink,5)+
          rect((j?-run:run)+3+(j&&m.strike>g.t?17:0),7,9,7,snow,4)+
          line(-4,17,j?run:-run,22,ink,10)+line(-4,17,j?run:-run,22,skin,6)+
          rect(-11,11,16,10,kit,4)))+
        path('M17 -8L33 0L17 8Z',ink,2,p===i?snow:C[i%2])+
        dot(-13,0,11,ink)+dot(-14,0,9,skin)+
        path('M-16 -8Q-29 -6 -21 7L-15 9L-19 0Z',ink,1,i%3?'#46283d':'#f6b750'))+
      dot(0,0,19,kit,'stroke="'+(i===p?snow:ink)+'" stroke-width="3"')+
      path('M-13 -8Q0 -21 13 -8','#ffffff82',2)+txt(0,0,i+1,24,ink));
  }
  function streetEffects(g,s){
    const h=s.hit;if(!h)return '';
    if(h.goal&&g.t<s.pause){
      const t=g.t-h.t;
      return rect(0,0,800,360,'#04102680',0)+
        map(48,j=>group('translate('+((j*113+45*t)%800)+' '+((j*57+t*(180+j%5*35))%400-20)+') rotate('+(j*61+t*230)+')',
          rect(-3,-8,6,16,[C[h.k],snow,sun][j%3],1)))+
        group('translate(400 180) rotate(-3) scale('+Math.min(1,.75+t*2)+')',
          path('M-196 -62H218L185 68H-218Z',C[h.k],5,ink)+
          txt(0,-21,h.n===2?'¡GOL DOBLE!':'¡GOOOOL!',51,h.n===2?sun:C[h.k])+
          txt(0,32,h.label,23));
    }
    const age=(g.t-h.t)/(h.label? .65:.3);
    if(age>=1)return '';
    const r=20+age*37;
    return '<g opacity="'+Math.min(1,(1-age)*3)+'">'+
      group('translate('+h.x+' '+h.y+')',dot(0,0,r,'none','stroke="'+h.color+'" stroke-width="'+(5-4*age)+'"')+
        map(8,j=>group('rotate('+j*45+')',rect(r*(1+j%4*.18),-2,10+j%3*3,4,j%2?h.color:snow,2))))+
      (h.label?chip(clamp(h.x,85,715),h.y<95?h.y+55+age*12:h.y-46-age*12,h.label,144,ink,h.color):'')+'</g>';
  }
  games[3]={
    limit:90,
    start(g,s){
      s.rules=rand(2)?[0,1,2]:[0,2,1];s.rule=0;
      s.stats=seq(s.n,()=>({goals:0,shots:0,steals:0,saves:0,passes:0,assists:0,dribbles:0}));
      kickoff(g,s);
      // En solitario, el humano pone la pelota en juego. Entre personas se disputa el centro.
      const humans=g.bots?.flatMap((bot,i)=>bot?[]:[i]);
      if(humans?.length===1){
        const p=humans[0];
        Object.assign(s.pawns[p],{x:p%2?426:374,y:180});
        s.ball.owner=p;
      }
    },
    act(g,s,p,a,v){
      if(g.t<s.pause)return;
      if(a==='stick'&&within(v,361)){
        const pawn=s.pawns[p],angle=v*Math.PI/180
        if(v===360){pawn.until=0;return}
        pawn.vector=[Math.cos(angle),Math.sin(angle)]
        pawn.d=Math.round(v/90)%4;pawn.until=g.t+.19
      }
      if(a==='run'&&within(v,4)){s.pawns[p].vector=null;s.pawns[p].d=v;s.pawns[p].until=g.t+.23}
      if(a==='kick'&&within(v,4))kick(g,s,p,v);
    },
    tick(g,s){
      // Todos los bots deciden sobre la misma jugada antes del golpeo.
      if(s.botKick){
        const {p,kind}=s.botKick;s.botKick=null;
        if(s.ball.owner===p)kick(g,s,p,kind);
      }
      if(g.limit===90&&g.t>=90&&g.scores[0]===g.scores[1]){g.limit=110;notice(g,'Gol de oro · 20 segundos')}
      const rule=s.rules[Math.min(2,Math.floor(g.t/30))];
      if(rule!==s.rule){s.rule=rule;s.bonus=[0,0];notice(g,streetRules[rule])}
      if(g.t<s.pause)return;
      const b=s.ball;
      s.pawns.forEach((m,i)=>{
        const dash=g.t<m.dash;
        if(!dash&&g.t>=m.until)return;
        const [dx,dy]=m.vector||dirs[m.d],speed=dash?15:b.owner===i?6.6:8;
        m.x=clamp(m.x+dx*speed,48,752);m.y=clamp(m.y+dy*speed,40,320);
        if(s.rule===1&&g.t<m.reload&&Math.abs(m.x-400)<=58&&Math.abs(m.y-180)>=107&&!(m.padUntil>g.t)){
          m.reload=g.t;m.padUntil=g.t+2.4;
          streetHit(g,s,m.x,m.y,mint,'¡Recarga!');
        }
      });
      // Deja espacio para leer los dorsales en los balones divididos.
      s.pawns.forEach((m,i)=>{
        for(let j=0;j<i;j++){
          const q=s.pawns[j],dx=m.x-q.x,dy=m.y-q.y,d=Math.hypot(dx,dy);
          if(d>=37)continue;
          const move=(37-d)*.5,tx=d?dx/d*move:move,ty=d?dy/d*move:0;
          m.x=clamp(m.x+tx,48,752);q.x=clamp(q.x-tx,48,752);
          m.y=clamp(m.y+ty,37,323);q.y=clamp(q.y-ty,37,323);
        }
      });
      if(b.owner>=0){
        const m=s.pawns[b.owner],[dx,dy]=m.vector||dirs[m.d];
        b.x=clamp(m.x+26*dx,25,775);b.y=clamp(m.y+26*dy,24,336);
        streetPickup(g,s);
      }else streetFlight(g,s);
    },
    bot(g,s,p){
      if(g.t<s.pause)return;
      const b=s.ball,m=s.pawns[p],dir=p%2?-1:1,goal=goalX(p);
      const run=(x,y)=>{
        if(Math.hypot(x-m.x,y-m.y)<11)return;
        step(g,p,'stick',(360+Math.round(Math.atan2(y-m.y,x-m.x)*180/Math.PI))%360);
        m.until=g.t+.39;
      };
      if(g.t<2&&b.last<0&&b.owner>=0&&g.bots?.[b.owner]===false&&b.owner!==p){
        // El compañero ofrece una salida estable y la defensa cubre su campo.
        if(p%2!==b.owner%2)run(800-goal+dir*152,m.y);
        return;
      }
      if(b.owner===p){
        if(streetCaller(g,s,p)>=0){s.botKick={p,kind:0};return}
        const ahead=s.pawns.filter((q,i)=>i%2!==p%2&&(q.x-m.x)*dir>0);
        const pressed=ahead.some(q=>Math.hypot(q.x-m.x,q.y-m.y)<100);
        const high=streetDouble(g,s,p,1);
        // Evita chutar repetidamente contra el mismo rival en un balón dividido.
        const blocked=ahead.find(q=>Math.abs(q.x-m.x)<96&&Math.abs(q.y-m.y)<36);
        if(blocked){
          if(s.n>2&&rand(3))s.botKick={p,kind:0};
          else{
            const flank=m.y<105?1:m.y>255?-1:blocked.y>m.y?-1:1;
            run(m.x+dir*25,m.y+flank*110);
            if(m.reload<=g.t)step(g,p,'kick',3);
          }
          return;
        }
        if(Math.abs(m.x-goal)<174||high||m.power>g.t||!rand(5)){
          const keeper=ahead.sort((a,b)=>Math.abs(a.x-goal)-Math.abs(b.x-goal))[0];
          const target=high&&s.rule===0?1:keeper&&Math.abs(keeper.y-180)>12?(keeper.y>180?1:2):1+rand(2);
          s.botKick={p,kind:target};
        }else if(s.n>2&&(pressed||!rand(4)))s.botKick={p,kind:0};
        else{
          run(goal,m.y+(m.y<180?1:-1)*(pressed?320:100));
          if(pressed||!rand(3))step(g,p,'kick',3);
        }
        return;
      }
      const friend=b.owner>=0&&p%2===b.owner%2;
      const rank=s.pawns.map((q,i)=>({i,d:Math.hypot(q.x-b.x,q.y-b.y)}))
        .filter(o=>o.i%2===p%2).sort((a,b)=>a.d-b.d).findIndex(o=>o.i===p);
      if(friend)run(goal-dir*(120+Math.floor(p/4)*144),p%4>=2?268:92);
      else if(s.n===2&&b.owner>=0&&(b.x-m.x)*dir>75&&Math.abs(b.x-(800-goal))>210&&rand(4)){
        // En el duelo, cubre la línea de tiro sin perseguir cada amago.
        run(b.x-dir*115,clamp(b.y*.68+180*.32,100,260));
      }
      else if(rank===1)run(800-goal+dir*68,clamp(b.y,130,230));
      else if(rank>1)run(400-dir*115,rank===2?78:282);
      else{
        const intercept=b.owner<0&&b.last>=0&&b.last%2!==p%2&&Math.abs(b.vx)>1?(m.x-b.x)/b.vx:0;
        if(intercept>0&&intercept<8){
          const y=clamp(b.y+b.vy*intercept,40,320);
          if(Math.abs(y-m.y)>10){
            run(m.x,y);
            m.until=g.t+Math.min(.39,Math.abs(y-m.y)/160);
          }
        }else run(b.x+b.vx*3,b.y+b.vy*3);
        if(b.owner>=0&&Math.hypot(b.x-m.x,b.y-m.y)<110&&!rand(3))step(g,p,'kick',3);
      }
    },
    draw(g,s,p){
      const b=s.ball,own=b.owner===p&&p>=0,m=s.pawns[p];
      const rule=streetRules[s.rule],remaining=Math.ceil((g.limit>90?110:(Math.floor(g.t/30)+1)*30)-g.t);
      const top=own&&streetDouble(g,s,p,1),bottom=own&&streetDouble(g,s,p,2);
      const totals=k=>s.stats.reduce((v,r,i)=>i%2===k?[v[0]+r.shots,v[1]+r.saves]:v,[0,0]);
      const caller=own?streetCaller(g,s,p):-1,canAsk=m&&b.owner>=0&&!own&&b.owner%2===p%2;
      const target=b.owner>=0&&s.n>2?passTo(g,s,b.owner):b.assist?b.receiver:-1;
      const incoming=target===p&&p>=0&&b.owner<0;
      const prepared=incoming&&m.ready>=g.t;
      const waiting=canAsk&&target===p&&m.call>g.t;
      const practice=target>=0&&b.owner>=0&&s.rule===0&&s.bonus[b.owner%2]<=g.t&&!s.stats[b.owner].passes&&g.t>=s.pause;
      const art=courtArt[s.rule]+streetWeather(g,s)+map(2,i=>{
        const u=(g.t*150+i*378)%735+32;
        return line(u,14,u+10,14,C[i],5)+line(800-u,346,790-u,346,C[i],5)+
          (g.t<s.bonus[i]?group('translate('+goalX(i)+' 111)',
            dot(i?22:-22,23,55+Math.sin(g.t*10)*6,'#ffe15632')+rect(i?0:-54,0,54,47,sun,6)+
            txt(i?27:-27,22,'×2',28,ink)+rect(i?0:-54,47,54*(s.bonus[i]-g.t)/3,6,snow,2)):'');
      })+
      rect(264,0,272,26,ink,8)+txt(400,13,g.limit>90?'GOL DE ORO':rule+'  ·  '+remaining+' s',18,sun)+
      map(2,k=>{
        const [shots,saves]=totals(k),x=k?541:259;
        return rect(x-124,334,248,26,ink,8)+txt(x,347,shots+(shots===1?' tiro':' tiros')+'  ·  '+saves+(saves===1?' parada':' paradas'),17,C[k]);
      })+
      map(s.n,i=>{
        const q=s.pawns[i];
        if(i!==target||!(q.call>g.t||practice||b.assist))return '';
        if(b.owner<0)return path('M'+(q.x-12)+' '+(q.y-35)+'l12 10 12 -10',mint,6);
        return '<path d="M'+b.x+' '+b.y+'L'+q.x+' '+q.y+'" fill="none" stroke="'+mint+'" stroke-width="3" stroke-dasharray="9 9" stroke-dashoffset="'+(-g.t*70%18)+'"/>'+
          dot(q.x,q.y,32+Math.sin(g.t*16)*3,'none','stroke="'+mint+'" stroke-width="4"');
      })+
      map(s.n,i=>streetPlayer(g,s,p,i))+
      (b.owner===-1?map(4,j=>line(b.x-j*b.vx*.6,b.y-j*b.vy*.6,b.x-(j+1)*b.vx*.6,b.y-(j+1)*b.vy*.6,
        (b.power||b.assist?mint:sun)+['be','84','57','2c'][j],17-j*4)):'')+
      dot(b.x,b.y+5,14,'#0717298c')+soccerBall(b.x,b.y,14,b.x+b.y)+streetEffects(g,s);
      const reload=m?Math.max(0,m.reload-g.t):0;
      const shot=kind=>btn('kick',kind,'<span>'+(kind===1?(p%2?'↖':'↗'):(p%2?'↙':'↘'))+'</span>'+
        ((kind===1?top:bottom)?'Tiro ×2':m?.power>g.t?'⚡ Tiro':'Tiro'),own||m?.ready>=g.t&&m.request===kind);
      const controls=[2,3,1,0].map(d=>btn('run',d,arrows[d],false,true)).join('')+
        btn('kick',0,s.n===2?'Toque':canAsk?(m.call>g.t?'¡Aquí!':'Pedir'):own&&target>=0?'A #'+(target+1):'Pase',own||canAsk)+shot(1)+
        btn('kick',3,reload>.001?(Math.ceil(reload*10)/10).toFixed(1)+' s':own?'Regate':'Sprint',reload<=.001)+shot(2);
      const hint=prepared?'Ya está preparado. Sigue al balón.':
        waiting?'#'+(b.owner+1)+' ve tu petición. Pulsa Tiro cuando salga el pase.':
        incoming?'Pulsa Tiro ahora para rematar al recibir.':
        own&&top&&s.rule===0?'¡Tira arriba para marcar doble!':
        practice&&own&&caller<0?'Pulsa A #'+(target+1)+' y pide el remate arriba.':
        practice&&p<0?'#'+(b.owner+1)+' pasa a #'+(target+1)+' · Tiro arriba en 3 s para marcar doble.':
        canAsk?'Pulsa Pedir para que te pasen el balón.':
        own&&caller<0&&s.rule===0?(s.n===2?'Regatea y tira arriba para marcar doble.':'Pulsa Pase o elige un tiro alto o bajo.'):
        m&&b.owner<0&&b.last<0?'Ve al balón. Pulsa Tiro antes de llegar.':
        caller>=0?'#'+(caller+1)+' pide el balón. Pulsa A #'+(caller+1)+' para pasar.':[(s.n===2?'Haz una pared o regatea':'Pasa o regatea')+' y marca arriba en 3 s para sumar dos.',
        'Desde tu mitad ×2. Pisa ⚡ para recargar el sprint.',
        s.n===2?'Tira al recuperar el balón para sumar dos.':'Al primer toque ×2. Remata un pase con potencia extra.'][s.rule];
      const st=s.stats[p];
      const reception=prepared?(m.request===0?'Pase preparado':m.request===1?'Tiro alto listo':'Tiro bajo listo'):
        'Pase de #'+(b.last+1)+' · ¡Tira!';
      return ['#102038',art,incoming?reception:teams(g)+(m?' · '+side(p)+(p%2?' ←':' →')+(own?' · ¡Tu balón!':''):''),
        hint+(m?' <span class="street-stats">'+st.goals+(st.goals===1?' gol':' goles')+' · '+st.assists+' asist. · '+st.steals+(st.steals===1?' robo':' robos')+'</span>':' Regate + tiro = cañonazo.'),controls];
    }
  };

  const zones=['Izquierda','Centro','Derecha'];
  function penalty(g,s){
    const team=s.round%2,group=k=>seq(s.n,i=>i).filter(i=>i%2===k);
    s.kicker=group(team)[Math.floor(s.round/2)%group(team).length];
    s.keeper=group(1-team)[Math.floor(s.round/2)%group(1-team).length];
    s.picks=seq(s.n,()=>-1);s.choice=[-1,-1];s.feint=-1;s.show=0;s.end=g.t+9;
  }
  const stadium=sportsFade('grass',['#087f71','#36bb71','#126c5a'])+
    sportsFade('stands',['#171134','#5b3878','#1f193c'])+
    '<defs><pattern id="fans" width="92" height="38" patternUnits="userSpaceOnUse">'+map(10,i=>group('translate('+(9+i%5*18+(i>4?5:0))+' '+(i<5?8:27)+')',
      rect(-7,1,14,13,C[(i*3)%8],6)+dot(0,-1,5,i%2?'#f8ae7d':'#fff2ad')+path('M-5 -3Q0 -10 5 -3',ink,4)))+
    '</pattern><pattern id="net5" width="28" height="24" patternUnits="userSpaceOnUse">'+path('M0 12L14 0L28 12L14 24Z','#c2eeff69',1.5)+'</pattern></defs>'+
    rect(0,0,800,189,'url(#stands)',0)+rect(0,39,800,128,'url(#fans)',0,'opacity=".57"')+
    rect(0,104,800,8,'#2c214d',0)+line(0,105,800,105,'#ef95ff',2)+
    rect(0,160,800,29,'#3f387e',0)+rect(0,189,800,171,'url(#grass)',0)+
    map(8,i=>path('M'+(50+i*100)+' 189h50l'+(i-3)*60+' 171h-80Z','none',0,'#e1ff9f20'))+
    map(72,i=>path('M'+((i*179)%800)+' '+(229+i*67%132)+'l-2 -4m3 4l4 -3','#d3ffae39',1.5))+
    path('M0 222H800M65 222L0 301M735 222L800 301','#eaf7d7',4)+
    path('M86 222L132 188H668L714 222Z','none',0,'#0636448a')+
    rect(86,65,628,157,'#0b1946cf',4)+rect(86,65,628,157,'url(#net5)',4)+
    path('M86 222L132 188V83L86 65M714 222L668 188V83L714 65M132 83H668M132 188H668','#acc7ff95',3)+
    path('M88 222V68H716V222','#7579ab',12)+path('M86 222V65H714V222',snow,9)+
    map(2,i=>group('translate('+(i?743:57)+' 20)',path('M-46 0L-165 200H165L46 0Z','none',0,'#ffffff17')+
      rect(-52,-16,104,32,ink,6)+map(12,j=>dot(-40+j%6*16,j<6?-7:7,9,'#94eaff55')+dot(-40+j%6*16,j<6?-7:7,5,snow))));
  function playerKit(i,keeper,phase,t){
    const c=C[i%2],skin=['#ffbb86','#b56b4c','#ffe1b6','#dc885e'][i%4];
    const stride=keeper?0:Math.sin(phase*Math.PI*2)*10;
    return map(2,j=>{
      const side=j?1:-1,kick=!keeper&&j?phase:0,x=side*(15+stride)+kick*34,y=44-kick*26;
      const armY=keeper?-26-10*phase+Math.sin(t*7)*4:10+side*stride;
      return path('M'+side*9+' 15L'+x+' '+y,ink,15)+
        line(side*10,23,x,y-2,snow,9)+rect(x-9,y-4,21,10,ink,5)+line(x-6,y+4,x+9,y+4,c,3)+
        line(side*15,-8,side*36,armY,ink,16)+line(side*15,-8,side*36,armY,c,10)+
        dot(side*37,armY,keeper?11:8,ink)+dot(side*37,armY,keeper?9:6,keeper?snow:skin)+
        (keeper?line(side*34,armY-3,side*39,armY-3,'#999dcf',2):'');
    })+rect(-21,-21,42,45,ink,12)+rect(-19,-20,38,38,c,10)+
      path('M-16 -9L0 2L16 -9M-15 0L0 10L15 0','#ffffff5e',4)+
      txt(0,1,i+1,24,ink)+dot(0,-36,22,ink)+dot(0,-36,19,skin)+
      path('M-19 -37Q-27 -57 -10 -55L-15 -61L0 -57Q23 -65 20 -36L10 -46Q0 -40 -15 -44Z',ink,2,ink)+
      (keeper?dot(-7,-35,2.7,ink)+dot(7,-35,2.7,ink)+path('M-11 -41L-4 -39M11 -41L4 -39M-4 -26H4',ink,2):
        dot(0,-37,19,ink)+path('M-16 -46Q-8 -54 7 -51','#364d69',4)+path('M-17 -33Q0 -27 17 -33',c,4));
  }
  games[5]={
    limit:120,start(g,s){s.round=0;s.used=[false,false];s.shots=[];s.runs=seq(s.n,()=>0);penalty(g,s)},
    act(g,s,p,a,v){
      if(!within(v,3)||s.show||g.t>=s.end)return;
      const role=[s.kicker,s.keeper].indexOf(p);
      if(role<0){
        if(a==='guess')s.picks[p]=v;
        return;
      }
      if(a==='fake'&&role===0&&!s.used[p%2]&&s.choice[0]<0){s.feint=v;s.used[p%2]=true}
      if(a==='zone')s.choice[role]=v;
    },
    tick(g,s){
      if(s.show){
        if(!s.revealed&&g.t>=s.show-1.1){
          s.revealed=true;
          // La grada juega en privado. Una omisión o un tiro agotado no puntúan.
          if(s.choice[0]>=0)s.picks.forEach((v,i)=>{
            if(v>=0)s.runs[i]=v===s.choice[0]?s.runs[i]+1:0;
          });
          notice(g,s.goal?'¡Gol de '+side(s.kicker)+'!':s.choice[0]===-1?'¡Se agotó el tiempo!':'¡Paradón de '+side(s.keeper)+'!',1.1);
        }
        if(g.t>=s.show){s.round++;if(s.round===10){g.done=true;return}penalty(g,s)}
      }else if(g.t>=s.end||s.choice.every(v=>v>=0)){
        s.goal=s.choice[0]>=0&&s.choice[0]!==s.choice[1];
        if(s.goal)team(g,s.kicker%2);
        s.shots.push({zone:s.choice[0],goal:s.goal});
        s.show=g.t+2;s.revealed=false;
      }
    },
    bot(g,s,p){
      if(g.t<s.end-6||s.show)return;
      if(p===s.kicker&&!s.used[p%2])step(g,p,'fake',rand(3));
      else if(g.t>s.end-5){
        if(p===s.kicker&&s.choice[0]<0)step(g,p,'zone',rand(3));
        if(p===s.keeper&&s.choice[1]<0){
          const prev=s.shots.at(-2)?.zone;
          const guess=s.feint>=0&&Math.random()<.48?s.feint:prev>=0&&Math.random()<.35?prev:rand(3);
          step(g,p,'zone',guess);
        }
      }
    },
    draw(g,s,p){
      const x=[192,400,608],role=[s.kicker,s.keeper].indexOf(p);
      const elapsed=s.show?2+g.t-s.show:0,run=s.choice[0]<0?0:clamp(elapsed/.36,0,1),flight=clamp((elapsed-.36)/.54,0,1);
      const dive=s.show&&s.choice[0]>=0&&s.choice[1]>=0?s.choice[1]-1:0,shot=s.show&&s.choice[0]>=0?s.choice[0]-1:0;
      const impact=clamp((elapsed-.9)/.95,0,1),hit=!!s.show&&s.choice[0]>=0;
      const save=hit&&!s.goal,roll=save?impact:0;
      const keeperX=400+dive*161*flight,keeperY=172-25*Math.sin(flight*Math.PI)+Math.abs(dive)*9*flight;
      const bx=400+shot*202*flight+(shot||1)*roll*92,by=288-130*flight-34*Math.sin(Math.PI*flight)+
        (save?144*roll-68*Math.sin(roll*Math.PI):32*impact-14*Math.sin(impact*Math.PI*2));
      const left=Math.max(0,Math.ceil(s.end-g.t)),result=elapsed>=.9;
      let art=stadium+
        map(9,i=>dot((43+i*113)%800,42+(i*79)%117,Math.max(0,Math.sin(g.t*4+i*7)-.87)*31,snow))+
        map(2,k=>group('translate('+(k?519:281)+' 26)',rect(-101,-19,202,38,ink,19)+
          map(5,j=>{
            const n=j*2+k,h=s.shots[n],u=-72+j*36;
            return dot(u,0,14,n===s.round?sun:C[k])+dot(u,0,11,ink)+
              (h&&(n<s.round||result)?txt(u,0,h.goal?'✓':'×',19,h.goal?mint:'#ff9c89'):dot(u,0,n===s.round?7:3,n===s.round?sun:'#625878'))
          })))+
        map(3,i=>{
          const mark=s.show?flight>.1&&s.choice[0]===i:role>=0&&s.choice[role]===i;
          return chip(x[i],92,zones[i],153,mark?sun:ink,mark?ink:snow,23)
        })+
        '<ellipse cx="'+keeperX+'" cy="219" rx="53" ry="7" fill="#07224077"/>'+
        group('translate('+keeperX+' '+keeperY+') rotate('+(dive*flight*69+Math.sin(g.t*6)*2)+')',playerKit(s.keeper,true,flight,g.t))+
        group('translate('+(281+71*run)+' '+(296-25*run-8*Math.abs(Math.sin(run*Math.PI*2)))+')',
          '<ellipse cy="48" rx="48" ry="8" fill="#05283969"/>'+playerKit(s.kicker,false,run,g.t))+
        (hit&&flight>0&&flight<1?path('M400 288Q'+((bx+400)/2)+' '+(by-16)+' '+bx+' '+by,'#ffe9a073',10):'')+
        (hit&&result?map(15,j=>group('translate('+(400+shot*202)+' 158) rotate('+24*j+')',line(0,22+impact*120,0,35+impact*120,save?snow:j%2?sun:C[s.kicker%2],5*(1-impact)))):'')+
        soccerBall(bx,by,21-6*flight+6*roll,flight*240+roll*300)+
        chip(607,307,s.show?result?s.goal?'¡GOL!':save?'¡PARADA!':'Sin tiro':'En juego':left+' s',161,!s.show&&left<4?'#a41942':ink)+
        (s.feint>=0?chip(145,277,'👀 '+zones[s.feint],188,sun,ink):'');
      const info=player(g,s.kicker)+' tira · '+player(g,s.keeper)+' para';
      const score=s.show&&!result&&s.goal?teams({...g,scores:g.scores.map((n,i)=>n-Number(i%2===s.kicker%2))}):teams(g);
      const spectator=p>=0&&role<0;
      const prediction=spectator&&s.show&&s.revealed&&s.picks[p]>=0?
        (s.choice[0]<0?'Sin tiro':s.choice[0]===s.picks[p]?'¡Acertaste!':'Fue a '+zones[s.choice[0]])+' · Racha '+s.runs[p]:'';
      const hint=prediction||(spectator&&!s.show?'Adivina el tiro en secreto · Racha '+s.runs[p]+' · Sin puntos':role<0||s.show?info:role?(s.feint>=0?'Amago a '+zones[s.feint]+'. ¿Te lo crees?':'Elige dónde parar. Puedes cambiar hasta el tiro.'):
        s.used[p%2]?'Elige dónde tirar. Puedes cambiar hasta que el portero elija.':'Tira o finge antes con 👀 una vez por equipo.');
      return ['#252a59',art,score+' · Tiro '+Math.min(10,s.round+1)+'/10'+(role<0||s.show?'':role?' · Paras':' · Tiras'),hint,
        spectator&&!s.show?map(3,i=>btn('guess',i,zones[i],s.picks[p]===i)):
        role<0||s.show?'':map(3,i=>btn('zone',i,zones[i],s.choice[role]===i))+(role===0&&!s.used[p%2]&&s.choice[0]<0?map(3,i=>btn('fake',i,'👀 '+zones[i])):'')];
    }
  };

  // El ferry reparte la información entre capitán, taquilla y embarcaderos.
  const ports=['Palma','Coral','Faro'], signs=['★','▲','●'];
  const role=(s,p)=>(p+s.n-s.round%s.n)%s.n;
  const ferryDefs=wash('fSea','#65e8c6','#005188')+wash('fHull','#476499','#11254e')+
    wash('fSand','#fffbbe','#ffc678')+wash('fDeck','#175276','#0a203d')+
    '<defs><g id="fFoam">'+path('M-28 1q7 -5 14 0t14 0t14 0t14 0','#eaffff99',2)+'</g>'+
    '<g id="fRing">'+dot(0,0,10,'none','stroke="#fff9de" stroke-width="6"')+
    dot(0,0,10,'none','stroke="#ff5c49" stroke-width="6" stroke-dasharray="8 7.71"')+'</g></defs>';
  const ferryLandmarks=[
    path('M7 3Q13 -21 -7 -46','#763f31',10)+path('M5 0Q12 -21 -9 -45','#d88844',5)+
    map(6,j=>group('translate(-7 -46) rotate('+(-96+j*58)+')',path('M0 0Q23 -24 40 6L23 1L20 -3L19 1Q7 0 0 0','#147863',2,j%2?'#b3ec45':'#46bb68')))+
    dot(-10,-41,6,'#934123')+dot(0,-42,5,'#c46728'),
    path('M0 0V-45M0 -15Q-22 -15 -22 -39M1 -28Q17 -28 19 -50M-22 -29L-33 -34M11 -31L10 -40','#ce4058',14)+
    path('M0 0V-45M0 -15Q-22 -15 -22 -39M1 -28Q17 -28 19 -50M-22 -29L-33 -34M11 -31L10 -40','#ff7a56',9)+
    path('M-3 -3V-44M-25 -36L-24 -28M18 -48L16 -42','#ffd88e',3)+
    map(4,j=>dot(14+j*3,-9-j*9,2+j/2,'#eefffc','stroke="#42cdb4" stroke-width="1"')),
    path('M-14 0L-8 -43H8L14 0Z','#ad4c49',2,'#fff5ce')+path('M-11 -10L10 -20L9 -31L-10 -22Z','none',0,'#ff553c')+
    rect(-4,-10,8,11,ink,3)+rect(-9,-54,18,11,sun,2)+path('M-13 -55L0 -64L13 -55Z',ink,2,'#ff6748')+
    line(-13,-43,13,-43,ink,4)+dot(0,-49,17,'#ffff963b')+dot(0,-49,5,'#ffffec')
  ];
  function ferry(t,rock){
    return group(`translate(0 ${Math.sin(t*3)*3}) rotate(${Math.sin(t*2)*2+rock})`,
      path('M-98 23Q-42 33 76 22','#c3fff4',6)+path('M-75 31Q-24 36 42 30','#7cfff0',3)+
      map(3,i=>{const h=(i+t*1.6)%3;return dot(-35-h*9,-45-h*5,4+2*h,snow,'opacity="'+(.65-.2*h)+'"')})+
      rect(-43,-40,15,28,'#ed4e40',2)+rect(-44,-42,17,7,ink,2)+line(-41,-29,-30,-29,snow,4)+
      line(15,-37,15,-58,ink,3)+path('M15 -59L-9 -54L15 -48Z','none',0,'#ff4a30')+
      rect(-55,-18,105,26,'#fff5d8',5)+rect(-8,-33,44,21,'#fff5d8',5)+rect(-12,-37,51,6,'#fa5c46',3)+
      map(3,i=>rect(-3+i*12,-29,9,10,'#166485',2)+line(-1+i*12,-23,3+i*12,-27,'#91e8ff',2))+
      map(6,i=>rect(-46+i*16,-12,11,10,ink,3))+path('M-67 1H45L73 -5L52 22H-54Z',ink,2,'url(#fHull)')+
      path('M-62 9H49L63 5','#ff7352',4)+map(3,j=>dot(6+13*j,15,3,'#fffcb5'))+
      '<use href="#fRing" x="-26" y="6"/>'+path('M53 0V-14H68V-4M61 -14V-3','#fffde8',2))
  }
  function ferryGuest(j,t){
    const skin=['#ffce98','#ab6443','#e59564','#ffdcac'][j];
    return path('M-6 10L-12 15M6 10L13 '+(-2+4*Math.sin(t*6+j)),skin,5)+
      rect(-10,6,20,16,C[j],6,'stroke="#362235" stroke-width="2"')+
      path('M-3 8V17M3 8V17','#fff5b4',3)+dot(0,0,11,'#362235')+dot(0,1,9,skin)+
      path('M-4 0v1M4 0v1','#251631',2.6)+path('M-2 4Q0 6 2 4','#672d33',1.4)+
      (j%2?path('M-11 -4Q-8 -18 3 -12Q10 -12 11 -4Z',ink,1,C[j])+line(-10,-5,13,-5,ink,3):
        rect(-9,-14,18,9,sun,3)+line(-13,-6,13,-6,'#a35237',3));
  }
  function ferryShore(t,dusk){
    return ferryDefs+wash('fSky',dusk?'#665599':'#298edf',dusk?'#ff9b73':'#ffeba0')+
      rect(0,0,800,92,'url(#fSky)',0)+dot(265,57,44,'#fffaba44')+dot(265,57,30,'#fff4ba')+
      map(4,i=>group(`translate(${(i*246+t*6)%1000-95} ${27+i%2*20})`,
        path('M-45 0Q-40 -13 -18 -9Q0 -35 18 -10Q30 -14 46 0Z','none',0,'#fff8df88')))+
      path('M0 62L34 45L53 64L94 36L161 76L225 67L287 81L348 43L384 61L421 32L484 64L513 50L600 79L682 53L709 65L778 32L800 60V91H0Z','none',0,dusk?'#60537d':'#408ba4')+
      map(3,i=>group(`translate(${(533-t*13+850*4+i*21)%850} ${29+Math.sin(t*2+i)*6+i*7})`,path('M-8 -4Q0 -4 0 0Q2 -6 9 -5',ink,2)))+
      rect(0,81,800,279,'url(#fSea)',0)+line(0,81,800,81,'#efffd9',3)+
      map(10,j=>line(247+Math.sin(t*3+j)*10,86+j*8,278+Math.cos(t*2+j)*10,86+j*8,'#ffffc999',3))+
      map(20,i=>`<use href="#fFoam" x="${(i*167+t*12)%880-40}" y="${94+i*43%170+Math.sin(t*3+i)*3}"/>`)+
      map(6,i=>group(`translate(${(i*138+t*22)%870-35} ${166+i*31%93+Math.sin(t*3+i)*5})`,
        path('M-16 -5L-9 -1Q2 -9 14 0Q2 8 -9 1L-16 5Z','none',0,'#023d6955')));
  }
  function ferryIsland(i,t,count,selected,tide,boarding){
    const x=140+260*i;
    return group(`translate(${x} 117)`,
      '<ellipse cy="10" rx="120" ry="33" fill="#bbffef88" stroke="#fcffda" stroke-width="3"/>'+
      '<ellipse cy="6" rx="111" ry="31" fill="#cc7642"/><ellipse rx="111" ry="30" fill="url(#fSand)"/>'+
      group('translate(-66 -2)',(i===2?path('M0 -49L-86 -68V-39Z','none',0,'#fffcae77'):'')+ferryLandmarks[i])+
      map(5,j=>group(`translate(${-91+j*11} ${5+j%2*4}) rotate(${j*23-50})`,path('M0 0Q-9 -12 0 -18Q9 -12 0 0','none',0,j%2?'#208968':'#7fc62e')))+
      line(-16,4,-16,44,'#683b2d',7)+line(16,4,16,44,'#683b2d',7)+
      map(5,j=>rect(-21,5+j*8,42,7,j%2?'#eea665':'#ffd385',1))+
      map(2,j=>dot(j*36-18,42,5,'#774439')+dot(j*36-18,40,4,'#ffe294'))+
      group(`translate(0 ${40-26*tide+Math.sin(t*4+i)*3})`,
        path('M-101 -7Q-88 3 -69 0T-35 0T0 0T35 0T69 0Q88 4 101 -7Q82 15 0 15T-101 -7','none',0,'#49e1d4bb')+
        path('M-101 -7Q-88 3 -69 0T-35 0T0 0T35 0T69 0Q88 4 101 -7','#f1ffed',3))+
      map(count,j=>{
        const u=clamp(boarding*1.6-j*.18,0,1);
        return u===1?'':group(`translate(${(27+(j-(count-1)/2)*31)*(1-u)} ${-21+Math.sin(t*4+j)*2+u*89}) scale(${1-u*.55})`,ferryGuest(j,t))
      })+chip(0,-90,ports[i]+' · '+count,164,selected?sun:ink,selected?ink:snow,25));
  }
  function sail(g,s){
    // Aforos distintos para que el rumbo importe también en taquilla.
    s.safe=rand(3);
    const sizes=[1,2,3,4];
    s.people=seq(3,()=>sizes.splice(rand(sizes.length),1)[0]);
    s.gates=seq(s.n-2,()=>rand(3));
    s.choice=seq(s.n,()=>-1);
    s.window=s.streak>=2?10:s.streak===1?12:14;
    s.end=Math.max(s.until,g.t)+s.window;
    s.retry=0;
  }
  games[8]={
    limit:180,start(g,s){s.round=0;s.streak=0;sail(g,s)},
    act(g,s,p,a,v){
      if(a==='pick'&&within(v,role(s,p)===1?4:3)&&g.t>=s.until&&g.t<s.end)s.choice[role(s,p)]=v;
    },
    tick(g,s){
      if(g.t<s.until||g.t<s.end&&s.choice.includes(-1))return;
      const miss=[s.safe,s.people[s.safe]-1,...s.gates].findIndex((v,i)=>s.choice[i]!==v);
      const ok=miss<0;
      // Una última campana para corregir un toque equivocado sin revelar la solución.
      if(!ok&&g.t<s.end){
        if(!s.retry)s.retry=Math.min(g.t+2.5,s.end);
        if(g.t<s.retry)return;
      }
      const gain=ok?Math.min(12-s.total,s.people[s.safe]):0;
      if(ok)coop(g,gain);
      s.streak=ok?s.streak+1:0;
      s.trip={ok,people:s.people,port:s.safe,at:g.t};
      notice(g,ok?s.total>=12?'¡Todos a puerto!':'¡A bordo! +'+gain+' · '+s.total+'/12':
        s.choice.includes(-1)?'¡Subió la marea! Faltaron respuestas':miss===0?'Canal cerrado · Era '+ports[s.safe]:
        miss===1?ports[s.safe]+' · Plazas necesarias · '+s.people[s.safe]:'Puerta '+(miss-1)+' · Faltaba '+signs[s.gates[miss-2]],2);
      if(s.total>=12){g.done=true;return}
      s.round++;sail(g,s);
    },
    bot(g,s,p){
      const r=role(s,p);
      if(g.t>=s.end-s.window+2.5+r*.29)step(g,p,'pick',[s.safe,s.people[s.safe]-1,...s.gates][r]);
    },
    draw(g,s,p){
      const t=g.t,r=role(s,p),trip=t<s.until?s.trip:null;
      const remaining=Math.max(0,(s.retry||s.end)-t),sec=Math.ceil(remaining);
      const phase=trip?(t-trip.at)/2:0,port=trip?trip.port:s.choice[0];
      const tide=trip?+!trip.ok:clamp(1-remaining/s.window,0,1);
      const travel=trip ? .5-.5*Math.cos(Math.PI*clamp(phase*2.7,0,1)):0;
      const boatX=400+(port-1)*260*travel,boatY=218-travel*21;
      let art=ferryShore(t,s.total>=6)+map(3,i=>ferryIsland(i,t,(trip||s).people[i],i===port,tide,
        trip&&trip.ok&&i===port?clamp((phase-.34)*1.8,0,1):0));
      if(port>=0)art+=`<path d="M400 219Q${140+260*port} 234 ${140+260*port} 157" stroke="#fff4a8" stroke-width="5" fill="none" stroke-dasharray="9 7" stroke-dashoffset="${-Math.floor(t*36)%16}"/>`;
      art+=group(`translate(${boatX} ${boatY}) scale(${port===0?-1:1} 1)`,ferry(t,trip&&!trip.ok?Math.sin(phase*21)*13:0));
      if(trip){
        art+=map(16,i=>{
          const u=clamp(phase*1.65-i%4*.09,0,1);
          return group(`translate(${boatX+(i%2?1:-1)*(45+u*(40+i*3))} ${boatY+14-Math.sin(u*Math.PI)*(45+i*4)}) rotate(${u*360+i*32})`,
            trip.ok?rect(-4,-7,8,14,C[i%6],1):dot(0,0,6,'#cbfff9'));
        })+chip(port===0?636:159,211,trip.ok?'Racha ×'+s.streak:'¡Marea alta!',183,trip.ok?mint:'#a42143',trip.ok?ink:snow,23);
      }else{
        art+=chip(108,210,sec+' s',124,remaining<4?'#a42143':ink,snow,26)+
          rect(55,235,106,7,ink,3)+rect(55,235,106*(1-tide),7,remaining<4?'#ff8b67':sun,3)+
          chip(681,211,'Plazas · '+(s.choice[1]<0?'–':s.choice[1]+1),174,ink,snow,24);
      }
      art+=rect(0,265,800,95,'url(#fDeck)',0)+line(0,267,800,267,'#e69b57',8)+line(0,264,800,264,'#ffecab',3)+
        map(s.n,i=>{
          const x=(i+.5)*800/s.n,k=role(s,i),ready=s.choice[k]>=0;
          return dot(x,285,26,ink)+'<use href="#fRing" transform="translate('+x+' 285) scale(2)"/>'+
            badge(x,285,i,p,C[i],17)+chip(x,333,['Rumbo','Plazas'][k]||'Puerta '+(k-1),124,ready?mint:ink,ready?ink:snow,22)+
            (ready?dot(x+22,271,13,mint)+path('M'+(x+16)+' 270l5 5 8 -10',ink,3):'');
        });
      const hint=p<0?'Decid la isla segura en voz alta. Ajustad el rumbo, las plazas y las puertas.':
        r===0?(ferryAuto(g)?'Rumbo a '+ports[s.safe]+'. Toca su nombre.':'Pregunta a las puertas y elige la isla segura.'):
        r===1?(ferryAuto(g)?'Reserva para '+ports[s.safe]+'. ':'Reserva plazas. ')+ports.map((name,i)=>name+' '+s.people[i]).join(' · '):
        'Di «'+ports[s.safe]+'» en voz alta y pulsa '+signs[s.gates[r-2]]+' para abrir.';
      const duty=r===0?'Elige isla':r===1?'Reserva plazas':'Abre puerta '+(r-1);
      const buttons=r===0?ports:r===1?['1','2','3','4']:signs;
      return ['#1484b3',art,p>=0&&!s.retry?duty+' · '+sec+' s':s.retry?'¡Corregid las respuestas! · '+sec+' s':'Rescatados '+s.total+' / 12 · '+sec+' s',
        trip?(p<0?'Cambio de puestos':'Ahora · '+duty)+' · '+(s.streak?'Marea en '+s.window+' s':'Vuelve la calma'):hint,
        p<0?'':buttons.map((x,j)=>lockKey(btn('pick',j,r>=2?'<span class="ferry-sign">'+x+'</span>':x,s.choice[r]===j),!!trip)).join('')];
    }
  };

  const effects=[['🌟 Focos','🌙 Apagón'],['🥁 Tambor','🎺 Trompeta'],['🎉 Confeti','🎈 Globos'],['🎸 Solo','🎤 Coro'],['🪩 Disco','🎆 Luces'],['👏 Palmas','📣 Grito'],['💜 Violeta','🩵 Azul'],['🌫 Niebla','🫧 Burbujas']];
  // La indicación sigue viajando al vecino. Cambian los instrumentos tras cada éxito.
  const galaRole=(round,i)=>(round+i)%effects.length;
  const galaInk='#211337',galaGold='#ffc460';
  const galaStage=wash('galaSky','#181648','#dc5185')+wash('galaFloor','#cb5477','#572354')+
    wash('galaCurtain','#ed435b','#7e143d')+wash('galaBeam','#fff9c881','#ffcc7708')+
    rect(0,0,800,360,'url(#galaSky)',0)+night()+
    dot(622,88,67,'#ffb44c13')+dot(622,88,49,'#ffcb7822')+dot(622,88,34,'#fff4bf')+
    path('M0 164Q130 62 282 162Q422 76 571 164Q690 103 800 131V252H0Z','none',0,'#78336e')+
    map(13,i=>{
      const y=141+Math.cos(i*13.8)*25;
      return group('translate('+(i*64)+' '+y+')',rect(0,0,64,130,['#51255e','#311b4a','#432158'][i%3],1)+
        path('M-3 1L32 -21L67 1Z','#8a385b',3,'#451947')+rect(43,-18,8,12,'#54224d',0)+
        map(3,j=>rect(7+j*19,11,11,21,j===i%3?'#ffbb6d':'#874373',5))+line(5,29,59,29,'#251636',4));
    })+
    group('translate(393 117)',rect(-24,-33,48,145,'#341841',0)+
      path('M-28 -33L0 -66L28 -33Z','#c16374',2,'#461d51')+line(0,-65,0,-77,galaGold)+
      dot(0,-10,15,'#ffde90')+path('M0 -20V-10L8 -6',galaInk,3)+rect(-9,14,18,30,'#ff9b59',9))+
    rect(0,224,800,57,'url(#galaFloor)',0)+line(0,225,800,225,galaGold,3)+
    map(17,i=>line(80+i*40,227,i*50,280,'#48133866',2))+
    rect(0,277,800,83,galaInk,0)+line(0,277,800,277,'#ff7995',5)+
    map(2,i=>group(i?'translate(800 0) scale(-1 1)':'translate(0 0)',
      path('M0 0H142Q131 35 89 30Q75 75 29 120Q55 153 38 231H0Z','#f99f50',4,'url(#galaCurtain)')+
      path('M65 6Q66 68 19 115M34 6Q31 75 13 106M9 139Q26 172 18 221','#750f3c',10)+
      path('M0 119L34 114L35 126L0 132Z','#ff9965',2,galaGold)+line(34,124,39,156,galaGold)+dot(39,156,6,galaGold)+
      path('M29 12Q204 79 400 8',galaInk,4)+map(13,j=>{
        const u=(j+.5)/13;
        return group('translate('+(29+352*u)+' '+(10+137*u*(1-u))+') rotate('+(18-36*u)+')',
          path('M-10 0H10L1 21Z','none',0,C[j%6])+dot(-12,0,3,'#fffbab'));
      })));
  // Instrumentos y efectos dibujados a mano en una caja de 60 × 48.
  const galaProps=[
    path('M-23 -4L14 -19V19L-23 4Z','none',0,'#fff2a7')+rect(-27,-11,25,22,'#4760bb',6)+rect(-9,-15,8,30,galaGold,4)+path('M17 0H26M16 -11L23 -17M16 11L23 17',snow,4),
    path('M8 -24A25 25 0 1 0 23 11Q-9 12 8 -24Z',galaGold,2,'#fff0aa')+path('M16 -20V-6M9 -13H23',snow,4),
    rect(-24,-8,48,27,'#f34d57',6)+path('M-22 -8L-11 17L0 -8L11 17L22 -8M-23 17H23',galaGold,4)+rect(-26,-13,52,8,snow,4)+path('M-24 -25L-6 -13M24 -25L6 -13','#ffdfb0',5),
    path('M-25 0H4L24 -17V14L4 0M-14 3Q-18 25 2 14V-9M-7 8V-10M24 -17V15',galaGold,6,'#ffbb46')+line(10,0,21,-8,snow,3),
    path('M-25 23L-12 -11L10 11Z',galaGold,3,'#ff6384')+path('M-17 5L-9 14M-4 -9L3 -21M10 1L25 -6',snow,4)+dot(13,-15,5,mint)+dot(23,9,4,sun),
    path('M-11 0L1 23L14 -5',snow,2)+dot(-11,-4,14,'#ff496f')+dot(11,-9,15,'#32daff')+dot(7,-14,4,snow)+dot(-15,-9,3,snow),
    path('M-9 -5Q-4 -17 9 -5Q18 7 3 10Q-2 31 -21 19Q-36 1 -9 -5Z',galaGold,3,'#f14c45')+line(-6,6,24,-19,galaGold,8)+dot(-9,7,6,galaInk),
    line(-19,22,10,-8,snow,11)+dot(10,-8,15,'#6bf2ec')+path('M-1 -18L20 2M8 -15L16 -7',galaInk,4),
    dot(0,0,23,'#76ddff')+path('M-20 -9H20M-22 3H22M-16 14H16M-6 -21Q-15 0 -6 21M6 -21Q15 0 6 21','#5572bb',3)+path('M12 -24V-6M3 -15H21',snow,4),
    map(9,i=>group('rotate('+i*40+')',line(0,8,0,21,C[i%5],5)+dot(0,27,2,snow))),
    map(2,i=>group('translate('+(i?10:-10)+' 0) rotate('+(i?25:-25)+')',rect(-8,-18,16,36,'#ffcb77',8)+line(-7,10,-12,-1,'#ffcb77',7)))+path('M0 -24V-17M-12 -24L-8 -18M12 -24L8 -18',snow,3),
    path('M-19 -5L22 -19V12L-19 6Z',snow,3,'#ff5362')+line(-11,4,-7,19,galaGold,8)+rect(-25,-8,12,17,galaGold,3),
    ...['#c079ff','#76e0ff'].map(c=>path('M0 21C-52 -12 -13 -35 0 -15C13 -35 52 -12 0 21Z',snow,3,c)),
    path('M-21 -12H15M-13 0H26M-25 12H10','#dddcfa',8),
    map(3,i=>dot(i*16-15,[7,-12,9][i],10,'#86ddff99','stroke="white" stroke-width="2"')+dot(i*16-18,[4,-15,6][i],3,snow))
  ];
  function cue(g,s){
    s.round=s.total;s.target=seq(s.n,()=>rand(2));s.choice=seq(s.n,()=>-1);
    s.pulse=seq(s.n,()=>-2);
    s.duration=s.attempt?Math.max(5,7-s.total*.5):10;
    s.end=Math.max(g.t,s.until)+s.duration;
    s.attempt++;
  }
  games[11]={
    limit:90,start(g,s){s.attempt=0;s.streak=0;cue(g,s)},
    act(g,s,p,a,v){
      if(a!=='cue'||!within(v,2)||g.t<s.until||g.t>=s.end||s.choice[p]===v)return;
      s.choice[p]=v;s.pulse[p]=g.t;
      // Últimos dos segundos para corregir, incluso si todos han elegido mal.
      if(!s.choice.includes(-1))s.end=Math.min(s.end,g.t+2);
    },
    tick(g,s){
      if(g.t<s.end)return;
      const correct=s.target.map((v,i)=>s.choice[i]===v),miss=correct.indexOf(false);
      s.show={round:s.round,choice:s.choice,correct};
      if(miss<0){coop(g);s.streak++}else s.streak=0;
      notice(g,miss<0?'¡Escena perfecta! · '+s.total+' / 6':'#'+(miss+1)+' necesitaba '+effects[galaRole(s.round,miss)][s.target[miss]],1.8);
      if(s.total>=6)g.done=true;
      else cue(g,s);
    },
    bot(g,s,p){if(g.t>s.end-3.5)step(g,p,'cue',s.target[p])},
    draw(g,s,p){
      const t=g.t,interval=t<s.until,{round,choice,correct}=interval?s.show:s;
      const role=i=>galaRole(round,i),fx=k=>choice[(k-round+8)%8];
      const black=fx(0)===1,win=interval&&s.streak>0,beat=fx(1)===0?10:6;
      const remaining=Math.ceil(s.end-t),urgent=!interval&&remaining<=2;
      let art=galaStage+rect(0,0,800,277,black?'#090723bb':fx(6)===1?'#0084ff40':fx(6)===0?'#ab00fc44':'none',0)+
        map(4,i=>group('translate('+(113+192*i)+' 2) rotate('+(Math.sin(t*1.6+i*2)*22)+')',
          (black?'':path('M-10 14L-94 270H94L10 14Z','none',0,fx(0)===0?'#fff5b74c':'url(#galaBeam)'))+
          rect(-17,-8,34,27,galaInk,5)+line(-11,19,11,19,black?'#745089':C[i],7)))+
        map(32,i=>dot(i*25+12,287,4,black?'#48344d':C[(i+Math.floor(t*4))%6]));
      if(win||fx(4)>=0)art+=map(3,j=>{
        const u=(t+j*.47)%1;
        return group('translate('+(98+j*302)+' '+(85+j%2*38)+') scale('+u+')',
          map(12,i=>group('rotate('+(i*30+t*16)+')',line(0,58,0,85,C[(j+i)%6],5*(1-u)))));
      });
      if(fx(2)>=0||win||fx(7)===1)art+=map(33,i=>{
        const x=i*25+Math.sin(t*3+i)*8,y=(i*81+t*58)%345;
        return fx(7)===1&&i%2?dot(x,308-y,10,'#b4faff32','stroke="#ffffffa0" stroke-width="2"'):fx(2)===1&&i%3===0?
          group('translate('+x+' '+(307-y)+')',line(0,0,2,34,'#fff7',1)+dot(0,0,13,C[i%6])+dot(-5,-4,3,snow)):
          group('translate('+x+' '+y+') rotate('+(t*108+i*40)+')',rect(-4,-7,8,14,C[i%6],1));
      });
      if(fx(7)===0)art+=map(8,i=>rect((i*149+t*38)%1050-250,194+i*6,258,23,'#fff2',12));
      art+=map(s.n,i=>{
        const x=20+(i+.5)*760/s.n,c=C[i],on=choice[i]>=0,wrong=interval&&!correct[i];
        const rise=interval?0:Math.max(0,1-(t-s.pulse[i])*2.5);
        const bounce=Math.sin(t*beat+i)*(on?5:2),skin=['#ffc190','#c1714a','#f7a262','#874331'][i%4];
        const shirt=wrong?'#ff4461':interval?mint:c;
        return group('translate('+x+' 0)',
          path('M-27 240H27','#2b103e99',13)+path('M-10 210L-17 233H-24M10 210L17 233H24',galaInk,14)+
          path('M-26 236H-14M14 236H26',snow,4)+
          group('translate(0 '+(bounce-14*rise)+')',
            rect(-23,176,46,46,c,15,'stroke="#281430" stroke-width="4"')+
            path('M-17 186L-32 199L-19 207M17 186L32 199L19 207',skin,11)+
            rect(-27,128,54,54,skin,22,'stroke="#24122e" stroke-width="4"')+
            path(i%2?'M-28 157Q-40 112 6 124Q38 116 27 157L12 138Q-7 151 -28 145Z':'M-28 157Q-39 121 -12 125Q-9 111 6 123Q33 115 30 151Q13 152 -1 138L-22 150Z',galaInk,3,galaInk)+
            path('M-31 157C-40 101 40 101 31 157',c,5)+rect(-34,148,10,19,c,4)+rect(24,148,10,19,c,4)+
            dot(-10,155,3,galaInk)+dot(10,155,3,galaInk)+path(wrong?'M-6 170Q0 161 6 170':'M-6 165Q0 173 6 165',galaInk,3)+
            (on?group('translate(0 200) rotate('+(bounce*2)+') scale('+(1+rise*.35)+')',galaProps[role(i)*2+choice[i]]):txt(0,194,'…',29,ink)))+
          (rise?dot(0,86,24+rise*21,'none','stroke="'+c+'" stroke-width="'+(rise*5)+'"'):'')+
          badge(0,86,i,p,c,23)+
          rect(-44,244,88,29,interval||on?shirt:galaInk,9)+
          txt(0,258,interval?(wrong?'✕':'✓'):on?effects[role(i)][choice[i]].split(' ')[1]:'···',interval?24:16,on||interval?galaInk:snow));
      });
      art+=map(22,i=>{
        const arm=win||fx(5)>=0||i%3===1;
        return group('translate('+(i*38)+' '+(326+Math.sin(t*beat+i)*(win?13:5))+')',
          (arm?path('M-14 40L-27 0M14 40L29 -10','#130d27',11)+line(29,-10,32,-27,C[i%6],5):'')+
          dot(0,-2,18,C[i%6])+dot(0,1,18,'#130d27')+rect(-23,14,46,46,'#130d27',17));
      })+chip(400,29,interval?(win?'¡Bravo!':'Repetimos'):remaining+' s',164,urgent?sun:galaInk,urgent?ink:snow,24)+
        (interval?'':rect(323,43,154,6,galaInk,3)+rect(323,43,154*clamp((s.end-t)/s.duration,0,1),6,urgent?sun:mint,3));
      // Dos golpes de luz públicos. No dependen de qué opciones son correctas.
      if(urgent){
        const beat=remaining-(s.end-t);
        art+=map(2,i=>group('translate('+(i?505:295)+' 28)',
          dot(0,0,15,galaInk)+dot(0,0,remaining===2-i?13-6*beat:5,remaining===2-i?sun:mint)));
      }
      const next=(p+1)%s.n,prev=(p-1+s.n)%s.n;
      const hint=interval?(win?'¡Cambio de instrumentos!':'Repetid con nuevas órdenes.') :
        p<0?'Decid la orden al vecino. Podéis corregir hasta el último segundo.':
        'Dile a '+player(g,next)+' que pulse '+effects[role(next)][s.target[next]]+
        (automatic(g,prev)?'. Tú pulsa '+effects[role(p)][s.target[p]]:'. Escucha a #'+(prev+1)+'.');
      return ['#211341',art,urgent?remaining+' s · Faltan '+choice.filter(v=>v<0).length:'Escenas '+s.total+' / 6'+(s.streak>1?' · Racha '+s.streak:''),hint,p<0?'':effects[role(p)].map((e,i)=>lockKey(btn('cue',i,e,choice[p]===i),interval)).join('')];
    }
  };

  // Obras a medianoche. Las columnas pueden cruzar hasta tres niveles.
  const sockets=[[[-42,0],[42,0]],[[0,-42],[0,42]],[[0,42],[42,0]],[[-42,0],[0,42]],[[-42,0],[0,-42]],[[0,-42],[42,0]]];
  const roads=['M-43 0H43','M0 -43V43','M0 43V22Q0 0 22 0H43','M-43 0H-22Q0 0 0 22V43','M-43 0H-22Q0 0 0 -22V-43','M0 -43V-22Q0 0 22 0H43'];
  function roadPiece(d,color){
    const band=(c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
    return band(ink,39)+band(color,34)+band('#222940',26)+
      `<path d="${d}" stroke="${color}" stroke-width="4" stroke-dasharray="11 7" fill="none"/>`;
  }
  function arcadeSky(id,a,b){
    return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  }
  const busStops=['El muelle','Las torres','El mercado','La ópera','La estación'];
  const construction=`<defs>
    <linearGradient id="works" x2="0" y2="1"><stop stop-color="#0b133c"/><stop offset=".46" stop-color="#543477"/><stop offset=".78" stop-color="#ff8864"/><stop offset="1" stop-color="#311f51"/></linearGradient>
    <radialGradient id="workHalo"><stop stop-color="#ffe9ad" stop-opacity=".85"/><stop offset="1" stop-color="#ffa984" stop-opacity="0"/></radialGradient>
    <pattern id="workOffice" width="32" height="44" patternUnits="userSpaceOnUse"><path d="M5 5h8v6H5zm16 11h8v6h-8zM5 27h8v6H5z" fill="#584980"/><path d="M21 5h8v6h-8zM5 16h8v6H5zm16 22h8v5h-8z" fill="#ffb479" opacity=".72"/></pattern>
    <pattern id="workStripes" width="30" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0H25L13 12Z" fill="#ffb957"/></pattern>
    <linearGradient id="workSteel" x2="0" y2="1"><stop stop-color="#515886"/><stop offset="1" stop-color="#1b2141"/></linearGradient>
  </defs>`+rect(0,0,800,360,'url(#works)',20)+night()+
    dot(693,70,102,'url(#workHalo)')+dot(693,70,34,'#fff0c8')+
    path('M672 54q-12 15 0 30M680 47l3 -2','#ffdaab',7)+
    map(25,i=>{
      const y=164+Math.sin(7.5*i)*36;
      return rect(i*33,y,32,290-y,'#482e62',1)+rect(i*33+5,y-12,9,16,'#482e62',1);
    })+
    path('M76 250V50H95V250M25 51H237L211 38H25ZM33 38L84 13L201 38M84 13V38','#161936',5)+
    map(7,i=>path(`M77 ${53+i*27}l17 13 -17 13`,'#161936',4))+
    rect(17,44,38,24,ink,3)+rect(72,49,32,23,ink,2)+rect(91,53,10,12,sun,1)+
    map(15,i=>{
      const x=i*56-10,y=194+Math.cos(i*3.7)*44;
      return rect(x,y,54,300-y,'#1d2046',1)+rect(x+7,y-9,24,11,'#1d2046',1)+
        rect(x+4,y+2,46,288-y,'url(#workOffice)',0);
    })+
    rect(0,287,800,73,'#151834',0)+line(0,303,800,303,'#647292',2)+
    rect(0,312,800,12,'url(#workStripes)',0)+
    map(10,i=>line(80*i,334,80*i+44,334,'#5b4359',2));
  function streets(g,s){
    // Gira el reparto para que un mismo jugador pueda conducir a la curva o salir de ella.
    let row=s.total>=2?rand(2)*2:1, col=0;
    const previous=s.want?.[s.order[0]];
    s.order=seq(s.n,i=>(i+s.total)%s.n);
    s.want=[];s.row=[];s.col=[];
    function place(v){
      const p=s.order[s.row.length];
      s.want[p]=v;s.col[p]=col;s.row.push(row);
    }
    while(s.row.length<s.n){
      const left=s.n-s.row.length;
      const straight=left===1||(s.n===2&&s.total===2)||(left>=3&&col===0&&previous!==0&&s.total<2&&rand(2));
      if(straight)place(0);
      else{
        const down=row===0||(row===1&&(previous===4||(previous!==3&&rand(2))));
        const delta=down?1:-1;
        const tall=row!==1&&left>=3&&(s.total>=3||rand(2));
        place(down?3:4);row+=delta;
        if(tall){place(1);row+=delta}
        place(down?5:2);
      }
      col++;
    }
    s.cols=col;
    s.have=s.want.map(v=>(v+1+rand(5))%6);
    s.tapped=seq(s.n,()=>-10);s.retry=false;s.ride=0;
    s.span=[12,10,9,8,6][s.total];s.end=g.t+s.span;
  }
  // Avanza por los centros de las losas. Suaviza cada codo con una curva cuadrática.
  function busPose(points,u){
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const mix=(a,b,t)=>a.map((x,j)=>x+(b[j]-x)*t);
    const length=points.slice(1).map((b,j)=>dist(points[j],b));
    let d=u*sum(length);
    for(let i=0;i<length.length;i++){
      const a=points[i],b=points[i+1],c=points[i+2],len=length[i];
      if(c&&d>len+22){d-=len;continue}
      if(c&&d>len-22){
        const t=(d-len+22)/44;
        const start=mix(a,b,1-22/len),end=mix(b,c,22/length[i+1]);
        const l=mix(start,b,t),r=mix(b,end,t);
        return [...mix(l,r,t),Math.atan2(r[1]-l[1],r[0]-l[0])*180/Math.PI];
      }
      return [...mix(a,b,d/len),Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI];
    }
  }
  const nightBus=path('M25 -9L64 -21V21L25 9Z','none',0,'#fff4ab52')+
    rect(-32,-17,64,34,'#090f27',9)+rect(-30,-15,60,30,'#ffb239',8)+
    rect(-26,-13,50,26,'#173355',6)+rect(-26,-9,41,18,'#ffdf76',4)+
    path('M18 -9H22V9H18M-19 -12H11M-19 12H11','#68cbdd',2)+
    map(2,i=>dot(-29,i?9:-9,3,'#ff4860')+dot(28,i?9:-9,4,'#fffad9'))+
    map(4,i=>line(-21+i*4,-5,-21+i*4,5,'#b57644',2))+rect(-3,-6,14,12,snow,3);
  games[14]={
    limit:120,start:streets,
    act(g,s,p,a,v){
      if(a!=='road'||!within(v,6)||s.ride)return;
      s.have[p]=v;s.tapped[p]=g.t;
    },
    tick(g,s){
      if(s.ride){
        if(g.t>=s.ride){
          if(s.total===5)g.done=true;
          else streets(g,s);
        }
        return;
      }
      const miss=s.order.find(i=>s.have[i]!==s.want[i]);
      if(miss===undefined){
        const gap=Math.min(182,492/Math.max(1,s.cols-1));
        const left=357-(s.cols-1)*gap/2;
        s.startX=42+(left-76)*clamp(1-(s.end-g.t)/s.span,0,1);
        coop(g);s.ride=g.t+2.25;
        notice(g,'¡Vía libre! · '+s.total+' / 5',2.25);
      }else if(g.t>=s.end){
        s.retry=true;s.span=6;s.end=g.t+s.span;
        notice(g,'Obras en el tramo #'+(miss+1)+' · Sigue las luces',1.8);
      }
    },
    bot(g,s,p){if(!s.ride&&s.want[p]!==s.have[p]&&g.t>=s.end-4-p*.35)step(g,p,'road',s.want[p])},
    draw(g,s,p){
      const t=g.t,sec=Math.max(0,Math.ceil(s.end-t)),time=clamp((s.end-t)/s.span,0,1);
      const gap=Math.min(182,492/Math.max(1,s.cols-1));
      const points=s.order.map((i,k)=>[400+(s.col[i]-(s.cols-1)/2)*gap,92+86*s.row[k]]);
      const left=points[0][0]-43,sy=points[0][1],ey=points[s.n-1][1];
      const danger=sec<=3&&!s.ride,light=s.ride?mint:danger?'#ff646d':sun;
      const travel=clamp(1-(s.ride-t)/2.25,0,1);
      const [x,y,a]=s.ride?busPose([[s.startX,sy],...points,[715,ey]],travel):[42+(left-76)*(1-time),sy,0];
      const hook=94+Math.sin(t*1.6)*11;
      let art=construction+line(207,52,207,hook,ink,3)+path(`M207 ${hook}v7q-10 10 -13 0`,sun,4)+
        dot(84,13,Math.sin(t*5)>0?5:3,'#ff5965')+
        map(3,i=>group(`translate(${(i*256+t*37)%950-110} ${60+i*26})`,
          path('M0 0h62m12 0h19M28 -8h37','#ffe5de27',5)))+
        map(4,i=>group(`translate(${(i*211+t*85)%860-45} 295)`,rect(-18,-5,36,11,'#35375b',4)+
          rect(-11,-9,21,7,'#35375b',4)+dot(-16,1,2,'#ff6269')+dot(15,1,3,sun)))+
        chip(400,24,busStops[s.ride?s.total-1:s.total]+'  ·  '+(s.ride?'✓':sec+' s'),246,ink,light,21)+
        rect(292,40,216*(s.ride?travel:time),5,light,2)+
        rect(310,317,180,40,ink,19)+line(336,337,464,337,'#58637f',5)+
        map(5,i=>dot(336+i*32,337,10,i<s.total?mint:i===s.total?sun:'#58637f')+dot(336+i*32,337,5,ink));
      // El asfalto fijo revela las entradas y salidas entre columnas.
      const fixed=(x,X,y)=>roadPiece(`M${x} ${y}H${X}`,mint);
      art+=fixed(0,left,sy)+fixed(points[s.n-1][0]+43,747,ey)+
        map(s.n-1,k=>points[k][1]===points[k+1][1]?fixed(points[k][0]+43,points[k+1][0]-43,points[k][1]):'')+
        group(`translate(761 ${ey})`,line(0,-29,0,30,ink,9)+rect(-17,25,34,8,ink,4)+
          dot(0,-7,26,snow)+dot(0,-7,22,'#13776f')+txt(0,-7,'P',28)+
          map(5,i=>line(-30-i*6,-10,-30-i*6,10,snow,3)));
      art+=map(s.n,k=>{
        const i=s.order[k],[cx,cy]=points[k],v=s.have[i],ok=v===s.want[i],age=t-s.tapped[i];
        const flash=age<.55,wrong=!ok&&(flash||s.retry),edge=ok?mint:wrong?'#ff6174':sun;
        const shake=wrong&&age<.3?Math.sin(age*40)*4:0;
        return group(`translate(${cx+shake} ${cy})`,
          rect(-43,-40,86,88,'#0b112b',10)+rect(-41,-41,82,82,'url(#workSteel)',9,`stroke="${i===p?snow:C[i]}" stroke-width="${i===p?5:3}"`)+
          path('M-34 -21v-12h12M34 22v11H21','#b4c7f675',3)+
          roadPiece(roads[v],edge)+
          (!ok&&s.retry?`<path d="${roads[s.want[i]]}" fill="none" stroke="#fdffbc" stroke-width="7" stroke-dasharray="4 7" stroke-dashoffset="${-t*15}"/>`:'')+
          (!ok&&(s.retry||age<1)?sockets[s.want[i]].map(([u,v])=>dot(u,v,7,sun,'stroke="'+ink+'" stroke-width="3"')).join(''):'')+
          badge(25,-25,i,p,C[i],16)+
          (ok||wrong?dot(-25,25,13,edge)+path(ok?'M-32 25l5 5 9 -11':'M-30 20l10 10m0 -10l-10 10',ink,4):'')+
          (flash&&ok?map(8,j=>group('rotate('+45*j+')',line(0,30+age*32,0,44+age*14,snow,4-age*6))):''));
      });
      art+=group(`translate(${x} ${y}) rotate(${a})`,nightBus);
      const names=['Horizontal','Vertical','Abajo y derecha','Izquierda y abajo','Izquierda y arriba','Arriba y derecha'];
      const pad=p<0?'':roads.map((d,i)=>{
        const chosen=s.have[p]===i,ok=chosen&&s.want[p]===i;
        const icon=roadPiece(d,chosen?(ok?mint:snow):sun)+(chosen&&s.tapped[p]>=0?
          dot(31,-31,17,ok?mint:'#ff6e78')+path(ok?'M22 -31l7 7 11 -14':'M24 -38l14 14m0 -14l-14 14',ink,5):'');
        return btn('road',i,`<svg width="48" height="48" stroke-linecap="round" stroke-linejoin="round" viewBox="-54 -54 108 108" role="img" aria-label="${names[i]}">${icon}</svg>`,chosen).replace('<button ',s.ride?'<button disabled ':'<button ');
      }).join('');
      return ['#131c3b',art,p>=0&&!s.ride?(s.have[p]===s.want[p]?'✓ Encaja · Faltan '+s.have.filter((v,i)=>v!==s.want[i]).length:'Une los bordes · '+sec+' s'):'Paradas '+s.total+' / 5',s.ride?'¡Tramo conectado! Próxima parada, '+busStops[s.total-1]+'.':s.retry?'Sigue la línea de puntos para reparar tu tramo.':'Une el autobús y la parada P. Elige la calle de tu número. El verde indica que encaja.',pad];
    }
  };

  const fair=wash('velSky','#402165','#ff936d')+wash('velTrack','#492b63','#201d45')+
    rect(0,0,800,102,'url(#velSky)',0)+dot(590,38,33,'#ffb58550')+dot(590,38,24,'#ffe2a1')+
    path('M0 49Q57 12 118 41T252 36T400 46T590 45T800 34V360H0Z','none',0,'#382052')+
    map(7,i=>group(`translate(${i*125-8} 60)`,
      path('M0 0Q35 -9 49 -38Q74 -9 103 0Z','#54204c',2,'#ee4164')+
      path('M23 0L49 -38L41 0M59 0L49 -38L80 0','none',0,'#ffe1a5')+
      path('M49 -37V-54L68 -49L49 -44','#54204c',1,sun)))+
    map(4,i=>group(`translate(${i*200} 0)`,path('M0 1Q100 43 200 1','#201630',3)+
      map(10,k=>dot(k*20,3+84*k/10*(1-k/10),3.4,[sun,mint,'#ff82a4'][k%3]))));
  function fairWheel(t){
    const rim='#ffb689';
    return group('translate(252 51)',path('M-20 11L0 0L20 11',ink,6)+
      dot(0,0,39,'#49235388','stroke="#ffd283" stroke-width="3"')+
      map(10,i=>{
        const a=i*Math.PI/5+t*.34,x=39*Math.cos(a),y=39*Math.sin(a);
        return line(0,0,x,y,'#ffc392',1.8)+rect(x-6,y-2,12,10,C[i%4],4,'stroke="#482649" stroke-width="2"')+line(x-3,y,x+3,y,snow,2);
      })+dot(0,0,7,rim)+dot(0,0,4,'#e74168'));
  }
  function tandem(x,y,c,b,scale){
    const wheels=map(2,k=>group(`translate(${k*58-28} 5) rotate(${b.x*405})`,
      dot(0,0,14,'#140f27')+dot(0,0,10,'#544264','stroke="#fff7df" stroke-width="2"')+
      path('M-9 0H9M0 -9V9M-6 -6L6 6M6 -6L-6 6','#cea5d3',1.6)+dot(0,0,3,sun)));
    const riders=map(2,k=>{
      const a=b.x*12+k*Math.PI,h=5*Math.sin(a),skin=k?'#ffcd95':'#c47a53';
      return group(`translate(${k*26-18} -8)`,
        path('M0 0L6 -14L18 -5',ink,12)+path('M0 0L6 -14L18 -5',k?snow:c,7)+
        path(`M0 0L${10+h/2} 3L${4+4*Math.cos(a)} ${12+h}`,ink,8)+
        path(`M0 0L${10+h/2} 3L${4+4*Math.cos(a)} ${12+h}h5`,k?c:snow,4)+
        dot(10,-21,9,ink)+dot(11,-20,7,skin)+path('M2 -22Q3 -35 15 -30L21 -23Z',ink,2,c)+
        path('M7 -27L11 -28M12 -21H18',snow,2.4)+line(12,-19,17,-19,ink,3));
    });
    return group(`translate(${x} ${y}) scale(${scale})`,line(-37,18,40,18,'#130d3180',7)+
      map(3,i=>line(-44-i*5-b.v*14,i*10-15,-31-i*6,i*10-15,b.v>.95?sun:'#faf4ff55',2.4))+
      wheels+path('M-28 5L-19 -9H24L30 5M-28 5H12L24 -9M-18 -9L-13 5L-1 -9',c,4)+riders);
  }
  function pennant(x,y,active,t){
    const c=active?sun:'#ff789d',wave=2*Math.sin(t*7+x*.03);
    return group(`translate(${x} ${y}) scale(${active?1:.8})`,
      (active?dot(9,0,21,'#ffd44a20'):'')+line(0,-14,0,12,ink,6)+line(0,-14,0,12,snow,3)+
      path(`M2 -14Q11 -15 29 ${-6+wave}L2 4Z`,ink,2,c)+path('M6 -10L13 -8L6 -5Z','none',0,snow)+dot(0,12,4,c));
  }
  function tandemRole(s,p){return (p%2+Math.floor(s.bikes[Math.floor(p/2)].x/16))%2}
  games[17]={
    limit:90,
    start(g,s){
      s.flags=[];
      for(let i=0;i<32;i++){
        const prev=s.flags[i-1];
        s.flags.push(i>1&&prev===s.flags[i-2]?(prev+1+rand(2))%3:rand(3));
      }
      s.bikes=seq(Math.floor(s.n/2),()=>({x:0,lane:1,v:.42,last:-1,chain:0,hit:-2}));
    },
    act(g,s,p,a,v){
      const b=s.bikes[Math.floor(p/2)];if(!b||b.x>=32)return;
      if(a==='lane'&&within(v,3)&&!tandemRole(s,p))b.lane=v;
      if(a==='speed'&&Math.abs(v)===1&&tandemRole(s,p)&&g.t>=b.last+.15){
        b.v=clamp(b.v+v*(v<0 ? .21 : .12),.24,1.3);b.last=g.t;
      }
    },
    tick(g,s){
      s.bikes.forEach((b,j)=>{
        if(b.x>=32)return;
        const i=Math.floor(b.x);
        b.v=Math.max(.24,b.v-.003);b.x=Math.min(32,b.x+b.v*.05);
        if(i!==Math.floor(b.x)){
          b.hit=g.t;
          if(b.lane===s.flags[i]){
            g.scores[2*j]++;g.scores[2*j+1]++;b.chain++;
            if(b.chain%3===0)b.v=Math.min(1.3,b.v+.15);
          }else b.chain=0;
          if(i===15)notice(g,'Pareja '+(j+1)+' · ¡Cambio de piloto!');
        }
      });
      if(s.bikes.every(b=>b.x>=32))g.done=true;
    },
    bot(g,s,p){
      const b=s.bikes[Math.floor(p/2)];if(!b||b.x>=32)return;
      if(!tandemRole(s,p)){
        const sector=Math.floor(b.x);
        // Una decisión por bandera. El piloto automático también puede dudar.
        if(b.thought===sector)return;
        b.thought=sector;
        if(rand(7))step(g,p,'lane',s.flags[sector]);
      }
      else step(g,p,'speed',b.v>.75?-1:1);
    },
    draw(g,s,p){
      const h=296/s.bikes.length;
      let art=fair+fairWheel(g.t)+map(10,i=>dot((i*73+g.t*8)%800,10+i*43%44,1.5,snow));
      s.bikes.forEach((b,j)=>{
        const y=58+j*h,c=C[j],lane=(h-14)/3,mid=k=>y+4+(k+.5)*lane;
        const me=p>=0&&Math.floor(p/2)===j,i=Math.floor(b.x),age=g.t-b.hit;
        const pilot=j*2+(i>=16?2:1),next=s.flags[i];
        art+=rect(9,y,782,h-4,me?snow:c,13)+rect(12,y+3,776,h-10,'#231834',11)+
          rect(141,y+4,646,h-14,'url(#velTrack)',8)+rect(141,mid(b.lane)-lane/2,646,lane,c,5,'opacity=".19"')+
          rect(22,y+9,108,27,c,9)+txt(76,y+22,'#'+pilot+' + #'+(j*2+(i>=16?1:2)),20,ink)+
          pennant(29,y+h*.56,true,g.t)+txt(89,y+h*.56,g.scores[2*j]+' / 32',20)+
          map(9,k=>rect(23+k*12,y+h-25,9,9,k<b.v*6.92?(k>6?sun:c):'#563864',2))+
          rect(20,y+h-10,760*b.x/32,4,c,2);
        art+=map(2,k=>`<path d="M142 ${y+4+(k+1)*lane}h642" stroke="#ffdda155" stroke-dasharray="18 15" stroke-dashoffset="${b.x*99}" stroke-width="2"/>`);
        const wheel=h<110?235:245;
        art+=map(3,k=>dot(704+k*24,mid(1)+26,5,k<(b.chain%3|| (b.chain?3:0))?sun:'#826696'));
        if(i<32)art+=rect(wheel-2,y+5,4,h-16,'#ffffff50',2)+
          line(wheel,mid(next)+lane*.4,wheel+(1+i-b.x)*99,mid(next)+lane*.4,b.lane===next?mint:sun,3);
        for(let k=i;k<Math.min(32,i+4);k++){
          const x=wheel+(k+1-b.x)*99;
          if(k%16===15)art+=map(8,r=>rect(x-5,y+5+r*(h-17)/8,10,(h-17)/8,r%2?ink:snow,0));
          art+=pennant(x,mid(s.flags[k]),k===i,g.t);
        }
        const riderY=mid(b.lane)+6+(h<110?7:4)*(1-b.lane);
        art+=tandem(215,riderY,c,b,h<110 ? .73 : 1);
        const pulse=age<.6,ok=b.chain>0,fx=ok?mint:'#ff7996';
        if(pulse){
          art+=group(`translate(${wheel} ${mid(b.lane)}) scale(1 .5)`,
            map(8,k=>group(`rotate(${k*45})`,line(9+age*28,0,18+age*28,0,fx,3))));
        }
        const lap=i===32?'META':i===15?'CAMBIO':i===31?'META →':i<16?'1 / 2':'2 / 2';
        const label=pulse&&i<32?(ok?(b.chain%3?'✓ +1':'⚡ +1'):'×'):lap;
        art+=rect(676,mid(1)-17,105,34,ink,14)+txt(728,mid(1),label,label.length>5?18:22,pulse?fx:i%16===15?sun:snow);
      });
      const b=p>=0&&s.bikes[Math.floor(p/2)],pedal=b&&tandemRole(s,p);
      const swap=b&&b.x>=14&&b.x<16;
      const tip=swap?(b.x>=15?'Tras esta bandera':'En dos banderas')+' pasas a '+(pedal?'manillar':'pedales')+'.':!b?'Amarillo primero. Tres aciertos seguidos dan impulso. Cambiad de papel en la vuelta dos.':b.x>=32?'¡Meta! Espera a las demás parejas.':pedal?'Mantén el pedal para acelerar. Frena antes de un salto de carril.':'Busca la bandera amarilla. Tres seguidas dan impulso.';
      const pad=!b||b.x>=32?'':pedal?btn('speed',-1,'− Freno',false,true)+btn('speed',1,'+ Pedal',false,true):['↑ Arriba','• Centro','↓ Abajo'].map((x,i)=>btn('lane',i,x,b.lane===i)).join('');
      return ['#180f39',art,b&&b.x<32?(pedal?'Pedales':'Manillar')+' · #'+((p^1)+1)+' '+(pedal?'dirige':'pedalea'):'Banderines · dos vueltas',tip,pad];
    }
  };

  const glyphs=['★','♥','▲','◆'];
  const branch=(s,k)=>s.code[k];
  function newCode(s){
    const first=rand(4),second=(first+1+rand(3))%4;
    const code=seq(4,i=>i===first||i===second?0:1);
    // Cada convoy trae las cuatro formas y una clave distinta.
    s.code=s.code&&code.every((v,i)=>v===s.code[i])?code.map(v=>1-v):code;
    const pool=[0,1,2,3,rand(4),rand(4)];
    s.manifest=seq(6,()=>pool.splice(rand(pool.length),1)[0]);
  }
  const lunarSky=wash('orbit','#0c1133','#7442a3')+wash('moonRock','#d1c9fe','#7266ba')+
    wash('lunarHull','#f4faff','#7287bb')+wash('gasGiant','#ffecd2','#ed6498')+
    rect(0,0,800,360,'url(#orbit)',0)+night()+
    group('translate(81 30) rotate(-17)',dot(0,0,58,'#fc5b9744')+dot(0,0,50,'url(#gasGiant)')+
      path('M-42 -24Q-4 -9 42 -26M-47 -12Q-2 2 47 -10M-34 25Q-3 35 33 23','#af45945e',6)+
      path('M-49 -9C-204 5 205 17 49 -9','#f4c9f8',6)+path('M-53 -13C-226 6 236 26 54 -11','#ce90fc',2))+
    path('M0 292L87 255L152 286L216 254L369 308L498 244L587 278L669 238L800 271V360H0Z','none',0,'#635a9e')+
    path('M0 300Q290 267 530 308Q703 264 800 294V360H0Z','none',0,'url(#moonRock)')+
    map(9,i=>group(`translate(${i*92} ${304+i*29%43}) scale(1 .26)`,dot(0,0,25,'#dcd5ff')+dot(0,-6,24,'#7164ac')))+
    group('translate(139 295)',path('M-23 0L-10 -25H10L24 0Z',ink,3,'#828bc8')+
      path('M0 -25V-47M-14 -20L-41 -37M16 -19L38 -37',ink,5)+dot(0,-48,5,'#ff836e')+
      rect(-29,-9,58,12,ink,3)+map(5,i=>rect(-23+i*10,-6,6,6,mint,1)))+
    group('translate(660 307)',path('M-42 0A42 36 0 0 1 42 0Z',ink,4,'#5861af')+
      path('M-25 -5Q-21 -31 0 -35Q20 -29 25 -5M0 -35V0','#a4deff',3)+
      rect(-50,-6,100,14,ink,4)+map(7,i=>rect(-42+i*13,-2,7,5,sun,2)));
  function lunarShip(d,t){
    const c=d?sun:mint;
    const ship=d?dot(0,-5,18,'#8dcfff')+dot(0,-6,12,'#baefff')+
      path('M-10 0Q-10 -16 0 -16T10 0Z',ink,2,'#90ef93')+dot(-4,-9,2,ink)+dot(4,-9,2,ink)+
      path('M-29 5L-17 -2H17L29 5L15 14H-15Z',ink,2,'url(#lunarHull)')+
      map(5,i=>dot(i*10-20,5,3,i===Math.floor(t*4)%5?snow:sun)):
      path('M-7 8L-17 19L-16 5L0 -14L16 5L17 19L7 8Z',ink,2,'#ff506f')+
      path('M-6 13L0 29L6 13Z','none',0,sun)+path('M-8 12Q-15 -9 0 -28Q15 -9 8 12Z',ink,2,'url(#lunarHull)')+
      dot(0,-5,7,ink)+dot(0,-5,5,'#53d4fa')+dot(-1,-7,2,snow)+rect(-7,10,14,5,'#ff6c82',2);
    return group(`translate(54 ${104+d*152})`,dot(0,0,37,ink)+dot(0,0,34,'#222950',`stroke="${c}" stroke-width="2"`)+
      group(`translate(0 ${3*Math.sin(t*4+d)})`,ship));
  }
  function moonCargo(icon){
    return rect(-29,-29,58,59,ink,9)+rect(-26,-26,52,53,'#bf5a38',6)+rect(-26,-26,52,47,'#ffbb57',6)+
      path('M-20 -22H20M-21 -16V12','#ffeaba',3)+rect(-7,-26,14,47,'#fff2be',1)+
      dot(0,-2,22,'#171632')+txt(0,-2,glyphs[icon],32,[sun,'#ff8197',mint,'#91ccff'][icon]);
  }
  games[20]={
    limit:120,start(g,s){
      s.gates=seq(s.n,()=>0);s.boxes=[];s.spawn=1;s.turn=0;s.batch=1;
      s.scan=seq(s.n,()=>null);newCode(s);
    },
    act(g,s,p,a,v){if(a==='gate'&&within(v,2))s.gates[p]=v},
    tick(g,s){
      if(g.t>=s.spawn){
        if(s.turn===6&&s.boxes.length===0){
          newCode(s);s.turn=0;s.batch++;s.spawn=g.t+1.4;notice(g,'¡Nuevo código! Revisad las naves');
        }else if(s.turn<6){
          s.boxes.push({icon:s.manifest[s.turn++],x:-1});
          s.spawn=g.t+Math.max(1.86,2.52-.16*(s.batch-1))+(s.turn%2 ? .15 : 0);
        }
      }
      s.boxes=s.boxes.filter(box=>{
        const i=Math.floor(box.x);box.x+=.05/1.65;
        if(i===Math.floor(box.x))return true;
        const j=i+1,ok=s.gates[j]===branch(s,box.icon);
        s.scan[j]={at:g.t,ok,gate:s.gates[j]};
        if(!ok){notice(g,'Desvío en #'+(j+1)+' · paquete perdido',.85);return false}
        if(j>=s.n-1){coop(g);if(s.total===20){g.done=true;notice(g,'¡Aduana despejada!')}return false}
        return true;
      });
    },
    bot(g,s,p){
      const b=s.boxes.find(o=>o.x<p);
      if(b)step(g,p,'gate',branch(s,b.icon));
    },
    draw(g,s,p){
      const w=620/s.n,X=i=>100+(i+1)*w;
      const key=i=>glyphs.filter((_,k)=>s.code[k]===i).join(' ');
      const t=g.t,coming=s.boxes.find(b=>b.x<p);
      let art=lunarSky+map(7,i=>group(`translate(${(890+i*101-t*7)%820} ${18+i*47%242})`,
        path('M-4 0H4M0 -4V4','#f2dfff90',1.8)))+
        map(2,j=>group(`translate(0 ${104+j*152})`,line(52,0,753,0,ink,15)+
          line(52,0,753,0,j?sun:mint,3)+map(9,i=>group(`translate(${90+i*73+(t*55)%73} 0)`,path('M-4 -5L2 0L-4 5',j?sun:mint,3)))+
          dot(753,0,8,'url(#lunarHull)'))+lunarShip(j,t))+
        rect(46,144,714,72,'url(#lunarHull)',30)+rect(51,149,704,62,ink,26)+
        map(26,i=>rect(64+i*25+(t*w/1.65)%25,155,15,50,'#344269',6))+
        map(2,i=>dot(70+i*664,180,13,'#7384ab')+dot(70+i*664,180,7,ink));
      art+=map(s.n,i=>{
        const x=X(i),d=s.gates[i],b=s.boxes.find(o=>o.x<i),progress=b?clamp(1+b.x-i,0,1):0;
        return (i===p?rect(x-37,6,74,283,'#ffffff14',28,'stroke="#fff" stroke-width="3"'):'')+
          badge(x,38,i,p,C[i],21)+line(x,109,x,251,ink,10)+line(x,d?256:104,x,d?214:146,d?sun:mint,8)+
          map(2,k=>group(`translate(${x} ${104+k*152})`,
            dot(0,0,26,ink)+dot(0,0,22,d===k?(k?sun:mint):'#34446a')+
            group(`scale(1 ${k?-1:1})`,path('M0 12V-11M-10 -1L0 -11L10 -1',d===k?ink:snow,5))))+
          rect(x-28,133,56,6,ink,3)+rect(x-28,133,56*progress,6,progress>.77?sun:C[i],3);
      });
      art+=s.boxes.map(b=>group(`translate(${X(b.x)} 180)`,moonCargo(b.icon))).join('')+
        map(s.n,i=>{
          const event=s.scan[i];if(!event||t-event.at>.76)return '';
          const q=(t-event.at)/.76,c=event.ok?mint:'#ff6d8d',dir=event.gate?1:-1;
          return group(`translate(${X(i)} ${180+dir*76*Math.min(1,q*2)}) scale(${Math.min(1,(1-q)*4)})`,
            dot(0,0,22,ink,`stroke="${c}" stroke-width="4"`)+
            path(event.ok?'M-10 0L-3 8L11 -9':'M-9 -9L9 9M-9 9L9 -9',c,5)+
            map(6,k=>group(`rotate(${k*60})`,line(25+q*13,0,33+q*13,0,c,3))));
        })+
        rect(222,301,356,46,ink,22)+txt(313,324,'Cargas '+s.total+' / 20',21)+
        map(6,k=>rect(408+k*25,316,19,16,k<s.turn?mint:'#434875',5));
      const know=p===s.n-1||p>=0&&automatic(g,s.n-1);
      const changes=s.turn===6?'Cambio al vaciar · ':s.turn===0?'Clave '+s.batch+' · ':'';
      const last=s.scan[p],checked=last&&t-last.at<.7?(last.ok?'✓ Pasó · ':'✕ Desvío · '):'';
      const hint=p<0?'El último puesto dicta el código. Cambia cada seis envíos. Ajustad las puertas antes de que llegue la carga.':
        checked+changes+(coming?'Se acerca '+glyphs[coming.icon]+' · '+Math.ceil((p-coming.x)*1.65)+' s. ':'Esperando carga. ')+(know?'Dicta los símbolos de cada nave.':'Sigue el código de #'+s.n+'.');
      return ['#161d3b',art,know?'Dicta el código · ↑ '+key(0)+'　 ↓ '+key(1):'Control lunar · '+s.total+' / 20',hint,
        btn('gate',0,'↑ Cohete'+(know?' '+key(0):''),s.gates[p]===0)+btn('gate',1,'↓ Platillo'+(know?' '+key(1):''),s.gates[p]===1)];
    }
  };

  const toys=seq(6,i=>{
    // Peluches de fieltro. Cada silueta se reutiliza en la vitrina, la pinza y el marcador.
    const wool=['#fffcf3','#ffbd7d','#9df784','#ffd062','#ffa6c8','#fff5ed'][i],
      shade=['#dbb4d7','#ba5931','#31a674','#ed822f','#ed5388','#afb6e1'][i],
      accent=['#ff729e','#f9516e','#ffd235','#23caca','#ffda67','#886ff7'][i],
      edge='#391d45',fur='url(#felt23'+i+')';
    const mirror=fn=>map(2,k=>group('scale('+(k?1:-1)+' 1)',fn(k)));
    const ears=mirror(()=>[
      group('rotate(13 11 -16)',rect(5,-36,14,26,fur,7,'stroke="#391d45" stroke-width="2.5"')+rect(9,-32,6,16,'#ff99ae',3)),
      dot(17,-16,11,edge)+dot(17,-16,8,wool)+dot(17,-16,5,shade),
      dot(13,-15,12,edge)+dot(13,-15,9,wool),
      path('M7 -14Q16 -24 22 -26L25 -3Z',edge,2.5,wool)+path('M14 -14L20 -21L22 -11Z','none',0,'#ff9490'),
      path('M8 -15Q36 -28 26 -6L16 -9Z',edge,2.5,fur)+path('M15 -15L25 -17L24 -10Z','none',0,'#c9417f'),
      dot(18,-16,11,edge)+dot(18,-16,7,'#5f4561')
    ][i]);
    const face=rect(-25,-17,50,37,fur,17,'stroke="#391d45" stroke-width="2.7"')+
      path('M-18 -9Q-14 -14 -7 -14','#ffffffa8',3)+
      [path('M-4 3H4L0 7Z','none',0,'#ec6391'),
       rect(-11,1,22,14,'#fff0c8',7)+rect(-5,1,10,6,edge,3),
       path('M-9 2Q0 15 9 2Z',edge,2,'#ff709a')+dot(-3,-5,1.3,edge)+dot(3,-5,1.3,edge),
       path('M0 -15V-9M-7 -15L-6 -11M7 -15L6 -11',shade,3)+mirror(()=>path('M19 3L27 1M19 7L26 9',edge,1.5)),
       rect(-10,1,20,12,'#ef5483',6)+dot(-4,7,2,edge)+dot(4,7,2,edge),
       rect(-4,2,8,5,edge,3)][i]+
      mirror(()=>{
        const x=i===2?13:11,y=i===2?-14:-2;
        return (i===5?group('rotate(23 11 -2)',rect(3,-10,16,19,edge,8)):'')+
          dot(x,y,4.6,i===5?'#150d22':edge)+dot(x-1,y-1.6,1.9,snow)+dot(x+1.4,y+2,1,'#e1a8ff')+
          rect(13,5,7,4,'#ff6994aa',2);
      })+([2,4].includes(i)?'':path('M-6 7Q-4 11 0 7Q4 11 6 7',edge,2))+
      '<path d="M-21 7Q-18 17 -8 16H8Q18 17 21 7" fill="none" stroke="#57224677" stroke-dasharray="3 2" stroke-width="1.5"/>';
    const paws=mirror(()=>dot(15,20,8,edge)+dot(15,20,6,i===5?edge:fur)+dot(15,21,3,accent));
    return '<linearGradient id="felt23'+i+'" x2="0" y2="1"><stop stop-color="'+wool+'"/><stop offset=".62" stop-color="'+wool+'"/><stop offset="1" stop-color="'+shade+'"/></linearGradient>'+
      '<g id="plush23'+i+'">'+rect(-17,5,34,24,fur,12,'stroke="#391d45" stroke-width="2.6"')+ears+face+paws+
      path('M0 21L-9 16V27L0 23L9 27V16Z',edge,1.7,accent)+dot(0,22,3.8,edge)+dot(0,21,2.8,sun)+'</g>';
  });
  const toy=(x,y,i,size=1,angle=0)=>`<use href="#plush23${i}" transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"/>`;
  const families=['Conejo','Oso','Rana','Gato','Cerdito','Panda'];
  // Los adornos se animan en CSS. Sin entradas ni cuenta atrás, la sala
  // puede reutilizar el tablero completo aunque avance el reloj del servidor.
  const compartments23=map(2,i=>'<g id="bay23'+i+'">'+
    rect(-43,-39,86,78,i?'#ffc244':'#694593',16)+
    rect(-40,-36,80,71,i?'url(#gold23)':'url(#slot23)',14)+
    rect(-32,17,64,13,i?'#eda133':'#2e164c',10)+'</g>');
  const lamps23=map(13,i=>{
    const v=23+i*26;
    return dot(574,v,6,'#813d8d')+'<g class="bulb23" style="--delay:'+(-i%4*.2).toFixed(1)+'s">'+
      dot(574,v,4.7,sun)+dot(573,v-1,2,snow)+'</g>';
  });
  const slots23=seq(24,()=>[]);
  function slot23(i,f,pair,fast){
    // Índice acotado por posición, familia y estado. No guarda datos de sala.
    const key=(f+1)*3+(fast?2:pair?1:0);
    if(slots23[i][key])return slots23[i][key];
    const x=60+90*(i%6),y=56+82*Math.floor(i/6);
    return slots23[i][key]=group('translate('+x+' '+y+')',
      '<use href="#bay23'+(pair?1:0)+'"/>'+
      (f<0?path('M-10 -2l7 7 15 -16','#c598d999',5):fast?
        '<g class="rush23">'+toy(0,0,f,1.07)+'</g>':toy(0,0,f,.99,(i%3-1)*4))+
      (pair?'<use href="#star23" x="30" y="-23"/><use href="#star23" transform="translate(-29 15) scale(.7)"/>':'')+
      (fast?dot(-30,-24,12,'#bc296f')+txt(-30,-24,'5',17):''));
  }
  const arcade23=wash('case23','#ff94cb','#8739ab')+wash('slot23','#1b114c','#834d99')+
    wash('gold23','#ffc52f','#fff3b7')+wash('metal23','#fff','#76bbec')+
    wash('panel23','#593484','#301348')+'<defs>'+compartments23+toys.join('')+
    '<g id="star23">'+path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9','none',0,'#fffbd9')+'</g></defs>'+
    rect(0,0,800,360,'url(#case23)',21)+rect(6,6,558,348,'#411950',17)+rect(9,9,552,341,'#b060bd',17)+
    rect(12,11,546,335,'#371952',15)+rect(583,6,211,348,'#ffb1db',18)+rect(586,9,205,340,'url(#panel23)',16)+
    map(2,i=>group('translate('+(i?780:597)+' 21)',dot(0,0,6,'#261443')+dot(0,0,4,'url(#metal23)')+line(-2,2,2,-2,'#724970',1.8)));
  function stock(s){
    s.items=seq(24,i=>i%6);
    for(let i=23;i>0;i--){const j=rand(i+1);[s.items[i],s.items[j]]=[s.items[j],s.items[i]]}
    s.count=seq(6,()=>0);s.bag=-1;s.x=2;s.y=1;s.last=[-.5,-.5];
    s.rush=-1;s.deadline=-1;s.hit=-1;s.delta=[0,0];s.lift=-1;
  }
  function crane(g,s){
    if(s.bag!==-1){
      const f=s.bag,k=s.y*6+s.x;
      const pair=++s.count[f]%2===0,fast=pair&&f===s.rush&&g.t<=s.deadline;
      const points=fast?5:pair?3:1;
      s.delivery={f,k,t:g.t,points};
      s.rush=pair?-1:f;s.deadline=g.t+6;
      coop(g,points);
      notice(g,fast?'¡Pareja exprés! +5':pair?'¡Pareja! +3':families[f]+' +1 · buscad su pareja',.85);
      s.bag=-1;
      if(s.items.every(i=>i===-1)){g.done=true;notice(g,'¡Todo rescatado!')}
    }else{
      const k=s.y*6+s.x;
      if(s.items[k]===-1){s.hit=g.t;notice(g,'Hueco vacío · moved la pinza',.55);return}
      s.bag=s.items[k];s.items[k]=-1;s.lift=g.t;s.until=0;
    }
  }
  function craneTarget(s,t){
    let best=-1,min=Infinity;
    for(let i=0;i<s.items.length;i++){
      const f=s.items[i];if(f<0)continue;
      const cost=Math.abs(i%6-s.x)+Math.abs(Math.floor(i/6)-s.y)-(s.count[f]%2?2:0)-(s.rush===f&&s.deadline>=t?6:0);
      if(cost<min){best=i;min=cost}
    }
    return best;
  }
  games[23]={
    limit:90,start(g,s){stock(s)},
    act(g,s,p,a,v){
      if(a==='axis'&&p<2&&Math.abs(v)===1&&s.last[p]+.17<=g.t&&s.bag===-1){
        const k=p===0?'x':'y',next=clamp(s[k]+v,0,p===0?5:3);
        s.delta[p]=next-s[k];s[k]=next;s.last[p]=g.t;
        if(!s.delta[p])s.hit=g.t;
      }
      if(a==='grab'&&p===(s.n>=3?2:0)&&s.bag===-1)crane(g,s);
      if(a==='send'&&p===(s.n>=4?3:1)&&s.bag!==-1)crane(g,s);
    },
    tick(){},
    bot(g,s,p){
      if(s.bag!==-1){step(g,p,'send',0);return}
      const k=craneTarget(s,g.t);
      if(k<0)return;
      if(s.items[s.y*6+s.x]!==-1&&(k===s.y*6+s.x||!automatic(g,0)||!automatic(g,1))){step(g,p,'grab',0);return}
      if(p<2)step(g,p,'axis',Math.sign(p?Math.floor(k/6)-s.y:k%6-s.x));
    },
    draw(g,s,p){
      const t=g.t,X=i=>60+90*i,Y=i=>56+82*i,x=X(s.x),y=Y(s.y);
      const free=s.bag===-1,ready=free&&s.items[s.y*6+s.x]>=0;
      const rush=t<=s.deadline?s.rush:-1,left=Math.ceil(s.deadline-t),hit=t-s.hit<.19;
      const grab=s.n>=3?2:0,send=s.n>=4?3:1;
      const k=free?craneTarget(s,t):-1,dx=k<0?0:k%6-s.x,dy=k<0?0:Math.floor(k/6)-s.y;
      const guide=(d,a,b)=>d?(d<0?a:b)+' '+Math.abs(d):'✓';
      const horizontal=guide(dx,'←','→'),vertical=guide(dy,'↑','↓');
      const beam=hit?'#ff5268':free?ready?'#69ffed':'#bcb8ff':'#fff4bf';
      const sparkle=(u,v,r)=>group('translate('+u+' '+v+') scale('+r+')','<use href="#star23"/>');
      let art=arcade23+lamps23;
      for(let i=0;i<24;i++){
        const f=s.items[i];
        art+=slot23(i,f,f>=0&&s.count[f]%2,f>=0&&rush===f);
      }
      // El carro sigue los dos ejes de forma independiente, incluso al girar en diagonal.
      const offset=i=>s.delta[i]*Math.pow(clamp(1-(t-s.last[i])/.14,0,1),2);
      const u=x-45*offset(0)+(hit?4*Math.sin(52*t):0),v=y-41*offset(1);
      const jaw=free?36:29,light=free?'#36ffd9':'#ffd551';
      // Guías por los huecos entre casillas. La diana identifica una sugerencia, nunca bloquea otra captura.
      if(dx||dy){
        const tx=x+90*dx,ty=y+82*dy;
        art+=rect(tx-40,ty-35,80,70,'none',14,'stroke="'+mint+'" stroke-width="4" stroke-dasharray="9 6"')+
          (dx?line(x,y+38,tx,y+38,C[0],5):'')+(dy?line(tx+43,y,tx+43,ty,C[1],5):'');
      }
      art+=line(u,6,u,v-30,'#221b4d99',8)+line(u,6,u,v-30,'#e1faffaa',3)+
        rect(u-20,2,40,9,'url(#metal23)',4)+rect(u-12,3,24,5,C[0],3)+
        rect(3,v-17,8,34,C[1],3)+rect(558,v-17,8,34,C[1],3)+
        group('translate('+u+' '+v+')',
          rect(-43,-38,86,76,'none',17,'stroke="'+beam+'" stroke-width="4"')+
          (!free?toy(0,-2+Math.cos((t-s.lift)*8)*2,s.bag,1.08,4*Math.sin(t*6)):'')+
          map(2,j=>group('scale('+(j?1:-1)+' 1)',(()=>{
            const d='M9 -30L'+jaw+' -13V13L'+(jaw-10)+' 21';
            return path(d,'#231749',12)+path(d,'url(#metal23)',7)+
              dot(jaw,-13,7,'#33245e')+dot(jaw,-13,4,beam)+
              path('M'+(jaw-9)+' 21l4 -3',beam,5);
          })()))+
          rect(-17,-41,34,17,'#271d4e',8)+rect(-14,-39,28,12,'url(#metal23)',6)+rect(-10,-37,20,8,hit?beam:light,4));
      art+=rect(610,18,158,43,'#241334',16)+txt(689,39,'★ '+s.total,30,sun)+
        map(6,i=>{
          const a=620+i%2*95,b=94+Math.floor(i/2)*58,pair=s.count[i]%2;
          return rect(a-27,b-25,89,51,pair?'url(#gold23)':s.count[i]===4?mint:'#805099',13)+
            toy(a,b,i,.76)+txt(a+39,b,s.count[i],26,pair||s.count[i]===4?ink:snow)+
            (rush===i?rect(a-22,b+20,79*Math.ceil((s.deadline-t)*10)/60,5,'#ff347e',2):'');
        })+
        rect(596,245,185,90,'#180f34',16)+
        (!free?map(9,i=>rect(600+i*19+(t*55)%19,312,11,14,'#885689',3)):'')+
        line(603,309,774,309,'#ce9bc8',4)+
        (!free?toy(631,280+2*Math.sin(t*7),s.bag,.91)+txt(716,278,'Enviar',23,mint):
          rush>=0?toy(630,278,rush,.86)+txt(715,277,'+5 · '+left+' s',23,sun):
          txt(689,277,'#'+(grab+1)+' · Atrapa',21,mint));
      if(free)art+=txt(642,319,'#1 '+horizontal,18,C[0])+txt(734,319,'#2 '+vertical,18,C[1]);
      const d=s.delivery;
      if(d&&t-d.t<.62){
        const r=(t-d.t)/.62,q=1-(1-r)**3,sx=X(d.k%6),sy=Y(Math.floor(d.k/6));
        const a=sx+(631-sx)*q,b=sy+(280-sy)*q-130*q*(1-q);
        art+=map(11,i=>{
          const angle=i*2.4,h=17+44*r;
          return sparkle(a+h*Math.cos(angle),b+h*Math.sin(angle),1.6*(1-r));
        })+toy(a,b,d.f,1.15-.45*r,32*Math.sin(r*Math.PI));
      }
      const key=(a,v,label,enabled,hold=false)=>btn(a,v,label,enabled&&!hold,hold).replace('<button ',enabled?'<button ':'<button disabled ');
      const pad=(p<2?key('axis',-1,p?'↑':'←',free,true)+key('axis',1,p?'↓':'→',free,true):'')+
        (p===grab?key('grab',0,'Atrapar',ready):'')+(p===send?key('send',0,'Enviar',!free):'');
      const headline=!free?'#'+(send+1)+' · envía el peluche':rush>=0?families[rush]+' · +5 en '+left+' s':'#1 mueve ↔ · #2 mueve ↕ · #'+(grab+1)+' atrapa';
      const job=!free?(p===send?'¡Envía '+families[s.bag]+'!':'Envía #'+(send+1)):
        p===grab&&ready&&!dx&&!dy?'¡Atrapa '+families[s.items[k]]+'!':
        p===0?'Horizontal · '+horizontal:p===1?'Vertical · '+vertical:
        p===grab?(ready?'Atrapa o espera la diana':'Espera al gancho'):'Tú envías tras la captura';
      return ['#bb89e1',art,p<0?headline:job,'Rescate +1. Las parejas doradas dan +3. Enviad dos iguales seguidos en 6 s para ganar +5.',pad];
    }
  };

  // Vóley de azotea. Cada arco parte del contacto anterior, incluso en los pases.
  function flight(g,s,x,end,duration,height,pass=-1,y=271,curve=0){
    s.fly={x,end,start:g.t,duration,height,pass,y,curve};
    s.queued=null;
  }
  function spot(g,s,delay=0){
    const f=s.fly,t=clamp((g.t-delay-f.start)/f.duration,0,1);
    const top=271-f.height,up=Math.sqrt(Math.max(0,(f.y??271)-top));
    const u=t*(1.72-.72*t);
    return {x:f.x+(f.end-f.x)*u-(f.curve||0)*4*t*(1-t),y:top+((1-t)*up-t*Math.sqrt(f.height))**2,t};
  }
  function service(g,s,k){
    s.wind=rand(2)?1:-1;s.rally=0;
    flight(g,s,400,400*k+110+rand(181),2.6,205,-1,155);
  }
  const receives25=(s,p)=>p>=0&&p!==s.fly.pass&&p%2===+(s.fly.end>=400);
  const reach25=(s,p,b)=>receives25(s,p)&&(Math.abs(s.players[p].x-b.x)<=71||Math.abs(s.players[p].x-s.fly.end)<=50);
  function return25(g,s,p,v,b){
    const m=s.players[p],k=p%2,bonus=s.fly.pass!==-1;
    const precise=b.t>=.84&&Math.abs(m.x-b.x)<=40;
    const mate=v===0&&!bonus&&s.players.reduce((best,q,i)=>i!==p&&i%2===k&&(!best||Math.abs(m.x-q.x)>Math.abs(m.x-best.x))?q:best,null);
    const kind=mate?'Pase':bonus?'Globo':precise?'¡Remate!':'';
    m.hit=g.t;s.fx={x:b.x,y:b.y,t:g.t,c:precise||bonus?sun:mint,kind};
    if(mate){flight(g,s,b.x,mate.x,1.42,166,p,b.y);return}
    s.rally++;
    const gust=bonus?s.wind*46:0;
    const target=(1-k)*400+(v===1?98:v===2?302:200)+gust;
    const pace=Math.min(.29,.045*s.rally);
    flight(g,s,b.x,target,(bonus?1.64:precise?1.72:2.08)-pace,bonus?225:precise?157:191,-1,b.y,gust);
  }
  // Azoteas en contraluz, con depósitos de agua, terrazas y tendederos.
  const rooftop=sportsFade('dusk25',['#312971','#a44e91','#ff8567','#ffd888'])+
    sportsFade('block25',['#663661','#302344'])+sportsFade('roof25',['#472943','#191836'])+
    rect(0,0,800,360,'url(#dusk25)',0)+
    map(25,i=>dot((31+i*131)%800,(i*113)%101,i%2+.6,'#ffe9c099'))+
    dot(622,123,101,'#ffb78433')+dot(622,123,78,'#ffce8c40')+dot(622,123,57,'#ffdf95')+
    path('M519 116h93m26 17h88m-611 4h146m-77-13h108m242 22h52','#ffab89',4)+
    path('M0 164L95 140L148 164L269 132L369 181L509 150L553 170L669 141L800 180V300H0Z','none',0,'#974d7e')+
    map(26,i=>{
      const y=172+Math.sin(i*31.8)*29;
      return rect(i*32,y,31,130,'#774272',1)+rect(i*32+4,y-8,11,12,'#774272',1)+line(i*32+22,y,i*32+22,y-18,'#774272',2);
    })+
    map(13,i=>{
      const x=i*63,y=184+Math.cos(i*13.8)*24;
      return rect(x,y,62,132,'url(#block25)',1)+rect(x+5,y-9,24,10,'#57305b',2)+
        line(x,y,x+62,y,'#e48783',2)+line(x+60,y+2,x+60,292,'#965078',4)+
        map(9,j=>rect(x+7+j%3*17,y+10+Math.floor(j/3)*22,11,14,(i*5+j*7)%4===0?'#ffa375':'#a05a7a77',1));
    })+
    map(2,i=>group('translate('+(i?752:49)+' '+(i?132:144)+')',
      path('M-25 76L-14 3M25 76L14 3M-19 33L23 68M19 33L-23 68M-22 37H22','#352047',6)+
      rect(-27,-27,54,55,'#422550',5)+path('M-33 -26L0 -47L33 -26Z','none',0,'#352047')+
      path('M-23 -22V18M-14 -22V18M14 -22V18M23 -22V18','#693265',4)+
      path('M-28 -13H28M-28 13H28','#271e42',4)+line(i?-27:27,-23,i?-27:27,21,'#ed887d',3)))+
    path('M0 14Q400 118 800 14','#3b204c',3)+
    rect(0,294,800,66,'url(#roof25)',0)+
    map(14,i=>rect(5+i*58,322,43,42,'#171731',2)+rect(8+i*58,325,37,35,i%3===0?'#ffb370':'#60416a',1)+
      path('M'+(8+i*58)+' 337h37m-19 -13v36','#30203f',4))+
    rect(0,287,800,11,'#ffd299',1)+rect(0,299,800,5,'#201833',0)+
    map(2,i=>line(13+i*410,310,377+i*410,310,C[i],4));
  function cat25(g,s,i,p,b){
    const m=s.players[i],c=C[i%2],active=i===p,miss=g.t<m.error;
    const swing=Math.max(0,1-(g.t-m.hit)/.42),run=g.t<m.until?Math.sin(24*g.t)*8:0;
    const jump=32*Math.sin(Math.PI*swing),look=b.x>m.x?1:-1;
    const y=248-jump-Math.abs(run)*.42,ready=b.t>=.65&&reach25(s,i,b);
    const fur=['#ffbd77','#fff1d2','#cca0ff'][Math.floor(i/2)%3];
    return group('translate('+m.x+' '+y+')',
      '<ellipse cy="'+(291-y)+'" rx="28" ry="5" fill="#24173388"/>'+
      group('scale('+look+' 1)',
        path('M-8 22Q-37 33 -30 '+(8+6*Math.cos(g.t*4+i)),ink,11)+path('M-8 22Q-37 33 -30 '+(8+6*Math.cos(g.t*4+i)),fur,6)+
        map(2,j=>{
          const k=j?1:-1;
          return line(7*k,24,(10+run)*k,38,ink,10)+line((10+run)*k,39,(10+run)*k+5,39,snow,6)+
            line(k*10,8,k*24,16-45*swing,ink,10)+dot(k*24,16-45*swing,6,fur);
        })+
        path('M-21 -10L-21 -33L-7 -26Q0 -28 7 -26L22 -33L21 -8Q23 6 0 7Q-23 6 -21 -10Z',ink,4,fur)+
        path('M-17 -27L-11 -22L-17 -19ZM17 -27L11 -22L17 -19Z','none',0,'#dd716a')+
        path('M-20 -17Q0 -24 20 -17',c,6)+
        (miss?path('M-10 -11l6 3 -6 3M13 -11l-6 3 6 3',ink,3):dot(-6,-9,3,ink)+dot(13,-9,3,ink))+
        path('M0 -5L4 -2L8 -5Z',ink,1,ink))+
      badge(0,14,i,p,c,18)+
      (active?path('M-12 -48H12L0 -36Z',ink,3,snow):'')+
      (ready?dot(0,1,38,'none','stroke="'+mint+'" stroke-width="4"'):''));
  }
  function volleyFx25(g,s){
    const f=s.fx;if(!f)return '';
    const q=(g.t-f.t)/.64;
    if(q>1)return '';
    return '<g opacity="'+(1-q*q)+'">'+group('translate('+f.x+' '+f.y+')',
      map(10,i=>group('rotate('+36*i+')',line(0,23+q*48,0,33+q*54,f.c,4)))+
      (f.kind?chip(0,-38-q*28,f.kind,128,ink,f.c,23):''))+'</g>';
  }
  games[25]={
    limit:120,
    start(g,s){
      s.players=seq(s.n,i=>({x:(i%2)*400+365*(Math.floor(i/2)+1)/(Math.ceil(s.n/2)+1)+16,v:0,until:0,hit:-2,error:-2}));
      service(g,s,rand(2));
    },
    act(g,s,p,a,v){
      const m=s.players[p],b=spot(g,s);
      if(a==='move'&&Math.abs(v)===1){m.v=v;m.until=g.t+.16;return}
      if(a!=='volley'||!within(v,3))return;
      if(reach25(s,p,b)&&b.t>=.65){return25(g,s,p,v,b);return}
      if(receives25(s,p)&&b.t>=.65-.15/s.fly.duration){
        s.queued={p,v,until:g.t+.16};
      }
      if(s.queued?.p!==p||s.queued.until<g.t)m.error=g.t+.33;
    },
    tick(g,s){
      s.players.forEach((m,i)=>{if(g.t<m.until)m.x=clamp(m.x+m.v*12,i%2*400+31,i%2*400+369)});
      const b=spot(g,s),q=s.queued;
      if(b.t>=1){
        const k=b.x<400?1:0;team(g,k);notice(g,'Punto · '+side(k)+' · '+g.scores[0]+' – '+g.scores[1],1.2);
        s.fx={x:b.x,y:271,t:g.t,c:C[k],kind:'+1 '+side(k)};
        if(g.scores[k]>=7)g.done=true;
        else service(g,s,1-k);
      }else if(q&&g.t<=q.until&&b.t>=.65&&reach25(s,q.p,b))return25(g,s,q.p,q.v,b);
    },
    bot(g,s,p){
      if(!receives25(s,p))return;
      const b=spot(g,s),d=s.fly.end-s.players[p].x;
      if(s.players.some((m,i)=>receives25(s,i)&&Math.abs(s.fly.end-m.x)<Math.abs(d)))return;
      if(Math.abs(d)>35)step(g,p,'move',Math.sign(d));
      if(b.t>=.65&&rand(6)!==0)step(g,p,'volley',s.n>2&&s.fly.pass<0&&rand(3)===0?0:1+rand(2));
    },
    draw(g,s,p){
      const b=spot(g,s),ready=b.t>=.65,position=s.fly.end,t=g.t;
      const can=ready&&reach25(s,p,b),perfect=can&&b.t>=.84&&Math.abs(s.players[p].x-b.x)<=40;
      const color=ready?mint:sun,pass=s.fly.pass>=0;
      // El dorsal es una sugerencia. Todos los receptores legales conservan el golpe.
      let receiver=-1,nearest=Infinity;
      for(let i=0;i<s.n;i++)if(receives25(s,i)){
        const d=Math.abs(s.players[i].x-position);
        if(d<nearest){nearest=d;receiver=i}
      }
      const rx=position<400?158:642;
      const art=rooftop+
        map(12,i=>{
          const x=26+68*i,y=14+208*x/800*(1-x/800);
          return group('translate('+x+' '+y+')',dot(0,0,10,'#ffec9033')+dot(0,0,4,'#ffefab')+
            path('M-10 4L'+(s.wind*(11+7*Math.sin(t*5+i)))+' 23L10 4Z','none',0,C[i%6]));
        })+
        chip(400,26,'Viento '+(s.wind===1?'→':'←'),146)+
        group('translate('+rx+' 25)',
          rect(-108,-21,216,47,ink,15)+txt(0,-4,'#'+(receiver+1)+' · '+(pass?'2º toque':ready?'¡Golpea!':'Recepción'),21,color)+
          line(-91,15,91,15,'#556071',7)+line(27,15,91,15,mint,7)+line(62,15,91,15,sun,7)+
          dot(182*b.t-91,15,6,snow,'stroke="'+ink+'" stroke-width="2"'))+
        (s.rally>=2?chip(400,332,s.rally+' golpes',142,ink,sun):'')+
        rect(395,163,10,131,ink,3)+
        group('translate(400 166)',
          path('M-36 0H36L'+(35+s.wind*8)+' 54q-35 '+(13+6*Math.sin(t*5))+' -70 0Z','#e7ac9f',3,'#fff0dd')+
          map(3,i=>path('M'+(-17+i*17)+' 3q'+(s.wind*11)+' 27 '+(s.wind*8)+' 53','#f3c9b0',3))+
          line(-43,0,43,0,ink,5)+rect(-29,-7,7,17,sun,2)+rect(22,-7,7,17,sun,2))+
        '<ellipse cx="'+position+'" cy="290" rx="'+(56-24*b.t)+'" ry="7" fill="'+color+'" stroke="'+ink+'" stroke-width="2"/>'+
        s.players.map((m,i)=>i===p?'':cat25(g,s,i,p,b)).join('')+(p>=0?cat25(g,s,p,p,b):'')+
        group('translate('+position+' '+(321+4*Math.sin(10*t))+')',path('M-19 -9H19L0 12Z',ink,4,color))+
        volleyFx25(g,s)+
        map(5,i=>{const a=spot(g,s,.042*(5-i));return dot(a.x,a.y,5+i*2,color,'opacity="'+(.08+i*.065)+'"')})+
        group('translate('+b.x+' '+b.y+') rotate('+b.t*410+')',
          dot(0,0,26,ink)+dot(0,0,23,ready?mint:'#342a54')+dot(0,0,18,'#fff6d8')+
          map(3,i=>group('rotate('+120*i+')',path('M0 0Q-7 -10 1 -18Q10 -17 14 -11Q4 -11 0 0Z','none',0,'#e88b36')))+
          dot(-6,-9,4,'#ffffffaa'));
      const delta=p>=0?position-s.players[p].x:0;
      const cue=p<0?'':perfect&&!pass?'¡Remata!':can?(pass?'¡Globo!':'¡Ahora!'):
        !receives25(s,p)?(p===s.fly.pass?'Recibe #'+(receiver+1):side(p)):
        s.queued?.p===p&&s.queued.until>=t?'Preparado':
        s.players[p].error>t&&!ready?'Muy pronto':
        Math.abs(delta)>50?(delta<0?'Corre ←':'Corre →'):pass?'2º toque':'Espera verde';
      const action=pass?'Globo':perfect?'Remate':'Golpe';
      return ['#eb927d',art,teams(g)+(cue?' · '+cue:''),'Corre a ▼ y golpea en verde. '+(s.n>2?'Pasa para activar el globo.':'Remata justo antes de caer.'),
        btn('move',-1,'←',false,true)+btn('move',1,'→',false,true)+(s.n>2?btn('volley',0,pass?'Globo ↑':'Pase',can):'')+
        btn('volley',1,action+' ↖',can)+btn('volley',2,action+' ↗',can)];
    }
  };

  const banquet=sportsFade('custard',['#d67828','#ffbe38','#fff398','#ffda50','#e68b26'],true)+
    sportsFade('syrup27',['#ff983e','#bb3d18','#72202a'])+
    sportsFade('window27',['#49356e','#eb7092','#ffd17a'])+sportsFade('wall27',['#401d40','#9e3758'])+
    sportsFade('brass27',['#923f26','#fff8ac','#eba43a','#883a28','#ffd26a'])+
    sportsFade('linen27',['#fff4cb','#f5ae9c','#be5064'])+
    rect(0,0,800,360,'url(#wall27)',0)+
    '<defs><radialGradient id="glow27"><stop stop-color="#ffe17a" stop-opacity=".85"/><stop offset="1" stop-color="#ff9733" stop-opacity="0"/></radialGradient>'+
    '<pattern id="arches27" width="216" height="280" patternUnits="userSpaceOnUse">'+
    path('M39 245V125a69 69 0 0 1 138 0V245Z','#e7a25b',6,'url(#window27)')+
    dot(130,113,36,'url(#glow27)')+dot(130,113,19,'#fff4bd')+
    path('M42 195L59 177L73 186V153L82 137L91 153V185L134 161L157 181V147L166 134L174 147V245H42Z','none',0,'#603664')+
    path('M42 143H174M108 60V245M43 198H175M108 143L61 78M108 143L155 78','#602446',5)+
    path('M73 122L99 89M65 132L81 112M120 189L146 155','#ffffff3d',5)+
    map(2,i=>group(i?'translate(216 0) scale(-1 1)':'translate(0 0)',
      path('M0 0H107Q90 116 21 146Q44 193 36 260H0Z','#5a163f',3,'#9b2548')+
      path('M14 140Q54 111 57 42M18 146Q29 183 22 230M34 128Q66 104 80 46','#cd4459',7)+
      path('M22 146Q94 116 108 28M0 141L26 147L31 161','#f3ad59',3)+dot(32,165,5,sun)))+
    '</pattern><pattern id="lace27" width="80" height="115" patternUnits="userSpaceOnUse" y="245">'+
    rect(0,0,80,115,'url(#linen27)',0)+path('M0 0L40 40L80 0M0 80L40 40L80 80L40 120Z','#bd5b6244',4)+
    dot(40,40,6,'#fffae1')+path('M0 0Q40 53 80 0','#fffadb',10)+
    '</pattern></defs>';
  const cherry27=path('M0 -7Q-2 -26 21 -30','#593542',4)+
    path('M11 -27Q-7 -45 -22 -35Q-11 -18 11 -27Z','#21534c',2,'#56b985')+
    path('M0 -12C-25 -22 -19 17 0 15C18 18 26 -20 0 -12Z','#841639',3,'#ed2750')+
    dot(-7,-5,4,'#ffdcbe')+path('M5 10Q12 8 13 0','#b71135',4);
  const pastry27=path('M-144 210L-110 112Q0 90 110 112L144 210Q137 226 110 220Q92 231 63 222Q38 232 0 225Q-35 232 -63 222Q-92 231 -110 220Q-137 226 -144 210Z','#993c23',4,'url(#custard)')+
    map(2,i=>group('scale('+(i?-1:1)+' 1)',path('M85 130L111 220Q92 225 78 219Z','none',0,'#af421c42')+
      path('M97 146L115 205M78 144L80 159','#fffad590',7)))+
    path('M-111 109Q-91 91 0 93T111 109L118 137Q103 129 94 135C87 159 84 164 76 138Q46 144 25 139Q14 140 13 151Q9 161 3 142Q-44 133 -67 140C-81 144 -69 174 -84 165L-90 139L-118 136Z','#9b3621',2,'url(#syrup27)')+
    path('M-102 111Q-53 130 102 111M-80 149V156','#ffb055',3)+path('M-91 107L-45 102','#fff6c1',5)+
    path('M-46 105C-62 91 -36 84 -30 84Q-36 75 -14 73Q8 71 1 58Q23 64 26 82Q55 89 44 105Z','#ffcf80',3,'#fffce5')+
    path('M-35 99Q25 95 28 83M-18 83L8 78','#f9d49f',4);
  // En cada salón se incorpora un peligro. El carrito rebota al otro lado.
  const route27=[[0],[1,0],[2,1,0],[3,2,1],[2,3,1,0]];
  const hazards27=['Bache','Ráfaga','Carrito','Hielo'];
  const signal27=s=>{
    const lean=s.tilt+4*s.velocity;
    return s.rescue||(Math.abs(lean)>2.8?Math.sign(lean):0);
  };
  games[27]={
    limit:70,
    start(g,s){
      s.pressed=seq(s.n,()=>-1);
      Object.assign(s,{tilt:0,velocity:0,walk:0,rest:0,shove:1,bump:3.4,incoming:-1,steady:0,party:-2,
        hit:-5,kind:0,next:0,stage:0,turn:0,echo:0,rescue:0,deadline:0,boost:0,fall:0,crashes:0});
    },
    act(g,s,p,a,v){if(a==='lift'&&g.t>=s.rest)s.pressed[p]=g.t+.19},
    tick(g,s){
      const t=g.t;
      if(t<s.rest)return;
      if(t>=s.bump){
        s.hit=t;s.kind=s.next;s.shove=s.incoming;
        s.incoming=rand(4)?-s.shove:s.shove;
        s.bump=t+4.4-.43*s.stage;
        const route=route27[s.stage];
        s.next=route[++s.turn%route.length];
        s.velocity+=s.shove*([1.65,.45,1.5,1.12][s.kind]+.1*s.stage);
        if(s.kind===2)s.echo=t+.85;
      }
      if(s.echo&&t>=s.echo){
        s.echo=0;s.hit=t;s.shove*=-1;s.velocity+=s.shove*2.15;
      }
      const force=sum(s.pressed.map((end,i)=>t<end?(i%2?-1:1)/(i%2?Math.floor(s.n/2):Math.ceil(s.n/2)):0));
      const ice=s.kind===3&&t-s.hit<1.6,wind=s.kind===1&&t-s.hit<1.45;
      // Fricción, peso desplazado y empuje de cada borde a 20 Hz.
      s.velocity=clamp((ice?.92:.84)*s.velocity+force*(s.rescue?.39:.26)+
        (.097+.005*s.stage+(wind?.087:0))*s.shove-.0016*s.tilt,-3,3);
      s.tilt=clamp(s.tilt+s.velocity,-29,29);
      const angle=Math.abs(s.tilt);
      if(!s.rescue&&angle>=21){
        s.rescue=Math.sign(s.tilt);s.deadline=t+1.25;s.until=0;s.boost=0;
      }
      if(s.rescue&&angle<=17){
        s.rescue=0;s.velocity*=.65;s.boost=t+1.35;s.party=t;
        notice(g,'¡Salvada! · Turbo',.65);
      }
      if(s.rescue&&t>=s.deadline){
        s.fall=s.rescue;s.rest=t+1.55;s.crashes++;
        s.walk=Math.max(s.stage*20,s.walk-6);
        notice(g,['¡Flan al suelo!','¡Adiós, cereza!','¡Flan a la plancha!'][(s.crashes-1)%3]+' · '+Math.floor(s.walk)+' m',1.45);
        Object.assign(s,{rescue:0,echo:0,hit:-5,tilt:0,velocity:0,steady:0,bump:s.rest+3,shove:-s.fall});
        s.pressed.fill(-1);return;
      }
      s.steady=angle<5?s.steady+1:0;
      // Para cruzar el borde del mantel hay que nivelar la bandeja.
      const gate=(s.stage+1)*20;
      if(angle<=18)s.walk=Math.min(s.steady>=4?100:gate-.01,s.walk+(t<s.boost?.24:s.steady>=12?.19:.115));
      if(s.walk>=gate&&s.walk<100){
        s.stage++;s.party=t;s.turn=0;
        if(s.bump-t>1.2)s.next=route27[s.stage][0];
        else s.turn=-1;
        notice(g,'¡Mantel seguro! · '+s.stage*20+' m',.75);
      }
      const n=Math.floor(s.walk);
      if(n>s.total)coop(g,n-s.total);
      if(s.walk>=100){g.done=true;s.party=t;notice(g,'¡Postre servido!')}
    },
    bot(g,s,p){if((p%2?1:-1)===signal27(s))step(g,p,'lift',0)},
    draw(g,s,p){
      const t=g.t,rest=t<s.rest,age=t-s.hit,elapsed=t-s.rest+1.55;
      const fall=rest?clamp(elapsed/.55,0,1):0,back=rest?clamp((elapsed-1.05)*2,0,1):0;
      const tilt=rest?s.fall*26*(1-fall):s.tilt,danger=!!s.rescue,angle=Math.abs(tilt);
      const need=signal27(s),low=p>=0&&(p%2?1:-1)===need&&!rest,pressed=p>=0&&t<s.pressed[p];
      const rush=s.steady>=12||s.boost>t,warn=!rest&&(s.echo||s.bump-t<=1.2);
      const dir=warn?(s.echo?-s.shove:s.incoming):s.shove;
      const kind=warn?(s.echo?2:s.next):s.kind;
      const wobble=Math.sin(age*15)*Math.exp(-age*3),hop=age<.45?Math.sin(age*Math.PI/.45)*[28,5,21,9][s.kind]:0;
      const dx=tilt*2.25+s.velocity*5+fall*s.fall*170*(1-back);
      const squash=rest?1-.72*fall**3*(1-back)+.14*Math.sin(back*Math.PI):1+.023*Math.sin(t*11)+.16*wobble+.032*s.velocity;
      const lamps=map(4,i=>group('translate('+(76+216*i)+' 0)',
        line(0,0,0,74,'#fec06f',3)+dot(0,94,57,'url(#glow27)')+
        path('M-16 88L0 67L16 88L0 122Z','#f3ab53',3,'#ffec9d')+
        path('M0 74V109M-16 88H16','#fffcda',4)+dot(0,126+2*Math.sin(t*4+i),4,sun)));
      const face=map(2,i=>group('translate('+(i?41:-41)+' 172)',
        rect(i?11:-36,8,25,12,'#ff9461',6)+
        (rest||Math.sin(t*2.7)>.995?path('M-8 -5L6 0L-8 5',ink,5):
          dot(0,0,11,ink)+dot(-3,-4,4,snow)+dot(4,4,2,'#ffb989'))))+
        (rest||angle>14?dot(0,193,10,ink)+path('M-5 198H5','#ff766e',4):
          path('M-15 186Q0 '+(rush?216:206)+' 15 186Z',ink,4,rush?'#ee5961':ink));
      const tray=group('rotate('+tilt+' 400 235)',
        map(2,i=>group('translate('+(i?659:141)+' 231) scale('+(i?-1:1)+' 1)',
          path('M10 8C-63 7 -43 -47 -20 -21Q-9 -7 0 -12','#783335',12)+
          path('M10 8C-63 7 -43 -47 -20 -21Q-9 -7 0 -12','#ffce68',7)+
          (rest?'':path('M-23 23L0 1L23 23M-23 43L0 21L23 43',((i?1:-1)===need)?(danger?'#ff604d':mint):'#ffffff66',7))))+
        rect(130,226,540,23,'url(#brass27)',10)+rect(146,215,508,17,'#fffbef',10)+
        rect(221,215,358,8,'#9b3a23',6)+
        group('translate('+(400+dx)+' '+(219-hop+fall*fall*85*(1-back))+') rotate('+(fall*6*s.fall*(1-back))+') skewX('+(-tilt*.46+12*wobble*s.shove)+') scale('+(Math.min(1.46,1/Math.sqrt(squash)))+' '+squash+') translate(0 -219)',
          pastry27+face+(rest?'':group('translate(30 '+(74-hop*.7)+') rotate('+(tilt*1.4+wobble*45)+')',cherry27))));
      const obstacle=kind===0?path('M-28 12H-19Q0 -32 19 12H28',sun,6)+path('M0 -19V-28M-18 -14L-25 -22M18 -14L25 -22',snow,4):
        kind===1?path('M-28 -7H9a9 9 0 1 0 -9 -9M-21 4H21a8 8 0 1 1 -8 8M-26 15H-8',mint,5):
        kind===2?path('M-29 -19H-21L-15 10H23M-17 1H22',sun,5)+dot(-11,18,6,snow)+dot(19,18,6,snow)+
          path('M-11 -4A15 15 0 0 1 19 -4Z',snow,2,'#b6d4e4')+dot(4,-22,4,sun):
        map(6,i=>group('rotate('+(i*60)+')',path('M0 0V-26M-7 -20L0 -13L7 -20','#94efff',4)));
      const alert=warn||age<([.55,1.45,.6,1.6][kind]);
      const onSide=dir>0?692:108;
      const label=s.echo?'Rebote':hazards27[kind];
      const effect=alert&&!danger?group('translate('+onSide+' 106)',
        dot(0,-18,34,'#541938', 'stroke="#ffca70" stroke-width="3"')+
        group('translate(0 '+(-18+3*Math.sin(t*11))+')',obstacle)+
        chip(0,30,label+' ↓',143,warn?'#862342':'#421431',snow,21)+
        (warn?rect(-59,43,118*clamp((s.echo||s.bump)-t,0,1.2)/1.2,5,sun,2):'')):'';
      const splat=rest?group('translate('+(400+s.fall*170*(1-back))+' 294)',
        map(10,i=>dot((i%2?1:-1)*(30+i*10)*fall,-(92+i*12)*Math.sin(fall*Math.PI)+i*2,(1-back)*(4+i%4*2),'#ffb329'))+
        group('translate('+(-s.fall*150*fall*(1-back)+30*back)+' '+(-205-115*Math.sin(fall*Math.PI)+180*fall-195*back)+') rotate('+(fall*360*s.fall)+')',cherry27)+
        (fall===1&&!back?chip(0,-90,'¡CHOF!',135,'#63193a',sun,26):'')):'';
      const balance=clamp(tilt+4*s.velocity,-25,25);
      const art=banquet+group('translate('+(-(s.walk*7%216))+' 0)',rect(0,0,1030,260,'url(#arches27)',0))+lamps+
        rect(0,239,800,121,'url(#lace27)',0)+line(0,241,800,241,'#ffdf89',7)+
        map(14,i=>dot((i*97+4*t)%810,228-(i*33+t*17)%182,i%3+1,'#ffeba597'))+
        rect(65,17,670,20,'#401832',10)+rect(65,21,670*s.walk/100,12,rush?mint:sun,6)+
        map(6,i=>group('translate('+(65+i*134)+' 27)',rect(-23,-16,46,32,s.walk>=20*i?sun:'#612641',15)+txt(0,0,20*i,18,s.walk>=20*i?ink:snow)))+
        (rush?map(10,i=>line(800-(t*450+i*137)%800,135+i*10,842-(t*450+i*137)%800,135+i*10,'#fff9b794',3)):'')+
        tray+splat+effect+
        (rest?'':group('translate(400 276)',
          rect(-91,-11,182,22,'#441630',11)+line(-75,0,75,0,'#dc9069',5)+line(-10,0,10,0,mint,9)+
          dot(3*balance,0,8,danger?'#ff5362':snow,'stroke="#451835" stroke-width="2"'))) +
        (danger?group('translate('+(need>0?665:135)+' 95)',
          chip(0,0,'¡LEVANTA!',168,'#be1f40',snow,23)+rect(-79,25,158,10,'#581332')+
          rect(-79,25,158*clamp((s.deadline-t)/1.25,0,1),10,sun)):'')+
        map(s.n,i=>{
          const k=i%2,count=k?Math.floor(s.n/2):Math.ceil(s.n/2),up=t<s.pressed[i];
          return group('translate('+((k?603:197)+(Math.floor(i/2)-(count-1)/2)*57)+' '+(up?298:319)+')',
            (!rest&&need===(k?1:-1)?rect(-27,-24,54,78,danger?'#ff6050':mint,21):'')+
            rect(-23,-19,46,74,'#5d2444',16)+rect(-21,-7,42,38,C[i],14)+
            (up?path('M-13 -27L0 -39L13 -27',mint,6):'')+badge(0,0,i,p));
        })+
        chip(400,317,(rush?'» ':'')+Math.floor(s.walk)+' m',132,danger?'#bd2938':'#451835',rush?mint:snow,25)+
        (rest||t-s.party<.9?map(22,i=>{
          const f=rest?fall:(t-s.party)/.9;
          return group('translate('+(400+(i-11)*35*f)+' '+(220+125*f*f-(150+i%6*62)*f)+') rotate('+(f*i*42)+')',rect(-5,-9,10,18,rest?'#e59227':C[i%6],4));
        }):'');
      const waiting=!g.done&&s.walk>=(s.stage+1)*20-.02;
      const cue=rest?'Recolocando…':low?'¡Levanta!':pressed?'¡Suelta!':waiting?'Nivelad':warn?label+(dir>0?' →':' ←'):rush?'¡Turbo!':'Espera';
      const headline=rest?'Recolocando…':need?'¡Levantad la '+(need>0?'derecha!':'izquierda!'):waiting?'¡Nivelad para cruzar!':rush?'¡Turbo!':'Meta · 100 m';
      return ['#f9dfc8',art,p<0?headline:(p%2?'Derecha':'Izquierda')+' · '+cue,
        'Levanta el lado que baja y suelta al nivelar. Centrad el flan para acelerar. Nivelad cada 20 m para guardar.',
        btn('lift',0,(low?'↑ ':pressed?'↓ ':'')+(pressed&&!low?'Soltar':'Levantar')+(p%2?' derecha':' izquierda'),low,true)];
    }
  };

  const W=22,H=10,at=(x,y)=>(x+W)%W+(y+H)%H*W;
  const ahead=(q,d)=>at(q.x+dirs[d][0],q.y+dirs[d][1]);
  // Tres plazas en espejo. Ambas salidas tienen dos pasos libres.
  const plazas=[[[6,1],[9,4],[5,7]],[[9,2],[5,5],[8,8]],[[5,2],[8,5],[6,7]]];
  // Pista nocturna de esmalte y neón. El dibujo de cada equipo también distingue la tinta.
  const paint29=['#ff624f','#33bdff'];
  const plazaFloor=sportsFade('tiles29',['#2d365d','#283153','#171b3e'])+
    sportsFade('red29',['#ff9870','#ff504e','#d53554'])+sportsFade('blue29',['#74eeff','#34bdff','#3571ec'])+
    '<defs><pattern id="slate29" width="64" height="64" x="48" y="20" patternUnits="userSpaceOnUse">'+
    path('M0 0H32V32H0ZM32 32H64V64H32Z','none',0,'#939efe11')+
    path('M3 9V3H21M35 41V35H59M35 8V3H51M3 40V35H19','#d3deff34',2)+
    path('M0 0H64V64H0ZM0 32H64M32 0V64','#121b36',2)+
    '</pattern><radialGradient id="lamp29"><stop stop-color="#65ffef" stop-opacity=".5"/><stop offset="1" stop-color="#65ffef" stop-opacity="0"/></radialGradient></defs>'+
    rect(0,0,800,360,'#161334',0)+
    map(2,i=>group('translate('+(i?777:23)+' 0)',
      rect(-14,0,28,360,'#332354',0)+
      map(5,j=>group('translate(0 '+(37+71*j)+')',
        dot(0,0,24,'#17152f')+dot(0,0,20,'#125068')+
        map(7,l=>group('rotate('+(l*51+27*j)+')',
          path('M0 2Q-13 -6 -3 -20Q9 -12 0 2Z','#143355',1,l%2?'#24b19c':'#30858d')+
          path('M0 -3L-2 -15','#8deec2',1)))+
        dot(0,0,5,'#ffb94e')+dot(0,-2,3,'#ffedde')+dot(0,34,24,'url(#lamp29)')+
        rect(-10,30,20,7,'#96fff3',4)))))+
    rect(40,12,720,336,'#080e27',11)+rect(44,16,712,328,'url(#tiles29)',6,'stroke="#8b78ff" stroke-width="2"')+
    group('translate(400 180)',dot(0,0,131,'none','stroke="#8572ea33" stroke-width="7"')+
      dot(0,0,101,'none','stroke="#8572ea33" stroke-width="2"')+
      map(12,i=>group('rotate('+30*i+')',path('M-16 -46L0 -119L16 -46L0 -15Z','none',0,'#907cfe24'))))+
    rect(48,20,704,320,'url(#slate29)',0);
  const oil29=path('M-14 -4Q-9 -18 2 -12Q17 -14 12 0Q18 14 2 12Q-15 17 -14 -4Z','#ce98ff',2,'#090623')+
    path('M-8 -3Q-7 -8 -2 -7M5 8L8 5','#7043af',2)+path('M-4 -4L4 4M4 -4L-4 4','#ffcbfb',3);
  const roller29=dot(0,0,14,'#291243','stroke="#ffe577" stroke-width="2"')+
    path('M-9 -2H9V2H0V8','#fff3bf',2)+rect(-10,-8,17,8,sun,2)+rect(-3,4,6,9,'#ff8b38',2);
  games[29]={
    limit:90,
    start(g,s){
      s.tiles=seq(W*H,()=>-1);
      for(const [x,y] of plazas[rand(plazas.length)])s.tiles[at(x,y)]=s.tiles[at(W-1-x,y)]=-2;
      s.skaters=seq(s.n,i=>({x:i%2?19:2,y:1+Math.floor(i/2)*2,d:i%2?2:0,ink:18,queued:0,wide:0,fx:-2,event:''}));
      s.next=1.5;s.rolls=[];s.spawn=5;s.last=-1;
    },
    act(g,s,p,a,v){if(a==='turn'&&Math.abs(v)===1)s.skaters[p].queued=v},
    tick(g,s){
      if(g.t<s.next)return;
      s.last=g.t;s.next=g.t+(g.t>=70?.24:.29);
      if(g.t>=s.spawn){
        const y=rand(8)+1,x=rand(3)+7;
        s.rolls=[at(x,y),at(W-1-x,y)].filter(c=>s.tiles[c]!==-2);
        if(!s.rolls.length)s.rolls=[at(10,y),at(11,y)];
        s.spawn=g.t+12;
      }
      // Resolver cruces sobre la misma instantánea, sin ventaja por orden de asiento.
      const origins=s.skaters.map(m=>at(m.x,m.y));
      const cells=s.skaters.map(m=>{
        m.d=(m.d+m.queued+4)%4;m.queued=0;
        return ahead(m,m.d);
      });
      const paint=[new Set(),new Set()];
      s.skaters.forEach((m,i)=>{
        const k=i%2,cell=cells[i],tile=s.tiles[cell];
        m.x=cell%W;m.y=Math.floor(cell/W);
        const flash=event=>{m.event=event;m.fx=g.t};
        if(tile===-2){m.ink=0;m.wide=0;flash('¡Charco!');return}
        const meet=cells.some((c,j)=>i!==j&&j%2===k&&(c===cell||c===origins[i]&&origins[j]===cell));
        if(s.rolls.includes(cell)){m.ink=18;m.wide=6;flash('¡Rodillo!')}
        else if(meet||tile===k){
          if(m.ink<10)flash('¡Recarga!');
          m.ink=18;
        }
        if(!m.ink){m.ink=6;flash('+6 gotas');return}
        paint[k].add(cell);
        if(m.wide){
          for(const d of [1,3])paint[k].add(ahead(m,(m.d+d)%4));
          m.wide--;
        }else if(tile!==k){
          m.ink--;
          if(tile===1-k&&g.t-m.fx>.45)flash('Robo');
        }
      });
      s.rolls=s.rolls.filter(c=>!cells.includes(c));
      for(let k=0;k<2;k++)for(const c of paint[k]){
        if(s.tiles[c]!==-2)s.tiles[c]=paint[1-k].has(c)?-1:k;
      }
      for(let k=0;k<2;k++){
        const n=s.tiles.filter(v=>v===k).length;
        for(let i=k;i<s.n;i+=2)g.scores[i]=n;
      }
    },
    bot(g,s,p){
      const m=s.skaters[p];
      const choices=[0,1,-1].map(turn=>{
        const cell=ahead(m,(m.d+turn+4)%4),v=s.tiles[cell];
        const roller=s.rolls.some(c=>Math.abs(c%W-cell%W)+Math.abs(Math.floor(c/W)-Math.floor(cell/W))<=1);
        return {turn,cost:v===-2?-10:s.rolls.includes(cell)?10:(roller?3:0)+(v===p%2?(m.ink<4?3:0):v===-1?1:2)+Math.random()*.55};
      });
      const best=choices.sort((a,b)=>b.cost-a.cost)[0];if(best.turn)step(g,p,'turn',best.turn);
    },
    draw(g,s,p){
      const t=g.t,age=t-s.last,me=s.skaters[p];
      let art=plazaFloor+map(2,k=>map(11,i=>group('translate('+(80+i*64)+' '+(k?350:9)+')',
        path('M-8 -4L0 0L8 -4M-8 2L0 6L8 2',(Math.floor(t*5)+i)%5?'#7662c4':'#7bfff2',2))));
      for(const k of [0,1]){
        let d='',marks='',shine='';
        s.tiles.forEach((v,i)=>{
          if(v!==k)return;
          const x=49+i%W*32,y=21+Math.floor(i/W)*32;
          d+='M'+(x+6)+' '+y+'h18q6 0 6 6v18q0 6 -6 6h-18q-6 0 -6 -6v-18q0 -6 6 -6z';
          shine+='M'+(x+4)+' '+(y+8)+'q0 -4 5 -4h7';
          marks+='M'+(x+10)+' '+(y+15)+(k?'l5 -5 5 5 -5 5Z':'h10');
        });
        if(d)art+=path(d,'none',0,k?'url(#blue29)':'url(#red29)')+path(shine,'#ffffff85',2)+path(marks,'#11133e49',3);
      }
      const place=(i,body)=>group('translate('+(64+i%W*32)+' '+(36+Math.floor(i/W)*32)+')',body);
      s.tiles.forEach((v,i)=>{if(v===-2)art+=place(i,oil29)});
      for(const i of s.rolls)art+=place(i,dot(0,0,16+2*Math.sin(t*7),'none','stroke="#ffda59" stroke-width="2"')+
        group('rotate('+12*Math.sin(t*6)+')',roller29));
      const skater=(m,i)=>{
        // Amortiguar el paso sin retrasar la flecha que confirma el giro.
        const wrap=(m.d===0&&m.x===0)||(m.d===2&&m.x===W-1)||(m.d===1&&m.y===0)||(m.d===3&&m.y===H-1);
        const lag=wrap?0:18*Math.max(0,1-age/.2);
        const x=64+m.x*32-lag*dirs[m.d][0],y=36+m.y*32-lag*dirs[m.d][1],c=paint29[i%2],mine=i===p;
        const next=ahead(m,(m.d+m.queued+4)%4),bad=s.tiles[next]===-2;
        const aim=mine?place(next,rect(-14,-14,28,28,'none',6,
          'stroke="'+(bad?'#ffcf31':snow)+'" stroke-width="3" stroke-dasharray="6 4"')):'';
        const burst=t-m.fx,oil=m.event==='¡Charco!',glint=m.wide?sun:oil?'#ec9aff':mint;
        const fx=burst<.38?map(7,j=>group('rotate('+(j*51+burst*45)+')',dot(0,17+burst*45,4-9*burst,glint))):'';
        const trail=age<.25?map(4,j=>dot(-17-j*4,(j%2?1:-1)*(6+age*18),3-age*8,m.wide?sun:c)):'';
        const wheel=map(2,j=>group('translate(0 '+(j?12:-12)+')',
          rect(-12,-4,19,8,ink,3)+rect(-10,-2,7,4,m.wide?sun:c,2)+rect(1,-2,5,4,snow,2)));
        return aim+group('translate('+x+' '+y+')',fx+
          group('rotate('+90*m.d+')',trail+wheel+
            path('M9 -12L27 0L9 12L14 0Z',ink,3,mine?snow:m.wide?sun:c))+
          (mine?dot(0,0,18+Math.sin(t*9),'none','stroke="white" stroke-width="2"'):'')+
          dot(0,0,15,ink)+dot(0,0,12,c)+path('M-9 -6Q-3 -14 6 -9','#ffffffae',3)+
          txt(0,1,i+1,17,ink)+(m.ink<5?dot(-12,-11,5,sun,'stroke="#11102b" stroke-width="2"'):''));
      };
      if(t<1.5){
        // Vista relativa al patín, también al cruzar el borde.
        const preview=(m,i)=>{
          const d=(m.d+m.queued+4)%4,a=ahead(m,d);
          const next=ahead({x:a%W,y:Math.floor(a/W)},d);
          return [a,next].map((cell,j)=>place(cell,group('rotate('+90*d+')',
            path('M-6 -7L2 0L-6 7',s.tiles[cell]===-2?sun:j?paint29[i%2]:snow,4)))).join('');
        };
        art+=me?preview(me,p):s.skaters.map(preview).join('');
      }
      art+=s.skaters.map((m,i)=>i===p?'':skater(m,i)).join('')+(me?skater(me,p):'');
      const status=me?(!me.ink&&me.event!=='¡Charco!'?'Sin tinta':me.wide?'Rodillo ×'+me.wide:t-me.fx<.6&&me.event!=='Robo'?me.event:me.ink+' gotas'):'';
      return ['#161334',art,teams(g)+(me?' · '+side(p)+' · '+status:''),
        'Gira según tu flecha. Recarga en tu color y evita las ✕. El rodillo dorado pinta tres filas. Los bordes se conectan.',
        btn('turn',-1,'↶ '+(me?arrows[(me.d+3)%4]+' ':'')+'Izq.',me&&me.queued===-1)+btn('turn',1,'Dcha. '+(me?arrows[(me.d+1)%4]+' ':'')+'↷',me&&me.queued===1)];
    }
  };
  globalThis.accion={init,act,tick,view,bot,publicState};
})();

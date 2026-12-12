(() => {
  const style = document.createElement('style');
  style.textContent = `
    html:has(dialog.ms-game[open]) {overflow:hidden}
    dialog.ms-game {
      --lime:#ccfc67;
      box-sizing:border-box; width:min(980px,95vw); max-width:none; max-height:93vh; max-height:93dvh;
      margin:auto; padding:0; color:#fafbfd; background:#101319; border:1px solid #ffffff20;
      box-shadow:0 40px 130px #000b; border-radius:24px; overflow:auto; overscroll-behavior:contain;
      color-scheme:dark; text-align:left; scrollbar-color:#565a60 #101319;
    }
    .ms-game::backdrop {background:#020407cf;backdrop-filter:blur(9px)}
    .ms-game * {box-sizing:border-box}
    .ms-game .mg-layout {display:grid; grid-template-columns:51fr 49fr;align-items:center}
    .ms-game button {
      appearance:none; padding:0; border:0; cursor:pointer; font:inherit; font-size:14px; font-weight:650;
      display:inline-flex; align-items:center; justify-content:center; gap:7px; color:#fff;
      border-radius:99px;background:#ffffff14; height:44px; min-width:44px; line-height:1;
    }
    .ms-game button:hover {background:#ffffff30}
    .ms-game button:focus-visible {outline:3px solid var(--lime);outline-offset:2px}
    .ms-game button svg,.ms-game .mg-spec svg {display:block;width:19px;height:19px;flex-shrink:0}
    .ms-game .mg-close {position:absolute;z-index:3;top:14px;right:14px;background:#06080cde}
    .ms-game .mg-close:hover {background:#343941}
    .ms-game .mg-media {overflow:hidden;min-width:0;background:#0b0d12;align-self:stretch;display:flex;flex-direction:column;justify-content:center}
    .ms-game .mg-art {position:relative;width:100%;aspect-ratio:3/2;touch-action:pan-y pinch-zoom}
    .ms-game .mg-scene {position:absolute;inset:0;background-repeat:no-repeat;opacity:0;transition:opacity .42s ease}
    .ms-game .mg-scene.mg-active {opacity:1}
    .ms-game .mg-controls {display:flex;align-items:center;gap:6px;padding:12px clamp(10px,2vw,24px)}
    .ms-game .mg-label {font-size:13px;font-weight:600;white-space:nowrap;min-width:65px}
    .ms-game .mg-nav {display:flex;flex:1;gap:5px;margin:0 8px 0 0}
    .ms-game button.mg-tab {flex:1;min-width:0;background:none}
    .ms-game .mg-tab::before {content:'';display:block;width:100%;height:4px;border-radius:4px;background:#434852}
    .ms-game .mg-tab:hover::before {background:#89909b}
    .ms-game .mg-tab[aria-current="true"]::before {background:var(--lime)}
    .ms-game .mg-copy {padding:52px clamp(22px,3vw,40px) 36px;min-width:0}
    .ms-game .mg-copy p.mg-fit {color:#ccfc67;font-size:14px;font-weight:650;margin-bottom:0}
    .ms-game .mg-kicker {color:var(--lime);font-size:12px;font-weight:800;letter-spacing:1.55px;text-transform:uppercase}
    .ms-game h2 {padding:0;margin:12px 0 18px;font-size:clamp(28px,3.2vw,46px);line-height:1.01;letter-spacing:-.045em;text-wrap:balance;color:white}
    .ms-game .mg-spec {display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;font-weight:650;color:#fff}
    .ms-game .mg-spec span {display:flex;align-items:center;gap:6px}
    .ms-game .mg-spec svg {color:#b0b8c5}
    .ms-game p {margin:16px 0 0;padding:0;color:#d4d7df;line-height:1.5;font-size:16px}
    .ms-game .mg-phone {margin:18px 0 0;border-top:1px solid #ffffff1f;padding-top:16px;font-size:14px;color:#b8bfca}
    .ms-game .mg-phone b {color:#f9f9ff}
    .ms-game .mg-actions {display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
    .ms-game .mg-actions button {padding:0 17px;height:45px}
    .ms-game button.mg-start {background:var(--lime);color:#101508}
    .ms-game button.mg-start:hover {background:#e4ffac}
    .ms-game .mg-save[aria-pressed=true] {color:var(--lime)}
    @media(max-width:850px) {
      dialog.ms-game {width:min(500px,95vw);border-radius:18px}
      .ms-game .mg-layout {display:block}
      .ms-game .mg-copy {padding:18px 21px 26px}
      .ms-game .mg-controls {padding:8px 12px}
      .ms-game .mg-close {top:9px;right:9px}
      .ms-game .mg-actions {position:sticky;bottom:0;background:#101319;border-top:1px solid #ffffff24;padding:10px 12px max(10px,env(safe-area-inset-bottom));margin:16px -21px -26px;gap:6px;flex-wrap:nowrap}
      .ms-game .mg-actions button {padding:0 8px;flex:auto}
      .ms-game .mg-actions .mg-save {font-size:0;gap:0;flex:0 0 45px}
      .ms-game .mg-close{position:sticky;float:right;margin:9px 9px -53px 0}
      .ms-game .mg-media{width:100%}
    }
    @media(prefers-reduced-motion:reduce) {.ms-game .mg-scene {transition:none}}
  `;
  style.textContent += `
    .ms-game .mg-label {display:none}
    .ms-game .mg-tab::before {display:none}
    .ms-game .mg-tab {font-size:13px;border-radius:10px;height:36px;color:#b9c3d4}
    .ms-game .mg-tab[aria-current="true"] {background:#ccfc6719;color:var(--lime)}
    .ms-game .mg-controls {padding:10px;gap:3px}
    .ms-game .mg-nav {gap:0;margin:0}
    .ms-game .mg-art[role="button"] {cursor:zoom-in}
    .ms-game.mg-portrait .mg-art {aspect-ratio:auto;height:min(54dvh,520px)}
    .ms-game .mg-art[role="button"]::after {content:"↗ Ampliar";position:absolute;bottom:10px;right:10px;color:white;background:#06080cde;padding:7px 10px;border-radius:16px;font-size:12px}
    .mg-full {padding:0;border:0;background:#080e18;max-height:96dvh;max-width:98vw;border-radius:14px;cursor:zoom-out}
    .mg-full::backdrop {background:#000e}
    .mg-full img {display:block;max-width:98vw;max-height:96dvh;object-fit:contain}
    .mg-full button {position:absolute;right:6px;top:6px;background:#111b;color:white;border-radius:50%;width:40px;height:40px;font-size:25px}
    @media(max-width:400px){.ms-game .mg-tab{font-size:12px}.ms-game .mg-controls>button{min-width:36px}}
  `;
  document.head.append(style);

  const paths = {
    close:'M6 6l12 12M18 6L6 18', prev:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7',
    pause:'M8 5v14M16 5v14', play:'M6 4l13 8-13 8Z', add:'M12 5v14M5 12h14',
    check:'M4 13l5 5L20 6', time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
    players:'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M1 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 15q5 1 5 6',
    book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
  const labels = ['Portada', 'Tele', 'Móvil'];
  window.openGame = function openGame(i, initialView=0) {
    if (document.querySelector('.ms-game[open]') || !games[i]) return;
    const [k, name, group, time, tv, mobile, mode] = games[i];
    const dialog = document.createElement('dialog');
    dialog.className = initialView===2?'ms-game mg-portrait':'ms-game';
    dialog.setAttribute('aria-labelledby','mg-title');
    dialog.innerHTML = `
      <button autofocus class="mg-close" aria-label="Cerrar ficha">${icon('close')}</button>
      <div class="mg-layout">
        <div class="mg-media" role="region" aria-label="Portada y capturas reales">
          <div class="mg-art" role="img"></div>
          <div class="mg-controls">
            <span class="mg-label"></span>
            <div class="mg-nav"></div>
            <button class="mg-prev" aria-label="Imagen anterior">${icon('prev')}</button>
            <button class="mg-pause"></button>
            <button class="mg-next" aria-label="Imagen siguiente">${icon('next')}</button>
          </div>
        </div>
        <div class="mg-copy">
          <div class="mg-kicker">${categories[k]} · Capturas con bots</div>
          <h2 id="mg-title">${name}</h2>
          <div class="mg-spec">
            <span>${icon('players')}${group} jugadores</span>
            <span>${icon('time')}${time}</span>
          </div>
          ${players.value?'<p class="mg-fit">✓ Para '+players.value+' jugadores · '+groupCue(i)+'</p>':''}
          <p>${tv}</p>
          <p class="mg-phone"><b>Mando · ${mode}</b><br>${k===0 && i!==0 ? 'Puja desde el móvil. ' : ''}${mobile}</p>
          <div class="mg-actions">
            <button class="mg-start">▶ Jugar</button><button class="mg-rules">${icon('book')} Ver reglas</button>
            <button class="mg-save"></button>
          </div>
        </div>
      </div>`;
    const el = key => dialog.querySelector('.mg-' + key);
    const art = el('art'), save = el('save'), pause = el('pause');
    let index = 0, timer, autoplay = !initialView && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slides = labels.map((label,j) => {
      const frame = document.createElement('div'), tab = document.createElement('button');
      frame.className = 'mg-scene';
      paint(frame,i,j);
      art.append(frame);
      tab.className = 'mg-tab';tab.textContent=label;
      tab.setAttribute('aria-label',label);
      tab.onclick = () => select(j, true);
      el('nav').append(tab);
      return {frame,tab};
    });
    function select(n, manual=false) {
      index = (n+slides.length)%slides.length;
      slides.forEach(({frame,tab},j) => {
        frame.classList.toggle('mg-active',j===index);
        tab.setAttribute('aria-current',String(j===index));
      });
      art.setAttribute('role',index?'button':'img');
      art.tabIndex=index?0:-1;
      art.setAttribute('aria-label',(index?'Ampliar ':'')+name+' · '+labels[index]);
      el('label').textContent = labels[index];
      if (manual) setAutoplay(false);
    }
    function setAutoplay(on) {
      clearInterval(timer);
      autoplay = on;
      pause.setAttribute('aria-label',on?'Pausar avance automático':'Activar avance automático');
      pause.innerHTML = icon(on?'pause':'play');
      if (on) timer = setInterval(() => {
        if (!document.hidden && dialog.open && !art.matches(':hover,:focus')) select(index+1);
      },4000);
    }
    function updateSaved() {
      const active = saved.has(i);
      save.setAttribute('aria-pressed',String(active));
      save.innerHTML = icon(active?'check':'add')+' Mi lista';
      save.setAttribute('aria-label','Mi lista');
      save.title = active ? 'Quitar de mi lista' : 'Añadir a mi lista';
    }
    save.onclick = () => { toggleFavorite(i); updateSaved(); };
    el('close').onclick = () => dialog.close();
    el('start').onclick = () => launchGame(i);
    el('rules').onclick = () => {dialog.close(); openNotes(k,i);};
    el('prev').onclick = () => select(index-1,true);
    el('next').onclick = () => select(index+1,true);
    pause.onclick = () => setAutoplay(!autoplay);
    function enlarge(){
      if(!index)return;
      setAutoplay(false);
      const full=document.createElement('dialog');
      full.className='mg-full';
      full.innerHTML='<img><button aria-label="Cerrar ampliación">×</button>';
      full.firstChild.src=capture(i,index);
      full.firstChild.alt=name+' · '+labels[index];
      full.onclick=()=>full.close();
      full.onclose=()=>full.remove();
      document.body.append(full);
      full.showModal();
    }
    art.onclick=enlarge;
    art.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();enlarge()}};
    let touch;
    art.ontouchstart = e => { touch = e.touches[0]; };
    art.ontouchend = e => {
      if (!touch || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) select(index+(dx<0?1:-1),true);
      touch = null;
    };
    dialog.onkeydown = e => {
      e.stopPropagation();
      if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        select(index+(e.key==='ArrowRight'?1:-1),true);
      }
    };
    dialog.onclick = e => { if (e.target===dialog) dialog.close(); };
    dialog.onclose = () => { clearInterval(timer); dialog.remove(); };
    select(initialView);
    updateSaved();
    document.body.append(dialog);
    dialog.showModal();
    setAutoplay(autoplay);
  };
})();

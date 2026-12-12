function renderRows(root, games, ids, createCard, grouped, selectedCategory) {
  if (!document.getElementById('sofa-shelves')) {
    const css = document.createElement('style');
    css.id = 'sofa-shelves';
    css.textContent = `
      .shelf,.shelf-grid{--gutter:var(--edge,4vw);--gap:clamp(12px,1.15vw,24px);width:100%;min-width:0;box-sizing:border-box;color:#fff}
      .shelf{margin:0 0 clamp(16px,2.2vw,40px);display:block;text-align:left}
      .shelf .shelf-head{display:flex;align-items:center;gap:12px;padding:0 var(--gutter);margin:0 0 12px}
      .shelf .shelf-title{color:#fafbff;letter-spacing:-.04em;font-family:inherit;font-weight:750;font-size:clamp(20px,1.7vw,32px);line-height:1.12;margin:0;padding:0}
      .shelf .shelf-count{font-size:13px;font-variant-numeric:tabular-nums;color:#a5adbb;font-weight:600}
      .shelf .shelf-nav{margin-left:auto;display:flex;gap:8px;align-items:center}
      .shelf .shelf-nav[hidden]{display:none}
      .shelf .shelf-nav button{padding:0;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;border:1px solid #ffffff32;background:#ffffff0b;border-radius:50%;color:#fff;transition:background .16s,color .16s}
      .shelf .shelf-nav button:is(:hover,:focus-visible):not(:disabled){background:#ccfc67;color:#0b0d12}
      .shelf .shelf-nav button:disabled{opacity:.34;cursor:default}
      .shelf .shelf-rail{display:flex;align-items:stretch;gap:var(--gap);margin:0;padding:4px var(--gutter) 12px;scroll-padding-inline:var(--gutter);box-sizing:border-box;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;--tile:clamp(230px,21.5vw,420px)}
      .shelf .shelf-rail::-webkit-scrollbar{display:none}
      .shelf .shelf-rail>*{flex:0 0 var(--tile);min-width:0;scroll-snap-align:start}
      .shelf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:26px var(--gap);padding:4px var(--gutter) 24px}
      .shelf-grid>*{min-width:0}
      @media(max-width:750px){
        .shelf .shelf-rail{--tile:clamp(185px,57vw,235px)}
        .shelf .shelf-head{gap:8px;margin-bottom:8px}
        .shelf .shelf-nav{gap:5px}
        .shelf .shelf-nav button{width:44px;height:44px}
        .shelf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      }
      @media(max-width:420px){.shelf .shelf-count{display:none}.shelf .shelf-title{font-size:18px}}
      @media(prefers-reduced-motion:reduce){.shelf .shelf-nav button{transition:none}}
    `;
    document.head.append(css);
  }

  root.replaceChildren();
  const remaining = new Set(ids);
  if (!remaining.size) return;
  function nightShelf(id){
    const pack=sesiones.packs[id]
    if(!pack.ids.every(i=>remaining.has(i)))return false
    const section=document.createElement('section')
    section.className='night-shelf night-'+id
    section.setAttribute('aria-label',pack.name)
    const panel=document.createElement('div')
    panel.className='night-panel'
    panel.innerHTML=`<small>${id===65?'Especial manga':id===53?'Juegos para beber':'Apuestas con fichas'} · ${pack.min}–12</small><h2>${pack.name}</h2><p>${pack.info}</p><button>▶ Jugar los tres</button>`
    panel.querySelector('button').onclick=()=>location.href=roomBase+'/sala?id='+pack.ids[0]+'&party='+id
    section.append(panel)
    for(const i of pack.ids){section.append(createCard(i));remaining.delete(i)}
    root.append(section)
    return true
  }
  if (!grouped) {
    if(selectedCategory>=5){
      for(const id of sesiones.packIds)if(games[sesiones.packs[id].ids[0]][0]===selectedCategory)nightShelf(id)
      if(!remaining.size)return
    }
    if(selectedCategory===0&&remaining.has(56)){
      const lead=document.createElement('section')
      lead.className='oro-promo';lead.style.setProperty('--gold-art','url('+portadas[56]+')')
      lead.innerHTML='<div><small>SUBASTA GRUPAL · 2–12</small><h2>La isla de oro</h2><p>Un presupuesto por isla. Doce lotes y un martillo. Jugad por libre o repartíos en hasta cuatro equipos.</p><button>▶ Crear sala</button></div>'
      lead.querySelector('button').onclick=()=>launchGame(56)
      root.append(lead)
    }
    const grid = document.createElement('div');
    grid.className = 'shelf-grid';
    for (const i of [...remaining].sort((a,b)=>(b===56)-(a===56))) grid.append(createCard(i));
    root.append(grid);
    return;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function addShelf(title, order, featured = false) {
    const indices = order.filter(i => featured ? remaining.has(i) : remaining.delete(i));
    if (!indices.length) return;
    const shelf = document.createElement('div');
    shelf.className = 'shelf';
    shelf.setAttribute('role','region');
    shelf.setAttribute('aria-label', title);
    shelf.innerHTML = `
      <div class="shelf-head">
        <h2 class="shelf-title">${title}</h2>
        <span class="shelf-count">${indices.length}</span>
        <div class="shelf-nav">
          <button type="button" aria-label="Anterior · ${title}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button type="button" aria-label="Siguiente · ${title}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        </div>
      </div>
      <div class="shelf-rail"></div>`;
    const rail = shelf.querySelector('.shelf-rail');
    const nav = shelf.querySelector('.shelf-nav');
    const [prev,next] = nav.children;
    for (const i of indices) rail.append(createCard(i));
    root.append(shelf);

    function update() {
      const max = rail.scrollWidth - rail.clientWidth;
      nav.hidden = max <= 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max - 2;
    }
    function page(direction) {
      const styles = getComputedStyle(rail);
      const width = rail.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      const step = rail.firstElementChild.offsetWidth + parseFloat(styles.columnGap);
      const count = Math.max(1,Math.floor((width+parseFloat(styles.columnGap))/step));
      rail.scrollBy({left: direction*step*count, behavior: reduced.matches ? 'instant' : 'smooth'});
    }
    prev.onclick = () => page(-1);
    next.onclick = () => page(1);
    rail.addEventListener('scroll',update,{passive:true});
    rail.addEventListener('keydown', event => {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      const cards = [...rail.children];
      const index = cards.findIndex(card => card.contains(event.target));
      if (index < 0) return;
      const to = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 :
        index + (event.key === 'ArrowRight' ? 1 : -1);
      const card = cards[to];
      if (!card) return;
      event.preventDefault();
      const target = card.matches('a,button,[tabindex]') ? card : card.querySelector('a,button,[tabindex]');
      target?.focus({preventScroll:true});
      card.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});
    });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(update);
      observer.observe(rail);
      observer.observe(rail.firstElementChild);
    }
    requestAnimationFrame(update);
  }

  if (remaining.size === games.length) addShelf('Diez imprescindibles', [0,1,31,3,4,16,34,18,27,26], true);
  nightShelf(65)
  sesiones.packIds.filter(id=>id!==65).forEach(nightShelf)
  addShelf('Carreras a toda velocidad', [31,34,32,33,36,35]);
  addShelf('Fiesta en el salón', [49,37,38,40,39,41,42]);
  addShelf('Todos a una', [1,27,23,11,8,14,20]);
  addShelf('Subastas en grupo', [56,0,18,6,21,15,12,9]);
  addShelf('Piques por equipos', [3,29,25,17,5]);
  addShelf('Pistas y puzles', [2,19,7,30,10,24,22]);
  addShelf('¿Cuánto os conocéis?', [4,28,16,26,13]);
  addShelf('Más juegos', [...remaining]);
}

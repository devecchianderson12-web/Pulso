  // ---------- banner/update-banner.js ----------
  // ---------- Update banner at the bottom of the chat list ----------
  const bannerStyle = makeStyle(`
    #pulso-update {
      position: fixed; z-index: 2147483000; bottom: 14px; left: 14px; width: 340px; box-sizing: border-box;
      padding: 14px 14px 12px; border-radius: 18px; background: #131b19; color: #e8f3ee;
      border: 1px solid rgba(31, 223, 138, .22); box-shadow: 0 14px 36px rgba(0, 0, 0, .45);
      font: 14px/1.35 "Segoe UI", system-ui, sans-serif;
      opacity: 0; transform: translateY(16px); pointer-events: none;
      transition: opacity .22s cubic-bezier(.2,0,0,1), transform .32s cubic-bezier(.2,.9,.25,1.05);
    }
    #pulso-update.on { opacity: 1; transform: none; pointer-events: auto; }
    #pulso-update .row { display: flex; gap: 12px; align-items: center; }
    #pulso-update .ic { width: 36px; height: 36px; border-radius: 12px; flex: none; display: grid; place-items: center;
      background: rgba(31, 223, 138, .14); color: #1fdf8a; }
    #pulso-update .t { font-weight: 600; font-size: 14.5px; }
    #pulso-update .s { color: #8fa69d; font-size: 12.5px; margin-top: 1px; }
    #pulso-update .bar { height: 5px; border-radius: 99px; background: #23302c; margin-top: 12px; overflow: hidden; }
    #pulso-update .bar i { display: block; height: 100%; width: 100%; border-radius: inherit; background: #1fdf8a;
      transform-origin: left; transform: scaleX(0); transition: transform .3s cubic-bezier(.2,0,0,1); }
    #pulso-update .btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
    #pulso-update button { font: 600 13.5px "Segoe UI", system-ui, sans-serif; border: 0; border-radius: 99px;
      padding: 8px 16px; cursor: pointer; transition: background-color .15s, transform .1s; }
    #pulso-update button:active { transform: scale(.96); }
    #pulso-update .later { background: transparent; color: #e8f3ee; }
    #pulso-update .later:hover { background: rgba(255, 255, 255, .07); }
    #pulso-update .go { background: #1fdf8a; color: #04140c; }
    #pulso-update .go:hover { background: #3ae89c; }
    #pulso-update [hidden] { display: none; }
  `);

  const UPDATE_VIEWS = {
    checking: () => ({ title: 'Buscando actualizaciones…', sub: 'Un momento' }),
    available: (s) => ({
      title: 'Hay una actualización disponible',
      sub: `Pulso ${s.version} · tienes la ${s.current}`,
      later: ['Más tarde', 'later'],
      go: [s.portable ? 'Descargar' : 'Actualizar', 'update'],
    }),
    progress: (s) => ({
      title: 'Descargando actualización…',
      sub: `${Math.round(s.percent)} % · no cierres Pulso`,
      bar: s.percent,
    }),
    installing: () => ({ title: 'Instalando…', sub: 'Pulso se reiniciará en unos segundos', bar: 100 }),
    none: (s) => ({ title: 'Estás al día', sub: `Tienes la última versión (${s.current})`, closeAfter: 3500 }),
    error: (s) => ({
      title: 'No se pudo actualizar',
      sub: s.message,
      later: ['Cerrar', 'close'],
      go: ['Reintentar', 'retry'],
    }),
  };

  let banner;
  let closeTimer;
  function ensureBanner() {
    if (banner) return banner;
    document.head.appendChild(bannerStyle);
    banner = document.createElement('div');
    banner.id = 'pulso-update';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `
      <div class="row">
        <div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg></div>
        <div><div class="t"></div><div class="s"></div></div>
      </div>
      <div class="bar"><i></i></div>
      <div class="btns"><button class="later"></button><button class="go"></button></div>`;
    for (const name of ['later', 'go']) {
      const button = banner.querySelector(`.${name}`);
      button.addEventListener('click', () => window.pulso.update(button.dataset.action));
    }
    document.body.appendChild(banner);
    return banner;
  }

  // Sits over the bottom of the chat list, or centered when there is none (login screen).
  function placeBanner() {
    if (!banner) return;
    const side = document.getElementById('side') || document.getElementById('pane-side');
    const r = side && side.getBoundingClientRect();
    const inList = r && r.width > 120 && r.width < innerWidth * 0.75;
    const width = inList ? Math.min(340, r.width - 24) : 340;
    banner.style.width = `${width}px`;
    banner.style.left = `${Math.round(inList ? r.left + (r.width - width) / 2 : (innerWidth - width) / 2)}px`;
  }
  window.addEventListener('resize', placeBanner);

  function showUpdate(s) {
    clearTimeout(closeTimer);
    const view = UPDATE_VIEWS[s.kind];
    if (!view) {
      if (banner) banner.classList.remove('on');
      return;
    }
    const v = view(s);
    const b = ensureBanner();
    placeBanner();
    b.querySelector('.t').textContent = v.title;
    b.querySelector('.s').textContent = v.sub;
    b.querySelector('.bar').hidden = v.bar === undefined;
    b.querySelector('.bar i').style.transform = `scaleX(${(v.bar || 0) / 100})`;
    b.querySelector('.btns').hidden = !v.go;
    if (v.go) {
      for (const [name, [label, action]] of [['later', v.later], ['go', v.go]]) {
        const button = b.querySelector(`.${name}`);
        button.textContent = label;
        button.dataset.action = action;
      }
    }
    requestAnimationFrame(() => b.classList.add('on'));
    if (v.closeAfter) closeTimer = setTimeout(() => window.pulso.update('close'), v.closeAfter);
  }

  window.addEventListener('pulso-update', (e) => showUpdate(JSON.parse(e.detail)));
  window.addEventListener('pulso-lite', (e) => toggleStyle(liteStyle, e.detail === '1'));

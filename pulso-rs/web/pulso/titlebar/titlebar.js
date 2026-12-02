  // ---------- titlebar/titlebar.js ----------
  // Pulso's title bar, drawn inside WhatsApp's page above everything else. WhatsApp keeps working
  // below it: the page reserves the bar's height and <body> becomes the box WhatsApp's #app fills.
  // Dragging, double-click to maximize and the resize border are Tauri's native ones.
  (() => {
  const P = window.__pulso;
  if (!P || document.getElementById('pulso-titlebar')) return;

  const BASE_CSS = `
    html { box-sizing: border-box !important; height: 100% !important; padding-top: var(--pulso-bar-h, 40px) !important; }
    html.pulso-fullscreen { padding-top: 0 !important; }
    body { position: relative !important; height: 100% !important; margin: 0 !important; }
    #pulso-titlebar { position: fixed; top: 0; left: 0; right: 0; z-index: 2147483646;
      --bg: #0e1413; --fg: #e8f3ee; --accent: #1fdf8a;
      font: 600 14px/1 "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif; color: var(--fg);
      -webkit-font-smoothing: antialiased; user-select: none; }
    html.pulso-fullscreen #pulso-titlebar { display: none; }
    #pulso-titlebar *, #pulso-titlebar *::before, #pulso-titlebar *::after { box-sizing: border-box; }
    #pulso-titlebar .theme { background: var(--bg); }
    #pulso-titlebar .brand, #pulso-titlebar .pill { pointer-events: none; }
    #pulso-titlebar button { font: inherit; cursor: default; }
  `;
  // Shared bar styles, then each theme's own bar (registerTitlebar in its file under themes/).
  const THEME_CSS = `#pulso-titlebar { ${__PULSO_TITLEBAR_BASE__} }\n` +
    Object.entries(TITLEBARS).map(([id, css]) => `#pulso-titlebar [data-theme="${id}"] { ${css} }`).join('\n');

  const BAR_HTML = `
    <div class="theme" data-theme="pulso">
      <div class="bar" data-tauri-drag-region>
        <div class="brand">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="pulso-g" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(45 .5 .5)">
                <stop id="pulso-g-from" offset="0" stop-color="#2ceb9a"/><stop id="pulso-g-to" offset="1" stop-color="#10b673"/>
              </linearGradient>
            </defs>
            <path d="M20 46 L7 59 L12 42" fill="url(#pulso-g)"/>
            <circle cx="34" cy="30" r="23" fill="none" stroke="url(#pulso-g)" stroke-width="6"/>
            <path d="M17 32h8l4-10 6 20 4-11 3 4h8" fill="none" stroke="url(#pulso-g)" stroke-width="4.5"
              stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <img class="ico" alt="" hidden width="18" height="18">
          <span>Pulso</span>
        </div>
        <div class="pill"></div>
        <div class="controls">
          <button id="minimize" aria-label="Minimizar" title="Minimizar">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="M0 5.5h10"/></svg>
          </button>
          <button id="maximize" aria-label="Maximizar" title="Maximizar">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path class="max-icon" d="M.5.5h9v9h-9z"/></svg>
          </button>
          <button id="close" aria-label="Cerrar" title="Cerrar">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="m.5.5 9 9m0-9-9 9"/></svg>
          </button>
        </div>
      </div>
    </div>`;
  const NORMAL_ICON = 'M.5.5h9v9h-9z';
  const RESTORE_ICON = 'M2.5 2.5V.5h7v7h-2M.5 2.5h7v7h-7z';

  function mount() {
    const style = document.createElement('style');
    style.id = 'pulso-titlebar-style';
    style.textContent = BASE_CSS + THEME_CSS;
    const root = document.createElement('div');
    root.id = 'pulso-titlebar';
    root.innerHTML = BAR_HTML;
    // Outside <body>: WhatsApp's React never touches it, and page.js's login styles don't reach it.
    document.documentElement.append(style, root);

    const theme = root.querySelector('.theme');
    const bar = root.querySelector('.bar');
    const pill = root.querySelector('.pill');
    const maxIcon = root.querySelector('.max-icon');

    // The page keeps exactly the bar's height free (Luna azul's bar is shorter).
    const fit = () => document.documentElement.style.setProperty('--pulso-bar-h', `${bar.offsetHeight}px`);
    new ResizeObserver(fit).observe(bar);
    fit();

    const setUnread = (n) => {
      pill.classList.toggle('on', n > 0);
      if (n > 0) pill.textContent = `${n > 99 ? '99+' : n} sin leer`;
    };
    const setLook = (color, id) => {
      if (/^#[0-9a-f]{6}$/i.test(color)) root.style.setProperty('--bg', color);
      theme.dataset.theme = id;
      fit();
    };
    const setMaximized = (on) => maxIcon.setAttribute('d', on ? RESTORE_ICON : NORMAL_ICON);
    const setFullscreen = (on) => document.documentElement.classList.toggle('pulso-fullscreen', on);
    const setIcon = (info) => {
      const ico = root.querySelector('.ico');
      const svg = root.querySelector('.brand svg');
      const custom = info && info.kind === 'ico' && info.ico;
      ico.hidden = !custom;
      svg.style.display = custom ? 'none' : '';
      if (custom) { ico.src = info.ico; return; }
      const c = info && info.kind === 'color' && info.from ? info : { from: '#2ceb9a', to: '#10b673', angle: 135, gradient: true };
      root.querySelector('#pulso-g-from').setAttribute('stop-color', c.from);
      root.querySelector('#pulso-g-to').setAttribute('stop-color', c.gradient ? c.to : c.from);
      root.querySelector('#pulso-g').setAttribute('gradientTransform', `rotate(${c.angle - 90} .5 .5)`);
    };

    P.on('unread', setUnread);
    P.on('look', setLook);
    P.on('maximized', setMaximized);
    P.on('fullscreen', setFullscreen);
    P.on('icon', setIcon);
    for (const action of ['minimize', 'maximize', 'close']) {
      root.querySelector(`#${action}`).addEventListener('click', () => P.invoke('window_control', { action }));
    }
    P.invoke('shell_state').then((s) => {
      setIcon(s.icon);
      setUnread(s.unread);
      setLook(s.color, s.theme);
      setMaximized(s.maximized);
      setFullscreen(s.fullscreen);
    }).catch((err) => console.error('Pulso', err));
  }

  if (document.documentElement && document.head) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();

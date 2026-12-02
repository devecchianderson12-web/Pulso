  // ---------- panel/panel.js: Pulso's row in WhatsApp's settings, the Themes and Settings panels ----------
  // ---------- Pulso section in WhatsApp's settings list ----------
  const ICONS = {
    themes: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    pulso: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
  };
  const iconSvg = (name) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

  // Copies WhatsApp's own row so it looks native. A copy has none of React's handlers, so only
  // the click added here runs; React ignores nodes it didn't create.
  function makeRow(model, name, title, sub, onClick) {
    const row = model.cloneNode(true);
    row.removeAttribute('data-testid');
    row.setAttribute('data-pulso-row', name);
    for (const el of row.querySelectorAll('[data-testid]')) el.removeAttribute('data-testid');
    const icon = row.querySelector('[data-icon]') || row.querySelector('svg');
    if (icon) icon.outerHTML = iconSvg(name);
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.data.trim()) texts.push(walker.currentNode);
    texts.forEach((t, i) => { t.data = i === 0 ? title : i === 1 ? sub : ''; });
    row.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return row;
  }

  function addPulsoRows() {
    const model = document.querySelector('[data-testid="li-chats"]');
    if (!model || document.querySelector('[data-pulso-row]')) return;
    const before = document.querySelector('[data-testid="li-keyboard-shortcuts"]') || model.nextElementSibling;
    model.parentElement.insertBefore(makeRow(model, 'pulso', 'Ajustes de Pulso', 'Actualizaciones, inicio, gráficos', () => openPanel('settings')), before);
  }

  const panelStyle = makeStyle(`
    #pulso-panel { position: fixed; inset: 0; z-index: 2147483001; display: grid; place-items: center;
      background: rgba(0, 0, 0, .5); font: 14px/1.4 "Segoe UI", system-ui, sans-serif; color: var(--p-text); }
    #pulso-panel .box { width: min(480px, calc(100vw - 40px)); max-height: calc(100vh - 80px); overflow-y: auto;
      box-sizing: border-box; padding: 20px; border-radius: 18px; background: var(--p-raised);
      border: 1px solid rgba(255, 255, 255, .08); box-shadow: 0 20px 56px rgba(0, 0, 0, .5); }
    /* Stays at the top while the list scrolls, so the panel can always be dragged and closed. */
    #pulso-panel .head { display: flex; align-items: center; justify-content: space-between; margin: -20px -20px 14px; padding: 20px 20px 10px;
      position: sticky; top: -20px; z-index: 2; background: var(--p-raised); cursor: move; user-select: none; touch-action: none; }
    #pulso-panel h2 { margin: 0; font-size: 18px; font-weight: 600; }
    #pulso-panel h3 { margin: 16px 0 6px; font-size: 12.5px; font-weight: 600; color: var(--p-accent); }
    #pulso-panel button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
    #pulso-panel .x { width: 32px; height: 32px; border-radius: 99px; font-size: 18px; }
    #pulso-panel .x:hover, #pulso-panel .item:hover { background: rgba(255, 255, 255, .07); }
    #pulso-panel .themes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    #pulso-panel .theme { padding: 10px; border-radius: 14px; text-align: left; border: 2px solid transparent;
      background: rgba(255, 255, 255, .04); transition: border-color .15s; }
    #pulso-panel .theme.on { border-color: var(--p-accent); }
    #pulso-panel .theme .mini { display: flex; height: 64px; border-radius: 8px; overflow: hidden; margin-bottom: 8px; }
    #pulso-panel .theme .mini i { display: block; width: 34%; }
    #pulso-panel .theme .mini b { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 6px; padding: 0 8px; }
    #pulso-panel .theme .mini u { display: block; width: 58%; height: 12px; border-radius: 6px; }
    #pulso-panel .theme .mini u + u { align-self: flex-end; }
    #pulso-panel .soon { display: grid; place-items: center; min-height: 104px; border-radius: 14px; padding: 10px; text-align: center;
      color: #8fa69d; border: 2px dashed rgba(255, 255, 255, .12); }
    #pulso-panel .item { display: flex; align-items: center; justify-content: space-between; gap: 12px;
      width: 100%; padding: 9px 10px; border-radius: 10px; text-align: left; }
    #pulso-panel .sw { width: 34px; height: 20px; border-radius: 99px; background: rgba(255, 255, 255, .18); position: relative; flex: none;
      transition: background-color .16s; }
    #pulso-panel .sw::after { content: ""; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%;
      background: #fff; transition: translate .18s cubic-bezier(.2,.9,.25,1.1); }
    #pulso-panel .sw.on { background: var(--p-accent); }
    #pulso-panel .sw.on::after { translate: 14px 0; }
    #pulso-panel .danger { color: #ff7b72; }
    #pulso-panel .ver { margin-top: 12px; text-align: center; font-size: 12px; color: #8fa69d; }
    #pulso-panel .icons { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
    #pulso-panel .icon { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 2px; font-size: 11.5px;
      border-radius: 12px; border: 2px solid transparent; background: rgba(127, 127, 127, .1); }
    #pulso-panel .icon.on { border-color: var(--p-accent); }
    #pulso-panel .custom { display: flex; align-items: center; gap: 14px; margin-bottom: 4px; }
    #pulso-panel .preview-icon { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 16px; background: rgba(127, 127, 127, .14); }
    #pulso-panel .pickers { display: flex; gap: 8px; }
    #pulso-panel .pickers input { width: 44px; height: 34px; padding: 0; border: 0; border-radius: 8px; background: none; cursor: pointer; }
    #pulso-panel .pickers input:disabled { opacity: .35; cursor: default; }
    #pulso-panel .choices { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
    #pulso-panel .choice { padding: 7px 12px; border-radius: 9px; border: 1px solid rgba(127, 127, 127, .35); }
    #pulso-panel .choice:hover { background: rgba(127, 127, 127, .14); }
    #pulso-panel .choice.on { border-color: var(--p-accent); }
    #pulso-panel .range { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
    #pulso-panel .range span { width: 84px; flex: none; font-size: 13px; }
    #pulso-panel .range input { flex: 1; min-width: 0; accent-color: var(--p-accent); }
    #pulso-panel .ico-preview { width: 32px; height: 32px; }
  `);

  const TOGGLE_LABELS = [
    ['closeToTray', 'Cerrar a la bandeja del sistema'], ['launchAtLogin', 'Iniciar con Windows'],
    ['startMinimized', 'Iniciar minimizado'], ['notificationSound', 'Sonido en notificaciones'],
    ['flashOnMessage', 'Parpadear en la barra de tareas'], ['spellcheck', 'Corrector ortográfico'],
  ];

  function toggleItem(label, on, onChange) {
    const item = document.createElement('button');
    item.className = 'item';
    item.append(label);
    const sw = document.createElement('span');
    sw.className = on ? 'sw on' : 'sw';
    item.append(sw);
    item.addEventListener('click', () => onChange(sw.classList.toggle('on')));
    return item;
  }

  function actionItem(label, action, className) {
    const item = document.createElement('button');
    item.className = className ? `item ${className}` : 'item';
    item.textContent = label;
    item.addEventListener('click', () => {
      closePanel();
      window.pulso.action(action);
    });
    return item;
  }

  function heading(text) {
    const h = document.createElement('h3');
    h.textContent = text;
    return h;
  }

  function themeCards(box) {
    const grid = document.createElement('div');
    grid.className = 'themes';
    const current = () => Object.keys(THEMES).find((k) => THEMES[k] === theme);
    for (const [id, t] of Object.entries(THEMES)) {
      const card = document.createElement('button');
      card.className = id === current() ? 'theme on' : 'theme';
      card.innerHTML = `<span class="mini"><i style="background:${t.preview || t.panel}"></i><b style="background:${t.chat}">
        <u style="background:${t.incoming}"></u><u style="background:${t.outgoing}"></u></b></span>`;
      card.append(t.name);
      card.addEventListener('click', () => {
        setTheme(id, true);
        for (const c of grid.querySelectorAll('.theme')) c.classList.toggle('on', c === card);
        paintPanel(box.parentElement);
      });
      grid.append(card);
    }
    const soon = document.createElement('div');
    soon.className = 'soon';
    soon.textContent = 'Próximamente más temas';
    grid.append(soon);
    return grid;
  }

  // Sits with WhatsApp's own icons at the bottom of the left bar.
  function addLookButton() {
    const section = document.querySelector('[data-testid="navbar-footer-section"] > div');
    if (!section || section.querySelector('#pulso-look')) return;
    const button = document.createElement('button');
    button.id = 'pulso-look';
    button.title = 'Temas';
    button.setAttribute('aria-label', 'Temas');
    button.innerHTML = iconSvg('themes');
    button.addEventListener('click', () => openPanel('themes'));
    section.prepend(button);
  }

  function closePanel() {
    if (!panel) return;
    const el = panel;
    panel = null;
    animate(el, [{ opacity: 1 }, { opacity: 0 }], 120).finished.finally(() => el.remove());
  }

  // The panel is dragged by its header and stays where it was left until Pulso restarts.
  const panelOffset = { x: 0, y: 0 };
  function makeDraggable(box, handle) {
    box.style.translate = `${panelOffset.x}px ${panelOffset.y}px`;
    handle.addEventListener('pointerdown', (down) => {
      if (down.button !== 0 || down.target.closest('button')) return;
      const startX = down.clientX - panelOffset.x;
      const startY = down.clientY - panelOffset.y;
      const rect = box.getBoundingClientRect();
      const home = { x: rect.left - panelOffset.x, y: rect.top - panelOffset.y };
      const onMove = (e) => {
        // Keeps the header reachable: the panel can't leave the window.
        panelOffset.x = Math.min(innerWidth - rect.width - home.x, Math.max(-home.x, e.clientX - startX));
        panelOffset.y = Math.min(innerHeight - 60 - home.y, Math.max(-home.y, e.clientY - startY));
        box.style.translate = `${panelOffset.x}px ${panelOffset.y}px`;
      };
      const onUp = () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
      };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      down.preventDefault();
    });
  }

  async function openPanel(kind) {
    closePanel();
    if (!panelStyle.isConnected) document.head.append(panelStyle);
    const root = document.createElement('div');
    root.id = 'pulso-panel';
    paintPanel(root);
    const box = document.createElement('div');
    box.className = 'box';
    root.append(box);
    const head = document.createElement('div');
    head.className = 'head';
    const title = document.createElement('h2');
    title.textContent = kind === 'themes' ? 'Temas' : 'Ajustes de Pulso';
    const close = document.createElement('button');
    close.className = 'x';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Cerrar');
    close.addEventListener('click', closePanel);
    head.append(title, close);
    box.append(head);
    makeDraggable(box, head);

    if (kind === 'themes') {
      box.append(themeCards(box), iconSection());
    } else {
      const o = await window.pulso.options();
      box.append(actionItem('Buscar actualizaciones', 'checkUpdates'), heading('General'));
      for (const [key, label] of TOGGLE_LABELS) {
        box.append(toggleItem(label, o.toggles[key], (on) => window.pulso.set(key, on)));
      }
      box.append(heading('Idiomas del corrector'));
      for (const [code, label] of o.languages) {
        box.append(toggleItem(label, o.activeLanguages.includes(code), (on) => window.pulso.setLanguage(code, on)));
      }
      box.append(heading('Gráficos'));
      box.append(toggleItem('Aceleración por GPU (reinicia Pulso)', o.gpu, (on) => window.pulso.setGpu(on)));
      box.append(heading('Aplicación'));
      box.append(actionItem('Recargar', 'reload'), actionItem('Borrar caché y recargar', 'clearCache'),
        actionItem('Centro de ayuda de WhatsApp', 'help'), actionItem('Acerca de Pulso', 'about'),
        actionItem('Cerrar sesión y borrar datos', 'resetSession', 'danger'), actionItem('Salir de Pulso', 'quit'));
      const ver = document.createElement('div');
      ver.className = 'ver';
      ver.textContent = `Pulso ${o.version}`;
      box.append(ver);
    }

    root.addEventListener('click', (e) => { if (e.target === root) closePanel(); });
    document.body.append(root);
    panel = root;
    animate(root, [{ opacity: 0 }, { opacity: 1 }], 160);
    animate(box, [{ opacity: 0, scale: '.94' }, { opacity: 1, scale: '1' }], 240, POP);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

// First part of the script Pulso injects into WhatsApp Web. It gives page.js the same window.pulso
// API the Electron preload provided, backed by Rust commands, and carries Rust's events.
(() => {
  if (location.origin !== 'https://web.whatsapp.com' || window.__pulso) return;
  const invoke = (cmd, args = {}) => window.__TAURI_INTERNALS__.invoke(cmd, args);
  const listeners = new Map();
  // Rust calls window.__pulso.emit(name, ...args) with JSON values only.
  window.__pulso = Object.freeze({
    invoke,
    on(name, cb) {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(cb);
    },
    emit(name, ...args) {
      for (const cb of listeners.get(name) || []) {
        try { cb(...args); } catch (err) { console.error('Pulso', name, err); }
      }
    },
  });

  // Values page.js reads synchronously at start. Rust writes them into the script when the window
  // is created; the copy in localStorage keeps them right after a reload (Ctrl+R).
  const baked = __PULSO_BAKED__;
  const stored = (key, fallback) => {
    try { const v = localStorage.getItem(`pulso:${key}`); return v === null ? fallback : v; } catch { return fallback; }
  };
  const store = (key, value) => { try { localStorage.setItem(`pulso:${key}`, value); } catch { /* storage off */ } };

  window.pulso = {
    sound: stored('sound', baked.sound ? '1' : '0') === '1',
    lite: baked.lite,
    debug: Boolean(baked.debug),
    theme: stored('theme', baked.theme),
    focus: () => invoke('page_focus'),
    notified: () => invoke('page_notified'),
    update: (action) => invoke('update_action', { action: String(action) }),
    updateState: () => invoke('update_state'),
    options: () => invoke('options'),
    set: (key, value) => {
      if (key === 'notificationSound') store('sound', value ? '1' : '0');
      return invoke('set_option', { key: String(key), value: Boolean(value) });
    },
    setGpu: (on) => invoke('set_gpu', { on: Boolean(on) }),
    setLanguage: (code, on) => invoke('set_language', { code: String(code), on: Boolean(on) }),
    action: (name) => invoke('page_action', { name: String(name) }),
    saveTheme: (id, color) => {
      store('theme', id);
      return invoke('save_theme', { id: String(id), color: String(color) });
    },
    iconInfo: () => invoke('icon_info_cmd'),
    saveIcon: (config) => invoke('save_icon', { json: JSON.stringify(config) }),
    saveIconFile: (base64) => invoke('save_icon_file', { base64: String(base64) }),
  };

  // Spellchecking follows Pulso's setting (contenteditable fields inherit the attribute).
  const setSpellcheck = (on) => {
    const apply = () => { document.body.spellcheck = Boolean(on); };
    if (document.body) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true });
  };
  setSpellcheck(baked.spellcheck);
  window.__pulso.on('spellcheck', setSpellcheck);

  // page.js listens for these as DOM events (as with the Electron preload).
  window.__pulso.on('lite', (on) => window.dispatchEvent(new CustomEvent('pulso-lite', { detail: on ? '1' : '0' })));
  window.__pulso.on('update', (state) => window.dispatchEvent(new CustomEvent('pulso-update', { detail: JSON.stringify(state) })));

  // Pulso's keyboard shortcuts (the Electron build had them in a hidden menu).
  document.addEventListener('keydown', (e) => {
    const ctrl = e.ctrlKey && !e.altKey;
    const k = e.key.toLowerCase();
    let run = null;
    if (e.key === 'F11') run = () => invoke('toggle_fullscreen');
    else if (ctrl && e.shiftKey && k === 'i') run = () => invoke('devtools');
    else if (ctrl && !e.shiftKey && k === 'r') run = () => location.reload();
    else if (ctrl && !e.shiftKey && k === 'w') run = () => invoke('hide_window');
    else if (ctrl && !e.shiftKey && k === 'q') run = () => invoke('quit_app');
    else if (ctrl && (k === '=' || k === '+')) run = () => invoke('zoom', { delta: 0.1 });
    else if (ctrl && k === '-') run = () => invoke('zoom', { delta: -0.1 });
    else if (ctrl && k === '0') run = () => invoke('zoom', { delta: 0 });
    if (!run) return;
    e.preventDefault();
    e.stopPropagation();
    run();
  }, true);
})();

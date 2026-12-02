  // ---------- core/base.js: shared helpers, base and light-mode styles, login screen ----------
  const HIDDEN = 'data-pulso-hidden';
  const PROMO_TEXT = [
    /^(descarga|descargar|obt[eé]n|obtener|instala|get|download|install)( la app de)? whatsapp\b/i,
    /\bwhatsapp (para|for) (windows|mac|escritorio|desktop)\b/i,
    /^(descargar|download|get the|obtener la) (aplicaci[oó]n|app)$/i,
  ];
  // Never hide real conversations, the composer or the login QR.
  const PROTECTED = '[data-id], [contenteditable="true"], [role="row"], [role="listitem"], canvas';
  const SKIPPED_IDS = new Set(['main', 'pane-side', 'pulso-update']);
  const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'FOOTER', 'CANVAS', 'SVG']);
  const SCROLLERS = '#pane-side, #main [role="application"], [data-scrolltracepolicy]';
  const ACTIVE_TICK = 300;
  const IDLE_TICK = 2000;
  const ACTIVE_FOR = 15000;

  const makeStyle = (text) => {
    const el = document.createElement('style');
    el.textContent = text;
    return el;
  };
  const toggleStyle = (el, on) => {
    if (on && !el.isConnected) document.head.appendChild(el);
    else if (!on) el.remove();
  };

  const baseStyle = makeStyle(`
    [${HIDDEN}], a[href*="whatsapp.com/download"], a[href*="apps.microsoft.com"], a[href*="get.microsoft.com"],
    a[href^="ms-windows-store:"], a[href*="apps.apple.com"], a[href*="play.google.com"] { display: none !important; }
    html { -webkit-font-smoothing: antialiased; }
    #pulso-look { width: 40px; height: 40px; margin-bottom: 4px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
      display: grid; place-items: center; background: transparent; color: var(--WDS-content-default, #e8f3ee);
      transition: background-color .16s cubic-bezier(.2,0,0,1); }
    #pulso-look:hover { background: var(--WDS-surface-highlight, rgba(255, 255, 255, .1)); }
    /* Own compositor layer and no scroll chaining, so scrolling never repaints the rest of the page. */
    ${SCROLLERS} { will-change: scroll-position; overscroll-behavior: contain; }
    /* Each chat row lays out and paints on its own. */
    #pane-side [role="listitem"] { contain: layout paint style; }
    /* Hover feedback only on the chat list and buttons: never on messages, which repaint while scrolling. */
    #pane-side [role="listitem"], #pane-side [role="row"], button, [role="button"], [role="tab"] {
      transition: background-color .16s cubic-bezier(.2,0,0,1), color .16s cubic-bezier(.2,0,0,1);
    }
  `);

  // Without a usable GPU every pixel is drawn by the CPU: drop the costliest effects.
  const liteStyle = makeStyle(`
    * { backdrop-filter: none !important; }
    #pane-side [role="listitem"], #pane-side [role="row"], button, [role="button"], [role="tab"] { transition: none !important; }
  `);

  // WhatsApp paints the login screen with fixed light colors, so restyle it while it's up.
  const loginCss = (t, a) => `
    html, body { background: ${t.screen || t.frame || t.bar} !important; }
    svg:not(#pulso-update svg):not(#pulso-panel svg) { color: ${t.muted || '#9fb5ac'} !important; }
    [aria-checked="true"], [aria-checked="true"] * {
      background-color: ${t.accent} !important; border-color: ${t.accent} !important; color: ${t.onAccent} !important;
    }
    body *:not(canvas):not(svg):not(svg *):not([data-pulso-qr]):not([data-pulso-qr] *):not([data-pulso-card]):not([aria-checked="true"]):not([aria-checked="true"] *):not(#pulso-update):not(#pulso-update *):not(#pulso-panel):not(#pulso-panel *) {
      background-color: transparent !important; color: ${t.text || '#e8f3ee'} !important;
      border-color: rgba(${a}, .22) !important;
    }
    [data-pulso-card] {
      background: ${t.card || t.raised} !important; border-radius: 24px !important;
      box-shadow: 0 24px 60px rgba(0, 0, 0, .45), 0 0 0 1px rgba(${a}, .14) !important;
    }
    [data-pulso-qr] {
      background: #fff !important; border-radius: 18px !important; padding: 14px !important;
      box-shadow: 0 0 0 4px rgba(${a}, .25), 0 0 32px rgba(${a}, .25) !important;
    }
    a, a * { color: ${t.accent} !important; }
  `;
  const loginStyle = makeStyle('');

  // ---------- core/engine.js: applies a theme (variables, zones, layout) without reloading ----------
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
  function themeVars(t) {
    const colors = {
      accent: t.accent, 'accent-deemphasized': t.selected, 'components-filter-surface-selected': t.selected,
      'content-on-accent': t.onAccent, 'surface-default': t.panel, 'background-wash-plain': t.chat,
      'background-wash-inset': t.chat, 'systems-chat-background-wallpaper': t.chat,
      'components-surface-nav-bar': t.nav || t.bar, 'surface-emphasized': t.raised, 'surface-elevated-default': t.raised,
      'background-elevated-wash-plain': t.raised, 'background-elevated-wash-inset': t.raised,
      'surface-elevated-emphasized': t.high, 'systems-bubble-surface-incoming': t.incoming,
      'systems-bubble-surface-outgoing': t.outgoing, 'systems-chat-surface-composer': t.composer,
      'systems-chat-surface-tray': t.panel,
      // Date chips and system notices between messages.
      'systems-bubble-surface-system': t.raised, 'systems-bubble-surface-e2e': t.raised,
      'systems-bubble-surface-business': t.raised,
    };
    const vars = Object.entries(colors).map(([k, c]) => `--WDS-${k}: ${c} !important; --WDS-${k}-RGB: ${rgb(c)} !important;`);
    vars.push(`--WDS-surface-highlight: ${t.highlight || `rgba(${rgb(t.accent)}, .08)`} !important;`);
    vars.push(`--WDS-surface-pressed: rgba(${rgb(t.accent)}, .16) !important;`);
    if (t.text) {
      for (const k of ['content-default', 'content-action-default']) vars.push(`--WDS-${k}: ${t.text} !important;`);
      for (const k of ['content-deemphasized', 'systems-bubble-content-deemphasized']) vars.push(`--WDS-${k}: ${t.muted} !important;`);
      vars.push(`--WDS-lines-divider: rgba(${rgb(t.text)}, .14) !important;`);
    }
    return vars.join('\n');
  }

  let theme = THEMES.pulso;
  const shapeStyle = makeStyle('');
  function applyThemeShape() {
    const a = rgb(theme.accent);
    shapeStyle.textContent = `
      :root, body.dark {
        --splashscreen-startup-background: ${theme.chat} !important;
        --splashscreen-startup-background-rgb: ${rgb(theme.chat)} !important;
        --splashscreen-progress-primary: ${theme.accent} !important;
      }
      body.dark #pane-side [role="listitem"], body.dark #pane-side [role="row"] { border-radius: ${theme.rows}px; }
      body.dark ::-webkit-scrollbar-thumb { background-color: rgba(${a}, .18) !important; border-radius: 99px; }
      body.dark ::-webkit-scrollbar-thumb:hover { background-color: rgba(${a}, .32) !important; }
      body.dark .two { background: ${theme.frame || theme.bar} !important; }
      /* The password lock screen takes the theme too. */
      ${LOCK} { background: ${theme.screen || theme.frame || theme.bar} !important; }
      ${LOCK} main { background: ${theme.card || theme.raised} !important; border-radius: ${theme.lockRadius ?? 24}px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, .4); border: 1px solid rgba(${a}, .3); }
      ${LOCK} span, ${LOCK} div, ${LOCK} button { color: ${theme.text || '#e8f3ee'} !important; }
      ${LOCK} input { background: ${theme.composer} !important; color: ${theme.text || '#e8f3ee'} !important;
        border: 1px solid rgba(${a}, .5) !important; border-radius: ${Math.min(theme.lockRadius ?? 10, 10)}px; }
      ${LOCK} main button:not(:has(svg)) { background: ${theme.accent} !important; color: ${theme.onAccent} !important;
        border-radius: ${Math.min(theme.lockRadius ?? 99, 99)}px; }
      ${LOCK} main button:not(:has(svg)) * { color: ${theme.onAccent} !important; }
      ${theme.font ? `#app, #app *, #pulso-panel, #pulso-panel * { font-family: ${theme.font}, "Segoe UI Emoji" !important; }` : ''}
      ${(theme.zones || []).map(([selector, palette]) => `${selector} {${themeVars(palette)}}`).join('\n')}
      ${theme.layout || ''}
    `;
  }

  // WhatsApp defines its colors on theme classes, adding rules with insertRule after logging in.
  // Overriding them there, as a plain selector list, lets the browser match by class: other
  // elements inherit the colors and pay nothing for the theme.
  const themeStyle = makeStyle('');
  let ruleCount = -1;
  let themeSelectors = 'body.dark';
  // Bubbles paint a solid variable, so gradients need WhatsApp's own bubble classes (found below).
  let bubbleClasses = { in: new Set(), out: new Set() };
  let textClasses = new Set();
  const bubbleRule = (classes, background) => (background && classes.size
    ? `${[...classes].join(', ')} { background: ${background} !important; }` : '');
  const writeTheme = () => {
    themeStyle.textContent = `${themeSelectors} {${themeVars(theme)}}
      ${bubbleRule(bubbleClasses.in, theme.inBg)}
      ${bubbleRule(bubbleClasses.out, theme.outBg)}
      ${theme.text && textClasses.size ? `${[...textClasses].map((s) => `#main ${s}, #pane-side ${s}`).join(', ')} {
        --WDS-content-default: ${theme.text} !important; --WDS-content-action-default: ${theme.text} !important;
        --WDS-content-deemphasized: ${theme.muted} !important; }` : ''}
      ${theme.listText && textClasses.size ? `${[...textClasses].map((s) => `#pane-side ${s}`).join(', ')} {
        --WDS-content-default: ${theme.listText} !important; --WDS-content-action-default: ${theme.listText} !important;
        --WDS-content-deemphasized: ${theme.listMuted} !important; }` : ''}`;
  };
  function setTheme(id, save) {
    theme = THEMES[id] || THEMES.pulso;
    applyThemeShape();
    loginStyle.textContent = loginCss(theme, rgb(theme.accent));
    writeTheme();
    if (save) window.pulso.saveTheme(id, theme.bar);
  }
  function updateTheme() {
    // Pulso's own theme rules also name WhatsApp's variables: skip them, or they'd be overridden as WhatsApp's.
    const sheets = [...document.styleSheets].filter((s) => s.ownerNode !== themeStyle && s.ownerNode !== shapeStyle);
    let count = 0;
    const readable = [];
    for (const sheet of sheets) {
      try {
        count += sheet.cssRules.length;
        readable.push(sheet);
      } catch { /* cross-origin */ }
    }
    if (count === ruleCount) return;
    ruleCount = count;
    const selectors = new Set();
    bubbleClasses = { in: new Set(), out: new Set() };
    textClasses = new Set();
    const walk = (rules) => {
      for (const r of rules) {
        if (r.cssRules && r.cssRules.length) walk(r.cssRules);
        if (r.style && r.selectorText) {
          const bg = r.style.getPropertyValue('background-color');
          if (bg.includes('bubble-surface-incoming')) bubbleClasses.in.add(r.selectorText);
          if (bg.includes('bubble-surface-outgoing')) bubbleClasses.out.add(r.selectorText);
          if (r.style.getPropertyValue('--WDS-content-default')) textClasses.add(r.selectorText.split(',')[0]);
        }
        if (r.style && r.selectorText && r.style.getPropertyValue('--WDS-accent')) {
          for (const s of r.selectorText.split(',')) {
            if (!s.includes(':root') && !s.includes('::')) selectors.add(`body.dark ${s.trim()}`);
          }
        }
      }
    };
    for (const sheet of readable) walk(sheet.cssRules);
    themeSelectors = ['body.dark', ...selectors].join(', ');
    writeTheme();
  }

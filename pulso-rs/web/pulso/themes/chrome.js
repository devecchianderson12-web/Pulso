  // ---------- themes/chrome.js: Cromo rojo, púrpura y celeste (same shape, three colors) ----------
  const chromeTheme = (name, c) => ({
    name, bar: '#d9dbe0', panel: c.panel, chat: c.chat, raised: c.raised, high: c.high,
    incoming: '#4d5157', outgoing: c.out, composer: '#4d5157', accent: '#f0f1f3', selected: c.active, nav: '#4d5157',
    onAccent: c.onAccent, rows: 8, highlight: 'rgba(255, 255, 255, .16)',
    inBg: 'linear-gradient(180deg, #7a7f88, #4d5157 50%, #42464c)', outBg: c.outBg,
    frame: 'linear-gradient(180deg, #d9dbe0, #8b8f96 50%, #c9ccd2)',
    layout: `${TAILS}, ${WALLPAPER} { display: none !important; }
      ${floatingCards(22)}
      ${glossyRows('#4d5157', c.active)}
      ${BUBBLE} { border-radius: 12px !important; }
      [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(255, 255, 255, .25); }
      ${LIST_BOX}, ${CHAT_BOX} { box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .35); }
      ${CHAT_BOX} { background: ${c.chatBg}; }
      #main { background: transparent !important; }
      ${RAIL} { background: linear-gradient(90deg, #d9dbe0, #9a9ea5) !important; }
      ${CHAT_HEADER} { background: linear-gradient(180deg, #f2f3f5, #a9adb4 48%, #8e9299 52%, #c4c7cc) !important; }
      ${CHAT_HEADER}, ${RAIL} { --WDS-content-default: #1c1c1c !important; --WDS-content-deemphasized: #333333 !important;
        --WDS-content-action-default: #222222 !important; color: #1c1c1c; }`,
  });
  registerTheme('chrome', chromeTheme('Cromo rojo', {
      panel: '#7a1f23', chat: '#8f1418', raised: '#a8282c', high: '#b33a3d', out: '#a81a20', active: '#b3262b',
      onAccent: '#3a0a0c',
      outBg: 'linear-gradient(180deg, #e2474c, #a81a20 50%, #8f1418)',
      chatBg: 'radial-gradient(120% 90% at 85% 15%, #d8292f, #7d0f12 60%, #4a080a)',
    }));
  registerTitlebar('chrome', `
    & .bar { background: linear-gradient(180deg, #f2f3f5, #c9ccd2 60%, #d9dbe0); }
    & .brand span { color: #1c1c1c; text-shadow: 0 1px 0 rgba(255, 255, 255, .7); }
    & .controls { align-items: center; gap: 3px; padding-right: 8px; }
    & .controls button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid #8b8f96; color: #2a2a2a; background: linear-gradient(180deg, #ffffff, #b9bcc3 55%, #d9dbe0); }
    & .controls button:hover { background: linear-gradient(180deg, #ffffff, #cfd2d8 55%, #eceef1); }
    & .controls button:active { background: linear-gradient(180deg, #b9bcc3, #e4e6ea); }
    & { --accent: #b3262b; }
    & .pill { color: #fff; }
  `);
  registerTheme('chromepurple', chromeTheme('Cromo púrpura', {
      panel: '#4f2478', chat: '#5b1a8f', raised: '#6d33a3', high: '#7d45b3', out: '#6a22a8', active: '#7a2cc0',
      onAccent: '#240a3a',
      outBg: 'linear-gradient(180deg, #a35ce6, #6a22a8 50%, #561a8f)',
      chatBg: 'radial-gradient(120% 90% at 85% 15%, #9a3fe0, #4f167d 60%, #2d0a4a)',
    }));
  registerTitlebar('chromepurple', `
    & .bar { background: linear-gradient(180deg, #f2f3f5, #c9ccd2 60%, #d9dbe0); }
    & .brand span { color: #1c1c1c; text-shadow: 0 1px 0 rgba(255, 255, 255, .7); }
    & .controls { align-items: center; gap: 3px; padding-right: 8px; }
    & .controls button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid #8b8f96; color: #2a2a2a; background: linear-gradient(180deg, #ffffff, #b9bcc3 55%, #d9dbe0); }
    & .controls button:hover { background: linear-gradient(180deg, #ffffff, #cfd2d8 55%, #eceef1); }
    & .controls button:active { background: linear-gradient(180deg, #b9bcc3, #e4e6ea); }
    & { --accent: #7a2cc0; }
    & .pill { color: #fff; }
  `);
  registerTheme('chromeblue', chromeTheme('Cromo celeste', {
      panel: '#1c5a80', chat: '#14689a', raised: '#2a78a8', high: '#3a8ab8', out: '#1a78b0', active: '#1f8fcf',
      onAccent: '#06263a',
      outBg: 'linear-gradient(180deg, #5cc0f0, #1a78b0 50%, #14689a)',
      chatBg: 'radial-gradient(120% 90% at 85% 15%, #3db4ea, #0f5f92 60%, #083a5c)',
    }));
  registerTitlebar('chromeblue', `
    & .bar { background: linear-gradient(180deg, #f2f3f5, #c9ccd2 60%, #d9dbe0); }
    & .brand span { color: #1c1c1c; text-shadow: 0 1px 0 rgba(255, 255, 255, .7); }
    & .controls { align-items: center; gap: 3px; padding-right: 8px; }
    & .controls button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid #8b8f96; color: #2a2a2a; background: linear-gradient(180deg, #ffffff, #b9bcc3 55%, #d9dbe0); }
    & .controls button:hover { background: linear-gradient(180deg, #ffffff, #cfd2d8 55%, #eceef1); }
    & .controls button:active { background: linear-gradient(180deg, #b9bcc3, #e4e6ea); }
    & { --accent: #1f8fcf; }
    & .pill { color: #fff; }
  `);

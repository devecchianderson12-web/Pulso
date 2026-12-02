  // ---------- themes/neon.js ----------
  registerTheme('neon', {
      name: 'Neón', bar: '#0a060e', panel: '#0f0a14', chat: '#120c18', raised: '#1b1322', high: '#2a1b36',
      incoming: '#170f1f', outgoing: '#5b1270', composer: '#170f1f', accent: '#e879f9', selected: '#a21caf',
      onAccent: '#1a0420', rows: 12,
      inBg: 'linear-gradient(135deg, #21162c, #150e1c)', outBg: 'linear-gradient(135deg, #7a1a91, #4a0f5c)',
      frame: 'radial-gradient(90% 70% at 0 0, rgba(192, 38, 211, .45), transparent 60%), #0a060e',
      layout: `${TAILS}, ${WALLPAPER} { display: none !important; }
        ${floatingCards(16)}
        ${glossyRows('#170f1f', '#a21caf', 'rgba(232, 121, 249, .55)')}
        ${BUBBLE} { border-radius: 12px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(232, 121, 249, .6);
          box-shadow: 0 0 10px rgba(217, 70, 239, .28); }
        ${LIST_BOX}, ${CHAT_BOX} { box-shadow: inset 0 0 0 1px rgba(232, 121, 249, .4); }
        ${CHAT_BOX} { background:
          linear-gradient(rgba(232, 121, 249, .07) 1px, transparent 1px) 0 0 / 100% 36px,
          linear-gradient(90deg, rgba(232, 121, 249, .07) 1px, transparent 1px) 0 0 / 36px 100%,
          radial-gradient(80% 60% at 50% 100%, rgba(192, 38, 211, .35), transparent 70%), #0d0812; }
        #main { background: transparent !important; }
        ${CHAT_HEADER} { background: linear-gradient(90deg, rgba(162, 28, 175, .55), rgba(23, 15, 31, .9)) !important;
          border-bottom: 1px solid rgba(232, 121, 249, .6); }
        ${COMPOSER} { border-radius: 12px !important; border: 1px solid rgba(232, 121, 249, .6);
          box-shadow: 0 0 10px rgba(217, 70, 239, .28); }
        ${RAIL_ITEM} { border-radius: 12px !important; }`,
    });
  registerTitlebar('neon', `
    & { --accent: #e879f9; }
    & .bar { background: radial-gradient(70% 420% at 0 0, rgba(192, 38, 211, .45), transparent 70%), #0a060e; }
    & .brand span { text-shadow: 0 0 8px rgba(232, 121, 249, .8); }
    & .controls button { color: #f0c6fa; }
    & .controls button:hover { background: rgba(217, 70, 239, .28); }
  `);

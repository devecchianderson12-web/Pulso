  // ---------- themes/ember.js ----------
  registerTheme('ember', {
      name: 'Lava', bar: '#0a0a0a', panel: '#141010', chat: '#1a100c', raised: '#241814', high: '#3a2319',
      incoming: '#33241d', outgoing: '#c8420f', composer: '#241814', accent: '#ff6a2b', selected: '#d9480f',
      onAccent: '#ffffff', rows: 12,
      inBg: 'linear-gradient(180deg, #4a372e, #33241d 50%, #291b15)',
      outBg: 'linear-gradient(180deg, #ff7a3c, #d9480f 50%, #b5360a)',
      frame: 'radial-gradient(90% 60% at 100% 100%, rgba(232, 64, 12, .45), transparent 65%), #0a0a0a',
      layout: `${TAILS}, ${WALLPAPER} { display: none !important; }
        ${floatingCards(20)}
        ${glossyRows('#33241d', '#d9480f')}
        ${BUBBLE} { border-radius: 14px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(255, 170, 120, .28); }
        ${LIST_BOX}, ${CHAT_BOX} { box-shadow: inset 0 0 0 1px rgba(255, 122, 60, .3); }
        ${LIST_BOX} { background: linear-gradient(180deg, #1d1411, #120d0b); }
        ${CHAT_BOX} { background: radial-gradient(110% 70% at 80% 100%, #7a2a0c, #2a140c 55%, #140c09); }
        #main { background: transparent !important; }
        ${CHAT_HEADER} { background: linear-gradient(180deg, #5a4034, #33241d 50%, #291b15) !important;
          border-bottom: 1px solid rgba(255, 122, 60, .45); }
        ${COMPOSER} { border-radius: 14px !important; background-image: linear-gradient(180deg, #4a372e, #291b15) !important;
          border: 1px solid rgba(255, 170, 120, .28); }
        ${RAIL_ITEM} { border-radius: 10px !important; }`,
    });
  registerTitlebar('ember', `
    & { --accent: #ff6a2b; }
    & .bar { background: radial-gradient(60% 260% at 100% 0, rgba(232, 64, 12, .28), transparent 70%), #0a0a0a; }
    & .controls button { color: #ffd2bd; }
    & .controls button:hover { background: rgba(255, 106, 43, .22); }
  `);

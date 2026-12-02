  // ---------- themes/pill.js ----------
  registerTheme('pill', {
      name: 'Píldora', bar: '#2c35a0', panel: '#ffffff1f', chat: '#2a3496', raised: '#3a44b0', high: '#4a54c4',
      incoming: '#ffffff26', outgoing: '#0d0f1ccc', composer: '#ffffff1f', accent: '#ffffff', selected: '#ffffff33',
      onAccent: '#1b2a7a', rows: 22, highlight: 'rgba(255, 255, 255, .16)', lockRadius: 40, card: '#ffffff26',
      frame: 'radial-gradient(70% 45% at 70% 108%, #d4502e, transparent 70%), radial-gradient(60% 50% at 100% 0, #cfc8c4, transparent 70%), radial-gradient(70% 60% at 25% 45%, #2433b8, transparent 75%), #1b2a7a',
      layout: `${noWallpaper}
        ${floatingCards(30)}
        ${seeThrough}
        ${LIST_BOX} { background: #ffffff14; }
        ${CHAT_BOX} { background: #0d0f1c30; }
        ${LIST_BOX}, ${CHAT_BOX} { border: 2px solid rgba(255, 255, 255, .28); }
        ${RAIL} { margin: 10px 0 10px 8px; height: calc(100% - 20px); width: 56px; border-radius: 28px; overflow: hidden; padding-left: 8px;
          background: linear-gradient(180deg, #ffffff40, #ffffff12) !important; box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .35); }
        ${RAIL_ITEM} { border-radius: 50% !important; }
        ${BUBBLE} { border-radius: 22px !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: transparent !important; }
        ${LIST_HEADER} header { background: transparent !important; }
        ${glossyRows('#ffffff14', '#ffffff40', 'rgba(255, 255, 255, .22)')}
        ${ROWS} { border-radius: 22px !important; }
        ${COMPOSER} { border-radius: 30px !important; }`,
    });
  registerTitlebar('pill', `
    & { --accent: #5b7cff; }
    & .bar { background: linear-gradient(90deg, #1b2a7a, #2c35a0 55%, #7f7a8c); }
  `);

  // ---------- themes/crystal.js ----------
  registerTheme('crystal', {
      name: 'Cristal', bar: '#1a2450', panel: '#0d162c80', chat: '#1a2348', raised: '#2a2f5a', high: '#3a3f6e',
      incoming: '#ffffff1f', outgoing: '#5b3bff', composer: '#ffffff14', accent: '#5b7cff', selected: '#ffffff26',
      onAccent: '#ffffff', rows: 0, highlight: 'rgba(255, 255, 255, .12)', lockRadius: 20, card: '#0d162cb0',
      outBg: 'linear-gradient(135deg, #3a6bff, #9a2bff 55%, #ff1f5a)',
      frame: 'radial-gradient(80% 70% at 100% 100%, #c2182f, transparent 70%), radial-gradient(70% 60% at 0 100%, #7a1236, transparent 70%), radial-gradient(70% 60% at 30% 0, #2f6fa8, transparent 70%), #101a3c',
      layout: `${noWallpaper}
        ${floatingCards(18)}
        ${seeThrough}
        ${LIST_BOX} { background: #0d162c70; }
        ${CHAT_BOX} { background: #0d162c40; }
        ${LIST_BOX}, ${CHAT_BOX} { border: 1px solid rgba(255, 255, 255, .14); box-shadow: 0 20px 50px rgba(0, 0, 0, .35); }
        ${BUBBLE} { border-radius: 14px !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: #ffffff0f !important; border-bottom: 1px solid rgba(255, 255, 255, .12); }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: transparent !important; }
        #pane-side { --WDS-surface-default: transparent !important; }
        #pane-side [data-testid="cell-frame-container"] { border-bottom: 1px solid rgba(255, 255, 255, .08); border-radius: 0 !important; }
        ${COMPOSER} { border-radius: 12px !important; }`,
    });
  registerTitlebar('crystal', `
    & { --accent: #5b7cff; }
    & .bar { background: linear-gradient(90deg, #0c1a3f, #27305e 45%, #5a2547); }
  `);

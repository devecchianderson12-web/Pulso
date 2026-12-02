  // ---------- themes/aero.js ----------
  registerTheme('aero', {
      name: 'Aero natural', bar: '#bfe3f7', panel: '#ffffffc8', chat: '#d7eefb', raised: '#eaf7fe', high: '#cfeaf9',
      incoming: '#ffffffd9', outgoing: '#d3f0b4', composer: '#ffffffe6', accent: '#2f8f3a', selected: '#a9dcf5',
      onAccent: '#ffffff', rows: 12, highlight: 'rgba(90, 180, 235, .32)', text: '#173a52', muted: '#44677f',
      font: '"Segoe UI", Tahoma, sans-serif', lockRadius: 16, card: 'linear-gradient(180deg, #ffffffe6, #dff2fc)',
      inBg: 'linear-gradient(180deg, #ffffff, #e6f5fd 50%, #d6eefa 51%, #edf8fe)',
      outBg: 'linear-gradient(180deg, #edfbd9, #c9eda0 50%, #b6e486 51%, #dbf4bc)',
      frame: `${CLOUDS}, radial-gradient(150% 40% at 50% 112%, #62b23c 60%, transparent 61%), linear-gradient(180deg, #4aa6e8, #bfe6fa 70%, #e8f7fe)`,
      layout: `${noWallpaper}
        ${floatingCards(14)}
        ${seeThrough}
        ${LIST_BOX} { background: #ffffffa8; }
        ${CHAT_BOX} { background: #ffffff33; }
        ${BUBBLE} { border-radius: 12px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(70, 140, 190, .5); }
        ${LIST_BOX}, ${CHAT_BOX} { border: 1px solid rgba(255, 255, 255, .9); box-shadow: 0 8px 24px rgba(30, 90, 130, .3), inset 0 0 0 1px rgba(90, 160, 210, .4); }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, #ffffffcc, #d6eefae6 50%, #b9e0f5e6 51%, #e2f4fde6) !important; }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: linear-gradient(90deg, #ffffff99, #bfe3f7aa) !important; }
        ${RAIL_ITEM} { border-radius: 50% !important; }
        ${glossyRows('#ffffffb0', '#a9dcf5', 'rgba(90, 160, 210, .55)')}
        ${COMPOSER} { border-radius: 12px !important; border: 1px solid rgba(70, 140, 190, .5); }
        [role="tab"] { border-radius: 8px !important; background: linear-gradient(180deg, #edfbd9, #b6e486) !important; }`,
    });
  registerTitlebar('aero', `
    & { --accent: #3a9a3a; --fg: #173a52; }
    & .bar { background: linear-gradient(180deg, #eaf7fe, #bfe3f7 50%, #a5d6f2 51%, #d3edfb); }
    & .controls { padding-right: 8px; align-items: flex-start; }
    & .controls button { width: 32px; height: 20px; color: #173a52; border: 1px solid rgba(40, 80, 110, .5); border-top: 0; background: linear-gradient(180deg, #fff, #cfe6f3 50%, #b4d6ea 51%, #e0f0f9); }
    & .controls #close { width: 46px; color: #fff; border-radius: 0 0 4px 0; background: linear-gradient(180deg, #f2a48e, #d9492b 50%, #c23214 51%, #e6714f); }
  `);

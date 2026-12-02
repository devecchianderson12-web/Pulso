  // ---------- themes/hills.js ----------
  registerTheme('hills', {
      name: 'Colinas', bar: '#a9d36c', panel: '#eaf4d9', chat: '#7cc1ee', raised: '#f3f9e8', high: '#d9ecbc',
      incoming: '#ffffffe6', outgoing: '#dcf2ad', composer: '#ffffff', accent: '#3d8a1e', selected: '#bfe08a',
      onAccent: '#ffffff', rows: 10, highlight: 'rgba(120, 180, 50, .3)', text: '#1b3312', muted: '#4b6339',
      lockRadius: 14, card: 'linear-gradient(180deg, #ffffffcc, #e4f2cf)',
      frame: 'linear-gradient(180deg, #c3e293, #93c655)',
      screen: `${CLOUDS}, radial-gradient(90% 34% at 15% 72%, #a6c63a 60%, transparent 61%),
        radial-gradient(120% 50% at 70% 100%, #8fb52a 62%, #7fa322 63%, transparent 64%), linear-gradient(180deg, #2c7fdc, #79bdf0 62%)`,
      layout: `${noWallpaper}
        ${floatingCards(12)}
        ${BUBBLE} { border-radius: 10px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(70, 120, 40, .45); }
        ${LIST_BOX}, ${CHAT_BOX} { border: 1px solid #5f8f2c; }
        ${CHAT_BOX} { background: ${CLOUDS}, radial-gradient(90% 30% at 15% 88%, #a6c63a 60%, transparent 61%),
          radial-gradient(120% 40% at 70% 108%, #8fb52a 62%, #7fa322 63%, transparent 64%), linear-gradient(180deg, #2c7fdc, #a4d3f4 78%); }
        #main { background: transparent !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, #d7ecb4, #a9d36c 50%, #93c655 51%, #c3e293) !important; border-bottom: 1px solid #5f8f2c; }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: linear-gradient(90deg, #c3e293, #93c655) !important; }
        ${RAIL_ITEM} { border-radius: 8px !important; }
        ${glossyRows('#f6fbec', '#bfe08a', 'rgba(95, 143, 44, .5)')}
        ${COMPOSER} { border-radius: 8px !important; border: 1px solid #5f8f2c; }`,
    });
  registerTitlebar('hills', `
    & { --accent: #3a9a3a; --fg: #173a52; }
    & .bar { background: linear-gradient(180deg, #d7ecb4, #a9d36c 50%, #93c655 51%, #c3e293); }
    & .controls { padding-right: 8px; align-items: flex-start; }
    & .controls button { width: 32px; height: 20px; color: #173a52; border: 1px solid rgba(40, 80, 110, .5); border-top: 0; background: linear-gradient(180deg, #fff, #cfe6f3 50%, #b4d6ea 51%, #e0f0f9); }
    & .controls #close { width: 46px; color: #fff; border-radius: 0 0 4px 0; background: linear-gradient(180deg, #f2a48e, #d9492b 50%, #c23214 51%, #e6714f); }
  `);

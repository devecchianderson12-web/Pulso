  // ---------- themes/y2k.js ----------
  registerTheme('y2k', {
      name: 'Y2K lavanda', bar: '#a79bf2', panel: '#ece8ff', chat: '#f6f4ff', raised: '#d9d3ff', high: '#c9c0ff',
      incoming: '#ffffff', outgoing: '#d5ccff', composer: '#ffffff', accent: '#8a3fd1', selected: '#c9b6ff',
      onAccent: '#ffffff', rows: 24, highlight: 'rgba(198, 111, 214, .3)', text: '#33278f', muted: '#5f53b8',
      font: 'Bahnschrift, "Segoe UI", sans-serif', lockRadius: 28, card: 'linear-gradient(180deg, #f6f4ff, #d9d3ff)',
      inBg: 'linear-gradient(180deg, #ffffff, #eeeaff)', outBg: 'linear-gradient(180deg, #e7e1ff, #c6bbff)',
      frame: 'linear-gradient(135deg, #a79bf2, #6f62d8 45%, #b9b0f5)',
      layout: `${noWallpaper}
        ${floatingCards(26)}
        ${BUBBLE} { border-radius: 18px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 2px solid #7d6be0; }
        ${LIST_BOX}, ${CHAT_BOX} { border: 3px solid #efeaff; box-shadow: 0 0 0 2px #6f62d8; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, #a79bf2, #6a5ae0 55%, #8f80ea) !important;
          clip-path: polygon(0 0, 100% 0, calc(100% - 26px) 100%, 0 100%); }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: linear-gradient(90deg, #d9d3ff, #a79bf2) !important; }
        ${headerText('#ffffff', '#ecE8ff')}
        ${RAIL_ITEM} { border-radius: 50% !important; }
        ${glossyRows('#d5ccff', '#c66fd6', '#7d6be0')}
        ${ROWS} { border-width: 2px; border-radius: 24px !important; }
        ${COMPOSER} { border-radius: 24px !important; border: 2px solid #7d6be0; }
        [role="tab"] { border-radius: 99px !important; border: 2px solid #7d6be0 !important; background: linear-gradient(180deg, #d9d3ff, #a79bf2) !important; }`,
    });
  registerTitlebar('y2k', `
    & { --accent: #c66fd6; --fg: #ffffff; font-family: Bahnschrift, "Segoe UI", sans-serif; }
    & .bar { background: linear-gradient(180deg, #d9d3ff, #8f80ea 55%, #a79bf2); }
    & .brand span { font-family: Bahnschrift, "Segoe UI", sans-serif; text-shadow: 0 1px 2px #3b2fa8; }
    & .controls { align-items: center; gap: 5px; padding-right: 10px; }
    & .controls button { width: 28px; height: 28px; border-radius: 50%; color: #fff; border: 2px solid #efeaff; background: radial-gradient(circle at 35% 25%, #d7d0ff, #7d6be0 65%); }
    & .controls #close { background: radial-gradient(circle at 35% 25%, #f3c3f7, #b04fc4 65%); }
  `);

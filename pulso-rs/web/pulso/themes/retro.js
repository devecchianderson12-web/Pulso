  // ---------- themes/retro.js ----------
  registerTheme('retro', {
      name: 'Consola retro', bar: '#d8d3bd', panel: '#d9d4be', chat: '#e4e0cc', raised: '#c7c2aa', high: '#b9d08c',
      incoming: '#f1eedd', outgoing: '#c6e486', composer: '#f1eedd', accent: '#d42f7d', selected: '#a9c864',
      onAccent: '#ffffff', rows: 4, highlight: 'rgba(120, 160, 40, .35)', text: '#25301f', muted: '#566049',
      font: 'Consolas, "Lucida Console", monospace', lockRadius: 8, card: 'linear-gradient(180deg, #e6e1cb, #cfcab2)',
      frame: `linear-gradient(#2c3d42 1px, transparent 1px) 0 0 / 26px 26px, linear-gradient(90deg, #2c3d42 1px, transparent 1px) 0 0 / 26px 26px, #1c2a2e`,
      layout: `${noWallpaper}
        ${floatingCards(10)}
        ${BUBBLE} { border-radius: 3px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid #8b8a6e; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), 1px 1px 0 #a8a68c; }
        ${LIST_BOX}, ${CHAT_BOX} { border: 2px solid #8b8a6e; box-shadow: inset 0 0 0 2px #f1eedd; }
        ${CHAT_BOX} { background: repeating-linear-gradient(0deg, transparent 0 3px, rgba(60, 70, 40, .05) 3px 4px), #e4e0cc; }
        #main { background: transparent !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, #1d3a12, #2d5a1a 60%, #1d3a12) !important; border-bottom: 2px solid #8b8a6e; }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: linear-gradient(90deg, #e6e1cb, #bdb8a0) !important; border-right: 2px solid #8b8a6e; }
        ${CHAT_HEADER}, ${LIST_HEADER} { --WDS-content-default: #c6f07a !important; --WDS-content-deemphasized: #9ccf5a !important;
          --WDS-content-action-default: #c6f07a !important; color: #c6f07a; }
        ${RAIL_ITEM} { border-radius: 4px !important; }
        ${ROWS} { --WDS-surface-default: #e9e5d2 !important; --WDS-surface-highlight: #b9d08c !important; border: 1px solid #8b8a6e; border-radius: 4px !important;
          box-shadow: inset 0 1px 0 #fff, 1px 1px 0 #a8a68c; }
        #pane-side { background: transparent !important; }
        ${COMPOSER} { border-radius: 4px !important; border: 1px solid #8b8a6e; box-shadow: inset 1px 1px 2px rgba(0, 0, 0, .25); }
        [role="tab"] { border-radius: 3px !important; border: 1px solid #8b8a6e !important; }`,
    });
  registerTitlebar('retro', `
    & { --accent: #e83e8c; --fg: #25301f; font-family: Consolas, monospace; }
    & .bar { background: linear-gradient(180deg, #e6e1cb, #cfcab2); border-bottom: 1px solid #8b8a6e; }
    & .brand span { font-family: Consolas, monospace; letter-spacing: 1px; }
    & .controls { align-items: center; gap: 4px; padding-right: 8px; }
    & .controls button { width: 28px; height: 22px; color: #25301f; border: 1px solid #8b8a6e; border-radius: 4px; background: linear-gradient(180deg, #f1eedd, #c7c2aa); box-shadow: inset 0 1px 0 #fff; }
    & .controls #close { background: linear-gradient(180deg, #f39bc3, #e83e8c); color: #fff; }
  `);

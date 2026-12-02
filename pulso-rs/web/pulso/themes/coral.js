  // ---------- themes/coral.js ----------
  // Dark smoked glass with a glowing coral accent.
  registerTheme('coral', {
      name: 'Coral nocturno', bar: '#2a2f38', panel: '#1f232a', chat: '#22262d', raised: '#2a2f37', high: '#343a44',
      incoming: '#2c3139', outgoing: '#e9594a', composer: '#ffffff0f', accent: '#ff6b5a', selected: '#ff6b5a38',
      onAccent: '#ffffff', rows: 10, highlight: 'rgba(255, 255, 255, .05)', text: '#eceef2', muted: '#9ca3af',
      font: '"Segoe UI Variable Display", "Segoe UI", sans-serif', lockRadius: 18, card: 'linear-gradient(180deg, #2c313a, #1c1f25)',
      outBg: 'linear-gradient(180deg, #ff806e, #e5503f)',
      frame: 'radial-gradient(70% 50% at 50% -10%, #4a5160, transparent 70%), linear-gradient(180deg, #2a2f38, #15181d)',
      layout: `${noWallpaper}
        ${floatingCards(18)}
        ${seeThrough}
        ${LIST_BOX}, ${CHAT_BOX} { border: 1px solid rgba(255, 255, 255, .09); backdrop-filter: blur(10px);
          box-shadow: 0 24px 60px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .06); }
        ${LIST_BOX} { background: linear-gradient(180deg, rgba(44, 49, 58, .94), rgba(28, 31, 37, .96)); }
        ${CHAT_BOX} { background: radial-gradient(90% 50% at 30% 0, rgba(255, 255, 255, .05), transparent 70%), linear-gradient(180deg, rgba(34, 38, 45, .96), rgba(25, 28, 33, .98)); }
        ${RAIL} { background: transparent !important; }
        ${RAIL_ITEM} { border-radius: 10px !important; }
        ${RAIL_ACTIVE} { background: rgba(255, 107, 90, .22) !important; box-shadow: 0 0 0 1px rgba(255, 130, 110, .55), 0 0 18px rgba(255, 90, 70, .35); }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: transparent !important; border-bottom: 1px solid rgba(255, 255, 255, .06); }
        ${LIST_HEADER} header { background: transparent !important; }
        ${LIST_HEADER} h1 { text-shadow: 0 0 14px rgba(255, 255, 255, .4); }
        #pane-side { background: transparent !important; }
        ${ROWS} { --WDS-surface-default: transparent !important; --WDS-surface-highlight: rgba(255, 255, 255, .05) !important;
          margin: 0 8px; border: 1px solid transparent; border-radius: 10px !important; }
        ${SELECTED_ROW} { background: rgba(255, 107, 90, .2) !important; border-color: rgba(255, 130, 110, .6);
          box-shadow: 0 0 18px rgba(255, 90, 70, .3), inset 0 1px 0 rgba(255, 255, 255, .08); }
        ${BUBBLE} { border-radius: 12px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(255, 255, 255, .07); }
        ${OUT_BUBBLE} { border-color: rgba(255, 160, 140, .5); box-shadow: 0 0 16px rgba(255, 90, 70, .3); }
        ${COMPOSER} { border-radius: 12px !important; border: 1px solid rgba(255, 255, 255, .12); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .06); }
        [role="tab"] { border-radius: 99px !important; border: 1px solid rgba(255, 255, 255, .1) !important; background: rgba(255, 255, 255, .05) !important; }
        ${TAB_ON} { background: linear-gradient(180deg, #ffb3a6, #ff8a78) !important; box-shadow: 0 0 16px rgba(255, 107, 90, .55); }
        ${TAB_ON}, ${TAB_ON} * { color: #3a0d07 !important; }`,
    });
  registerTitlebar('coral', `
    & { --accent: #ff6b5a; font-family: "Segoe UI Variable Display", "Segoe UI", sans-serif; }
    & .bar { background: radial-gradient(50% 300% at 50% -120%, #4a5160, transparent 70%), #2a2f38; }
    & .brand span { text-shadow: 0 0 10px rgba(255, 255, 255, .4); }
    & .pill { color: #fff; box-shadow: 0 0 12px rgba(255, 107, 90, .6); }
    & .controls { align-items: center; gap: 4px; padding-right: 8px; }
    & .controls button { width: 34px; height: 26px; border-radius: 8px; color: #c5cad3; }
    & .controls button:hover { background: rgba(255, 255, 255, .08); }
    & .controls #close:hover { background: #ff6b5a; color: #fff; box-shadow: 0 0 16px rgba(255, 107, 90, .65); }
  `);

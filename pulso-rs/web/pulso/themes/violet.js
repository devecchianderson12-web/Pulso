  // ---------- themes/violet.js ----------
  // Deep violet dashboard: floating cards over a night mountain range.
  const MOUNTAINS = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 300V185l110-55 95 42 150-112 115 84 95-42 150 118 125-72 160 92v60z" fill="#3b2b6e" fill-opacity=".6"/><path d="M0 300v-58l170-52 140 48 185-92 160 92 140-42 205 72v32z" fill="#1b1436" fill-opacity=".92"/></svg>');
  registerTheme('violet', {
      name: 'Violeta', bar: '#0d0b1e', panel: '#16132c', chat: '#110e24', raised: '#1d1938', high: '#272247',
      incoming: '#1f1b3a', outgoing: '#6d42f5', composer: '#ffffff0d', accent: '#7c5cff', selected: '#7c5cff40',
      onAccent: '#ffffff', rows: 12, highlight: 'rgba(124, 92, 255, .12)', text: '#eeeaff', muted: '#a29ec4',
      font: '"Segoe UI Variable Display", "Segoe UI", sans-serif', lockRadius: 20, card: '#16132ce6',
      outBg: 'linear-gradient(135deg, #8b6bff, #6236e8)',
      frame: `${MOUNTAINS} center bottom / 100% 36% no-repeat, radial-gradient(60% 45% at 82% 100%, rgba(140, 80, 220, .5), transparent 70%), linear-gradient(180deg, #0b0a1a, #141030 55%, #2a1d50)`,
      layout: `${noWallpaper}
        ${floatingCards(18)}
        ${seeThrough}
        ${LIST_BOX}, ${CHAT_BOX} { background: rgba(20, 17, 42, .84); border: 1px solid rgba(160, 140, 255, .14); backdrop-filter: blur(14px);
          box-shadow: 0 20px 50px rgba(0, 0, 0, .45); }
        ${RAIL} { margin: 10px 0 10px 8px; height: calc(100% - 20px); border-radius: 20px; overflow: hidden;
          background: rgba(24, 20, 48, .88) !important; border: 1px solid rgba(160, 140, 255, .16); }
        ${RAIL_ITEM} { border-radius: 12px !important; }
        ${RAIL_ACTIVE} { background: linear-gradient(180deg, #8f6bff, #6a3ff0) !important; box-shadow: 0 6px 18px rgba(124, 92, 255, .55); }
        ${RAIL_ACTIVE_ICON} { color: #ffffff !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: transparent !important; border-bottom: 1px solid rgba(160, 140, 255, .1); }
        ${LIST_HEADER} header { background: transparent !important; }
        #pane-side { background: transparent !important; }
        ${ROWS} { --WDS-surface-default: transparent !important; margin: 0 8px; border-radius: 12px !important; }
        ${SELECTED_ROW} { background: rgba(124, 92, 255, .18) !important; box-shadow: inset 3px 0 0 #7c5cff; }
        ${BUBBLE} { border-radius: 14px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(160, 140, 255, .12); }
        ${OUT_BUBBLE} { border-color: transparent; box-shadow: 0 6px 18px rgba(124, 92, 255, .35); }
        ${COMPOSER} { border-radius: 14px !important; border: 1px solid rgba(160, 140, 255, .16); }
        [role="tab"] { border-radius: 10px !important; }
        ${TAB_ON} { background: #7c5cff !important; box-shadow: 0 4px 14px rgba(124, 92, 255, .45); }
        ${TAB_ON}, ${TAB_ON} * { color: #ffffff !important; }`,
    });
  registerTitlebar('violet', `
    & { --accent: #7c5cff; font-family: "Segoe UI Variable Display", "Segoe UI", sans-serif; }
    & .bar { background: #0d0b1e; }
    & .pill { color: #fff; box-shadow: 0 4px 14px rgba(124, 92, 255, .5); }
    & .controls { padding-right: 10px; }
    & .controls button { width: 24px; color: transparent; background: radial-gradient(circle, var(--dot) 6.5px, transparent 7px); }
    & .controls svg { width: 7px; height: 7px; stroke-width: 1.6; }
    & #minimize { --dot: #3f6bff; }
    & #maximize { --dot: #6a4cf0; }
    & #close { --dot: #ff4f8b; }
    & .controls button:hover, & .controls #close:hover, & .controls button:active, & .controls #close:active { color: #0d0b1e; background: radial-gradient(circle, var(--dot) 6.5px, transparent 7px); filter: brightness(1.2); }
  `);

  // ---------- themes/vista.js ----------
  // Glass menu over a bright blue sky: glossy white-rimmed buttons and see-through panes.
  const VISTA_SKY = `${svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="230"><text x="0" y="190" font-family="Segoe UI, sans-serif" font-size="210" fill="#fff" fill-opacity=".1" letter-spacing="-4">pulso</text></svg>')} right 2% bottom -4% / 62% auto no-repeat,
    linear-gradient(112deg, transparent 28%, rgba(255, 255, 255, .16) 36%, transparent 44%, transparent 56%, rgba(255, 255, 255, .1) 63%, transparent 71%),
    radial-gradient(45% 32% at 10% 6%, rgba(255, 255, 255, .5), transparent 70%),
    radial-gradient(120% 95% at 65% 35%, #3f90f3, #0d58d4 55%, #0636a2)`;
  registerTheme('vista', {
      name: 'Vidrio azul', bar: '#1c6ce0', panel: '#2a6fd8', chat: '#1f63d0', raised: '#3479de', high: '#4a8ff0',
      incoming: '#ffffff33', outgoing: '#2f7fe8', composer: '#ffffff2e', accent: '#ffffff', selected: '#ffffff47',
      onAccent: '#0b4fc0', rows: 6, highlight: 'rgba(255, 255, 255, .2)', text: '#ffffff', muted: '#dbe9ff',
      font: '"Segoe UI", Tahoma, sans-serif', lockRadius: 10, card: glass(0.42, 0.22, 0.12, 0.26),
      inBg: glass(0.42, 0.2, 0.1, 0.24), outBg: 'linear-gradient(180deg, #82bfff, #3d8cf2 48%, #2470e0 52%, #4d98f5)',
      frame: VISTA_SKY,
      layout: `${noWallpaper}
        ${floatingCards(12)}
        ${seeThrough}
        ${LIST_BOX}, ${CHAT_BOX} { border: 2px solid rgba(255, 255, 255, .78); backdrop-filter: blur(8px);
          box-shadow: 0 18px 44px rgba(0, 30, 110, .45), inset 0 1px 0 rgba(255, 255, 255, .9), inset 0 0 0 1px rgba(255, 255, 255, .25); }
        ${LIST_BOX} { background: linear-gradient(180deg, rgba(255, 255, 255, .26), rgba(255, 255, 255, .1)); }
        ${CHAT_BOX} { background: linear-gradient(160deg, rgba(255, 255, 255, .32), rgba(255, 255, 255, .13) 40%, rgba(255, 255, 255, .07)); }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: ${glass(0.36, 0.16, 0.06, 0.16)} !important; border-bottom: 1px solid rgba(255, 255, 255, .6); }
        ${LIST_HEADER} header { background: transparent !important; }
        ${RAIL} { background: linear-gradient(90deg, rgba(255, 255, 255, .22), rgba(255, 255, 255, .06)) !important; border-right: 1px solid rgba(255, 255, 255, .45); }
        ${RAIL_ITEM} { border-radius: 6px !important; }
        ${RAIL_ACTIVE} { background: ${glass(0.62, 0.32, 0.18, 0.36)} !important; box-shadow: 0 0 0 1px #fff, 0 0 12px rgba(255, 255, 255, .6); }
        #pane-side { background: transparent !important; }
        ${ROWS} { --WDS-surface-default: transparent !important; --WDS-surface-highlight: rgba(255, 255, 255, .2) !important;
          margin: 0 8px; border: 1px solid rgba(255, 255, 255, .78); border-radius: 6px !important;
          background-image: ${glass(0.38, 0.16, 0.05, 0.18)}; box-shadow: 0 2px 6px rgba(0, 40, 130, .35), inset 0 1px 0 rgba(255, 255, 255, .85); }
        ${SELECTED_ROW} { background-image: ${glass(0.52, 0.3, 0.2, 0.36)}; box-shadow: 0 0 14px rgba(255, 255, 255, .55), inset 0 1px 0 #fff; }
        #pane-side span, header[data-testid="conversation-header"] span, ${LIST_HEADER} span, ${LIST_HEADER} h1 { text-shadow: 0 1px 2px rgba(0, 35, 110, .5); }
        ${BUBBLE} { border-radius: 8px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(255, 255, 255, .78);
          box-shadow: 0 2px 8px rgba(0, 40, 130, .3), inset 0 1px 0 rgba(255, 255, 255, .8); }
        ${COMPOSER} { border-radius: 6px !important; border: 1px solid rgba(255, 255, 255, .78);
          background-image: linear-gradient(180deg, rgba(255, 255, 255, .3), rgba(255, 255, 255, .12)) !important; box-shadow: inset 0 1px 2px rgba(0, 30, 100, .25); }
        [role="tab"] { border-radius: 6px !important; border: 1px solid rgba(255, 255, 255, .78) !important; background: ${glass(0.38, 0.14, 0.04, 0.16)} !important; }
        ${TAB_ON} { background: ${glass(0.78, 0.5, 0.34, 0.55)} !important; }
        ${TAB_ON}, ${TAB_ON} * { color: #0b4fc0 !important; text-shadow: none !important; }
        [data-testid="chatlist-e2e-message"] * { color: #e8f2ff !important; }`,
    });
  registerTitlebar('vista', `
    & { --accent: #ffffff; --fg: #ffffff; font-family: "Segoe UI", Tahoma, sans-serif; }
    & .bar { background: radial-gradient(40% 300% at 8% 0, rgba(255, 255, 255, .4), transparent 70%), linear-gradient(180deg, #5aa2f6, #2675e8 60%, #1c6ce0); }
    & .brand span { text-shadow: 0 1px 3px rgba(0, 30, 100, .6); }
    & .pill { color: #0b4fc0; box-shadow: inset 0 -6px 8px rgba(11, 79, 192, .18); }
    & .controls { align-items: center; gap: 4px; padding-right: 8px; }
    & .controls button { width: 34px; height: 24px; border-radius: 5px; color: #fff; border: 1px solid rgba(255, 255, 255, .85); background: linear-gradient(180deg, rgba(255, 255, 255, .45), rgba(255, 255, 255, .15) 48%, rgba(255, 255, 255, .04) 52%, rgba(255, 255, 255, .2)); box-shadow: 0 1px 4px rgba(0, 30, 100, .35), inset 0 1px 0 rgba(255, 255, 255, .8); }
    & .controls button:hover { background: linear-gradient(180deg, rgba(255, 255, 255, .72), rgba(255, 255, 255, .38) 48%, rgba(255, 255, 255, .22) 52%, rgba(255, 255, 255, .42)); }
    & .controls #close:hover { background: linear-gradient(180deg, #f8a48e, #e0442a 48%, #c3301a 52%, #e86a4c); color: #fff; }
  `);

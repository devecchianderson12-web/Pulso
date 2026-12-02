  // ---------- themes/emerald.js ----------
  // Emerald glass capsules on black; the open chat's row turns white and joins the white chat.
  const STARS = 'radial-gradient(1px 1px at 22% 12%, #fff, transparent), radial-gradient(1px 1px at 36% 6%, #fff, transparent), radial-gradient(1px 1px at 47% 9%, #fff, transparent), radial-gradient(1.5px 1.5px at 63% 4%, #fff, transparent), radial-gradient(1px 1px at 78% 14%, #fff, transparent), radial-gradient(1px 1px at 12% 30%, #fff, transparent), radial-gradient(1px 1px at 88% 34%, #fff, transparent)';

  registerTheme('emerald', {
      name: 'Esmeralda', bar: '#000000', panel: '#ffffff', chat: '#f4f7f6', raised: '#ffffff', high: '#eaf2ee',
      incoming: '#ffffff', outgoing: '#d2f1e3', composer: '#eef3f1', accent: '#0c8a64', selected: '#d2f1e3',
      onAccent: '#ffffff', rows: 99, highlight: 'rgba(12, 138, 100, .08)', text: '#0f2a20', muted: '#5a6f66',
      listText: '#ffffff', listMuted: 'rgba(255, 255, 255, .72)', preview: '#0b6a50',
      font: '"Segoe UI Variable Display", "Segoe UI", sans-serif', lockRadius: 28, card: '#ffffff',
      frame: `${STARS}, radial-gradient(75% 55% at 50% -5%, #0d7e5e, #06402f 45%, transparent 80%), #000`,
      // The list sits on green glass, so it takes its own light-on-dark colors.
      zones: [['.two > div:has(> #side) *, .two > header[data-testid="chatlist-header"] *', {
        accent: '#ffffff', selected: '#ffffff33', onAccent: '#0a5c45', panel: '#ffffff00', chat: '#ffffff00', raised: '#ffffff1f',
        high: '#ffffff2e', incoming: '#ffffff1f', outgoing: '#ffffff2e', composer: '#ffffff1f', bar: '#ffffff00',
        highlight: 'rgba(255, 255, 255, .1)', text: '#ffffff', muted: '#cfeee2',
      }]],
      layout: `${noWallpaper}
        ${seeThrough}
        ${RAIL} { margin: 10px 0 10px 10px; height: calc(100% - 20px); border-radius: 30px; overflow: hidden;
          background: linear-gradient(180deg, #13916c, #0b6a50 45%, #074634) !important; border: 1px solid rgba(255, 255, 255, .22);
          box-shadow: 0 20px 50px rgba(0, 0, 0, .5), inset 0 1px 0 rgba(255, 255, 255, .25); }
        ${RAIL_ITEM} { border-radius: 50% !important; background-color: rgba(255, 255, 255, .12) !important; }
        ${RAIL_ACTIVE} { background-color: #ffffff !important; }
        ${RAIL_ACTIVE_ICON} { color: #0a1f18 !important; }
        ${LIST_BOX} { margin: 10px 0 10px 10px; height: calc(100% - 20px); border-radius: 30px 0 0 30px; overflow: hidden;
          background: linear-gradient(180deg, #13916c, #0b6a50 45%, #074634); border: 1px solid rgba(255, 255, 255, .22); border-right: 0;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, .25); }
        /* Drawers stay in the page while closed: only their open content gets painted. */
        ${LEFT_DRAWER} { margin: 10px 0 10px 84px; height: calc(100% - 20px); border-radius: 30px 0 0 30px; overflow: hidden; }
        ${MIDDLE_OPEN} { margin: 10px 10px 10px 0; height: calc(100% - 20px); border-radius: 26px 30px 30px 26px; overflow: hidden; background: #f4f7f6; }
        ${NO_DRAWER_LINES}
        ${CHAT_BOX} { margin: 10px 10px 10px 0; height: calc(100% - 20px); border-radius: 26px 30px 30px 26px; overflow: hidden;
          background: #f4f7f6; box-shadow: 0 20px 50px rgba(0, 0, 0, .5); }
        ${CHAT_HEADER} { background: #ffffff !important; border-bottom: 1px solid #e3ebe7; }
        ${LIST_HEADER} { background: transparent !important; }
        ${LIST_HEADER} header { background: transparent !important; }
        [data-testid="chat-list-search-container"] div { border-radius: 99px !important; }
        #pane-side { background: transparent !important; }
        ${ROWS} { --WDS-surface-default: transparent !important; margin: 0 0 0 12px; border-radius: 99px 0 0 99px !important;
          background-image: linear-gradient(90deg, rgba(255, 255, 255, .12), rgba(255, 255, 255, .06)); border: 1px solid rgba(255, 255, 255, .1); border-right: 0; }
        ${SELECTED_ROW} { background: #ffffff !important; border-color: #ffffff; }
        /* No scrollbar between the open chat's row and the chat, so the white joins up. */
        #pane-side::-webkit-scrollbar { width: 0 !important; }
        ${SELECTED_ROW}, ${SELECTED_ROW} * { --WDS-content-default: #0a1f18 !important; --WDS-content-action-default: #0a1f18 !important;
          --WDS-content-deemphasized: #4b5f57 !important; --WDS-accent: #0c8a64 !important; --WDS-content-on-accent: #ffffff !important; }
        ${BUBBLE} { border-radius: 16px !important; }
        [data-testid="msg-container"] > div:first-of-type { box-shadow: 0 2px 10px rgba(10, 60, 40, .1); }
        [data-testid="quoted-message"] > div { background-color: rgba(12, 138, 100, .08) !important; }
        ${COMPOSER} { border-radius: 99px !important; }
        [role="tab"] { border-radius: 99px !important; }
        ${TAB_ON} { background: #ffffff !important; }
        ${TAB_ON}, ${TAB_ON} * { color: #0a3d2f !important; }`,
    });
  registerTitlebar('emerald', `
    & { --accent: #ffffff; font-family: "Segoe UI Variable Display", "Segoe UI", sans-serif; }
    & .bar { background: radial-gradient(45% 420% at 50% -160%, #0d7e5e, transparent 80%), #000; }
    & .pill { color: #0a5c45; }
    & .controls { align-items: center; gap: 6px; padding-right: 10px; }
    & .controls button { width: 28px; height: 28px; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, .12); border: 1px solid rgba(255, 255, 255, .22); }
    & .controls button:hover { background: rgba(255, 255, 255, .26); }
    & .controls #close:hover { background: #fff; color: #0a3d2f; }
  `);

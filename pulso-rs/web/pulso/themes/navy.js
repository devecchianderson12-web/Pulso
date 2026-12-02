  // ---------- themes/navy.js ----------
  // Navy settings console: one rounded card, darkest icon rail, pill rows and outlined buttons.
  registerTheme('navy', {
      name: 'Marino', bar: '#0d1424', panel: '#141c2e', chat: '#1a2335', raised: '#1f2940', high: '#2a3548',
      incoming: '#243049', outgoing: '#5048e5', composer: '#2a3548', accent: '#5b52f0', selected: '#2a3548',
      onAccent: '#ffffff', rows: 30, highlight: 'rgba(255, 255, 255, .05)', text: '#f1f4fa', muted: '#97a1b6',
      font: '"Segoe UI Variable Text", "Segoe UI", sans-serif', lockRadius: 26, card: '#141c2e',
      frame: '#0d1424',
      layout: `${noWallpaper}
        ${seeThrough}
        #app { letter-spacing: .2px; }
        ${RAIL} { margin: 10px 0 10px 10px; height: calc(100% - 20px); border-radius: 26px 0 0 26px; overflow: hidden; background: #0a0f1c !important; }
        ${LIST_BOX} { margin: 10px 0; height: calc(100% - 20px); overflow: hidden; background: #141c2e; }
        ${LEFT_DRAWER} { margin: 10px 0 10px 74px; height: calc(100% - 20px); overflow: hidden; }
        ${MIDDLE_OPEN} { margin: 10px 10px 10px 0; height: calc(100% - 20px); border-radius: 0 26px 26px 0; overflow: hidden; background: #1a2335; }
        ${NO_DRAWER_LINES}
        ${CHAT_BOX} { margin: 10px 10px 10px 0; height: calc(100% - 20px); border-radius: 0 26px 26px 0; overflow: hidden;
          background: #1a2335; border-left: 1px solid rgba(255, 255, 255, .05); }
        ${RAIL_ITEM} { border-radius: 50% !important; }
        ${RAIL_ACTIVE} { background: #2a3346 !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: transparent !important; border-bottom: 1px solid rgba(255, 255, 255, .08); }
        ${LIST_HEADER} header { background: transparent !important; }
        header[data-testid="conversation-header"] button:not([data-testid="conversation-info-header-button"]) { border: 1.5px solid rgba(255, 255, 255, .7) !important; border-radius: 99px !important; }
        [data-testid="chat-list-search-container"] div { border-radius: 30px !important; }
        #pane-side { background: transparent !important; }
        ${ROWS} { --WDS-surface-default: transparent !important; --WDS-surface-highlight: rgba(255, 255, 255, .05) !important;
          margin: 0 10px; border-radius: 30px !important; }
        ${SELECTED_ROW} { background: #2a3548 !important; }
        ${BUBBLE} { border-radius: 14px !important; }
        ${COMPOSER} { border-radius: 30px !important; }
        [role="tab"] { border-radius: 6px !important; background: #2f3a4e !important; }
        ${TAB_ON} { background: #46526a !important; }
        [role="tab"], [role="tab"] * { color: #f1f4fa !important; }`,
    });
  registerTitlebar('navy', `
    & { --accent: #5b52f0; font-family: "Segoe UI Variable Text", "Segoe UI", sans-serif; }
    & .bar { background: #0d1424; }
    & .pill { color: #fff; }
    & .controls { align-items: center; gap: 6px; padding-right: 10px; }
    & .controls button { width: 28px; height: 28px; border-radius: 50%; color: #e6eaf3; border: 1.5px solid rgba(255, 255, 255, .7); }
    & .controls button:hover { background: #2a3548; }
    & .controls #close:hover { background: #5b52f0; border-color: #5b52f0; color: #fff; }
  `);

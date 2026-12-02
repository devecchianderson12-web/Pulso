  // ---------- themes/neumorph.js ----------
  registerTheme('neumorph', {
      name: 'Neumórfico', bar: '#22252b', panel: '#22252b', chat: '#22252b', raised: '#292d34', high: '#2e323a',
      incoming: '#22252b', outgoing: '#e5484d', composer: '#22252b', accent: '#e5484d', selected: '#2e323a',
      onAccent: '#ffffff', rows: 18, highlight: 'rgba(0, 0, 0, .18)', lockRadius: 26, card: '#22252b',
      layout: `${noWallpaper}
        ${BUBBLE} { border-radius: 8px !important; }
        [data-testid="msg-container"] > div:first-of-type { box-shadow: 5px 5px 10px #16181c, -3px -3px 8px #2e323a; }
        ${ROWS} { border-radius: 18px !important; box-shadow: 5px 5px 10px #16181c, -3px -3px 8px #2e323a; }
        #pane-side { background: transparent !important; }
        ${CHAT_HEADER} { box-shadow: 0 6px 12px #16181c; }
        ${RAIL_ITEM} { border-radius: 50% !important; }
        [data-testid="navbar-primary-section"] span > div { box-shadow: 3px 3px 6px #16181c, -2px -2px 5px #2e323a; }
        ${COMPOSER} { border-radius: 26px !important; box-shadow: inset 4px 4px 8px #16181c, inset -3px -3px 7px #2e323a; }
        [role="tab"] { box-shadow: 3px 3px 6px #16181c, -2px -2px 5px #2e323a; border-color: transparent !important; }`,
    });
  registerTitlebar('neumorph', `
    & { --accent: #e5484d; }
    & .controls { align-items: center; gap: 8px; padding-right: 10px; }
    & .controls button { width: 28px; height: 28px; border-radius: 50%; color: #c8ccd4; background: #22252b; box-shadow: 3px 3px 6px #16181c, -2px -2px 5px #2e323a; }
    & .controls button:hover { background: #22252b; color: #e5484d; }
    & .controls #close:hover { background: #22252b; color: #e5484d; }
  `);

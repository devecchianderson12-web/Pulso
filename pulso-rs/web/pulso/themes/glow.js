  // ---------- themes/glow.js ----------
  // Glass components with neon edges: frosted panes stacked like layered plates, a blue glow along
  // their lower edge, glossy pill buttons and glowing selected states, on a dark slate background.
  const GLOW_PLATES = (glow) => `0 20px 44px rgba(0, 0, 0, .55),
    7px 7px 0 -1px rgba(30, 34, 46, .9), 7px 7px 0 0 rgba(150, 175, 255, .16),
    14px 14px 0 -1px rgba(26, 29, 40, .9), 14px 14px 0 0 rgba(150, 175, 255, .09),
    inset 0 1px 0 rgba(255, 255, 255, .12), inset 0 -3px 14px -6px ${glow}`;
  const GLOW_PILL = 'linear-gradient(180deg, rgba(190, 220, 255, .75), rgba(110, 160, 255, .55) 45%, rgba(70, 110, 230, .55))';
  registerTheme('glow', {
    name: 'Vidrio neón', bar: '#16181e', panel: '#1c2030', chat: '#181b25', raised: '#232838', high: '#2c3246',
    incoming: '#ffffff12', outgoing: '#3f66c8', composer: '#ffffff0d', accent: '#6aa8ff', selected: '#6aa8ff33',
    onAccent: '#08142e', rows: 12, highlight: 'rgba(120, 160, 255, .1)', text: '#e6ecff', muted: '#98a3bf',
    font: '"Segoe UI Variable Display", "Segoe UI", sans-serif', lockRadius: 18, card: '#232838e6',
    inBg: 'linear-gradient(180deg, rgba(255, 255, 255, .09), rgba(255, 255, 255, .04))',
    outBg: 'linear-gradient(180deg, rgba(130, 180, 255, .6), rgba(80, 120, 235, .5) 55%, rgba(70, 100, 220, .55))',
    frame: 'radial-gradient(55% 40% at 12% 100%, rgba(60, 130, 255, .2), transparent 70%), radial-gradient(45% 35% at 92% 0, rgba(150, 90, 255, .16), transparent 70%), linear-gradient(180deg, #1b1e26, #13151b)',
    layout: `${noWallpaper}
      ${seeThrough}
      ${LIST_BOX}, ${CHAT_BOX} { margin: 12px 26px 26px 12px; height: calc(100% - 38px); border-radius: 16px; overflow: hidden;
        background: linear-gradient(160deg, rgba(255, 255, 255, .08), rgba(255, 255, 255, .03) 45%, rgba(255, 255, 255, .05));
        border: 1px solid rgba(170, 190, 255, .28); backdrop-filter: blur(14px);
        box-shadow: ${GLOW_PLATES('rgba(80, 170, 255, .75)')}; }
      ${CHAT_BOX} { margin-left: 0; border-color: rgba(190, 160, 255, .3); box-shadow: ${GLOW_PLATES('rgba(150, 120, 255, .7)')}; }
      ${LEFT_DRAWER} { margin-top: 12px; margin-bottom: 26px; height: calc(100% - 38px); border-radius: 16px; overflow: hidden; }
      ${MIDDLE_OPEN} { margin: 12px 26px 26px 0; height: calc(100% - 38px); border-radius: 16px; overflow: hidden;
        background: rgba(255, 255, 255, .04); border: 1px solid rgba(170, 190, 255, .25); }
      ${NO_DRAWER_LINES}
      ${RAIL} { background: transparent !important; }
      ${RAIL_ITEM} { border-radius: 12px !important; }
      ${RAIL_ACTIVE} { background: rgba(110, 160, 255, .18) !important; border: 1px solid rgba(150, 195, 255, .6);
        box-shadow: 0 0 16px rgba(80, 150, 255, .55), inset 0 -2px 8px -2px rgba(120, 190, 255, .8); }
      ${RAIL_ACTIVE_ICON} { color: #dbe9ff !important; }
      ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, rgba(255, 255, 255, .06), transparent) !important;
        border-bottom: 1px solid rgba(170, 190, 255, .16); }
      ${LIST_HEADER} header { background: transparent !important; }
      [data-testid="chat-list-search-container"] div { border-radius: 12px !important; }
      #pane-side { background: transparent !important; }
      ${ROWS} { --WDS-surface-default: transparent !important; --WDS-surface-highlight: rgba(120, 160, 255, .08) !important;
        margin: 0 8px; border-radius: 12px !important; border: 1px solid transparent; }
      ${SELECTED_ROW} { background: linear-gradient(180deg, rgba(130, 170, 255, .16), rgba(90, 130, 255, .08)) !important;
        border-color: rgba(140, 185, 255, .55); box-shadow: 0 0 18px rgba(80, 150, 255, .3), inset 0 -2px 10px -3px rgba(100, 180, 255, .75); }
      ${BUBBLE} { border-radius: 14px !important; }
      [data-testid="msg-container"] > div:first-of-type { border: 1px solid rgba(180, 200, 255, .2); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .08); }
      ${OUT_BUBBLE} { border-color: rgba(170, 210, 255, .6); box-shadow: 0 0 16px rgba(80, 150, 255, .35), inset 0 1px 0 rgba(255, 255, 255, .35); }
      ${COMPOSER} { border-radius: 14px !important; border: 1px solid rgba(170, 190, 255, .3);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, .08), inset 0 -2px 10px -4px rgba(90, 170, 255, .8); }
      [role="tab"] { border-radius: 99px !important; border: 1px solid rgba(170, 190, 255, .3) !important;
        background: rgba(255, 255, 255, .05) !important; }
      ${TAB_ON} { background: ${GLOW_PILL} !important; border-color: rgba(200, 225, 255, .8) !important;
        box-shadow: 0 0 18px rgba(80, 150, 255, .6), inset 0 1px 0 rgba(255, 255, 255, .5); }
      ${TAB_ON}, ${TAB_ON} * { color: #ffffff !important; }
      /* Menus and dialogs: the same stacked glass plates. */
      ${MENU}, ${DIALOG} { background: linear-gradient(160deg, rgba(40, 46, 64, .92), rgba(26, 30, 42, .94)) !important;
        border: 1px solid rgba(170, 190, 255, .35); border-radius: 16px !important; backdrop-filter: blur(16px);
        box-shadow: ${GLOW_PLATES('rgba(80, 170, 255, .7)')} !important; }
      ${MENU_ITEM} { border-radius: 10px; margin: 2px 6px; width: calc(100% - 12px); }
      ${MENU_ITEM}:hover { background: rgba(110, 160, 255, .16) !important; box-shadow: inset 0 -2px 8px -3px rgba(110, 180, 255, .8); }
      ${AVATAR} { box-shadow: 0 0 0 2px rgba(150, 190, 255, .55), 0 0 12px rgba(80, 150, 255, .45); border-radius: 50%; }
      ${UNREAD} { background: ${GLOW_PILL} !important; color: #fff !important; box-shadow: 0 0 10px rgba(80, 150, 255, .7); }
      ${UNREAD} * { color: #fff !important; }
      ${HEADER_BUTTONS}, ${COMPOSER_BUTTONS} { border-radius: 50% !important; background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, .16), rgba(255, 255, 255, .03) 60%) !important;
        border: 1px solid rgba(160, 195, 255, .35) !important; box-shadow: 0 0 10px rgba(80, 150, 255, .25), inset 0 -2px 6px -2px rgba(110, 180, 255, .7); }
      ${SEND_BUTTON} { background: ${GLOW_PILL} !important; border-color: rgba(210, 230, 255, .85) !important; box-shadow: 0 0 16px rgba(80, 150, 255, .7) !important; }
      ${SEND_BUTTON} svg { color: #fff !important; }`,
  });
  registerTitlebar('glow', `
    & { --accent: #6aa8ff; font-family: "Segoe UI Variable Display", "Segoe UI", sans-serif; }
    & .bar { background: radial-gradient(40% 300% at 8% 0, rgba(60, 130, 255, .18), transparent 70%), #16181e; }
    & .pill { color: #fff; background: ${GLOW_PILL}; box-shadow: 0 0 12px rgba(80, 150, 255, .7); }
    & .controls { align-items: center; gap: 8px; padding-right: 12px; }
    & .controls button { width: 28px; height: 28px; border-radius: 50%; color: #cfe0ff;
      background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, .22), rgba(255, 255, 255, .05) 60%);
      border: 1px solid rgba(160, 195, 255, .45); box-shadow: 0 0 10px rgba(80, 150, 255, .35), inset 0 -2px 6px -2px rgba(110, 180, 255, .8); }
    & .controls button:hover { background: rgba(110, 160, 255, .3); box-shadow: 0 0 16px rgba(80, 150, 255, .7); }
    & .controls #close:hover { background: rgba(170, 110, 255, .45); border-color: rgba(210, 170, 255, .8); color: #fff;
      box-shadow: 0 0 16px rgba(160, 100, 255, .8); }
  `);

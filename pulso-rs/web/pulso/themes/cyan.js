  // ---------- themes/cyan.js ----------
  // Smart-home app: dark slate screens with a cyan-to-blue strip down the left edge; the open
  // section's icon sits in a white circle cut into the strip, titles in cyan, round cyan buttons.
  const CYAN_STRIP = 'linear-gradient(180deg, #62e3f6, #46b6ee 50%, #3a8fe8)';
  const CYAN_SLATE = '#3b414d';
  registerTheme('cyan', {
    name: 'Cian', bar: '#6c7380', panel: CYAN_SLATE, chat: '#353b46', raised: '#454c59', high: '#505866',
    incoming: '#4a5160', outgoing: '#2f8fd8', composer: '#ffffff12', accent: '#4fd3ef', selected: '#4fd3ef33',
    onAccent: '#0b2a36', rows: 14, highlight: 'rgba(79, 211, 239, .1)', text: '#eef3f7', muted: '#a7b0bd',
    font: '"Segoe UI Variable Display", "Segoe UI", sans-serif', lockRadius: 22, card: CYAN_SLATE,
    outBg: 'linear-gradient(135deg, #48c9ec, #2f86d8)',
    frame: 'linear-gradient(180deg, #737a87, #646b77)',
    layout: `${noWallpaper}
      ${seeThrough}
      ${RAIL} { margin: 12px 0 12px 12px; height: calc(100% - 24px); border-radius: 24px 0 0 24px; overflow: visible;
        background: ${CYAN_STRIP} !important; box-shadow: -6px 10px 30px rgba(0, 0, 0, .25); }
      ${RAIL_ITEM} { border-radius: 50% !important; }
      [data-testid="navbar-primary-section"] svg, [data-testid="navbar-footer-section"] svg { color: #ffffff !important; }
      ${RAIL_ACTIVE} { background: #ffffff !important; box-shadow: 0 0 0 7px ${CYAN_SLATE}, 0 0 0 8px rgba(255, 255, 255, .18); }
      ${RAIL_ACTIVE_ICON} { color: #3aa6ea !important; }
      ${LIST_BOX} { margin: 12px 0; height: calc(100% - 24px); overflow: hidden; background: ${CYAN_SLATE}; }
      ${CHAT_BOX} { margin: 12px 12px 12px 0; height: calc(100% - 24px); border-radius: 0 24px 24px 0; overflow: hidden;
        background: #353b46; border-left: 1px solid rgba(255, 255, 255, .06); box-shadow: 10px 10px 30px rgba(0, 0, 0, .25); }
      ${LEFT_DRAWER} { margin: 12px 0 12px 76px; height: calc(100% - 24px); overflow: hidden; }
      ${MIDDLE_OPEN} { margin: 12px 12px 12px 0; height: calc(100% - 24px); border-radius: 0 24px 24px 0; overflow: hidden; background: #353b46; }
      ${NO_DRAWER_LINES}
      ${CHAT_HEADER}, ${LIST_HEADER} { background: transparent !important; border-bottom: 1px solid rgba(255, 255, 255, .07); }
      ${LIST_HEADER} header { background: transparent !important; }
      ${LIST_HEADER} h1, header[data-testid="conversation-header"] [data-testid="conversation-info-header-chat-title-name"] { color: #5fd8f2 !important; }
      [data-testid="chat-list-search-container"] div { border-radius: 99px !important; }
      #pane-side { background: transparent !important; }
      ${ROWS} { --WDS-surface-default: transparent !important; margin: 0 10px; border-radius: 14px !important; }
      ${SELECTED_ROW} { background: rgba(79, 211, 239, .12) !important; box-shadow: inset 3px 0 0 #4fd3ef; }
      ${BUBBLE} { border-radius: 16px !important; }
      ${COMPOSER} { border-radius: 99px !important; border: 1px solid rgba(79, 211, 239, .45); }
      [role="tab"] { border-radius: 99px !important; }
      ${TAB_ON} { background: ${CYAN_STRIP} !important; }
      ${TAB_ON}, ${TAB_ON} * { color: #0b2a36 !important; }
      /* Menus and dialogs: slate cards like the app's screens. */
      ${MENU}, ${DIALOG} { background: #434a57 !important; border-radius: 18px !important; box-shadow: 0 16px 36px rgba(0, 0, 0, .35) !important; }
      ${MENU_ITEM} { border-radius: 12px; margin: 2px 6px; width: calc(100% - 12px); }
      ${MENU_ITEM}:hover { background: rgba(79, 211, 239, .16) !important; }
      ${AVATAR} { box-shadow: 0 0 0 2px #4fd3ef; border-radius: 50%; }
      ${UNREAD} { background: ${CYAN_STRIP} !important; }
      ${UNREAD} * { color: #0b2a36 !important; }
      /* Round cyan buttons, like the app's "+" and check buttons. */
      ${HEADER_BUTTONS} { border-radius: 50% !important; background: rgba(79, 211, 239, .14) !important; }
      ${HEADER_BUTTONS} svg { color: #5fd8f2 !important; }
      ${SEND_BUTTON} { border-radius: 50% !important; background: ${CYAN_STRIP} !important; box-shadow: 0 4px 12px rgba(0, 0, 0, .3); }
      ${SEND_BUTTON} svg { color: #0b2a36 !important; }`,
  });
  registerTitlebar('cyan', `
    & { --accent: #4fd3ef; font-family: "Segoe UI Variable Display", "Segoe UI", sans-serif; }
    & .bar { background: #6c7380; }
    & .brand span { color: #ffffff; }
    & .pill { color: #0b2a36; background: ${CYAN_STRIP}; }
    & .controls { align-items: center; gap: 7px; padding-right: 12px; }
    & .controls button { width: 26px; height: 26px; border-radius: 50%; color: #0b2a36; background: ${CYAN_STRIP};
      box-shadow: 0 2px 8px rgba(0, 0, 0, .25); }
    & .controls button:hover { filter: brightness(1.12); background: ${CYAN_STRIP}; }
    & .controls #close:hover { background: #ffffff; color: #3a8fe8; }
  `);

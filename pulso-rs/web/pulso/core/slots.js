  // ---------- core/slots.js: WhatsApp's regions, named once ----------
  // Themes style these names, never WhatsApp's markup directly: when WhatsApp changes, only this
  // file changes. SLOTS (below) lists them for the health check.
  // Shared pieces of the themes' layouts. WhatsApp's data-testid names are stable, its class names aren't.
  const LIST_BOX = '.two > div:has(> #side)';
  const CHAT_BOX = '.two > div:has(> #main), .two > div:has(> [data-testid="intro-panel"])';
  const BUBBLE = '[data-testid="msg-container"], [data-testid="msg-container"] > div';
  const TAILS = '[data-testid="tail-out"], [data-testid="tail-in"]';
  const RAIL_ITEM = '[data-testid="navbar-primary-section"] span > div, [data-testid="navbar-primary-section"] button';
  const COMPOSER = '[data-testid="compose-box"] span > div > div > div';
  // Only WhatsApp's default doodle pattern: a wallpaper chosen in Ajustes > Chats > Fondo shows in every theme.
  const WALLPAPER = '[data-testid^="conversation-background"]';
  const LOCK = '[data-testid="lock-screen-landing-window"]';
  const RAIL = '.two > header[data-testid="chatlist-header"]';
  const LIST_HEADER = '.two > div > header[data-testid="chatlist-header"]';
  const CHAT_HEADER = 'header[data-testid="conversation-header"], [data-testid^="drawer-"] header';
  const LEFT_DRAWER = '[data-testid="drawer-left"]';
  // Drawers stay in the page while closed (empty): only an open one gets painted.
  const MIDDLE_OPEN = '[data-testid="drawer-middle"]:has(span *)';
  // A closed drawer's border is the list/chat divider in flat themes, but a stray line between floating panels.
  const NO_DRAWER_LINES = '[data-testid^="drawer-"]:not(:has(span *)) { border-color: transparent !important; }';
  const ROWS = '#pane-side [data-testid="cell-frame-container"], [data-testid^="drawer-"] [data-testid="cell-frame-container"], [data-testid="dropdown"] [data-testid="cell-frame-container"]';
  // The open chat's row, the current rail button and the chosen filter chip.
  const SELECTED_ROW = '#pane-side [aria-selected="true"] [data-testid="cell-frame-container"]';
  const RAIL_ACTIVE = '[data-testid="navbar-primary-section"] [aria-pressed="true"], [data-testid="navbar-primary-section"] [data-navbar-item-selected="true"]';
  const RAIL_ACTIVE_ICON = '[data-testid="navbar-primary-section"] [aria-pressed="true"] svg, [data-testid="navbar-primary-section"] [data-navbar-item-selected="true"] svg';
  const TAB_ON = '[role="tab"][aria-selected="true"]';
  const OUT_BUBBLE = '.message-out [data-testid="msg-container"] > div:first-of-type';
  const SLOTS = { LIST_BOX, CHAT_BOX, BUBBLE, TAILS, RAIL_ITEM, COMPOSER, WALLPAPER, LOCK, RAIL, LIST_HEADER,
    CHAT_HEADER, LEFT_DRAWER, MIDDLE_OPEN, ROWS, SELECTED_ROW, RAIL_ACTIVE, TAB_ON, OUT_BUBBLE };

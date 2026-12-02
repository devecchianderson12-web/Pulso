  // ---------- core/theme-kit.js: building blocks the themes share ----------
  // Each theme lives in its own file under themes/ and adds itself with registerTheme(). The order of
  // the files is the order of the theme cards in the panel.
  const THEMES = {};
  const registerTheme = (id, def) => { THEMES[id] = def; };
  // Each theme also brings its own title bar (CSS nested under its [data-theme], see titlebar.js).
  const TITLEBARS = {};
  const registerTitlebar = (id, css) => { TITLEBARS[id] = css; };
  const PILLS = `${BUBBLE} { border-radius: 20px !important; }
    ${TAILS}, ${WALLPAPER} { display: none !important; }`;
  const floatingCards = (radius) => `
    ${LIST_BOX}, ${CHAT_BOX} { margin: 10px 0; height: calc(100% - 20px); border-radius: ${radius}px; overflow: hidden; }
    ${CHAT_BOX} { margin-left: 10px; margin-right: 10px; }
    ${LEFT_DRAWER} { margin-top: 10px; margin-bottom: 10px; height: calc(100% - 20px); border-radius: ${radius}px; overflow: hidden; }
    ${MIDDLE_OPEN} { margin: 10px; height: calc(100% - 20px); border-radius: ${radius}px; overflow: hidden; background: var(--WDS-background-wash-plain); }
    ${NO_DRAWER_LINES}`;

  // Chat rows drawn like glossy message bubbles. WhatsApp paints rows with these two variables,
  // so setting them on the list keeps its own hover and selected states working.
  const glossyRows = (base, active, border = 'rgba(255, 255, 255, .25)') => `
    #pane-side { background: transparent !important; }
    ${ROWS} { --WDS-surface-default: ${base} !important; --WDS-surface-highlight: ${active} !important;
      border: 1px solid ${border}; border-radius: 12px !important;
      background-image: linear-gradient(180deg, rgba(255, 255, 255, .2), rgba(255, 255, 255, .03) 50%, rgba(0, 0, 0, .18)); }`;

  const noWallpaper = `${TAILS}, ${WALLPAPER} { display: none !important; }`;
  // Panels see through to the frame, so #main and the lists stop painting their own color.
  const seeThrough = `#main, #side, #pane-side { background: transparent !important; }
    ${CHAT_BOX}, ${LIST_BOX} { background: transparent; }`;
  const headerText = (color, muted) => `${CHAT_HEADER}, ${LIST_HEADER}, ${RAIL} {
    --WDS-content-default: ${color} !important; --WDS-content-deemphasized: ${muted} !important;
    --WDS-content-action-default: ${color} !important; color: ${color}; }`;
  const CLOUDS = `radial-gradient(9% 7% at 20% 14%, #fff 60%, transparent 62%), radial-gradient(13% 8% at 27% 16%, #fff 60%, transparent 62%),
    radial-gradient(7% 5% at 15% 17%, #fff 60%, transparent 62%), radial-gradient(10% 6% at 70% 9%, #fff 60%, transparent 62%),
    radial-gradient(14% 7% at 78% 11%, #fff 60%, transparent 62%)`;
  const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  // Glossy glass: bright top half, a hard shine line, then a darker lower half.
  const glass = (top, mid, low, end) => `linear-gradient(180deg, rgba(255, 255, 255, ${top}), rgba(255, 255, 255, ${mid}) 48%, rgba(255, 255, 255, ${low}) 52%, rgba(255, 255, 255, ${end}))`;

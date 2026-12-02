  // ---------- core/start.js ----------
  function start() {
    document.head.append(baseStyle, themeStyle, shapeStyle);
    setTheme(window.pulso.theme);
    // Settings and menus open from clicks: look right away instead of waiting for the tick.
    document.addEventListener('click', () => {
      for (const delay of [100, 300, 700, 1300]) setTimeout(addPulsoRows, delay);
    }, true);
    toggleStyle(liteStyle, window.pulso.lite);
    window.addEventListener('load', updateTheme, { once: true });
    tick();
    window.pulso.updateState().then(showUpdate); // an update found before the page loaded
    scheduleTick();
  }

  activeUntil = performance.now() + ACTIVE_FOR;
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });

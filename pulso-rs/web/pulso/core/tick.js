  // ---------- core/tick.js: idle upkeep ----------
  function tick() {
    updateTheme();
    scanPromos();
    markLogin();
    addPulsoRows();
    addLookButton();
    watchChat();
    enableMessageNotifications();
    if (!popoversWatched) popoversWatched = watchPopovers();
  }

  function scheduleTick() {
    const delay = performance.now() < activeUntil ? ACTIVE_TICK : IDLE_TICK;
    setTimeout(() => {
      if (document.hidden) scheduleTick();
      else requestIdleCallback(() => { tick(); scheduleTick(); }, { timeout: 1000 });
    }, delay);
  }

  // Ticks pause while the window is hidden or covered: catch up the moment it's seen again.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });

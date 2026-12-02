  // ---------- core/animations.js ----------
  // ---------- Animations ----------
  // Only opacity and the individual translate/scale properties: the compositor runs them without
  // layout or paint, and they don't clash with the transforms WhatsApp sets on its elements.
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const POP = 'cubic-bezier(.2,.9,.25,1.08)';
  const motionOk = () => !liteStyle.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = (el, frames, duration, easing = EASE) => el.animate(frames, { duration, easing });

  function animateMessage(row) {
    if (!motionOk()) return;
    // Sent messages sit at the end of their row. Theme layouts can't change this: it's read from
    // WhatsApp's tail icon first, which every theme keeps in the DOM.
    const item = row.querySelector('.focusable-list-item');
    const out = Boolean(row.querySelector('[data-testid="tail-out"]')) ||
      (!row.querySelector('[data-testid="tail-in"]') && Boolean(item) && getComputedStyle(item).alignItems === 'flex-end');
    animate(row, [
      { opacity: 0, translate: out ? '0 46px' : '-14px 16px', scale: '.92', transformOrigin: out ? '100% 100%' : '0 100%' },
      { opacity: 1, translate: '0 0', scale: '1', transformOrigin: out ? '100% 100%' : '0 100%' },
    ], out ? 280 : 240, POP);
  }

  function animateChat(el) {
    if (!motionOk()) return;
    animate(el, [{ opacity: .3, translate: '26px 0' }, { opacity: 1, translate: '0 0' }], 230);
  }

  // Finds the row list as the closest ancestor of the last message with several children.
  function messageList(main) {
    const all = main.querySelectorAll('[data-id]');
    let el = all[all.length - 1];
    while (el && el !== main) {
      if (el.parentElement && el.parentElement.children.length > 2) return el.parentElement;
      el = el.parentElement;
    }
    return null;
  }

  // Sees only direct children of the message list: typing, scrolling and the rest of the page
  // never reach it. Batches of several rows are history loading, not new messages.
  const listObserver = new MutationObserver((records) => {
    if (performance.now() - chatOpenedAt < 500) return;
    const added = records.flatMap((r) => [...r.addedNodes]).filter((n) => n.nodeType === 1);
    if (added.length !== 1) return;
    const [row] = added;
    if (!row.nextElementSibling) animateMessage(row);
  });
  const paneObserver = new MutationObserver(() => {
    const main = document.getElementById('main');
    if (main && main !== watchedMain) animateChat(main);
    watchChat();
  });
  let watchedPane = null;
  let watchedMain = null;
  let watchedList = null;
  let chatOpenedAt = 0;

  function watchChat() {
    const main = document.getElementById('main');
    const pane = (main || document.querySelector('[data-testid="intro-panel"]') || {}).parentElement;
    if (pane && pane !== watchedPane) {
      watchedPane = pane;
      paneObserver.disconnect();
      paneObserver.observe(pane, { childList: true });
    }
    if (main !== watchedMain) {
      watchedMain = main;
      watchedList = null;
      listObserver.disconnect();
      chatOpenedAt = performance.now();
    }
    const list = main && messageList(main);
    if (list && list !== watchedList) {
      watchedList = list;
      listObserver.disconnect();
      listObserver.observe(list, { childList: true });
    }
  }

  // Menus and popovers open with a small pop.
  function watchPopovers() {
    const bucket = document.getElementById('wa-popovers-bucket');
    if (!bucket) return false;
    new MutationObserver((records) => {
      if (!motionOk()) return;
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n.nodeType === 1) animate(n, [{ opacity: 0, scale: '.95' }, { opacity: 1, scale: '1' }], 170, POP);
        }
      }
    }).observe(bucket, { childList: true });
    return true;
  }
  let popoversWatched = false;

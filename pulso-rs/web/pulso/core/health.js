  // ---------- core/health.js: are WhatsApp's regions still where the themes expect them? ----------
  // Development builds only. Once the chat list is up (and again when a chat opens), counts how many
  // elements each slot matches and warns about the ones that should always exist but match nothing:
  // that's the sign WhatsApp changed its markup and core/slots.js needs a fix.
  const ALWAYS = ['LIST_BOX', 'RAIL', 'RAIL_ITEM', 'LIST_HEADER', 'ROWS'];
  const WITH_CHAT = ['CHAT_BOX', 'CHAT_HEADER', 'BUBBLE', 'COMPOSER'];
  function slotHealth() {
    const counts = {};
    for (const [name, selector] of Object.entries(SLOTS)) {
      try { counts[name] = document.querySelectorAll(selector).length; } catch { counts[name] = -1; }
    }
    const expected = document.getElementById('main') ? [...ALWAYS, ...WITH_CHAT] : ALWAYS;
    const missing = expected.filter((n) => !counts[n]);
    window.__pulsoSlots = { counts, missing, at: new Date().toISOString() };
    if (missing.length) console.warn('[Pulso] Zonas de WhatsApp que no aparecen:', missing.join(', '));
    return window.__pulsoSlots;
  }
  if (window.pulso.debug) {
    let checkedChat = false;
    const timer = setInterval(() => {
      if (!document.getElementById('side')) return;
      const chat = Boolean(document.getElementById('main'));
      if (window.__pulsoSlots && (checkedChat || !chat)) return;
      slotHealth();
      if (chat) { checkedChat = true; clearInterval(timer); }
    }, 5000);
    window.__pulsoSlotHealth = slotHealth;
  }

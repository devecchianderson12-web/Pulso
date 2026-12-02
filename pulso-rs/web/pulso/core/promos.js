  // ---------- core/promos.js: hides 'download WhatsApp' prompts ----------
  function isPromo(text) {
    const t = text.trim();
    return t.length > 0 && t.length < 80 && PROMO_TEXT.some((re) => re.test(t));
  }

  // Climbs to the promo's own card, stopping before a container that also holds other content.
  function hidePromo(el) {
    if (el.closest(PROTECTED)) return;
    let node = el;
    while (node.parentElement && node.parentElement !== document.body) {
      const parent = node.parentElement;
      if ((parent.textContent || '').length > 400 || parent.querySelector(PROTECTED) ||
        parent.id === 'app' || parent.id === 'side') break;
      node = parent;
    }
    node.setAttribute(HIDDEN, '');
  }

  // Walks only the page's shell: chats and messages are skipped whole, so the cost stays
  // the same no matter how long the conversations are.
  function scanPromos() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (n.nodeType === Node.TEXT_NODE) return isPromo(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        return SKIPPED_IDS.has(n.id) || SKIPPED_TAGS.has(n.tagName.toUpperCase()) || n.hasAttribute(HIDDEN)
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
      },
    });
    const found = [];
    while (walker.nextNode()) found.push(walker.currentNode.parentElement);
    found.forEach(hidePromo);
  }

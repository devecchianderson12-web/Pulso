  // ---------- themes/community.js ----------
  registerTheme('community', {
      name: 'Comunidad', bar: '#1a2228', panel: '#222d34', chat: '#1a2228', raised: '#222d34', high: '#2c3942',
      incoming: '#2c3942', outgoing: '#0b7a66', composer: '#222d34', accent: '#25d366', selected: '#0b7a66',
      onAccent: '#04140c', rows: 14,
      layout: `${PILLS}${floatingCards(18)}
        ${LIST_BOX}, ${CHAT_BOX} { background: transparent; }
        ${RAIL_ITEM} { border-radius: 12px !important; }
        ${CHAT_HEADER} { margin: 0 0 10px; border-radius: 16px; }
        #main { background: transparent !important; }
        ${COMPOSER} { border-radius: 14px !important; }`,
    });
  registerTitlebar('community', `
    & { --accent: #25d366; }
  `);

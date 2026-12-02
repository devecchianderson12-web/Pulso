  // ---------- themes/telegram.js ----------
  registerTheme('telegram', {
      name: 'Estilo Telegram', bar: '#0d1418', panel: '#172126', chat: '#111a1f', raised: '#1c2a30', high: '#233339',
      incoming: '#202e35', outgoing: '#005c4b', composer: '#172126', accent: '#25d366', selected: '#00795f',
      onAccent: '#04140c', rows: 0, highlight: 'rgba(0, 168, 132, .72)',
      layout: `${PILLS}${floatingCards(14)}
        ${CHAT_HEADER} { border-bottom: 1px solid rgba(255, 255, 255, .06); }`,
    });
  registerTitlebar('telegram', `
    & { --accent: #25d366; }
  `);

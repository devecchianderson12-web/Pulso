  // ---------- themes/discord.js ----------
  registerTheme('discord', {
      name: 'Estilo Discord', bar: '#1e1f22', panel: '#2b2d31', chat: '#313338', raised: '#232428', high: '#383a40',
      incoming: '#313338', outgoing: '#313338', composer: '#383a40', accent: '#25d366', selected: '#404249',
      onAccent: '#04140c', rows: 6, highlight: 'rgba(255, 255, 255, .09)',
      layout: `${TAILS}, ${WALLPAPER} { display: none !important; }
        /* Messages as a flat left-aligned stream instead of bubbles. */
        ${BUBBLE} { border-radius: 4px !important; box-shadow: none !important; }
        [data-testid="msg-container"] { max-width: 92% !important; }
        .focusable-list-item { align-items: flex-start !important; padding-left: 20px !important; }
        .focusable-list-item:hover { background: rgba(0, 0, 0, .07); }
        ${RAIL_ITEM} { border-radius: 16px !important; }
        ${CHAT_HEADER} { box-shadow: 0 1px 0 rgba(0, 0, 0, .3); }
        ${COMPOSER} { border-radius: 8px !important; }`,
    });
  registerTitlebar('discord', `
    & { --accent: #25d366; }
    & .brand span { font-size: 13px; color: #b5bac1; }
    & .controls button { color: #b5bac1; }
  `);

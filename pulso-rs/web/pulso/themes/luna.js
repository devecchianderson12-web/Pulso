  // ---------- themes/luna.js ----------
  registerTheme('luna', {
      name: 'Luna azul', bar: '#0058e6', panel: '#dfe2ea', chat: '#7ec0ee', raised: '#ece9d8', high: '#d6dff7',
      incoming: '#ffffff', outgoing: '#e3f7d8', composer: '#ffffff', accent: '#3a9a3a', selected: '#316ac5',
      onAccent: '#ffffff', rows: 0, highlight: 'rgba(49, 106, 197, .24)', text: '#000000', muted: '#3f4a63',
      frame: '#0054e3',
      layout: `${TAILS}, ${WALLPAPER} { display: none !important; }
        #app, #app * { font-family: Tahoma, "Segoe UI", sans-serif !important; }
        ${BUBBLE} { border-radius: 3px !important; }
        [data-testid="msg-container"] > div:first-of-type { border: 1px solid #7f9db9; }
        /* Two windows: blue frame, beige client area, hard corners. */
        ${LIST_BOX}, ${CHAT_BOX} { margin: 0 0 4px 4px; height: calc(100% - 4px); border: 3px solid #0831d9; border-top-width: 0;
          border-radius: 0 0 3px 3px; overflow: hidden; }
        ${LEFT_DRAWER} { margin-bottom: 4px; height: calc(100% - 4px); margin-left: 68px; border: 3px solid #0831d9; border-top-width: 0;
          border-radius: 0 0 3px 3px; overflow: hidden; }
        ${NO_DRAWER_LINES}
        ${CHAT_BOX} { margin-right: 4px;
          background: radial-gradient(150% 52% at 25% 100%, #6fb83a 60%, #5aa52c 61%, transparent 62%),
            linear-gradient(180deg, #2a78e4, #8cc4f2 55%, #cfe7fa 74%); }
        #main { background: transparent !important; }
        ${CHAT_HEADER}, ${LIST_HEADER} { background: linear-gradient(180deg, #0a5fe0, #3d95ff 7%, #0d6bf0 16%, #0058e6 50%, #0a62ee 86%, #003dbb) !important; }
        ${RAIL} { background: linear-gradient(90deg, #3d95ff, #0a5fe0 18%, #0054e3 70%, #003dbb) !important; }
        ${RAIL_ITEM} { border-radius: 3px !important; }
        ${CHAT_HEADER}, ${LIST_HEADER}, ${RAIL} { --WDS-content-default: #ffffff !important; --WDS-content-deemphasized: #dbe6ff !important;
          --WDS-content-action-default: #ffffff !important; color: #ffffff; }
        /* Sunken text fields and raised buttons. */
        ${COMPOSER} { border-radius: 0 !important; border: 1px solid #7f9db9; box-shadow: inset 1px 1px 1px rgba(0, 0, 0, .12); }
        [data-testid="chat-list-search-container"] div { border-radius: 0 !important; }
        [role="tab"] { border-radius: 3px !important; border: 1px solid #003c74 !important;
          background: linear-gradient(180deg, #ffffff, #f0efe6 80%, #d6d0c5) !important; color: #000000 !important; }
        [role="tab"] * { color: #000000 !important; }
        ${LIST_HEADER} header { background: transparent !important; }
        #pane-side [data-testid="cell-frame-container"] { border-radius: 0 !important; }
        ::-webkit-scrollbar { width: 16px !important; height: 16px !important; }
        ::-webkit-scrollbar-track { background: #f1eee3 !important; }
        body.dark ::-webkit-scrollbar-thumb { border-radius: 2px !important; border: 1px solid #fff;
          background: linear-gradient(90deg, #cfdcfb, #a8bff2 60%, #8faae6) !important; }`,
    });
  registerTitlebar('luna', `
    & { font: 700 13px/1 Tahoma, "Segoe UI", sans-serif; }
    & .bar { height: 30px; padding-left: 6px; background: linear-gradient(180deg, #0a5fe0 0%, #3d95ff 7%, #0d6bf0 16%, #0058e6 50%, #0a62ee 86%, #003dbb 100%); }
    & .brand { gap: 5px; }
    & .brand svg { width: 16px; height: 16px; }
    & .brand span { font: 700 13px Tahoma, "Segoe UI", sans-serif; letter-spacing: 0; color: #fff; text-shadow: 1px 1px 1px #0a2a7a; }
    & .pill { background: #ffd24a; color: #3a2a00; border-radius: 3px; padding: 2px 6px; }
    & .controls { align-items: center; gap: 2px; padding-right: 5px; }
    & .controls button { width: 21px; height: 21px; border-radius: 3px; border: 1px solid #fff; color: #fff; background: radial-gradient(circle at 30% 25%, #6ea6ff, #2a63e0 55%, #1740b8); box-shadow: inset -1px -1px 1px rgba(0, 20, 90, .5); }
    & .controls button:hover { background: radial-gradient(circle at 30% 25%, #8fbcff, #3f7bf0 55%, #2152cc); }
    & .controls button:active { background: radial-gradient(circle at 70% 75%, #6ea6ff, #2a63e0 55%, #1740b8); }
    & .controls #close { background: radial-gradient(circle at 30% 25%, #f5a58a, #df4a2a 55%, #b32a12); }
    & .controls #close:hover { background: radial-gradient(circle at 30% 25%, #ffbda6, #ef6240 55%, #c93a1e); color: #fff; }
    & .controls #close:active { background: radial-gradient(circle at 70% 75%, #f5a58a, #df4a2a 55%, #b32a12); color: #fff; }
    & .controls svg { width: 11px; height: 11px; stroke-width: 2; }
  `);

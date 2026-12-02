  // ---------- core/login.js: QR and lock screens ----------
  // Marks the QR login screen (QR canvas present, no chat list) for the login styles.
  let wasLogin = null;
  let activeUntil = 0;
  function markLogin() {
    const canvas = document.querySelector('canvas');
    const login = Boolean(canvas) && !document.getElementById('side');
    if (login !== wasLogin) {
      wasLogin = login;
      activeUntil = performance.now() + ACTIVE_FOR; // the screen is changing: look more often
      toggleStyle(loginStyle, login);
      placeBanner();
    }
    if (!login) return;
    canvas.parentElement.setAttribute('data-pulso-qr', '');
    let card = canvas.parentElement.parentElement;
    while (card && card !== document.body && parseFloat(getComputedStyle(card).borderTopWidth) < 1) {
      card = card.parentElement;
    }
    if (card && card !== document.body) card.setAttribute('data-pulso-card', '');
  }

  // ---------- core/notifications.js ----------
  // Notification clicks bring Pulso to the front even when it sits in the tray.
  const Native = window.Notification;
  class PulsoNotification extends Native {
    constructor(title, options = {}) {
      super(title, { ...options, silent: !window.pulso.sound || options.silent });
      window.pulso.notified();
      this.addEventListener('click', () => window.pulso.focus());
    }
  }
  Object.defineProperty(PulsoNotification, 'permission', { get: () => Native.permission });
  PulsoNotification.requestPermission = (...a) => Native.requestPermission(...a);
  window.Notification = PulsoNotification;

  // A new WhatsApp session starts with its message notifications off and a banner asking to turn
  // them on. Pulso already has the permission, so it presses "Activar" itself, once per session.
  let notificationsEnabled = false;
  function enableMessageNotifications() {
    if (notificationsEnabled || Native.permission !== 'granted') return;
    const side = document.getElementById('side');
    if (!side) return;
    // The banner is a short box with a "notifications" text and an "Activar" button.
    const button = [...side.querySelectorAll('button')].find((b) => {
      if (!/^(activar|turn on|ativar)$/i.test(b.textContent.trim())) return false;
      let box = b;
      for (let i = 0; i < 6 && box; i++) {
        box = box.parentElement;
        const text = box ? box.textContent : '';
        if (text.length < 300 && /notificaciones de mensajes|message notifications|notificações de mensagens/i.test(text)) return true;
      }
      return false;
    });
    if (!button) return;
    notificationsEnabled = true;
    button.click();
  }

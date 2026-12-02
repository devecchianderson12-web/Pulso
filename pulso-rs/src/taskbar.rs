// Unread count everywhere it shows (tray, taskbar overlay, window title, title bar) and the
// taskbar flash when a message arrives.
use crate::icons;
use crate::state::{emit, main_window, shared};
use serde_json::json;
use std::sync::atomic::Ordering;
use tauri::{AppHandle, UserAttentionType};

/// WhatsApp puts the count in its page title: "(3) WhatsApp".
pub fn unread_from_title(title: &str) -> u32 {
    title
        .strip_prefix('(')
        .and_then(|rest| rest.split(')').next())
        .and_then(|n| n.trim().parse().ok())
        .unwrap_or(0)
}

pub fn set_unread(app: &AppHandle, count: u32) {
    let before = shared(app).unread.swap(count, Ordering::Relaxed);
    if before == count {
        return;
    }
    if let Some(tray) = app.tray_by_id(crate::tray::ID) {
        let _ = tray.set_icon(Some(icons::tray_icon(app, count)));
        let tip = if count > 0 { format!("Pulso — {count} sin leer") } else { "Pulso".into() };
        let _ = tray.set_tooltip(Some(tip));
    }
    if let Some(w) = main_window(app) {
        let _ = w.set_overlay_icon((count > 0).then(|| icons::overlay_icon(app, count)));
        let title = if count > 0 { format!("({}) Pulso", icons::badge_label(count)) } else { "Pulso".into() };
        let _ = w.set_title(&title);
    }
    emit(app, "unread", &[json!(count)]);
    if count > before {
        flash(app);
    }
}

pub fn flash(app: &AppHandle) {
    if !shared(app).settings().bool("flashOnMessage") {
        return;
    }
    if let Some(w) = main_window(app) {
        if !w.is_focused().unwrap_or(true) {
            let _ = w.request_user_attention(Some(UserAttentionType::Informational));
        }
    }
}

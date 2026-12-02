// Commands the page may call. WhatsApp Web is remote content, so every argument is checked here
// and only these exact keys and actions can be reached.
use crate::state::{emit, main_window, shared};
use crate::{system, window};
use serde_json::{json, Value};
use std::sync::atomic::Ordering;
use tauri::AppHandle;

const TOGGLES: [&str; 6] = ["closeToTray", "launchAtLogin", "startMinimized", "notificationSound", "flashOnMessage", "spellcheck"];
pub const SPELL_LANGS: [(&str, &str); 6] = [
    ("es", "Español"),
    ("en-US", "Inglés (EE. UU.)"),
    ("pt-BR", "Portugués (Brasil)"),
    ("fr", "Francés"),
    ("de", "Alemán"),
    ("it", "Italiano"),
];

fn is_hex(s: &str) -> bool {
    s.len() == 7 && s.starts_with('#') && s[1..].chars().all(|c| c.is_ascii_hexdigit())
}

pub fn icon_info(app: &AppHandle) -> Value {
    let icon = shared(app).settings().get("icon");
    let mut info = if icon.is_object() {
        icon
    } else {
        json!({ "kind": "color", "from": "#2ceb9a", "to": "#10b673", "angle": 135, "gradient": true })
    };
    info["ico"] = Value::Null;
    if info["kind"] == "ico" {
        if let Ok(bytes) = std::fs::read(shared(app).data_dir.join("custom-icon.ico")) {
            use base64::Engine;
            info["ico"] = json!(format!("data:image/x-icon;base64,{}", base64::engine::general_purpose::STANDARD.encode(bytes)));
        }
    }
    info
}

pub fn check_updates(app: &AppHandle) {
    window::show(app);
    crate::updater::check_in_background(app, true);
}

pub fn set_graphics(app: &AppHandle, on: bool) {
    shared(app).settings().set("hardwareAcceleration", json!(on));
    window::save_bounds(app);
    shared(app).quitting.store(true, Ordering::Relaxed);
    app.restart();
}

#[tauri::command]
pub fn shell_state(app: AppHandle) -> Value {
    let (color, theme) = {
        let s = shared(&app).settings();
        (s.str("barColor"), s.str("theme"))
    };
    let w = main_window(&app);
    json!({
        "unread": shared(&app).unread.load(Ordering::Relaxed),
        "color": color,
        "theme": theme,
        "maximized": w.as_ref().and_then(|w| w.is_maximized().ok()).unwrap_or(false),
        "fullscreen": w.as_ref().and_then(|w| w.is_fullscreen().ok()).unwrap_or(false),
        "icon": icon_info(&app),
    })
}

#[tauri::command]
pub fn window_control(app: AppHandle, action: String) {
    let Some(w) = main_window(&app) else { return };
    match action.as_str() {
        "minimize" => {
            let _ = w.minimize();
        }
        "maximize" => {
            let _ = if w.is_maximized().unwrap_or(false) { w.unmaximize() } else { w.maximize() };
        }
        "close" => {
            let _ = w.close();
        }
        _ => {}
    }
}

#[tauri::command]
pub fn zoom(app: AppHandle, delta: f64) {
    if delta.is_finite() && delta.abs() <= 1.0 {
        window::set_zoom(&app, delta);
    }
}

#[tauri::command]
pub fn toggle_fullscreen(app: AppHandle) {
    window::toggle_fullscreen(&app);
}

#[tauri::command]
pub fn hide_window(app: AppHandle) {
    if let Some(w) = main_window(&app) {
        let _ = w.hide();
    }
}

#[tauri::command]
pub fn quit_app(app: AppHandle) {
    window::quit(&app);
}

#[tauri::command]
pub fn devtools(app: AppHandle) {
    if let Some(w) = main_window(&app) {
        w.open_devtools();
    }
}

#[tauri::command]
pub fn page_focus(app: AppHandle) {
    window::show(&app);
}

#[tauri::command]
pub fn page_notified(app: AppHandle) {
    crate::taskbar::flash(&app);
}

#[tauri::command]
pub fn update_state(app: AppHandle) -> Value {
    shared(&app).update.lock().map(|s| s.clone()).unwrap_or(Value::Null)
}

#[tauri::command]
pub fn update_action(app: AppHandle, action: String) {
    crate::updater::action(&app, &action);
}

#[tauri::command]
pub fn options(app: AppHandle) -> Value {
    let s = shared(&app).settings();
    let toggles: serde_json::Map<String, Value> = TOGGLES.iter().map(|k| (k.to_string(), json!(s.bool(k)))).collect();
    json!({
        "version": app.package_info().version.to_string(),
        "gpu": s.bool("hardwareAcceleration"),
        "languages": SPELL_LANGS.iter().map(|(c, l)| json!([c, l])).collect::<Vec<_>>(),
        "activeLanguages": s.get("spellcheckLanguages"),
        "toggles": toggles,
    })
}

#[tauri::command]
pub fn set_option(app: AppHandle, key: String, value: bool) {
    if !TOGGLES.contains(&key.as_str()) {
        return;
    }
    shared(&app).settings().set(&key, json!(value));
    match key.as_str() {
        "launchAtLogin" => system::set_launch_at_login(value),
        "notificationSound" => window::reload(&app),
        "spellcheck" => crate::webview2::apply_spellcheck(&app),
        _ => {}
    }
}

#[tauri::command]
pub fn set_gpu(app: AppHandle, on: bool) {
    set_graphics(&app, on);
}

#[tauri::command]
pub fn set_language(app: AppHandle, code: String, on: bool) {
    if !SPELL_LANGS.iter().any(|(c, _)| *c == code) {
        return;
    }
    {
        let mut s = shared(&app).settings();
        let mut list: Vec<Value> = s.get("spellcheckLanguages").as_array().cloned().unwrap_or_default();
        list.retain(|c| c.as_str() != Some(code.as_str()));
        if on {
            list.push(json!(code));
        }
        s.set("spellcheckLanguages", Value::Array(list));
    }
    crate::webview2::apply_spellcheck(&app);
}

#[tauri::command]
pub fn page_action(app: AppHandle, name: String) {
    match name.as_str() {
        "checkUpdates" => check_updates(&app),
        "reload" => window::reload(&app),
        "clearCache" => crate::webview2::clear_cache(&app),
        "resetSession" => crate::dialogs::confirm_reset_session(&app),
        "about" => crate::dialogs::about(&app),
        "help" => system::open_external("https://faq.whatsapp.com/"),
        "quit" => window::quit(&app),
        _ => {}
    }
}

// The window and title bar take the theme's surface color, so they read as part of the interface.
#[tauri::command]
pub fn save_theme(app: AppHandle, id: String, color: String) {
    let id_ok = !id.is_empty() && id.len() <= 20 && id.chars().all(|c| c.is_ascii_lowercase());
    if !id_ok || !is_hex(&color) {
        return;
    }
    {
        let mut s = shared(&app).settings();
        s.set("theme", json!(id));
        s.set("barColor", json!(color));
    }
    if let Some(w) = main_window(&app) {
        let p = |i: usize| u8::from_str_radix(&color[i..i + 2], 16).unwrap_or(0);
        let _ = w.set_background_color(Some(tauri::webview::Color(p(1), p(3), p(5), 255)));
    }
    emit(&app, "look", &[json!(color), json!(id)]);
}

#[tauri::command]
pub fn icon_info_cmd(app: AppHandle) -> Value {
    icon_info(&app)
}

#[tauri::command]
pub fn save_icon(app: AppHandle, json: String) {
    let Ok(c) = serde_json::from_str::<Value>(&json) else { return };
    let (Some(from), Some(to)) = (c["from"].as_str(), c["to"].as_str()) else { return };
    if !is_hex(from) || !is_hex(to) {
        return;
    }
    let angle = c["angle"].as_f64().filter(|a| a.is_finite()).map(|a| (a.round() as i64).rem_euclid(361)).unwrap_or(135);
    let gradient = c["gradient"].as_bool().unwrap_or(false);
    shared(&app)
        .settings()
        .set("icon", json!({ "kind": "color", "from": from, "to": to, "angle": angle, "gradient": gradient }));
    crate::icons::apply(&app);
}

#[tauri::command]
pub fn save_icon_file(app: AppHandle, base64: String) -> Value {
    use base64::Engine;
    if base64.len() > 6_000_000 {
        return Value::Null;
    }
    let Ok(bytes) = base64::engine::general_purpose::STANDARD.decode(base64.trim()) else { return Value::Null };
    if !crate::icons::is_valid_ico(&bytes) {
        return Value::Null;
    }
    if std::fs::write(shared(&app).data_dir.join("custom-icon.ico"), &bytes).is_err() {
        return Value::Null;
    }
    shared(&app).settings().set("icon", json!({ "kind": "ico" }));
    crate::icons::apply(&app);
    icon_info(&app)
}

#[tauri::command]
pub fn open_external(url: String) {
    system::open_external(&url);
}

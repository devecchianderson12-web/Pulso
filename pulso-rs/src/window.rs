// The main window: one WebView2 with WhatsApp Web, no system frame (Pulso draws its own bar
// inside the page), size and position remembered, closing to the tray.
use crate::state::{emit, main_window, shared, MAIN};
use serde_json::{json, Value};
use std::sync::atomic::Ordering;
use tauri::webview::Color;
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};

const WHATSAPP_URL: &str = "https://web.whatsapp.com/";
const WEB_JS: &str = include_str!(concat!(env!("OUT_DIR"), "/pulso-web.js"));

fn color(hex: &str) -> Option<Color> {
    if hex.len() != 7 || !hex.starts_with('#') {
        return None;
    }
    let p = |i: usize| u8::from_str_radix(&hex[i..i + 2], 16).ok();
    Some(Color(p(1)?, p(3)?, p(5)?, 255))
}

/// Same switches for the whole life of the WebView2 environment.
fn browser_args(gpu: bool) -> String {
    let mut args = String::from(
        "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection \
         --disable-renderer-backgrounding --disable-background-timer-throttling",
    );
    if !gpu {
        args.push_str(" --disable-gpu");
    }
    args
}

pub fn create(app: &AppHandle) -> tauri::Result<()> {
    let (bounds, maximized, theme, bar_color, zoom, gpu, sound, start_min, spellcheck) = {
        let s = shared(app).settings();
        (
            s.get("bounds"),
            s.bool("maximized"),
            s.str("theme"),
            s.str("barColor"),
            s.f64("zoomFactor").unwrap_or(1.0),
            s.bool("hardwareAcceleration"),
            s.bool("notificationSound"),
            s.bool("startMinimized"),
            s.bool("spellcheck"),
        )
    };
    let hidden = std::env::args().any(|a| a == "--hidden") || start_min;
    let num = |k: &str| bounds.get(k).and_then(Value::as_f64);
    let width = num("width").unwrap_or(1200.0).max(640.0);
    let height = num("height").unwrap_or(800.0).max(480.0);

    let baked = json!({ "theme": theme, "sound": sound, "lite": !gpu, "spellcheck": spellcheck, "debug": cfg!(debug_assertions) });
    let script = WEB_JS.replace("__PULSO_BAKED__", &baked.to_string());

    let mut builder = WebviewWindowBuilder::new(app, MAIN, WebviewUrl::External(WHATSAPP_URL.parse().expect("url")))
        .title("Pulso")
        .inner_size(width, height)
        .min_inner_size(640.0, 480.0)
        .decorations(false)
        .shadow(true)
        .visible(false)
        .theme(Some(tauri::Theme::Dark))
        .initialization_script(&script)
        .additional_browser_args(&browser_args(gpu))
        .zoom_hotkeys_enabled(false)
        // Links leave for the browser; WhatsApp's own pages stay here.
        .on_navigation(|url| {
            let whatsapp = url.scheme() == "https" && url.host_str() == Some("web.whatsapp.com");
            if whatsapp || matches!(url.scheme(), "about" | "blob" | "data") {
                return true;
            }
            crate::system::open_external(url.as_str());
            false
        })
        .on_new_window(|url, _features| {
            crate::system::open_external(url.as_str());
            tauri::webview::NewWindowResponse::Deny
        })
        .on_document_title_changed(|w, title| crate::taskbar::set_unread(w.app_handle(), crate::taskbar::unread_from_title(&title)));
    if let Some(c) = color(&bar_color) {
        builder = builder.background_color(c);
    }
    builder = match (num("x"), num("y")) {
        (Some(x), Some(y)) => builder.position(x, y),
        _ => builder.center(),
    };
    let window = builder.build()?;
    crate::webview2::install(app, &window);
    let _ = window.set_zoom(zoom);

    let handle = app.clone();
    window.on_window_event(move |event| on_event(&handle, event));
    if maximized {
        let _ = window.maximize();
    }
    if !hidden {
        let _ = window.show();
        let _ = window.set_focus();
    }
    Ok(())
}

fn on_event(app: &AppHandle, event: &WindowEvent) {
    match event {
        WindowEvent::Resized(_) => {
            if let Some(w) = main_window(app) {
                emit(app, "maximized", &[json!(w.is_maximized().unwrap_or(false))]);
            }
        }
        WindowEvent::CloseRequested { api, .. } => {
            save_bounds(app);
            let to_tray = shared(app).settings().bool("closeToTray");
            if to_tray && !shared(app).quitting.load(Ordering::Relaxed) {
                api.prevent_close();
                if let Some(w) = main_window(app) {
                    let _ = w.hide();
                }
            } else {
                quit(app);
            }
        }
        WindowEvent::Focused(true) => {
            if let Some(w) = main_window(app) {
                let _ = w.request_user_attention(None);
            }
        }
        _ => {}
    }
}

pub fn save_bounds(app: &AppHandle) {
    let Some(w) = main_window(app) else { return };
    let maximized = w.is_maximized().unwrap_or(false);
    let minimized = w.is_minimized().unwrap_or(false);
    let full = w.is_fullscreen().unwrap_or(false);
    let sf = w.scale_factor().unwrap_or(1.0);
    let mut s = shared(app).settings();
    if !full {
        s.set("maximized", json!(maximized));
    }
    if maximized || minimized || full {
        return;
    }
    if let (Ok(pos), Ok(size)) = (w.outer_position(), w.inner_size()) {
        let (pos, size) = (pos.to_logical::<f64>(sf), size.to_logical::<f64>(sf));
        if size.width >= 200.0 && size.height >= 200.0 {
            s.set("bounds", json!({ "x": pos.x, "y": pos.y, "width": size.width, "height": size.height }));
        }
    }
}

pub fn show(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

pub fn toggle(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        if w.is_visible().unwrap_or(false) && w.is_focused().unwrap_or(false) {
            let _ = w.hide();
        } else {
            show(app);
        }
    }
}

pub fn quit(app: &AppHandle) {
    shared(app).quitting.store(true, Ordering::Relaxed);
    save_bounds(app);
    app.exit(0);
}

pub fn reload(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let _ = w.eval("location.reload()");
    }
}

pub fn toggle_fullscreen(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let full = !w.is_fullscreen().unwrap_or(false);
        let _ = w.set_fullscreen(full);
        emit(app, "fullscreen", &[json!(full)]);
    }
}

pub fn set_zoom(app: &AppHandle, delta: f64) {
    let mut s = shared(app).settings();
    let current = s.f64("zoomFactor").unwrap_or(1.0);
    let factor = if delta == 0.0 { 1.0 } else { ((current + delta) * 10.0).round() / 10.0 };
    let factor = factor.clamp(0.5, 3.0);
    s.set("zoomFactor", json!(factor));
    if let Some(w) = main_window(app) {
        let _ = w.set_zoom(factor);
    }
}

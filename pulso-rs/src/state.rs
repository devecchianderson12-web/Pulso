// State shared by every part of Pulso, and the way Rust talks to the page.
use crate::settings::Settings;
use serde_json::Value;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU32};
use std::sync::{Mutex, MutexGuard};
use tauri::{AppHandle, Manager, WebviewWindow};

pub const MAIN: &str = "main";

pub struct Shared {
    settings: Mutex<Settings>,
    pub data_dir: PathBuf,
    pub unread: AtomicU32,
    pub quitting: AtomicBool,
    pub update: Mutex<Value>,
}

impl Shared {
    pub fn new(settings: Settings, data_dir: PathBuf) -> Self {
        Shared {
            settings: Mutex::new(settings),
            data_dir,
            unread: AtomicU32::new(0),
            quitting: AtomicBool::new(false),
            update: Mutex::new(serde_json::json!({ "kind": "hidden" })),
        }
    }

    /// The settings, even if a previous holder panicked (the data is still valid JSON).
    pub fn settings(&self) -> MutexGuard<'_, Settings> {
        self.settings.lock().unwrap_or_else(|e| e.into_inner())
    }
}

pub fn shared(app: &AppHandle) -> &Shared {
    app.state::<Shared>().inner()
}

pub fn main_window(app: &AppHandle) -> Option<WebviewWindow> {
    app.get_webview_window(MAIN)
}

/// Sends an event to the page (window.__pulso.emit). Arguments are JSON values, never code.
pub fn emit(app: &AppHandle, name: &str, args: &[Value]) {
    let Some(w) = main_window(app) else { return };
    let args: Vec<String> = args.iter().map(Value::to_string).collect();
    let js = format!(
        "window.__pulso && window.__pulso.emit({}, {})",
        Value::String(name.to_string()),
        args.join(", ")
    );
    let _ = w.eval(&js);
}

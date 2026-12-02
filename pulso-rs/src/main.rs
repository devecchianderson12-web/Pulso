// Pulso in Rust: one frameless window with a single WebView2 running WhatsApp Web. The script in
// web/ (plus the shared page.js) draws the title bar, themes, panels and banner inside the page;
// this process provides everything the Electron main process did. See docs/rust/02-arquitectura.md.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod dialogs;
mod icons;
mod ipc;
mod migrate;
mod settings;
mod state;
mod system;
mod taskbar;
mod tray;
mod updater;
mod webview2;
mod window;

use state::{shared, Shared};
use std::sync::atomic::Ordering;
use tauri::Manager;

fn main() {
    tauri::Builder::default()
        // A second launch shows the window that is already running.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| window::show(app)))
        .invoke_handler(tauri::generate_handler![
            ipc::shell_state,
            ipc::window_control,
            ipc::zoom,
            ipc::toggle_fullscreen,
            ipc::hide_window,
            ipc::quit_app,
            ipc::devtools,
            ipc::page_focus,
            ipc::page_notified,
            ipc::update_state,
            ipc::update_action,
            ipc::options,
            ipc::set_option,
            ipc::set_gpu,
            ipc::set_language,
            ipc::page_action,
            ipc::save_theme,
            ipc::icon_info_cmd,
            ipc::save_icon,
            ipc::save_icon_file,
            ipc::open_external,
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            let data_dir = app.path().app_config_dir()?;
            // The Electron build's folder (%APPDATA%\Pulso), read once to bring its settings over.
            let electron_dir = app.path().config_dir().ok().map(|d| d.join("Pulso"));
            let (settings, _migrated) = settings::Settings::load(&data_dir, electron_dir.as_deref());
            app.manage(Shared::new(settings, data_dir.clone()));

            let icon_png = data_dir.join("notification-icon.png");
            let _ = std::fs::write(&icon_png, icons::png(64, &icons::look(&handle).mark_rgba(64)));
            system::register_app_id(&icon_png);

            window::create(&handle)?;
            tray::create(&handle)?;
            icons::apply(&handle);
            updater::start(&handle);
            migrate::retire_electron(&handle);
            system::set_launch_at_login(shared(&handle).settings().bool("launchAtLogin"));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar Pulso")
        .run(|app, event| {
            // Closing the window to the tray must not end the app.
            if let tauri::RunEvent::ExitRequested { api, code, .. } = event {
                if code.is_none() && !shared(app).quitting.load(Ordering::Relaxed) {
                    api.prevent_exit();
                }
            }
        });
}

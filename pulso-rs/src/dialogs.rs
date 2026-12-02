// Native message boxes. They run on their own thread so the window keeps drawing behind them.
use crate::state::main_window;
use tauri::AppHandle;

pub fn about(app: &AppHandle) {
    let version = app.package_info().version.to_string();
    let webview = tauri::webview_version().unwrap_or_default();
    std::thread::spawn(move || {
        rfd::MessageDialog::new()
            .set_level(rfd::MessageLevel::Info)
            .set_title("Acerca de Pulso")
            .set_description(format!(
                "Pulso {version}\n\nTu WhatsApp, en tu estilo. Cliente de escritorio no oficial para Windows que ejecuta \
                 WhatsApp Web.\nNo está afiliado a WhatsApp ni a Meta.\n\nRust · Tauri {} · WebView2 {webview}",
                tauri::VERSION
            ))
            .show();
    });
}

pub fn confirm_reset_session(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        let answer = rfd::MessageDialog::new()
            .set_level(rfd::MessageLevel::Warning)
            .set_title("Cerrar sesión")
            .set_description(
                "Se borrarán todos los datos locales de WhatsApp Web en este equipo.\n\n\
                 Tendrás que escanear el código QR de nuevo. Tus chats siguen en tu teléfono.",
            )
            .set_buttons(rfd::MessageButtons::OkCancelCustom("Cerrar sesión".into(), "Cancelar".into()))
            .show();
        if matches!(answer, rfd::MessageDialogResult::Custom(ref s) if s == "Cerrar sesión") {
            if let Some(w) = main_window(&app) {
                let _ = w.clear_all_browsing_data();
                let _ = w.eval("location.reload()");
            }
        }
    });
}

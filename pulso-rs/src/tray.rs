// The notification-area icon and its menu.
use crate::state::shared;
use crate::window;
use tauri::menu::{CheckMenuItem, MenuBuilder};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::AppHandle;

pub const ID: &str = "tray";

pub fn create(app: &AppHandle) -> tauri::Result<()> {
    let gpu = shared(app).settings().bool("hardwareAcceleration");
    let menu = MenuBuilder::new(app)
        .text("show", "Mostrar Pulso")
        .separator()
        .text("reload", "Recargar")
        .text("updates", "Buscar actualizaciones…")
        // Reachable even when the window shows nothing.
        .item(&CheckMenuItem::with_id(app, "gpu", "Aceleración por GPU", true, gpu, None::<&str>)?)
        .separator()
        .text("quit", "Salir")
        .build()?;
    let mut builder = TrayIconBuilder::with_id(ID)
        .tooltip("Pulso")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => window::show(app),
            "reload" => window::reload(app),
            "updates" => crate::ipc::check_updates(app),
            "gpu" => {
                let on = !shared(app).settings().bool("hardwareAcceleration");
                crate::ipc::set_graphics(app, on);
            }
            "quit" => window::quit(app),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                window::toggle(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)?;
    Ok(())
}

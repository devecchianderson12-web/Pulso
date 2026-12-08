// What Pulso does through WebView2 itself rather than imitating it in the page: notifications,
// permissions, downloads, the context menu, a crashed page and video full screen.
use crate::state::{emit, main_window, shared};
use crate::{system, taskbar};
use serde_json::json;
use std::cell::RefCell;
use std::collections::HashMap;
use tauri::window::{ProgressBarState, ProgressBarStatus};
use tauri::{AppHandle, WebviewWindow};
use webview2_com::Microsoft::Web::WebView2::Win32::*;
use webview2_com::{
    take_pwstr, BytesReceivedChangedEventHandler, ContainsFullScreenElementChangedEventHandler,
    CallDevToolsProtocolMethodCompletedHandler, ContextMenuRequestedEventHandler, DownloadStartingEventHandler, NotificationReceivedEventHandler,
    PermissionRequestedEventHandler, ProcessFailedEventHandler, SetPermissionStateCompletedHandler,
    StateChangedEventHandler,
};
use windows::core::{Interface, BOOL, HSTRING, PCWSTR, PWSTR};

const WHATSAPP: &str = "https://web.whatsapp.com";

/// Context menu entries that make no sense in an app window (WhatsApp is not a browser tab).
const MENU_HIDDEN: [&str; 13] = [
    "back", "forward", "reload", "saveAs", "print", "createQrCode", "share", "webCapture", "inspectElement",
    "saveFrameAs", "copyLinkToHighlight", "translate", "moreTools",
];

thread_local! {
    // Notifications WhatsApp is showing, so a click can be reported back to it (UI thread only).
    static NOTIFICATIONS: RefCell<HashMap<u64, ICoreWebView2Notification>> = RefCell::new(HashMap::new());
}

fn pwstr(get: impl FnOnce(*mut PWSTR) -> windows::core::Result<()>) -> String {
    let mut p = PWSTR::null();
    match get(&mut p) {
        Ok(()) => take_pwstr(p),
        Err(_) => String::new(),
    }
}

/// Hooks every handler into the window's WebView2. Called once after the window is built.
pub fn install(app: &AppHandle, window: &WebviewWindow) {
    let app = app.clone();
    let _ = window.with_webview(move |platform| unsafe {
        let Ok(core) = platform.controller().CoreWebView2() else { return };
        permissions(&core);
        notifications(&app, &core);
        downloads(&app, &core);
        context_menu(&core);
        browser_settings(&core);
        crash_recovery(&core);
        fullscreen(&app, &core);
    });
}

// Only WhatsApp gets the permissions it needs (notifications, calls, clipboard); nothing else.
unsafe fn permissions(core: &ICoreWebView2) {
    let handler = PermissionRequestedEventHandler::create(Box::new(|_, args| {
        let Some(args) = args else { return Ok(()) };
        let mut kind = COREWEBVIEW2_PERMISSION_KIND::default();
        args.PermissionKind(&mut kind)?;
        let uri = pwstr(|p| args.Uri(p));
        let allowed = [
            COREWEBVIEW2_PERMISSION_KIND_NOTIFICATIONS,
            COREWEBVIEW2_PERMISSION_KIND_MICROPHONE,
            COREWEBVIEW2_PERMISSION_KIND_CAMERA,
            COREWEBVIEW2_PERMISSION_KIND_CLIPBOARD_READ,
            COREWEBVIEW2_PERMISSION_KIND_AUTOPLAY,
            COREWEBVIEW2_PERMISSION_KIND_MULTIPLE_AUTOMATIC_DOWNLOADS,
            COREWEBVIEW2_PERMISSION_KIND_WINDOW_MANAGEMENT,
        ];
        let ok = uri.starts_with(WHATSAPP) && allowed.contains(&kind);
        if ok {
            // Remembered in the profile, so WhatsApp doesn't ask again after a restart.
            if let Ok(args3) = args.cast::<ICoreWebView2PermissionRequestedEventArgs3>() {
                let _ = args3.SetSavesInProfile(true);
            }
        }
        args.SetState(if ok { COREWEBVIEW2_PERMISSION_STATE_ALLOW } else { COREWEBVIEW2_PERMISSION_STATE_DENY })
    }));
    let mut token = 0i64;
    let _ = core.add_PermissionRequested(&handler, &mut token);

    // Notifications start allowed: WhatsApp never shows its
    // "notifications are off" banner.
    let profile = core.cast::<ICoreWebView2_13>().and_then(|c| c.Profile()).and_then(|p| p.cast::<ICoreWebView2Profile4>());
    if let Ok(profile) = profile {
        let origin = HSTRING::from(WHATSAPP);
        let done = SetPermissionStateCompletedHandler::create(Box::new(|_| Ok(())));
        let _ = profile.SetPermissionState(
            COREWEBVIEW2_PERMISSION_KIND_NOTIFICATIONS,
            PCWSTR(origin.as_ptr()),
            COREWEBVIEW2_PERMISSION_STATE_ALLOW,
            &done,
        );
    }
}

// WhatsApp's notifications become Windows notifications sent by Pulso. A click brings Pulso to the
// front and tells WhatsApp, which opens that chat.
unsafe fn notifications(app: &AppHandle, core: &ICoreWebView2) {
    let Ok(core24) = core.cast::<ICoreWebView2_24>() else { return };
    let app = app.clone();
    let core = core.clone();
    let mut next_id = 0u64;
    let handler = NotificationReceivedEventHandler::create(Box::new(move |_, args| {
        let Some(args) = args else { return Ok(()) };
        let note = args.Notification()?;
        args.SetHandled(true)?;
        let title = pwstr(|p| note.Title(p));
        let body = pwstr(|p| note.Body(p));
        let mut silent = BOOL::default();
        let _ = note.IsSilent(&mut silent);
        let silent = silent.as_bool() || !shared(&app).settings().bool("notificationSound");
        next_id += 1;
        let id = next_id;
        NOTIFICATIONS.with(|m| {
            let mut m = m.borrow_mut();
            if m.len() > 50 {
                if let Some(oldest) = m.keys().min().copied() {
                    m.remove(&oldest);
                }
            }
            m.insert(id, note.clone());
        });
        let _ = note.ReportShown();
        taskbar::flash(&app);
        // In Temp: Windows notifications can't read pictures from every folder (Roaming fails).
        let avatars = std::env::temp_dir().join("Pulso-avatars");
        let icon_uri = pwstr(|p| note.IconUri(p));
        let (dir, key) = (avatars.clone(), icon_uri.clone());
        let click_app = app.clone();
        // Shows the notification with the photo `source` (a data: or https URL) of `icon_uri`. The
        // photo may have to be downloaded: done off the UI thread.
        let show = move |source: String| {
            std::thread::spawn(move || {
                let icon = system::avatar(&dir, &key, &source).or_else(|| system::avatar(&dir, &key, &key));
                system::toast(&title, &body, icon.as_deref(), silent, move || {
                    let inner = click_app.clone();
                    let _ = click_app.run_on_main_thread(move || {
                        crate::window::show(&inner);
                        NOTIFICATIONS.with(|m| {
                            if let Some(note) = m.borrow_mut().remove(&id) {
                                let _ = unsafe { note.ReportClicked() };
                            }
                        });
                    });
                });
            });
        };
        if icon_uri.is_empty() || system::cached_avatar(&avatars, &icon_uri).is_some() {
            show(String::new());
        } else {
            // Windows notifications don't show every picture WhatsApp uses (progressive JPEG, blob:
            // URLs): the page redraws the photo as a PNG data: URL, like WhatsApp does for its own.
            let expr = format!(
                "new Promise(ok => {{ const i = new Image(); i.crossOrigin = 'anonymous';                  i.onload = () => {{ try {{ const s = Math.min(192, i.naturalWidth || 192), c = document.createElement('canvas');                  c.width = c.height = s; const k = Math.max(s / i.naturalWidth, s / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;                  c.getContext('2d').drawImage(i, (s - w) / 2, (s - h) / 2, w, h); ok(c.toDataURL('image/png')); }} catch (e) {{ ok(''); }} }};                  i.onerror = () => ok(''); setTimeout(() => ok(''), 4000); i.src = {}; }})",
                serde_json::to_string(&icon_uri).unwrap_or_default()
            );
            let params = HSTRING::from(json!({ "expression": expr, "awaitPromise": true, "returnByValue": true }).to_string());
            let method = HSTRING::from("Runtime.evaluate");
            let show = std::rc::Rc::new(std::cell::Cell::new(Some(show)));
            let pending = show.clone();
            let done = CallDevToolsProtocolMethodCompletedHandler::create(Box::new(move |_, result| {
                let uri = serde_json::from_str::<serde_json::Value>(&result)
                    .ok()
                    .and_then(|v| v["result"]["value"].as_str().map(str::to_owned))
                    .unwrap_or_default();
                if let Some(show) = pending.take() {
                    show(uri);
                }
                Ok(())
            }));
            if core.CallDevToolsProtocolMethod(PCWSTR(method.as_ptr()), PCWSTR(params.as_ptr()), &done).is_err() {
                if let Some(show) = show.take() {
                    show(String::new());
                }
            }
        }
        Ok(())
    }));
    let mut token = 0i64;
    let _ = core24.add_NotificationReceived(&handler, &mut token);
}

fn set_progress(app: &AppHandle, status: ProgressBarStatus, progress: Option<u64>) {
    if let Some(w) = main_window(app) {
        let _ = w.set_progress_bar(ProgressBarState { status: Some(status), progress });
    }
}

// Every download asks where to save it ("Guardar como"), shows its progress on the taskbar and
// says when it's done; a click on that notification shows the file in its folder.
unsafe fn downloads(app: &AppHandle, core: &ICoreWebView2) {
    let Ok(core4) = core.cast::<ICoreWebView2_4>() else { return };
    let app = app.clone();
    let handler = DownloadStartingEventHandler::create(Box::new(move |_, args| {
        let Some(args) = args else { return Ok(()) };
        let suggested = std::path::PathBuf::from(pwstr(|p| args.ResultFilePath(p)));
        let name = suggested.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_else(|| "archivo".into());
        let mut dialog = rfd::FileDialog::new().set_title("Guardar como").set_file_name(&name);
        // Owned by Pulso's window, so it stays in front of it instead of hiding behind.
        if let Some(w) = main_window(&app) {
            dialog = dialog.set_parent(&w);
        }
        if let Some(dir) = suggested.parent() {
            dialog = dialog.set_directory(dir);
        }
        let Some(path) = dialog.save_file() else {
            return args.SetCancel(true);
        };
        let wide = HSTRING::from(path.as_os_str());
        args.SetResultFilePath(PCWSTR(wide.as_ptr()))?;
        args.SetHandled(true)?; // no WebView2 download bubble: the taskbar shows progress instead
        let op = args.DownloadOperation()?;

        let progress_app = app.clone();
        let progress = BytesReceivedChangedEventHandler::create(Box::new(move |sender, _| {
            let Some(op) = sender else { return Ok(()) };
            let (mut got, mut total) = (0i64, 0i64);
            op.BytesReceived(&mut got)?;
            op.TotalBytesToReceive(&mut total)?;
            if total > 0 {
                set_progress(&progress_app, ProgressBarStatus::Normal, Some((got * 100 / total) as u64));
            } else {
                set_progress(&progress_app, ProgressBarStatus::Indeterminate, None);
            }
            Ok(())
        }));
        let state_app = app.clone();
        let file = path.clone();
        let state = StateChangedEventHandler::create(Box::new(move |sender, _| {
            let Some(op) = sender else { return Ok(()) };
            let mut s = COREWEBVIEW2_DOWNLOAD_STATE::default();
            op.State(&mut s)?;
            if s == COREWEBVIEW2_DOWNLOAD_STATE_IN_PROGRESS {
                return Ok(());
            }
            set_progress(&state_app, ProgressBarStatus::None, None);
            if s == COREWEBVIEW2_DOWNLOAD_STATE_COMPLETED {
                let name = file.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
                let shown = file.clone();
                system::toast("Descarga completada", &name, None, false, move || system::show_in_folder(&shown));
            }
            Ok(())
        }));
        let mut token = 0i64;
        let _ = op.add_BytesReceivedChanged(&progress, &mut token);
        let _ = op.add_StateChanged(&state, &mut token);
        set_progress(&app, ProgressBarStatus::Indeterminate, None);
        Ok(())
    }));
    let mut token = 0i64;
    let _ = core4.add_DownloadStarting(&handler, &mut token);
}

// WebView2's own menu (Spanish, with spelling suggestions and "add to dictionary"), minus the
// browser entries. "Open link in new window" opens the browser (see on_new_window).
unsafe fn context_menu(core: &ICoreWebView2) {
    let Ok(core11) = core.cast::<ICoreWebView2_11>() else { return };
    let handler = ContextMenuRequestedEventHandler::create(Box::new(|_, args| {
        let Some(args) = args else { return Ok(()) };
        let items = args.MenuItems()?;
        let mut count = 0u32;
        items.Count(&mut count)?;
        for i in (0..count).rev() {
            let item = items.GetValueAtIndex(i)?;
            let name = pwstr(|p| item.Name(p));
            // The password-import entry has no name of its own ("other"): recognized by its label.
            let label = pwstr(|p| item.Label(p)).to_lowercase();
            let password = name == "other" && (label.contains("contraseñ") || label.contains("password"));
            let hide = password
                || (MENU_HIDDEN.contains(&name.as_str()) && !(cfg!(debug_assertions) && name == "inspectElement"));
            if hide {
                items.RemoveValueAtIndex(i)?;
            }
        }
        Ok(())
    }));
    let mut token = 0i64;
    let _ = core11.add_ContextMenuRequested(&handler, &mut token);
}

// No password saving or form autofill: WhatsApp has no passwords to keep, and it removes
// "Importar contraseñas" from the context menu.
unsafe fn browser_settings(core: &ICoreWebView2) {
    if let Ok(settings) = core.Settings().and_then(|s| s.cast::<ICoreWebView2Settings4>()) {
        let _ = settings.SetIsPasswordAutosaveEnabled(false);
        let _ = settings.SetIsGeneralAutofillEnabled(false);
    }
}

// If WhatsApp's page crashes or hangs, load it again instead of leaving a blank window.
unsafe fn crash_recovery(core: &ICoreWebView2) {
    let handler = ProcessFailedEventHandler::create(Box::new(|sender, args| {
        let (Some(core), Some(args)) = (sender, args) else { return Ok(()) };
        let mut kind = COREWEBVIEW2_PROCESS_FAILED_KIND::default();
        args.ProcessFailedKind(&mut kind)?;
        if kind == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED
            || kind == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_UNRESPONSIVE
        {
            core.Reload()?;
        }
        Ok(())
    }));
    let mut token = 0i64;
    let _ = core.add_ProcessFailed(&handler, &mut token);
}

// A video put in full screen fills the window's screen too.
unsafe fn fullscreen(app: &AppHandle, core: &ICoreWebView2) {
    let app = app.clone();
    let handler = ContainsFullScreenElementChangedEventHandler::create(Box::new(move |sender, _| {
        let Some(core) = sender else { return Ok(()) };
        let mut full = BOOL::default();
        core.ContainsFullScreenElement(&mut full)?;
        if let Some(w) = main_window(&app) {
            let _ = w.set_fullscreen(full.as_bool());
        }
        emit(&app, "fullscreen", &[json!(full.as_bool())]);
        Ok(())
    }));
    let mut token = 0i64;
    let _ = core.add_ContainsFullScreenElementChanged(&handler, &mut token);
}

/// The spellchecker follows the setting through the page's `spellcheck` attribute.
pub fn apply_spellcheck(app: &AppHandle) {
    let on = shared(app).settings().bool("spellcheck");
    emit(app, "spellcheck", &[json!(on)]);
}

/// Cache, service workers and cache storage go; the session stays.
pub fn clear_cache(app: &AppHandle) {
    if let Some(w) = main_window(app) {
        let _ = w.eval(
            "(async () => { try { for (const k of await caches.keys()) await caches.delete(k); \
             for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch {} \
             location.reload(); })()",
        );
    }
}

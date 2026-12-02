// Updates from the GitHub releases, shown in page.js's banner with the same states as the Electron
// build: checking, available, none, progress, installing, error. "Más tarde" keeps a version quiet
// until the next launch. The installed copy reinstalls itself silently and reopens; the portable
// .exe is swapped for the new one. Nothing of the old version is left behind.
use crate::state::{emit, shared};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;
use tauri::AppHandle;

const RELEASES_API: &str = "https://api.github.com/repos/devecchianderson12-web/Pulso/releases?per_page=20";
/// Release files: the same names the Electron build used. Its versions (1.x, 2.x) are lower, so
/// they never count as an update.
const SETUP_PREFIX: &str = "Pulso-Setup-";
const PORTABLE_PREFIX: &str = "Pulso-Portable-";
const NO_WINDOW: u32 = 0x0800_0000;

#[derive(Clone)]
struct Found {
    version: String,
    url: String,
    name: String,
    size: u64,
    sha256: Option<String>,
}

static PENDING: Mutex<Option<Found>> = Mutex::new(None);
static DISMISSED: Mutex<Option<String>> = Mutex::new(None);

/// The installed copy sits next to the uninstaller its installer leaves.
pub fn is_portable() -> bool {
    std::env::current_exe()
        .ok()
        .and_then(|e| e.parent().map(|d| !d.join("uninstall.exe").exists()))
        .unwrap_or(true)
}

// Debug builds can point at a local test server instead of GitHub.
fn api_url() -> String {
    if cfg!(debug_assertions) {
        if let Ok(url) = std::env::var("PULSO_UPDATE_API") {
            return url;
        }
    }
    RELEASES_API.to_string()
}

fn send(app: &AppHandle, state: Value) {
    if let Ok(mut s) = shared(app).update.lock() {
        *s = state.clone();
    }
    emit(app, "update", &[state]);
}

fn version_of(text: &str) -> Option<(u64, u64, u64)> {
    let core = text.split(['-', '+']).next()?;
    let mut parts = core.split('.').map(|p| p.parse::<u64>().ok());
    Some((parts.next()??, parts.next()??, parts.next()??))
}

fn find_latest(portable: bool) -> Result<Option<Found>, String> {
    let prefix = if portable { PORTABLE_PREFIX } else { SETUP_PREFIX };
    let body: Value = ureq::get(&api_url())
        .set("User-Agent", "Pulso")
        .set("Accept", "application/vnd.github+json")
        .timeout(Duration::from_secs(20))
        .call()
        .map_err(|e| e.to_string())?
        .into_json()
        .map_err(|e| e.to_string())?;
    let mut best: Option<((u64, u64, u64), Found)> = None;
    for release in body.as_array().into_iter().flatten() {
        if release["draft"] == true || release["prerelease"] == true {
            continue;
        }
        for asset in release["assets"].as_array().into_iter().flatten() {
            let name = asset["name"].as_str().unwrap_or_default();
            let Some(ver) = name.strip_prefix(prefix).and_then(|r| r.strip_suffix(".exe")) else { continue };
            let Some(v) = version_of(ver) else { continue };
            if best.as_ref().map_or(true, |(b, _)| v > *b) {
                let sha256 = asset["digest"].as_str().and_then(|d| d.strip_prefix("sha256:")).map(str::to_lowercase);
                best = Some((
                    v,
                    Found {
                        version: ver.to_string(),
                        url: asset["browser_download_url"].as_str().unwrap_or_default().to_string(),
                        name: name.to_string(),
                        size: asset["size"].as_u64().unwrap_or(0),
                        sha256,
                    },
                ));
            }
        }
    }
    Ok(best.map(|(_, f)| f))
}

fn friendly(err: &str) -> String {
    let lower = err.to_lowercase();
    if ["dns", "connect", "timed out", "network", "resolve"].iter().any(|w| lower.contains(w)) {
        return "No hay conexión con el servidor de actualizaciones.".into();
    }
    err.lines().next().unwrap_or_default().chars().take(140).collect()
}

fn check(app: &AppHandle, manual: bool) {
    if manual {
        send(app, json!({ "kind": "checking" }));
    }
    let current = app.package_info().version.to_string();
    match find_latest(is_portable()) {
        Ok(Some(found)) if version_of(&found.version) > version_of(&current) => {
            let dismissed = DISMISSED.lock().ok().and_then(|d| d.clone());
            if !manual && dismissed.as_deref() == Some(found.version.as_str()) {
                return;
            }
            let version = found.version.clone();
            if let Ok(mut p) = PENDING.lock() {
                *p = Some(found);
            }
            send(app, json!({ "kind": "available", "version": version, "current": current, "portable": false }));
        }
        Ok(_) => {
            if manual {
                send(app, json!({ "kind": "none", "current": current }));
            }
        }
        Err(e) => {
            if manual {
                send(app, json!({ "kind": "error", "message": friendly(&e) }));
            }
        }
    }
}

pub fn check_in_background(app: &AppHandle, manual: bool) {
    let app = app.clone();
    std::thread::spawn(move || check(&app, manual));
}

/// First check 8 s after start, then every 4 hours.
pub fn start(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_secs(8));
        loop {
            check(&app, false);
            std::thread::sleep(Duration::from_secs(4 * 60 * 60));
        }
    });
}

pub fn action(app: &AppHandle, action: &str) {
    let state = shared(app).update.lock().map(|s| s.clone()).unwrap_or(Value::Null);
    let kind = state["kind"].as_str().unwrap_or_default().to_string();
    match action {
        "update" if kind == "available" => {
            let Some(found) = PENDING.lock().ok().and_then(|p| p.clone()) else { return };
            let app = app.clone();
            send(&app, json!({ "kind": "progress", "percent": 0 }));
            std::thread::spawn(move || match download(&app, &found) {
                Ok(file) => {
                    send(&app, json!({ "kind": "installing", "version": found.version }));
                    std::thread::sleep(Duration::from_millis(900));
                    match install(&file) {
                        Ok(()) => crate::window::quit(&app),
                        Err(e) => send(&app, json!({ "kind": "error", "message": friendly(&e) })),
                    }
                }
                Err(e) => send(&app, json!({ "kind": "error", "message": friendly(&e) })),
            });
        }
        "later" => {
            if kind == "available" {
                if let Ok(mut d) = DISMISSED.lock() {
                    *d = state["version"].as_str().map(String::from);
                }
            }
            send(app, json!({ "kind": "hidden" }));
        }
        "retry" => check_in_background(app, true),
        "close" => send(app, json!({ "kind": "hidden" })),
        _ => {}
    }
}

fn download(app: &AppHandle, found: &Found) -> Result<PathBuf, String> {
    let dir = std::env::temp_dir().join("pulso-update");
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file = dir.join(&found.name);
    let resp = ureq::get(&found.url).set("User-Agent", "Pulso").call().map_err(|e| e.to_string())?;
    let total: u64 = resp.header("Content-Length").and_then(|v| v.parse().ok()).unwrap_or(found.size);
    let mut reader = resp.into_reader();
    let mut out = std::fs::File::create(&file).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    let mut buf = vec![0u8; 64 * 1024];
    let (mut got, mut shown) = (0u64, 0u64);
    loop {
        let n = reader.read(&mut buf).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        out.write_all(&buf[..n]).map_err(|e| e.to_string())?;
        hasher.update(&buf[..n]);
        got += n as u64;
        if total > 0 && (got - shown) * 50 >= total {
            shown = got;
            send(app, json!({ "kind": "progress", "percent": got as f64 * 100.0 / total as f64 }));
        }
    }
    drop(out);
    let fail = |msg: &str| {
        let _ = std::fs::remove_dir_all(&dir);
        Err(msg.to_string())
    };
    if (found.size > 0 && got != found.size) || got == 0 {
        return fail("La descarga quedó incompleta.");
    }
    if let Some(expected) = &found.sha256 {
        let actual: String = hasher.finalize().iter().map(|b| format!("{b:02x}")).collect();
        if &actual != expected {
            return fail("El archivo descargado no coincide con el publicado.");
        }
    }
    Ok(file)
}

fn ps_quote(p: &Path) -> String {
    format!("'{}'", p.display().to_string().replace('\'', "''"))
}

// A hidden PowerShell waits for Pulso to close, puts the new version in place, deletes the download
// and opens Pulso again.
fn install(file: &Path) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let tmp = file.parent().unwrap_or(file);
    let pid = std::process::id();
    let script = if is_portable() {
        let dir = exe.parent().ok_or("sin carpeta")?;
        let target = dir.join(file.file_name().ok_or("sin nombre")?);
        format!(
            "Wait-Process -Id {pid} -Timeout 30 -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 400; \
             Move-Item -LiteralPath {new} -Destination {target} -Force; \
             if ({old} -ne {target}) {{ Remove-Item -LiteralPath {old} -Force -ErrorAction SilentlyContinue }}; \
             Remove-Item -LiteralPath {tmp} -Recurse -Force -ErrorAction SilentlyContinue; \
             Start-Process -FilePath {target}",
            new = ps_quote(file),
            target = ps_quote(&target),
            old = ps_quote(&exe),
            tmp = ps_quote(tmp),
        )
    } else {
        format!(
            "Wait-Process -Id {pid} -Timeout 30 -ErrorAction SilentlyContinue; \
             Start-Process -FilePath {setup} -ArgumentList '/S' -Wait; \
             Remove-Item -LiteralPath {tmp} -Recurse -Force -ErrorAction SilentlyContinue; \
             Start-Process -FilePath {exe}",
            setup = ps_quote(file),
            tmp = ps_quote(tmp),
            exe = ps_quote(&exe),
        )
    };
    std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-Command", &script])
        .creation_flags(NO_WINDOW)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

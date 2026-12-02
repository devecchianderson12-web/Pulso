// Builds the one script Pulso injects into WhatsApp Web: web/bridge.js, then the modules listed in
// web/pulso/ORDER inside a single closure (they share its scope, like one file would).
use std::fmt::Write as _;

/// Pulso's own commands. WhatsApp Web is a remote page, so Tauri lets it call only these.
const COMMANDS: &[&str] = &[
    "shell_state",
    "window_control",
    "zoom",
    "toggle_fullscreen",
    "hide_window",
    "quit_app",
    "devtools",
    "page_focus",
    "page_notified",
    "update_state",
    "update_action",
    "options",
    "set_option",
    "set_gpu",
    "set_language",
    "page_action",
    "save_theme",
    "icon_info_cmd",
    "save_icon",
    "save_icon_file",
    "open_external",
];

/// A JS string literal for `s`.
fn js_string(s: &str) -> String {
    let mut out = String::from("\"");
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => {}
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn read(path: &str) -> String {
    println!("cargo:rerun-if-changed={path}");
    std::fs::read_to_string(path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

fn main() {
    let mut bundle = read("web/bridge.js");
    bundle.push_str(
        "\n;\n// Runs inside WhatsApp Web's page. Nothing here reacts to individual DOM changes: typing and\n\
         // scrolling cost no extra work (only new messages are watched), and a slow idle tick does the upkeep.\n\
         (() => {\n  if (window.__pulsoPage || !window.__pulso) return;\n  window.__pulsoPage = true;\n\n",
    );
    for module in read("web/pulso/ORDER").lines().map(str::trim).filter(|l| !l.is_empty()) {
        let code = read(&format!("web/pulso/{module}"));
        let _ = writeln!(bundle, "{}\n", code.trim_end());
    }
    bundle.push_str("})();\n");
    let base = read("web/pulso/titlebar-base.css");
    let bundle = bundle.replace("__PULSO_TITLEBAR_BASE__", &format!("{}", js_string(&base)).replace('`', "\\u0060"));
    let out = std::path::PathBuf::from(std::env::var("OUT_DIR").unwrap());
    std::fs::write(out.join("pulso-web.js"), bundle).expect("pulso-web.js");
    println!("cargo:rerun-if-changed=web");
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(tauri_build::AppManifest::new().commands(COMMANDS)))
        .expect("tauri build");
}

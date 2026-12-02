// Pulso's settings: the same keys as the Electron build, in the app's own config folder.
// On first run they are copied from the Electron build (%APPDATA%\Pulso), which is only read.
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};

/// Keys still in use. Anything else found in an old file (wallpaper, gpu, gpuSoftware…) is dropped.
const KEYS: [&str; 15] = [
    "bounds",
    "maximized",
    "closeToTray",
    "startMinimized",
    "launchAtLogin",
    "notificationSound",
    "flashOnMessage",
    "spellcheck",
    "spellcheckLanguages",
    "zoomFactor",
    "hardwareAcceleration",
    "theme",
    "barColor",
    "icon",
    "lite",
];

fn defaults() -> Map<String, Value> {
    match json!({
        "bounds": { "width": 1200, "height": 800 },
        "maximized": false,
        "closeToTray": true,
        "startMinimized": false,
        "launchAtLogin": false,
        "notificationSound": true,
        "flashOnMessage": true,
        "spellcheck": true,
        "spellcheckLanguages": ["es", "en-US"],
        "zoomFactor": 1.0,
        "hardwareAcceleration": true,
        "theme": "pulso",
        "barColor": "#0e1413",
        "icon": null,
        "lite": false,
    }) {
        Value::Object(m) => m,
        _ => Map::new(),
    }
}

pub struct Settings {
    file: PathBuf,
    data: Map<String, Value>,
}

fn read_object(file: &Path) -> Option<Map<String, Value>> {
    let text = std::fs::read_to_string(file).ok()?;
    match serde_json::from_str::<Value>(&text).ok()? {
        Value::Object(m) => Some(m),
        _ => None,
    }
}

impl Settings {
    /// Loads `dir/settings.json`. When it doesn't exist yet, starts from the Electron build's
    /// settings in `electron_dir` (if any) and also brings its custom icon along.
    pub fn load(dir: &Path, electron_dir: Option<&Path>) -> (Self, bool) {
        let file = dir.join("settings.json");
        let mut data = defaults();
        let mut migrated = false;
        let saved = read_object(&file).or_else(|| {
            let old = electron_dir?;
            let m = read_object(&old.join("settings.json"))?;
            migrated = true;
            let _ = std::fs::create_dir_all(dir);
            let ico = old.join("custom-icon.ico");
            if ico.exists() {
                let _ = std::fs::copy(&ico, dir.join("custom-icon.ico"));
            }
            Some(m)
        });
        if let Some(saved) = saved {
            for (k, v) in saved {
                if KEYS.contains(&k.as_str()) {
                    data.insert(k, v);
                }
            }
        }
        let s = Settings { file, data };
        if migrated {
            s.save();
        }
        (s, migrated)
    }

    pub fn get(&self, key: &str) -> Value {
        self.data.get(key).cloned().unwrap_or(Value::Null)
    }

    pub fn bool(&self, key: &str) -> bool {
        self.data.get(key).and_then(Value::as_bool).unwrap_or(false)
    }

    pub fn str(&self, key: &str) -> String {
        self.data.get(key).and_then(Value::as_str).unwrap_or_default().to_string()
    }

    pub fn f64(&self, key: &str) -> Option<f64> {
        self.data.get(key).and_then(Value::as_f64)
    }

    pub fn set(&mut self, key: &str, value: Value) {
        if self.data.get(key) == Some(&value) {
            return;
        }
        self.data.insert(key.to_string(), value);
        self.save();
    }

    // Written to a temporary file and renamed, so a crash or power cut never leaves half a file.
    fn save(&self) {
        let Some(dir) = self.file.parent() else { return };
        let _ = std::fs::create_dir_all(dir);
        let Ok(text) = serde_json::to_string_pretty(&Value::Object(self.data.clone())) else { return };
        let tmp = self.file.with_extension("json.tmp");
        if std::fs::write(&tmp, text).is_ok() {
            let _ = std::fs::rename(&tmp, &self.file);
        }
    }
}

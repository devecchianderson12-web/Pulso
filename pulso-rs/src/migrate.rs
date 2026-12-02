// Pulso 3 replaces Pulso 2 (Electron). Its settings were already copied over (settings.rs); here the
// old program itself is removed, as any Pulso update replaces the previous version without leaving
// it behind. Its data folder (%APPDATA%\Pulso) stays: it's the user's, and Pulso-Electron can still
// use it. Only the installed copy of Pulso 3 does this; the portable never touches other programs.
use std::os::windows::process::CommandExt;
use std::path::PathBuf;
use tauri::AppHandle;

const NO_WINDOW: u32 = 0x0800_0000;

fn electron_dir() -> Option<PathBuf> {
    let dir = PathBuf::from(std::env::var_os("LOCALAPPDATA")?).join("Programs").join("Pulso");
    dir.join("Uninstall Pulso.exe").exists().then_some(dir)
}

fn ps_quote(p: &std::path::Path) -> String {
    format!("'{}'", p.display().to_string().replace('\'', "''"))
}

pub fn retire_electron(app: &AppHandle) {
    if crate::updater::is_portable() {
        return;
    }
    let (Some(dir), Ok(exe)) = (electron_dir(), std::env::current_exe()) else { return };
    let work_dir = exe.parent().map(|p| p.to_path_buf()).unwrap_or_default();
    // The Electron uninstaller also deletes shortcuts called "Pulso", which are now Pulso 3's, so
    // they're put back afterwards. Its "start with Windows" entry goes too.
    let script = format!(
        "$desk = [Environment]::GetFolderPath('Desktop'); $hadDesk = Test-Path \"$desk\\Pulso.lnk\"; \
         Start-Process -FilePath {uninstaller} -ArgumentList '/S' -Wait; \
         for ($i = 0; $i -lt 90 -and (Test-Path {old_exe}); $i++) {{ Start-Sleep -Seconds 1 }}; \
         $sh = New-Object -ComObject WScript.Shell; \
         $links = @(\"$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\\Pulso.lnk\"); \
         if ($hadDesk) {{ $links += \"$desk\\Pulso.lnk\" }}; \
         foreach ($p in $links) {{ $l = $sh.CreateShortcut($p); $l.TargetPath = {exe}; $l.WorkingDirectory = {work}; $l.IconLocation = {exe} + ',0'; $l.Save() }}; \
         $run = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'; \
         (Get-ItemProperty -Path $run -ErrorAction SilentlyContinue).PSObject.Properties | \
           Where-Object {{ $_.Value -is [string] -and $_.Value -like '*Programs\\Pulso\\Pulso.exe*' }} | \
           ForEach-Object {{ Remove-ItemProperty -Path $run -Name $_.Name -ErrorAction SilentlyContinue }}",
        uninstaller = ps_quote(&dir.join("Uninstall Pulso.exe")),
        old_exe = ps_quote(&dir.join("Pulso.exe")),
        exe = ps_quote(&exe),
        work = ps_quote(&work_dir),
    );
    let app = app.clone();
    std::thread::spawn(move || {
        let status = std::process::Command::new("powershell.exe")
            .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-Command", &script])
            .creation_flags(NO_WINDOW)
            .status();
        if status.is_ok() {
            // The shortcuts take Pulso's chosen icon again.
            let _ = app.run_on_main_thread({
                let app = app.clone();
                move || crate::icons::apply(&app)
            });
        }
    });
}

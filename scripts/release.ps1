# Publishes a new version of Pulso (Rust): builds the installer and the portable .exe, pushes the
# code to main with the tag vX.Y.Z, creates the GitHub release with exactly those two files, and
# last updates updates/latest.yml, which Pulso 2.x (Electron) copies read to move to the new version.
#
#   .\scripts\release.ps1 -Version 3.0.1 -Notes "Qué cambió"
#
# Needs Rust, Node (for the Tauri CLI) and the GitHub CLI signed in (gh auth status).
param(
  [Parameter(Mandatory = $true)][string]$Version,
  [string]$Notes = ''
)
$ErrorActionPreference = 'Stop'
$Repo = 'devecchianderson12-web/Pulso'
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root 'pulso-rs'
$Tag = "v$Version"
$Utf8 = New-Object System.Text.UTF8Encoding $false

function Invoke-Checked([scriptblock]$Block, [string]$What) {
  & $Block
  if ($LASTEXITCODE -ne 0) { throw "Falló: $What" }
}

Set-Location $Root

Write-Host "1/5 Versión $Version"
$conf = Join-Path $App 'tauri.conf.json'
[IO.File]::WriteAllText($conf, ((Get-Content $conf -Raw) -replace '"version":\s*"[^"]+"', "`"version`": `"$Version`""), $Utf8)
$cargo = Join-Path $App 'Cargo.toml'
[IO.File]::WriteAllText($cargo, ((Get-Content $cargo -Raw) -replace '(?m)^version = "[^"]+"', "version = `"$Version`""), $Utf8)

Write-Host '2/5 Compilando instalador y portable'
Push-Location $App
Invoke-Checked { npx --yes '@tauri-apps/cli@2' build } 'tauri build'
Pop-Location
$out = Join-Path $App 'dist-local'
New-Item -ItemType Directory -Force $out | Out-Null
$setup = Join-Path $out "Pulso-Setup-$Version.exe"
$portable = Join-Path $out "Pulso-Portable-$Version.exe"
Copy-Item (Get-ChildItem (Join-Path $App 'target\release\bundle\nsis\*-setup.exe') | Sort-Object LastWriteTime | Select-Object -Last 1).FullName $setup -Force
Copy-Item (Join-Path $App 'target\release\pulso.exe') $portable -Force

Write-Host '3/5 Subiendo el código'
Invoke-Checked { git add -A } 'git add'
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { Invoke-Checked { git commit -q -m "Versión $Version" } 'git commit' }
Invoke-Checked { git tag -f $Tag } 'git tag'
Invoke-Checked { git push origin HEAD:main } 'git push'
Invoke-Checked { git push -f origin $Tag } 'git push tag'

Write-Host '4/5 Creando el release'
if (-not $Notes) { $Notes = "Pulso $Version" }
$body = "$Notes`n`n**Descargas:** ``Pulso-Setup-$Version.exe`` (instalador, se actualiza solo) o ``Pulso-Portable-$Version.exe`` (portable, también se actualiza sola).`n`nLas versiones hechas con Electron están en el release **Pulso-Electron**."
gh release view $Tag -R $Repo *> $null
if ($LASTEXITCODE -eq 0) {
  Invoke-Checked { gh release upload $Tag $setup $portable -R $Repo --clobber } 'gh release upload'
} else {
  Invoke-Checked { gh release create $Tag $setup $portable -R $Repo --title "Pulso $Version" --notes $body --latest } 'gh release create'
}

# Published last, once the installer can be downloaded: otherwise Pulso 2.x copies would see the
# new version before its file exists. electron-updater checks the SHA-512 and size given here.
Write-Host '5/5 Aviso de actualización para Pulso 2.x (updates/latest.yml)'
$bytes = [IO.File]::ReadAllBytes($setup)
$sha512 = [Convert]::ToBase64String([Security.Cryptography.SHA512]::Create().ComputeHash($bytes))
$url = "https://github.com/$Repo/releases/download/$Tag/Pulso-Setup-$Version.exe"
$yml = @"
version: $Version
files:
  - url: $url
    sha512: $sha512
    size: $($bytes.Length)
path: $url
sha512: $sha512
releaseDate: '$((Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ'))'
"@
New-Item -ItemType Directory -Force (Join-Path $Root 'updates') | Out-Null
[IO.File]::WriteAllText((Join-Path $Root 'updates\latest.yml'), $yml + "`n", $Utf8)
Invoke-Checked { git add updates/latest.yml } 'git add latest.yml'
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  Invoke-Checked { git commit -q -m "Publicar actualización $Version" } 'git commit latest.yml'
  Invoke-Checked { git push origin HEAD:main } 'git push latest.yml'
}
Write-Host "Listo: https://github.com/$Repo/releases/tag/$Tag"

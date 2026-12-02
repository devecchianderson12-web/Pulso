# Publishes a new version of Pulso (Rust): builds the installer and the portable .exe, pushes the
# code to main with the tag vX.Y.Z and creates the GitHub release with exactly those two files.
# Pulso 3.x copies find it there by themselves. Pulso 2.x (Electron) copies are NOT offered it: their
# feed (updates/latest.yml) stays on 2.13.3, so moving to 3.x is a manual download.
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

Write-Host "1/4 Versión $Version"
$conf = Join-Path $App 'tauri.conf.json'
[IO.File]::WriteAllText($conf, ((Get-Content $conf -Raw) -replace '"version":\s*"[^"]+"', "`"version`": `"$Version`""), $Utf8)
$cargo = Join-Path $App 'Cargo.toml'
[IO.File]::WriteAllText($cargo, ((Get-Content $cargo -Raw) -replace '(?m)^version = "[^"]+"', "version = `"$Version`""), $Utf8)

Write-Host '2/4 Compilando instalador y portable'
Push-Location $App
Invoke-Checked { npx --yes '@tauri-apps/cli@2' build } 'tauri build'
Pop-Location
$out = Join-Path $App 'dist-local'
New-Item -ItemType Directory -Force $out | Out-Null
$setup = Join-Path $out "Pulso-Setup-$Version.exe"
$portable = Join-Path $out "Pulso-Portable-$Version.exe"
Copy-Item (Get-ChildItem (Join-Path $App 'target\release\bundle\nsis\*-setup.exe') | Sort-Object LastWriteTime | Select-Object -Last 1).FullName $setup -Force
Copy-Item (Join-Path $App 'target\release\pulso.exe') $portable -Force

Write-Host '3/4 Subiendo el código'
Invoke-Checked { git add -A } 'git add'
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { Invoke-Checked { git commit -q -m "Versión $Version" } 'git commit' }
Invoke-Checked { git tag -f $Tag } 'git tag'
Invoke-Checked { git push origin HEAD:main } 'git push'
Invoke-Checked { git push -f origin $Tag } 'git push tag'

Write-Host '4/4 Creando el release'
if (-not $Notes) { $Notes = "Pulso $Version" }
$body = "$Notes`n`n**Descargas:** ``Pulso-Setup-$Version.exe`` (instalador, se actualiza solo) o ``Pulso-Portable-$Version.exe`` (portable, también se actualiza sola).`n`nLas versiones hechas con Electron están en el release **Pulso-Electron**."
gh release view $Tag -R $Repo *> $null
if ($LASTEXITCODE -eq 0) {
  Invoke-Checked { gh release upload $Tag $setup $portable -R $Repo --clobber } 'gh release upload'
} else {
  Invoke-Checked { gh release create $Tag $setup $portable -R $Repo --title "Pulso $Version" --notes $body --latest } 'gh release create'
}

Write-Host "Listo: https://github.com/$Repo/releases/tag/$Tag"

param(
  [int]$Port = 9222,
  [string]$UserDataDir = "$env:USERPROFILE\.codex\chrome-cdp-profile",
  [string]$Url = "about:blank"
)

$ErrorActionPreference = "Stop"

$chromeCandidates = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)

$chrome = $chromeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $chrome) {
  $cmd = Get-Command chrome.exe -ErrorAction SilentlyContinue
  if ($cmd) {
    $chrome = $cmd.Source
  }
}

if (-not $chrome) {
  Write-Host "Chrome was not found."
  Write-Host "Install it with: winget install Google.Chrome"
  exit 1
}

New-Item -ItemType Directory -Force -Path $UserDataDir | Out-Null

$args = @(
  "--remote-debugging-port=$Port",
  "--user-data-dir=$UserDataDir",
  "--no-first-run",
  "--no-default-browser-check",
  $Url
)

Start-Process -FilePath $chrome -ArgumentList $args
Start-Sleep -Seconds 2

try {
  $version = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/version" -TimeoutSec 3
  Write-Host "Chrome CDP is available at http://127.0.0.1:$Port"
  Write-Host ("Browser: {0}" -f $version.Browser)
  Write-Host ("WebSocket: {0}" -f $version.webSocketDebuggerUrl)
} catch {
  Write-Host "Chrome started, but CDP endpoint did not respond yet."
  Write-Host "Check: http://127.0.0.1:$Port/json/version"
  exit 2
}

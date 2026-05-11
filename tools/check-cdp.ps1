param(
  [int]$Port = 9222
)

$ErrorActionPreference = "Stop"

try {
  $version = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/version" -TimeoutSec 3
  Write-Host "OK Chrome CDP endpoint is reachable."
  Write-Host ("Browser: {0}" -f $version.Browser)
  Write-Host ("Protocol-Version: {0}" -f $version.'Protocol-Version')
  Write-Host ("WebSocket: {0}" -f $version.webSocketDebuggerUrl)
} catch {
  Write-Host "MISSING Chrome CDP endpoint is not reachable at http://127.0.0.1:$Port"
  Write-Host "Start it with:"
  Write-Host "powershell -ExecutionPolicy Bypass -File .\tools\start-chrome-cdp.ps1"
  exit 1
}

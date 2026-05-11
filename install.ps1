$ErrorActionPreference = "Stop"

$PackageRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$SourceSkills = Join-Path $PackageRoot "skills"

if ($env:CODEX_HOME) {
  $CodexHome = $env:CODEX_HOME
} else {
  $CodexHome = Join-Path $env:USERPROFILE ".codex"
}

$TargetSkills = Join-Path $CodexHome "skills"
New-Item -ItemType Directory -Force -Path $TargetSkills | Out-Null

Get-ChildItem -Path $SourceSkills -Directory | ForEach-Object {
  $target = Join-Path $TargetSkills $_.Name
  if (Test-Path $target) {
    Write-Host "Skip existing skill: $($_.Name)"
  } else {
    Copy-Item -Path $_.FullName -Destination $target -Recurse
    Write-Host "Installed skill: $($_.Name)"
  }
}

Write-Host ""
Write-Host "Done. Restart Codex to pick up the new skills."
Write-Host "Optional: copy AGENTS.md into your project root to use the Aladdin persona."

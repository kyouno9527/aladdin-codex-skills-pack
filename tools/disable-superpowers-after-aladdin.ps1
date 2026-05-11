param(
  [switch]$Apply,
  [switch]$Permanent
)

$ErrorActionPreference = "Stop"

if ($env:CODEX_HOME) {
  $CodexHome = $env:CODEX_HOME
} else {
  $CodexHome = Join-Path $env:USERPROFILE ".codex"
}

$SkillsRoot = Join-Path $CodexHome "skills"
$AladdinSkill = Join-Path $SkillsRoot "aladdin\SKILL.md"

$Superpowers = @(
  "brainstorming",
  "dispatching-parallel-agents",
  "executing-plans",
  "finishing-a-development-branch",
  "receiving-code-review",
  "requesting-code-review",
  "subagent-driven-development",
  "systematic-debugging",
  "test-driven-development",
  "using-git-worktrees",
  "using-superpowers",
  "verification-before-completion",
  "writing-plans",
  "writing-skills"
)

Write-Host "Superpowers cleanup after Aladdin"
Write-Host "================================="

if (-not (Test-Path $AladdinSkill)) {
  Write-Host "Aladdin skill is not installed at: $AladdinSkill"
  Write-Host "Install Aladdin first, restart Codex, then rerun this script."
  exit 1
}

$existing = @()
foreach ($name in $Superpowers) {
  $path = Join-Path $SkillsRoot $name
  if (Test-Path $path) {
    $existing += [PSCustomObject]@{ Name = $name; Path = $path }
  }
}

if ($existing.Count -eq 0) {
  Write-Host "No Superpowers skill directories found."
  exit 0
}

Write-Host "Found Superpowers skills:"
$existing | ForEach-Object { Write-Host ("- {0}" -f $_.Name) }

if (-not $Apply) {
  Write-Host ""
  Write-Host "Dry run only. Nothing changed."
  Write-Host "To disable them safely: powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply"
  Write-Host "To permanently delete them: powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply -Permanent"
  exit 0
}

if ($Permanent) {
  foreach ($item in $existing) {
    Remove-Item -Path $item.Path -Recurse -Force
    Write-Host ("Deleted: {0}" -f $item.Name)
  }
} else {
  $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $DisabledRoot = Join-Path $CodexHome ("skills-disabled\superpowers-" + $timestamp)
  New-Item -ItemType Directory -Force -Path $DisabledRoot | Out-Null

  foreach ($item in $existing) {
    Move-Item -Path $item.Path -Destination (Join-Path $DisabledRoot $item.Name)
    Write-Host ("Moved: {0}" -f $item.Name)
  }

  Write-Host ""
  Write-Host ("Disabled skills were moved to: {0}" -f $DisabledRoot)
}

Write-Host ""
Write-Host "Done. Restart Codex so the skill registry refreshes."

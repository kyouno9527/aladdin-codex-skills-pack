param(
  [switch]$InstallMissing
)

$ErrorActionPreference = "Stop"

$tools = @(
  @{ Name = "git"; Command = "git"; Winget = "Git.Git"; Reason = "version control and GitHub workflows" },
  @{ Name = "gh"; Command = "gh"; Winget = "GitHub.cli"; Reason = "GitHub auth, repo, issue, and PR workflows" },
  @{ Name = "node"; Command = "node"; Winget = "OpenJS.NodeJS.LTS"; Reason = "frontend prototypes and JavaScript tooling" },
  @{ Name = "python"; Command = "python"; Winget = "Python.Python.3.12"; Reason = "documents, data scripts, and automation" },
  @{ Name = "rg"; Command = "rg"; Winget = "BurntSushi.ripgrep.MSVC"; Reason = "fast code and document search" },
  @{ Name = "code"; Command = "code"; Winget = "Microsoft.VisualStudioCode"; Reason = "project editing and inspection" },
  @{ Name = "chrome"; Command = "chrome"; Winget = "Google.Chrome"; Reason = "browser automation and Chrome DevTools Protocol" }
)

function Test-Command($name) {
  $cmd = Get-Command $name -ErrorAction SilentlyContinue
  return $null -ne $cmd
}

$missing = @()

Write-Host "Aladdin Codex prerequisite check"
Write-Host "================================"

foreach ($tool in $tools) {
  $ok = Test-Command $tool.Command
  if ($ok) {
    Write-Host ("OK      {0}" -f $tool.Name)
  } else {
    Write-Host ("MISSING {0} - {1}" -f $tool.Name, $tool.Reason)
    $missing += $tool
  }
}

if ($missing.Count -eq 0) {
  Write-Host ""
  Write-Host "All recommended local tools are available."
  exit 0
}

Write-Host ""
Write-Host "Missing tools:"
$missing | ForEach-Object { Write-Host ("- {0}: winget install {1}" -f $_.Name, $_.Winget) }

if (-not $InstallMissing) {
  Write-Host ""
  Write-Host "Run again with -InstallMissing after user approval to install missing tools."
  exit 1
}

$winget = Get-Command winget -ErrorAction SilentlyContinue
if ($null -eq $winget) {
  Write-Host "winget is not available. Install tools manually from the list above."
  exit 2
}

foreach ($tool in $missing) {
  Write-Host ""
  Write-Host ("Installing {0} via winget..." -f $tool.Name)
  winget install --id $tool.Winget --exact --accept-package-agreements --accept-source-agreements
}

Write-Host ""
Write-Host "Install commands completed. Open a new PowerShell window and rerun this check."

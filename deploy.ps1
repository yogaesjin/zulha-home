$ErrorActionPreference = "Stop"

$git = "C:\Program Files\Git\cmd\git.exe"
$gh = "C:\Program Files\GitHub CLI\gh.exe"
$nodePath = "C:\Program Files\nodejs"
$npm = "C:\Program Files\nodejs\npm.cmd"
$vercel = "C:\Users\jin\AppData\Roaming\npm\vercel.cmd"

$env:Path = "$nodePath;$env:Path"

function Run-Strict {
  param(
    [Parameter(Mandatory = $true)][string]$File,
    [string[]]$Args = @()
  )
  & $File @Args
  if ($LASTEXITCODE -ne 0) {
    throw "Command failed: $File $($Args -join ' ')"
  }
}

Write-Host "[1/5] Checking GitHub login..."
try {
  Run-Strict -File $gh -Args @("auth","status")
} catch {
  Write-Host "GitHub login is required. Browser login will open."
  Run-Strict -File $gh -Args @("auth","login","--hostname","github.com","--git-protocol","https","--web")
}

Write-Host "[2/5] Creating or linking GitHub repo..."
try {
  Run-Strict -File $gh -Args @("repo","view","zulha-home")
  Run-Strict -File $git -Args @("remote","get-url","origin")
} catch {
  Run-Strict -File $gh -Args @("repo","create","zulha-home","--public","--source=.","--remote=origin","--push")
}

Write-Host "[3/5] Ensuring latest commit is pushed..."
Run-Strict -File $git -Args @("push","-u","origin","main")

Write-Host "[4/5] Checking Vercel CLI..."
if (-not (Test-Path $vercel)) {
  & $npm i -g vercel
}

Write-Host "[5/5] Deploying to Vercel (production)..."
try {
  Run-Strict -File $vercel -Args @("whoami")
} catch {
  Write-Host "Vercel login is required."
  Run-Strict -File $vercel -Args @("login")
}
Run-Strict -File $vercel -Args @("deploy","--prod","--yes")

Write-Host "Done."

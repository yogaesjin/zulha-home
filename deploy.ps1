$ErrorActionPreference = "Stop"

$git = "C:\Program Files\Git\cmd\git.exe"
$gh = "C:\Program Files\GitHub CLI\gh.exe"
$nodePath = "C:\Program Files\nodejs"
$npm = "C:\Program Files\nodejs\npm.cmd"
$vercel = "C:\Users\jin\AppData\Roaming\npm\vercel.cmd"

$env:Path = "$nodePath;$env:Path"

Write-Host "[1/5] Checking GitHub login..."
try {
  & $gh auth status | Out-Null
} catch {
  Write-Host "GitHub login is required. Browser login will open."
  & $gh auth login --hostname github.com --git-protocol https --web
}

Write-Host "[2/5] Creating or linking GitHub repo..."
try {
  & $gh repo view zulha-home | Out-Null
  & $git remote get-url origin | Out-Null
} catch {
  & $gh repo create zulha-home --public --source=. --remote=origin --push
}

Write-Host "[3/5] Ensuring latest commit is pushed..."
& $git push -u origin main

Write-Host "[4/5] Checking Vercel CLI..."
if (-not (Test-Path $vercel)) {
  & $npm i -g vercel
}

Write-Host "[5/5] Deploying to Vercel (production)..."
try {
  & $vercel whoami | Out-Null
} catch {
  Write-Host "Vercel login is required."
  & $vercel login
}
& $vercel deploy --prod --yes

Write-Host "Done."

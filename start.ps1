$ErrorActionPreference = "Continue"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here
$log = Join-Path $here "start.log"
function Log($m) { Add-Content -Path $log -Value ("{0} {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $m) }
Log "start.ps1 begin"
Log ("dir=" + $here)

$candidates = @(
  "C:\Program Files\Python310\python.exe",
  "C:\Program Files\Python311\python.exe",
  "C:\Program Files\Python312\python.exe",
  "C:\Program Files\Python313\python.exe",
  "$env:LocalAppData\Programs\Python\Python313\python.exe",
  "$env:LocalAppData\Programs\Python\Python312\python.exe",
  "$env:LocalAppData\Programs\Python\Python311\python.exe",
  "$env:LocalAppData\Programs\Python\Python310\python.exe",
  "C:\Python313\python.exe",
  "C:\Python312\python.exe",
  "C:\Python311\python.exe",
  "C:\Python310\python.exe"
)
$py = $null
foreach ($c in $candidates) {
  if (Test-Path $c) { $py = $c; break }
}
if (-not $py) {
  Get-ChildItem "C:\Program Files\Python*\python.exe" -ErrorAction SilentlyContinue | ForEach-Object {
    if (-not $py) { $py = $_.FullName }
  }
}
if (-not $py) {
  $cmd = Get-Command python -ErrorAction SilentlyContinue
  if ($cmd -and $cmd.Source -notmatch "WindowsApps") { $py = $cmd.Source }
}
if (-not $py) {
  Log "Python not found"
  Write-Host "Python not found. Install from python.org and tick Add python.exe to PATH."
  Read-Host "Press Enter to close"
  exit 1
}
Log ("using " + $py)
& $py -c "import sys; print(sys.executable); print(sys.version)" *>> $log
Log "launching server"
& $py -u (Join-Path $here "server.py") *>> $log
Log ("server exited " + $LASTEXITCODE)

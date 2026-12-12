$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here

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
  if (Test-Path -LiteralPath $c) { $py = $c; break }
}
if (-not $py) {
  Get-ChildItem "C:\Program Files\Python*\python.exe" -ErrorAction SilentlyContinue | ForEach-Object {
    if (-not $py) { $py = $_.FullName }
  }
}
if (-not $py) {
  Write-Host "Python not found. Run start.bat first."
  Read-Host "Press Enter to close"
  exit 1
}

$pyw = Join-Path (Split-Path -Parent $py) "pythonw.exe"
if (Test-Path -LiteralPath $pyw) { $py = $pyw }

$server = Join-Path $here "server.py"
Write-Host ("using " + $py)
Write-Host ("here " + $here)

$taskName = "PersonalNav"
$existing = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
if ($existing) {
  Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
}
Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object { $_.TaskName -eq [char]0x6211 + [char]0x7684 + [char]0x5BFC + [char]0x822A } | ForEach-Object {
  Stop-ScheduledTask -TaskName $_.TaskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $_.TaskName -Confirm:$false
}

$action = New-ScheduledTaskAction -Execute $py -Argument ('-u "{0}"' -f $server) -WorkingDirectory $here
$trigger = New-ScheduledTaskTrigger -AtLogOn
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -DontStopOnIdleEnd -StartWhenAvailable -MultipleInstances IgnoreNew
$settings.ExecutionTimeLimit = "PT0S"
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "Personal Nav local server" -Force | Out-Null
Start-ScheduledTask -TaskName $taskName
Start-Sleep -Seconds 2
$state = (Get-ScheduledTask -TaskName $taskName).State
Write-Host ""
Write-Host ("Task " + $taskName + " created.")
Write-Host ("State: " + $state)
Write-Host "Open http://127.0.0.1:8000"
Read-Host "Press Enter to close"

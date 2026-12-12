@echo off
schtasks /End /TN "PersonalNav" >nul 2>nul
schtasks /Delete /TN "PersonalNav" /F
echo Removed scheduled task PersonalNav.
pause

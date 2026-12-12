@echo off
cd /d "%~dp0"
set "LOG=%~dp0start.log"
echo started > "%LOG%"
echo dir=%cd%>> "%LOG%"
echo looking for python>> "%LOG%"

set "PYEXE="
if exist "C:\Program Files\Python310\python.exe" set "PYEXE=C:\Program Files\Python310\python.exe"
if not defined PYEXE if exist "C:\Program Files\Python311\python.exe" set "PYEXE=C:\Program Files\Python311\python.exe"
if not defined PYEXE if exist "C:\Program Files\Python312\python.exe" set "PYEXE=C:\Program Files\Python312\python.exe"
if not defined PYEXE if exist "C:\Program Files\Python313\python.exe" set "PYEXE=C:\Program Files\Python313\python.exe"
if not defined PYEXE if exist "%LocalAppData%\Programs\Python\Python313\python.exe" set "PYEXE=%LocalAppData%\Programs\Python\Python313\python.exe"
if not defined PYEXE if exist "%LocalAppData%\Programs\Python\Python312\python.exe" set "PYEXE=%LocalAppData%\Programs\Python\Python312\python.exe"
if not defined PYEXE if exist "%LocalAppData%\Programs\Python\Python311\python.exe" set "PYEXE=%LocalAppData%\Programs\Python\Python311\python.exe"
if not defined PYEXE if exist "%LocalAppData%\Programs\Python\Python310\python.exe" set "PYEXE=%LocalAppData%\Programs\Python\Python310\python.exe"
if not defined PYEXE if exist "C:\Python310\python.exe" set "PYEXE=C:\Python310\python.exe"
if not defined PYEXE if exist "C:\Python311\python.exe" set "PYEXE=C:\Python311\python.exe"
if not defined PYEXE if exist "C:\Python312\python.exe" set "PYEXE=C:\Python312\python.exe"

if not defined PYEXE for /d %%D in ("C:\Program Files\Python*") do if exist "%%~D\python.exe" if not defined PYEXE set "PYEXE=%%~D\python.exe"
if not defined PYEXE for /d %%D in ("%LocalAppData%\Programs\Python\Python*") do if exist "%%~D\python.exe" if not defined PYEXE set "PYEXE=%%~D\python.exe"

if not defined PYEXE for /f "delims=" %%I in ('where python 2^>nul') do (
  echo %%I | findstr /i "WindowsApps" >nul
  if errorlevel 1 if not defined PYEXE set "PYEXE=%%I"
)

if not defined PYEXE (
  echo Python not found>> "%LOG%"
  echo Python not found. Install from python.org and tick Add python.exe to PATH.
  echo See start.log
  if /i not "%NAV_HIDDEN%"=="1" pause
  exit /b 1
)

echo using %PYEXE%>> "%LOG%"
"%PYEXE%" -c "import sys; print(sys.executable); print(sys.version)" >> "%LOG%" 2>&1
if errorlevel 1 (
  echo python probe failed>> "%LOG%"
  if /i not "%NAV_HIDDEN%"=="1" pause
  exit /b 1
)

echo launching server>> "%LOG%"
"%PYEXE%" -u server.py >> "%LOG%" 2>&1
echo server exited %errorlevel%>> "%LOG%"
if /i not "%NAV_HIDDEN%"=="1" pause

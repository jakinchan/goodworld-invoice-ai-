@echo off
setlocal EnableExtensions

cd /d "%~dp0..\.."

if "%~1"=="/?" goto usage
if /I "%~1"=="--help" goto usage

echo [GoodWorld] Installing npm libraries...

where npm >nul 2>nul
if errorlevel 1 (
  echo [GoodWorld] ERROR: npm was not found. Install Node.js LTS first.
  exit /b 1
)

if exist package-lock.json (
  call npm ci
  if errorlevel 1 (
    echo [GoodWorld] npm ci failed. Retrying with npm install...
    call npm install
  )
) else (
  call npm install
)

if errorlevel 1 (
  echo [GoodWorld] ERROR: Library installation failed.
  exit /b %errorlevel%
)

echo [GoodWorld] Rebuilding npm command links...
call npm rebuild
if errorlevel 1 (
  echo [GoodWorld] ERROR: npm rebuild failed.
  exit /b %errorlevel%
)

echo [GoodWorld] Library installation completed.
exit /b 0

:usage
echo Usage: scripts\windows\install-libraries.bat
echo Installs workspace npm dependencies and rebuilds local npm command links.
exit /b 0

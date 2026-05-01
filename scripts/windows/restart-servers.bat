@echo off
setlocal EnableExtensions

cd /d "%~dp0..\.."

if "%~1"=="/?" goto usage
if /I "%~1"=="--help" goto usage

set "WEB_PORT=3000"
set "API_PORT=4000"

echo [GoodWorld] Restarting local servers...

call :kill_port %WEB_PORT%
if errorlevel 1 exit /b %errorlevel%

call :kill_port %API_PORT%
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Starting API on http://localhost:%API_PORT%
start "GoodWorld API" /D "%CD%" cmd /k "set PORT=%API_PORT%&& npm run dev:api"

echo [GoodWorld] Starting Web on http://localhost:%WEB_PORT%
start "GoodWorld Web" /D "%CD%" cmd /k "npm run dev:web -- --port %WEB_PORT%"

echo [GoodWorld] Servers restarted.
exit /b 0

:usage
echo Usage: scripts\windows\restart-servers.bat
echo Restarts local API and Web development servers on ports 4000 and 3000.
exit /b 0

:kill_port
set "PORT=%~1"
echo [GoodWorld] Checking port %PORT%...

for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  echo [GoodWorld] Stopping PID %%P on port %PORT%...
  taskkill /PID %%P /F >nul 2>nul
)

exit /b 0

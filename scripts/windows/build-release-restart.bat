@echo off
setlocal EnableExtensions

cd /d "%~dp0..\.."

if "%~1"=="/?" goto usage
if /I "%~1"=="--help" goto usage

echo [GoodWorld] Starting local release pipeline...

call scripts\windows\install-libraries.bat
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Starting local infrastructure...
call npm run db:up
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Running typecheck...
call npm run typecheck
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Running lint...
call npm run lint
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Running tests...
call npm test
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Building web app...
call npm --workspace apps/web run build
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Restarting servers after build...
call scripts\windows\restart-servers.bat
if errorlevel 1 exit /b %errorlevel%

echo [GoodWorld] Local release pipeline completed.
exit /b 0

:usage
echo Usage: scripts\windows\build-release-restart.bat
echo Runs install, infrastructure startup, typecheck, lint, tests, web build, and server restart.
exit /b 0

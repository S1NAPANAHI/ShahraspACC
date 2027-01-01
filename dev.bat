@echo off
REM Start the Ledger dev app (Vite + Tauri native window) on Windows.
REM Usage:  dev.bat   (installs deps if needed, then starts the app)
REM         dev.bat --install   (force reinstall of node dependencies first)

setlocal
cd /d "%~dp0"

REM Pick a package manager: prefer pnpm, fall back to npm.
set "PM=npm"
where pnpm >nul 2>nul && set "PM=pnpm"

if "%1"=="--install" goto install
if not exist node_modules goto install
goto run

:install
echo ==^> installing node dependencies via %PM%
call %PM% install
if errorlevel 1 exit /b 1

:run
echo ==^> starting Ledger (tauri dev) with %PM%
call %PM% run tauri dev
exit /b %errorlevel%
@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (
  echo Instala Node.js 22 o superior desde https://nodejs.org/
  pause
  exit /b 1
)
if not defined PORT set "PORT=3230"
if not exist "node_modules\ws\package.json" (
  call npm ci --omit=dev
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%"
node server.cjs
if errorlevel 1 pause

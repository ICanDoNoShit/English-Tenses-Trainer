@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==================================================
echo   TenseLab — English Tenses ^& Conditionals Trainer
echo ==================================================
echo.

if not exist "node_modules" (
  echo [1/2] Первый запуск: установка зависимостей npm...
  call npm install
  if errorlevel 1 (
    echo Ошибка установки зависимостей. Убедитесь, что установлен Node.js.
    pause
    exit /b 1
  )
)

echo [2/2] Запуск локального сервера и открытие браузера...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5173"
call npm run dev -- --port 5173 --strictPort

pause

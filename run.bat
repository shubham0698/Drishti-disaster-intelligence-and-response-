@echo off
REM ==============================================================================
REM DRISHTI: Disaster Risk Intelligence & Response System
REM One-Click Launch Script (Windows)
REM ==============================================================================

title DRISHTI Emergency Decision Support System

echo ================================================================================
echo [DRISHTI] Disaster Risk Intelligence and Tactical Decision Support System
echo           National Disaster Management Authority (NDMA) - NER-EOC Shillong
echo ================================================================================

REM Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not detected on your PATH.
    echo Please install Node.js 18+ from https://nodejs.org/ and retry.
    pause
    exit /b 1
)

echo [OK] Node.js Version:
node -v

REM Install dependencies if node_modules does not exist
if not exist "node_modules\" (
    echo [INFO] Installing required npm dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b %errorlevel%
    )
) else (
    echo [OK] node_modules detected.
)

REM Copy .env.example if .env does not exist
if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env from .env.example...
        copy .env.example .env >nul
    )
)

echo.
echo ================================================================================
echo  SERVER LAUNCHING ON PORT 3000
echo  Web URL: http://localhost:3000
echo  Press Ctrl+C to terminate the server.
echo ================================================================================
echo.

call npm run dev
pause

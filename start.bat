@echo off
REM =====================
REM Start Script for AI Image App
REM =====================
REM This script starts both Backend and Frontend servers

title AI Image Generator & Enhancer - Startup
color 0A

echo.
echo ========================================
echo   🎨 AI Image Generator & Enhancer
echo   Startup Script for Windows
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python from: https://www.python.org/
    pause
    exit /b 1
)

echo ✅ Python found
echo.

REM Check if virtual environment exists
if not exist ".venv" (
    echo 📦 Creating virtual environment...
    python -m venv .venv
    echo ✅ Virtual environment created
)

REM Activate virtual environment
echo.
echo 🔧 Activating virtual environment...
call .venv\Scripts\activate.bat
echo ✅ Virtual environment activated

REM Check if requirements are installed
echo.
echo 📚 Checking dependencies...
pip list | findstr fastapi >nul 2>&1
if errorlevel 1 (
    echo 📦 Installing dependencies...
    pip install -r requirements.txt -q
    echo ✅ Dependencies installed
) else (
    echo ✅ Dependencies already installed
)

REM Check for .env file
echo.
if not exist ".env" (
    echo ⚠️  .env file not found!
    echo 📝 Creating .env from .env.example...
    type .env.example > .env
    echo.
    echo ⚠️  IMPORTANT: Edit .env file and add your STABILITY_API_KEY
    echo 📖 Get free API key: https://platform.stability.ai/
    echo.
    pause
)

REM Start servers in new windows
echo.
echo 🚀 Starting servers...
echo.

REM Start Backend in new window
echo Starting Backend Server...
start "Backend - AI Image API" cmd /k "cd backend && python main.py"
timeout /t 3

REM Start Frontend in new window
echo Starting Frontend Server...
start "Frontend - AI Image App" cmd /k "cd frontend && python -m http.server 8080"
timeout /t 2

echo.
echo ========================================
echo ✅ Servers Started Successfully!
echo ========================================
echo.
echo 📚 API Documentation:
echo    http://localhost:8000/docs
echo.
echo 🌍 Application Frontend:
echo    http://localhost:8080
echo.
echo ⚠️  IMPORTANT:
echo   1. Check that both windows started without errors
echo   2. Make sure .env file has STABILITY_API_KEY set
echo   3. Wait 5-10 seconds for servers to fully initialize
echo.
echo 🛑 To stop all servers:
echo   - Close both server windows, or
echo   - Press Ctrl+C in each window
echo.
pause

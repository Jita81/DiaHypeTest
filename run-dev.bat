@echo off
REM DiaHypeTest Development Server Startup Script for Windows
REM This script starts both backend and frontend development servers

echo Starting DiaHypeTest Development Environment...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python 3 is not installed. Please install Python 3.11 or higher.
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed. Please install Node.js 18 or higher.
    exit /b 1
)

echo Python and Node.js detected
echo.

REM Backend setup
echo Setting up backend...
cd backend

REM Check if virtual environment exists
if not exist "venv\" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install backend dependencies
if not exist "venv\installed.flag" (
    echo Installing backend dependencies...
    pip install -r requirements.txt
    type nul > venv\installed.flag
) else (
    echo Backend dependencies already installed
)

REM Check for .env file
if not exist ".env" (
    echo No .env file found. Copying from .env.example...
    copy .env.example .env
    echo Please update .env with your configuration
)

echo Backend setup complete
echo.

REM Frontend setup
echo Setting up frontend...
cd ..\frontend

REM Install frontend dependencies
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed
)

REM Check for .env file
if not exist ".env" (
    echo No .env file found. Copying from .env.example...
    copy .env.example .env
)

echo Frontend setup complete
echo.

REM Start servers
echo Starting development servers...
echo.
echo Backend will run on: http://localhost:8000
echo Frontend will run on: http://localhost:3000
echo API Documentation: http://localhost:8000/api/docs
echo.
echo Press Ctrl+C to stop all servers
echo.

REM Start backend in new window
cd ..\backend
start "DiaHypeTest Backend" cmd /k "venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000"

REM Start frontend in new window
cd ..\frontend
start "DiaHypeTest Frontend" cmd /k "npm run dev"

echo.
echo Servers started in separate windows
echo Close the command windows to stop the servers
echo.
pause

@echo off
echo Starting E-commerce Platform with SQLite...
echo.

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Initialize database
echo Initializing database...
python init_database.py

if %ERRORLEVEL% EQU 0 (
    echo ✓ Database initialized successfully!
) else (
    echo ❌ Database initialization failed!
    pause
    exit /b 1
)

REM Start backend server in background
echo Starting backend server on port 8000...
start "Backend Server" cmd /k "python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Navigate to frontend directory
cd /d "%~dp0frontend"

REM Install Node.js dependencies
echo Installing Node.js dependencies...
npm install

REM Start frontend server
echo Starting frontend server on port 3000...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ================================
echo Platform started successfully!
echo ================================
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo ================================
echo.
echo Press any key to exit...
pause >nul

@echo off
echo Starting E-commerce Platform...
echo.

REM Check if PostgreSQL is running
echo Checking PostgreSQL service...
sc query postgresql-x64-14 >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo PostgreSQL service not found. Please install PostgreSQL and ensure it's running.
    echo You can download it from: https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

REM Create databases if they don't exist
echo Creating databases...
psql -U postgres -h localhost -p 5432 -f create_database.sql >nul 2>&1

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Run database migrations
echo Running database migrations...
python -c "from app.database import engine, Base; Base.metadata.create_all(bind=engine); print('Database tables created successfully!')"

REM Start backend server in background
echo Starting backend server on port 8000...
start "Backend Server" cmd /k "python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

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

@echo off
REM GoCart E-commerce Platform Setup Script for Windows

echo 🚀 Starting GoCart E-commerce Platform...

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

REM Create environment files if they don't exist
if not exist "backend\.env" (
    echo 📝 Creating backend environment file...
    copy "backend\.env.example" "backend\.env"
    echo ✅ Please update backend\.env with your actual configuration values
)

if not exist "frontend\.env" (
    echo 📝 Creating frontend environment file...
    (
        echo REACT_APP_API_URL=http://localhost:8000/api
        echo REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id
        echo GENERATE_SOURCEMAP=false
    ) > "frontend\.env"
    echo ✅ Frontend environment file created
)

REM Stop any existing containers
echo 🛑 Stopping existing containers...
docker-compose down

REM Build and start services
echo 🏗️ Building and starting services...
docker-compose up --build -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check if services are running
echo 🔍 Checking service status...
docker-compose ps

REM Run database migrations
echo 🗄️ Running database migrations...
docker-compose exec backend alembic upgrade head

REM Create admin user
echo 👨‍💼 Setting up admin user...
docker-compose exec backend python -c "import asyncio; from app.utils.admin_setup import create_admin_user; asyncio.run(create_admin_user())"

echo.
echo ✅ GoCart E-commerce Platform is now running!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:8000
echo 📚 API Documentation: http://localhost:8000/api/docs
echo 🗄️ Database: localhost:5432
echo 🔴 Redis: localhost:6379
echo.
echo 🔑 Default Admin Credentials:
echo    Email: admin@gocart.com
echo    Password: admin123
echo.
echo 📝 To stop the platform: docker-compose down
echo 📝 To view logs: docker-compose logs -f
echo.
echo 🎉 Happy coding!
pause

#!/bin/bash

# GoCart E-commerce Platform Setup Script
echo "🚀 Starting GoCart E-commerce Platform..."

# Check if Docker and Docker Compose are installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend environment file..."
    cp backend/.env.example backend/.env
    echo "✅ Please update backend/.env with your actual configuration values"
fi

if [ ! -f "frontend/.env" ]; then
    echo "📝 Creating frontend environment file..."
    cat > frontend/.env << EOL
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id
GENERATE_SOURCEMAP=false
EOL
    echo "✅ Frontend environment file created"
fi

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build and start services
echo "🏗️ Building and starting services..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose exec backend alembic upgrade head || true

# Create admin user
echo "👨‍💼 Setting up admin user..."
docker-compose exec backend python -c "
import asyncio
from app.utils.admin_setup import create_admin_user
asyncio.run(create_admin_user())
" || true

echo ""
echo "✅ GoCart E-commerce Platform is now running!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:8000"
echo "📚 API Documentation: http://localhost:8000/api/docs"
echo "🗄️ Database: localhost:5432"
echo "🔴 Redis: localhost:6379"
echo ""
echo "🔑 Default Admin Credentials:"
echo "   Email: admin@gocart.com"
echo "   Password: admin123"
echo ""
echo "📝 To stop the platform: docker-compose down"
echo "📝 To view logs: docker-compose logs -f"
echo ""
echo "🎉 Happy coding!"

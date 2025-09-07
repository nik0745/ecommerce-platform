# 🚀 MixIt Quick Startup Guide (Local Development)

## Prerequisites
- Node.js (>=18.0.0)
- Python (>=3.8)
- PostgreSQL (>=13.0)

## 🗄️ Database Setup

1. **Install PostgreSQL** and start the service
2. **Create Database**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ecommerce;
\q
```

## 🐍 Backend Setup

1. **Navigate to Backend**
```bash
cd backend
```

2. **Create Virtual Environment**
```bash
python -m venv venv
```

3. **Activate Virtual Environment**
```bash
# Windows PowerShell
venv\Scripts\Activate.ps1

# Windows Command Prompt
venv\Scripts\activate.bat

# Linux/Mac
source venv/bin/activate
```

4. **Install Dependencies**
```bash
pip install -r requirements.txt
```

5. **Configure Environment**
```bash
# Copy environment file
cp .env.example .env

# Edit .env with your settings:
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ecommerce
# SECRET_KEY=your-secret-key-here
# Add other required variables
```

6. **Run Database Migrations**
```bash
alembic upgrade head
```

7. **Start Backend Server**
```bash
uvicorn app.main:app --reload --port 8000
```

**Backend will be available at:** http://localhost:8000

## ⚛️ Frontend Setup

1. **Open New Terminal** and navigate to frontend
```bash
cd frontend
```

2. **Install Dependencies**
```bash
npm install
```

3. **Configure Environment**
```bash
# Copy environment file
cp .env.example .env

# Edit .env with:
# VITE_API_BASE_URL=http://localhost:8000
```

4. **Start Frontend Server**
```bash
npm run dev
```

**Frontend will be available at:** http://localhost:3000

## 🎯 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Admin Panel**: http://localhost:3000/admin

## 🔧 Verify Setup

1. **Check Backend**: Visit http://localhost:8000/docs
2. **Check Frontend**: Visit http://localhost:3000
3. **Test API**: Try creating an account and browsing products

## 📝 Development Workflow

```bash
# Terminal 1 - Backend
cd backend
venv\Scripts\Activate.ps1  # Windows
uvicorn app.main:app --reload

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

That's it! Both servers should be running and connected. 🎉

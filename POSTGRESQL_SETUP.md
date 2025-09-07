# 🐘 PostgreSQL Setup for MixIt E-commerce

## 📋 **Prerequisites**
You need to install PostgreSQL on your Windows machine.

## 🔧 **Step 1: Install PostgreSQL**

### **Option 1: Download from Official Website**
1. Go to https://www.postgresql.org/download/windows/
2. Download PostgreSQL installer
3. Run installer and follow setup wizard
4. **Remember the password** you set for `postgres` user

### **Option 2: Using Chocolatey (if available)**
```powershell
choco install postgresql
```

### **Option 3: Using Winget**
```powershell
winget install PostgreSQL.PostgreSQL
```

## 🗄️ **Step 2: Create Database**

After PostgreSQL is installed:

1. **Open Command Prompt as Administrator**
2. **Connect to PostgreSQL**:
```cmd
psql -U postgres
```

3. **Create Database**:
```sql
CREATE DATABASE ecommerce_db;
CREATE DATABASE ecommerce_test_db;
\q
```

## ⚙️ **Step 3: Update Configuration**

Your `.env` file is already configured with:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/ecommerce_db
```

**Update the password** in your `.env` file to match what you set during PostgreSQL installation:
```
DATABASE_URL=postgresql://postgres:YOUR_ACTUAL_PASSWORD@localhost:5432/ecommerce_db
```

## 🚀 **Step 4: Run Database Migrations**

After PostgreSQL is set up:
```bash
cd backend
py -m alembic upgrade head
```

## 🎯 **Step 5: Restart Backend**

After PostgreSQL setup is complete:
```bash
cd backend
py main.py
```

## 🔍 **Verify Setup**

Test database connection:
```bash
py -c "from app.database import engine; print('Database connection successful!')"
```

---

**Note**: If you prefer to continue with SQLite for now (simpler setup), I can revert the changes. PostgreSQL offers better performance and features for production, but SQLite works fine for development.

Would you like me to:
1. **Help you install PostgreSQL** and complete the setup
2. **Revert back to SQLite** for easier development
3. **Continue with PostgreSQL** assuming you'll install it

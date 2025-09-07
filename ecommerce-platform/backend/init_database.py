"""
Database initialization script for the e-commerce platform
"""
import sys
import os
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError, ProgrammingError

# Add the app directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from app.database import engine, Base
    from app.models.user import User
    from app.models.product import Product, Category
    from app.models.order import Order, OrderItem, Payment
    from app.models.review import Review
    from app.models.cart import Cart
    
    print("✓ Successfully imported all models")
    
    # Create all tables
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Database tables created successfully!")
    
    # Test database connection
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        print("✓ Database connection test successful!")
        
    print("\n🎉 Database initialization completed successfully!")
    
except ImportError as e:
    print(f"❌ Import Error: {e}")
    print("Please make sure all model files exist and are properly configured.")
    sys.exit(1)
    
except ProgrammingError as e:
    if "database" in str(e).lower() and "does not exist" in str(e).lower():
        print("❌ Database does not exist. Please create the PostgreSQL database first:")
        print("   1. Open PostgreSQL command line (psql)")
        print("   2. Run: CREATE DATABASE ecommerce_db;")
        print("   3. Run this script again")
    else:
        print(f"❌ Database Error: {e}")
    sys.exit(1)
    
except SQLAlchemyError as e:
    print(f"❌ Database Error: {e}")
    print("Please check your database configuration in .env file")
    sys.exit(1)
    
except Exception as e:
    print(f"❌ Unexpected Error: {e}")
    sys.exit(1)

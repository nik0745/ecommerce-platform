from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user import User, UserRole
from app.utils.auth import get_password_hash, generate_uuid
from decouple import config
import logging

logger = logging.getLogger(__name__)

async def create_admin_user():
    """Create default admin user if it doesn't exist."""
    db = SessionLocal()
    try:
        # Check if admin user exists
        admin_email = config("ADMIN_EMAIL", default="admin@gocart.com")
        admin_password = config("ADMIN_PASSWORD", default="admin123")
        
        existing_admin = db.query(User).filter(User.email == admin_email).first()
        if existing_admin:
            logger.info("Admin user already exists")
            return
        
        # Create admin user
        admin_user = User(
            id=generate_uuid(),
            first_name="Admin",
            last_name="User",
            email=admin_email,
            password_hash=get_password_hash(admin_password),
            role=UserRole.ADMIN,
            is_active=True,
            is_email_verified=True
        )
        
        db.add(admin_user)
        db.commit()
        
        logger.info(f"Admin user created successfully: {admin_email}")
        print(f"✅ Admin user created: {admin_email}")
        
    except Exception as e:
        logger.error(f"Failed to create admin user: {e}")
        db.rollback()
        raise
    finally:
        db.close()

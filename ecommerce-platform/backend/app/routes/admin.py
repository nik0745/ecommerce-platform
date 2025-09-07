from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_, or_
from app.database import get_db
from app.models.user import User, UserRole
from app.models.product import Product
from app.models.order import Order, OrderStatus
from app.models.review import Review
from app.models.category import Category
from app.schemas.user import UserResponse, UserCreate
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.utils.dependencies import get_current_admin_user
from app.utils.auth import get_password_hash
from typing import List, Optional
from datetime import datetime, timedelta
import os

router = APIRouter()

# Dashboard & Analytics
@router.get("/dashboard")
async def get_admin_dashboard(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get admin dashboard statistics."""
    
    # Get counts
    total_users = db.query(User).count()
    total_products = db.query(Product).count()
    total_orders = db.query(Order).count()
    total_reviews = db.query(Review).count()
    
    # Get revenue (last 30 days)
    thirty_days_ago = datetime.now() - timedelta(days=30)
    recent_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= thirty_days_ago,
        Order.status == "completed"
    ).scalar() or 0
    
    # Get recent orders
    recent_orders = db.query(Order).order_by(desc(Order.created_at)).limit(5).all()
    
    # Get top products (by order count)
    # This would need a proper join with order_items table
    
    return {
        "stats": {
            "total_users": total_users,
            "total_products": total_products,
            "total_orders": total_orders,
            "total_reviews": total_reviews,
            "recent_revenue": float(recent_revenue)
        },
        "recent_orders": [
            {
                "id": order.id,
                "order_number": order.order_number,
                "customer_email": order.customer.email if order.customer else "Unknown",
                "total_amount": float(order.total_amount),
                "status": order.status,
                "created_at": order.created_at
            } for order in recent_orders
        ]
    }

# User Management
@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = None,
    role: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all users with pagination and filtering."""
    
    query = db.query(User)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (User.first_name.ilike(search_filter)) |
            (User.last_name.ilike(search_filter)) |
            (User.email.ilike(search_filter))
        )
    
    if role:
        query = query.filter(User.role == role)
    
    users = query.offset((page - 1) * limit).limit(limit).all()
    return [UserResponse.from_orm(user) for user in users]

@router.post("/users", response_model=UserResponse)
async def create_admin_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Create a new admin user."""
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Create new admin user
    new_user = User(
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        role=UserRole.ADMIN,
        is_active=True,
        is_email_verified=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return UserResponse.from_orm(new_user)

@router.put("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    role: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update user role."""
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Validate role
    try:
        user_role = UserRole(role)
        user.role = user_role
        db.commit()
        
        return {"message": f"User role updated to {role}"}
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role"
        )

@router.put("/users/{user_id}/status")
async def update_user_status(
    user_id: str,
    is_active: bool,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Activate or deactivate user account."""
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.is_active = is_active
    db.commit()
    
    return {"message": f"User {'activated' if is_active else 'deactivated'}"}

# Analytics
@router.get("/analytics/sales")
async def get_sales_analytics(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get sales analytics for the specified period."""
    
    start_date = datetime.now() - timedelta(days=days)
    
    # Daily sales
    daily_sales = db.query(
        func.date(Order.created_at).label('date'),
        func.sum(Order.total_amount).label('revenue'),
        func.count(Order.id).label('orders')
    ).filter(
        Order.created_at >= start_date,
        Order.status == "completed"
    ).group_by(func.date(Order.created_at)).all()
    
    # Order status distribution
    status_distribution = db.query(
        Order.status,
        func.count(Order.id).label('count')
    ).filter(Order.created_at >= start_date).group_by(Order.status).all()
    
    return {
        "daily_sales": [
            {
                "date": sale.date.isoformat(),
                "revenue": float(sale.revenue or 0),
                "orders": sale.orders
            } for sale in daily_sales
        ],
        "status_distribution": [
            {
                "status": status.status,
                "count": status.count
            } for status in status_distribution
        ]
    }

@router.get("/analytics/products")
async def get_product_analytics(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get product analytics."""
    
    # Top selling products would need order_items join
    # For now, return basic product stats
    
    total_products = db.query(Product).count()
    active_products = db.query(Product).filter(Product.is_active == True).count()
    out_of_stock = db.query(Product).filter(Product.stock_quantity == 0).count()
    
    # Get products by category
    category_distribution = db.query(
        Category.name,
        func.count(Product.id).label('count')
    ).join(Product).group_by(Category.name).all()
    
    return {
        "stats": {
            "total_products": total_products,
            "active_products": active_products,
            "out_of_stock": out_of_stock
        },
        "category_distribution": [
            {
                "category": cat.name,
                "count": cat.count
            } for cat in category_distribution
        ]
    }

# System Management
@router.get("/system/health")
async def system_health(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get system health status."""
    
    try:
        # Test database connection
        db.execute("SELECT 1")
        db_status = "healthy"
    except Exception:
        db_status = "error"
    
    return {
        "database": db_status,
        "api": "healthy",
        "timestamp": datetime.now().isoformat()
    }

@router.post("/system/cleanup")
async def cleanup_system(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Perform system cleanup tasks."""
    
    # Clean up expired password reset tokens
    expired_tokens_count = db.query(User).filter(
        User.password_reset_expires < datetime.now()
    ).count()
    
    db.query(User).filter(
        User.password_reset_expires < datetime.now()
    ).update({
        User.password_reset_token: None,
        User.password_reset_expires: None
    })
    
    # Clean up expired email verification tokens
    expired_email_tokens = db.query(User).filter(
        User.email_verification_expires < datetime.now()
    ).count()
    
    db.query(User).filter(
        User.email_verification_expires < datetime.now()
    ).update({
        User.email_verification_token: None,
        User.email_verification_expires: None
    })
    
    db.commit()
    
    return {
        "message": "System cleanup completed",
        "expired_tokens_cleaned": expired_tokens_count,
        "expired_email_tokens_cleaned": expired_email_tokens
    }

# Product Management
@router.get("/products", response_model=List[ProductResponse])
async def get_all_products_admin(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all products for admin with filtering."""
    
    query = db.query(Product)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_filter),
                Product.description.ilike(search_filter),
                Product.sku.ilike(search_filter)
            )
        )
    
    if category_id:
        query = query.filter(Product.category_id == category_id)
    
    if is_active is not None:
        query = query.filter(Product.is_active == is_active)
    
    products = query.offset((page - 1) * limit).limit(limit).all()
    return [ProductResponse.from_orm(product) for product in products]

@router.post("/products", response_model=ProductResponse)
async def create_product_admin(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Create a new product."""
    
    # Check if SKU already exists
    existing_product = db.query(Product).filter(Product.sku == product_data.sku).first()
    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product with this SKU already exists"
        )
    
    # Create product
    new_product = Product(**product_data.dict())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    
    return ProductResponse.from_orm(new_product)

@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product_admin(
    product_id: str,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update a product."""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Update product
    update_data = product_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    
    db.commit()
    db.refresh(product)
    
    return ProductResponse.from_orm(product)

@router.delete("/products/{product_id}")
async def delete_product_admin(
    product_id: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Delete a product."""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    db.delete(product)
    db.commit()
    
    return {"message": "Product deleted successfully"}

# Category Management
@router.get("/categories", response_model=List[CategoryResponse])
async def get_all_categories_admin(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all categories for admin."""
    
    categories = db.query(Category).all()
    return [CategoryResponse.from_orm(category) for category in categories]

@router.post("/categories", response_model=CategoryResponse)
async def create_category_admin(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Create a new category."""
    
    # Check if category already exists
    existing_category = db.query(Category).filter(Category.name == category_data.name).first()
    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category with this name already exists"
        )
    
    # Create category
    new_category = Category(**category_data.dict())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    
    return CategoryResponse.from_orm(new_category)

@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category_admin(
    category_id: str,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update a category."""
    
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Update category
    update_data = category_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    
    return CategoryResponse.from_orm(category)

@router.delete("/categories/{category_id}")
async def delete_category_admin(
    category_id: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Delete a category."""
    
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Check if category has products
    products_count = db.query(Product).filter(Product.category_id == category_id).count()
    if products_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete category. It has {products_count} products."
        )
    
    db.delete(category)
    db.commit()
    
    return {"message": "Category deleted successfully"}

# Order Management
@router.get("/orders")
async def get_all_orders_admin(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    status_filter: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all orders for admin."""
    
    query = db.query(Order)
    
    if status_filter:
        query = query.filter(Order.status == status_filter)
    
    if search:
        search_filter = f"%{search}%"
        query = query.join(User).filter(
            or_(
                Order.order_number.ilike(search_filter),
                User.email.ilike(search_filter),
                User.first_name.ilike(search_filter),
                User.last_name.ilike(search_filter)
            )
        )
    
    orders = query.order_by(desc(Order.created_at)).offset((page - 1) * limit).limit(limit).all()
    
    return {
        "orders": [
            {
                "id": order.id,
                "order_number": order.order_number,
                "customer": {
                    "id": order.customer.id,
                    "name": f"{order.customer.first_name} {order.customer.last_name}",
                    "email": order.customer.email
                } if order.customer else None,
                "total_amount": float(order.total_amount),
                "status": order.status,
                "created_at": order.created_at,
                "updated_at": order.updated_at
            } for order in orders
        ]
    }

@router.put("/orders/{order_id}/status")
async def update_order_status_admin(
    order_id: str,
    new_status: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update order status."""
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Validate status
    valid_statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"]
    if new_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Valid statuses: {', '.join(valid_statuses)}"
        )
    
    order.status = new_status
    order.updated_at = datetime.utcnow()
    db.commit()
    
    return {"message": f"Order status updated to {new_status}"}

# Review Management  
@router.get("/reviews")
async def get_all_reviews_admin(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    product_id: Optional[str] = None,
    rating: Optional[int] = None,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all reviews for admin."""
    
    query = db.query(Review)
    
    if product_id:
        query = query.filter(Review.product_id == product_id)
    
    if rating:
        query = query.filter(Review.rating == rating)
    
    reviews = query.order_by(desc(Review.created_at)).offset((page - 1) * limit).limit(limit).all()
    
    return {
        "reviews": [
            {
                "id": review.id,
                "user": {
                    "id": review.user.id,
                    "name": f"{review.user.first_name} {review.user.last_name}",
                    "email": review.user.email
                } if review.user else None,
                "product": {
                    "id": review.product.id,
                    "name": review.product.name
                } if review.product else None,
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at
            } for review in reviews
        ]
    }

@router.delete("/reviews/{review_id}")
async def delete_review_admin(
    review_id: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Delete a review."""
    
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    db.delete(review)
    db.commit()
    
    return {"message": "Review deleted successfully"}

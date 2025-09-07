from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, and_, func
from app.database import get_db
from app.models.review import Review, WishlistItem
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse, WishlistResponse
from app.utils.dependencies import get_current_active_user, get_current_admin_user
from typing import List, Optional

router = APIRouter()

@router.get("/product/{product_id}", response_model=List[ReviewResponse])
async def get_product_reviews(
    product_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    sort_by: str = Query("created_at", regex="^(created_at|rating|helpful_count)$"),
    order: str = Query("desc", regex="^(asc|desc)$"),
    rating_filter: Optional[int] = Query(None, ge=1, le=5),
    db: Session = Depends(get_db)
):
    """Get reviews for a product."""
    # Verify product exists
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Build query
    query = db.query(Review).filter(Review.product_id == product_id)
    
    if rating_filter:
        query = query.filter(Review.rating == rating_filter)
    
    # Apply sorting
    if sort_by == "rating":
        order_column = Review.rating
    elif sort_by == "helpful_count":
        order_column = Review.helpful_count
    else:
        order_column = Review.created_at
    
    if order == "asc":
        query = query.order_by(order_column.asc())
    else:
        query = query.order_by(order_column.desc())
    
    # Apply pagination
    offset = (page - 1) * limit
    total = query.count()
    reviews = query.offset(offset).limit(limit).all()
    
    return reviews

@router.get("/product/{product_id}/summary")
async def get_review_summary(
    product_id: str,
    db: Session = Depends(get_db)
):
    """Get review summary for a product."""
    # Get review statistics
    review_stats = db.query(
        func.count(Review.id).label('total_reviews'),
        func.avg(Review.rating).label('average_rating'),
        func.sum(case((Review.rating == 5, 1), else_=0)).label('five_star'),
        func.sum(case((Review.rating == 4, 1), else_=0)).label('four_star'),
        func.sum(case((Review.rating == 3, 1), else_=0)).label('three_star'),
        func.sum(case((Review.rating == 2, 1), else_=0)).label('two_star'),
        func.sum(case((Review.rating == 1, 1), else_=0)).label('one_star'),
    ).filter(Review.product_id == product_id).first()
    
    return {
        "total_reviews": review_stats.total_reviews or 0,
        "average_rating": float(review_stats.average_rating or 0),
        "rating_distribution": {
            "5": review_stats.five_star or 0,
            "4": review_stats.four_star or 0,
            "3": review_stats.three_star or 0,
            "2": review_stats.two_star or 0,
            "1": review_stats.one_star or 0
        }
    }

@router.post("/", response_model=ReviewResponse)
async def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new review."""
    # Check if user has purchased the product
    order_item = db.query(OrderItem).join(Order).filter(
        Order.user_id == current_user.id,
        OrderItem.product_id == review_data.product_id,
        Order.status.in_(["delivered", "completed"])
    ).first()
    
    if not order_item:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can only review products you have purchased"
        )
    
    # Check if user has already reviewed this product
    existing_review = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.product_id == review_data.product_id
    ).first()
    
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already reviewed this product"
        )
    
    # Create review
    new_review = Review(
        user_id=current_user.id,
        **review_data.dict()
    )
    
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    # Update product rating
    await update_product_rating(review_data.product_id, db)
    
    return ReviewResponse.from_orm(new_review)

@router.put("/{review_id}", response_model=ReviewResponse)
async def update_review(
    review_id: str,
    review_data: ReviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a review."""
    review = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == current_user.id
    ).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    # Update review
    update_data = review_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(review, field, value)
    
    db.commit()
    db.refresh(review)
    
    # Update product rating if rating changed
    if 'rating' in update_data:
        await update_product_rating(review.product_id, db)
    
    return ReviewResponse.from_orm(review)

@router.delete("/{review_id}")
async def delete_review(
    review_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a review."""
    review = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == current_user.id
    ).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    product_id = review.product_id
    
    db.delete(review)
    db.commit()
    
    # Update product rating
    await update_product_rating(product_id, db)
    
    return {"message": "Review deleted successfully"}

@router.post("/{review_id}/helpful")
async def mark_review_helpful(
    review_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Mark a review as helpful."""
    review = db.query(Review).filter(Review.id == review_id).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    # Increment helpful count
    review.helpful_count += 1
    db.commit()
    
    return {"message": "Review marked as helpful"}

# Wishlist endpoints
@router.get("/wishlist", response_model=List[WishlistResponse])
async def get_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get user's wishlist."""
    wishlist_items = db.query(WishlistItem).filter(
        WishlistItem.user_id == current_user.id
    ).all()
    
    return [WishlistResponse.from_orm(item) for item in wishlist_items]

@router.post("/wishlist/{product_id}")
async def add_to_wishlist(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Add product to wishlist."""
    # Verify product exists
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Check if already in wishlist
    existing = db.query(WishlistItem).filter(
        WishlistItem.user_id == current_user.id,
        WishlistItem.product_id == product_id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product already in wishlist"
        )
    
    # Add to wishlist
    wishlist_item = WishlistItem(
        user_id=current_user.id,
        product_id=product_id
    )
    
    db.add(wishlist_item)
    db.commit()
    
    return {"message": "Product added to wishlist"}

@router.delete("/wishlist/{product_id}")
async def remove_from_wishlist(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Remove product from wishlist."""
    wishlist_item = db.query(WishlistItem).filter(
        WishlistItem.user_id == current_user.id,
        WishlistItem.product_id == product_id
    ).first()
    
    if not wishlist_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not in wishlist"
        )
    
    db.delete(wishlist_item)
    db.commit()
    
    return {"message": "Product removed from wishlist"}

# Admin routes
@router.get("/admin/all", response_model=List[ReviewResponse])
async def get_all_reviews(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    product_id: Optional[str] = Query(None),
    user_id: Optional[str] = Query(None),
    min_rating: Optional[int] = Query(None, ge=1, le=5),
    max_rating: Optional[int] = Query(None, ge=1, le=5),
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all reviews (Admin only)."""
    query = db.query(Review)
    
    if product_id:
        query = query.filter(Review.product_id == product_id)
    if user_id:
        query = query.filter(Review.user_id == user_id)
    if min_rating:
        query = query.filter(Review.rating >= min_rating)
    if max_rating:
        query = query.filter(Review.rating <= max_rating)
    
    query = query.order_by(desc(Review.created_at))
    
    # Apply pagination
    offset = (page - 1) * limit
    total = query.count()
    reviews = query.offset(offset).limit(limit).all()
    
    return reviews

@router.delete("/admin/{review_id}")
async def admin_delete_review(
    review_id: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Delete any review (Admin only)."""
    review = db.query(Review).filter(Review.id == review_id).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    product_id = review.product_id
    
    db.delete(review)
    db.commit()
    
    # Update product rating
    await update_product_rating(product_id, db)
    
    return {"message": "Review deleted successfully"}

# Utility function
async def update_product_rating(product_id: str, db: Session):
    """Update product's average rating."""
    # Calculate new average rating
    avg_rating = db.query(func.avg(Review.rating)).filter(
        Review.product_id == product_id
    ).scalar()
    
    # Update product
    product = db.query(Product).filter(Product.id == product_id).first()
    if product:
        product.rating = float(avg_rating) if avg_rating else 0.0
        db.commit()

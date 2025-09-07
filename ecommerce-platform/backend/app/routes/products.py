from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc
from typing import Optional, List
from app.database import get_db
from app.models.product import Product, ProductImage, ProductVariant
from app.models.category import Category
from app.schemas.product import (
    ProductCreate, ProductUpdate, ProductResponse, ProductListResponse,
    ProductFilters, ProductSearchResponse
)
from app.utils.dependencies import get_current_admin_user, get_current_user_optional
from app.utils.auth import generate_uuid
import math

router = APIRouter()

@router.get("/test")
async def test_products(db: Session = Depends(get_db)):
    """Simple test endpoint for products."""
    try:
        count = db.query(Product).count()
        return {"message": "Products endpoint working", "total_products": count}
    except Exception as e:
        return {"error": str(e)}

@router.get("/")
async def get_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    subcategory: Optional[str] = Query(None),
    brand: Optional[str] = Query(None),
    material: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    in_stock: Optional[bool] = Query(None),
    on_sale: Optional[bool] = Query(None),
    featured: Optional[bool] = Query(None),
    sort: str = Query("created_at"),
    order: str = Query("desc"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get products with filtering and pagination."""
    try:
        query = db.query(Product).filter(Product.is_active == True)
        
        # Apply filters
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                or_(
                    Product.name.ilike(search_term),
                    Product.description.ilike(search_term),
                    Product.brand.ilike(search_term)
                )
            )
        
        if category:
            query = query.filter(Product.category_id == category)
        
        # Get total count
        total_items = query.count()
        
        # Apply pagination
        offset = (page - 1) * limit
        products = query.offset(offset).limit(limit).all()
        
        # Calculate pagination info
        total_pages = math.ceil(total_items / limit)
        
        pagination = {
            "current_page": page,
            "total_pages": total_pages,
            "total_items": total_items,
            "limit": limit,
            "has_next_page": page < total_pages,
            "has_prev_page": page > 1
        }
        
        return {
            "products": [{
                "id": product.id,
                "name": product.name,
                "description": product.short_description or product.description[:100],
                "sku": product.sku,
                "price": float(product.price),
                "stock_quantity": product.stock_quantity,
                "is_active": product.is_active,
                "is_featured": product.is_featured,
                "created_at": product.created_at.isoformat()
            } for product in products],
            "pagination": pagination
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching products: {str(e)}")

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user_optional)
):
    """Get single product by ID."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # TODO: Track product view for recommendations
    # if current_user:
    #     track_product_view(product_id, current_user.id, db)
    
    return ProductResponse.from_orm(product)

@router.post("/", response_model=ProductResponse)
async def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """Create new product (Admin only)."""
    # Check if SKU exists
    existing_product = db.query(Product).filter(Product.sku == product_data.sku).first()
    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product with this SKU already exists"
        )
    
    # Check if category exists
    category = db.query(Category).filter(Category.id == product_data.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Create product
    product = Product(
        id=generate_uuid(),
        **product_data.dict(exclude={"images", "variants"})
    )
    
    db.add(product)
    db.flush()  # Get product ID
    
    # Add images
    for img_data in product_data.images:
        image = ProductImage(
            id=generate_uuid(),
            product_id=product.id,
            **img_data.dict()
        )
        db.add(image)
    
    # Add variants
    for variant_data in product_data.variants:
        variant = ProductVariant(
            id=generate_uuid(),
            product_id=product.id,
            **variant_data.dict()
        )
        db.add(variant)
    
    db.commit()
    db.refresh(product)
    
    return ProductResponse.from_orm(product)

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """Update product (Admin only)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Check if SKU exists (if being updated)
    if product_data.sku and product_data.sku != product.sku:
        existing_product = db.query(Product).filter(
            Product.sku == product_data.sku,
            Product.id != product_id
        ).first()
        if existing_product:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Product with this SKU already exists"
            )
    
    # Update product
    update_data = product_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    
    db.commit()
    db.refresh(product)
    
    return ProductResponse.from_orm(product)

@router.delete("/{product_id}")
async def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """Delete product (Admin only)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Soft delete
    product.is_active = False
    db.commit()
    
    return {"message": "Product deleted successfully"}

@router.get("/search/autocomplete")
async def product_autocomplete(
    q: str = Query(..., min_length=2),
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db)
):
    """Product search autocomplete."""
    search_term = f"%{q}%"
    
    # Search products
    products = db.query(Product).filter(
        and_(
            Product.is_active == True,
            or_(
                Product.name.ilike(search_term),
                Product.brand.ilike(search_term)
            )
        )
    ).limit(limit).all()
    
    # Search categories
    categories = db.query(Category).filter(
        and_(
            Category.is_active == True,
            Category.name.ilike(search_term)
        )
    ).limit(3).all()
    
    suggestions = []
    
    # Add product suggestions
    for product in products:
        suggestions.append({
            "type": "product",
            "id": product.id,
            "name": product.name,
            "price": float(product.price),
            "image": product.images[0].url if product.images else None
        })
    
    # Add category suggestions
    for category in categories:
        suggestions.append({
            "type": "category",
            "id": category.id,
            "name": category.name
        })
    
    return {"suggestions": suggestions}

@router.get("/{product_id}/related")
async def get_related_products(
    product_id: str,
    limit: int = Query(4, ge=1, le=20),
    db: Session = Depends(get_db)
):
    """Get related products."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Get related products from same category
    related_products = db.query(Product).filter(
        and_(
            Product.category_id == product.category_id,
            Product.id != product_id,
            Product.is_active == True
        )
    ).limit(limit).all()
    
    return {
        "related_products": [ProductListResponse.from_orm(p) for p in related_products]
    }

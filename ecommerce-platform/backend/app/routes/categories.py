from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.category import Category
from app.models.product import Product
from app.schemas.category import CategoryResponse, CategoryCreate, CategoryUpdate
from app.utils.dependencies import get_current_admin_user
from typing import List, Optional

router = APIRouter()

@router.get("/", response_model=List[CategoryResponse])
async def get_categories(
    include_products: bool = Query(False),
    db: Session = Depends(get_db)
):
    """Get all categories with optional product count."""
    query = db.query(Category).filter(Category.is_active == True)
    categories = query.all()
    
    if include_products:
        # Add product count to each category
        for category in categories:
            category.product_count = db.query(Product).filter(
                Product.category_id == category.id,
                Product.is_active == True
            ).count()
    
    return [CategoryResponse.from_orm(cat) for cat in categories]

@router.get("/tree", response_model=List[CategoryResponse])
async def get_categories_tree(
    db: Session = Depends(get_db)
):
    """Get categories in tree structure."""
    # Get root categories
    root_categories = db.query(Category).filter(
        Category.parent_id.is_(None),
        Category.is_active == True
    ).all()
    
    def build_tree(categories):
        result = []
        for category in categories:
            category_dict = CategoryResponse.from_orm(category).dict()
            # Get children
            children = db.query(Category).filter(
                Category.parent_id == category.id,
                Category.is_active == True
            ).all()
            if children:
                category_dict['children'] = build_tree(children)
            result.append(category_dict)
        return result
    
    return build_tree(root_categories)

@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: str,
    db: Session = Depends(get_db)
):
    """Get category by ID."""
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.is_active == True
    ).first()
    
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Add product count
    category.product_count = db.query(Product).filter(
        Product.category_id == category.id,
        Product.is_active == True
    ).count()
    
    return CategoryResponse.from_orm(category)

@router.get("/{category_id}/products")
async def get_category_products(
    category_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    sort_by: Optional[str] = Query(None),
    order: str = Query("asc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """Get products in a category."""
    # Verify category exists
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.is_active == True
    ).first()
    
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Build query
    query = db.query(Product).filter(
        Product.category_id == category_id,
        Product.is_active == True
    )
    
    # Apply sorting
    if sort_by:
        if sort_by == "price":
            order_column = Product.price
        elif sort_by == "name":
            order_column = Product.name
        elif sort_by == "created_at":
            order_column = Product.created_at
        elif sort_by == "rating":
            order_column = Product.rating
        else:
            order_column = Product.created_at
        
        if order == "desc":
            query = query.order_by(order_column.desc())
        else:
            query = query.order_by(order_column.asc())
    
    # Apply pagination
    offset = (page - 1) * limit
    total = query.count()
    products = query.offset(offset).limit(limit).all()
    
    return {
        "products": products,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": (total + limit - 1) // limit
        }
    }

# Admin routes
@router.post("/", response_model=CategoryResponse)
async def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Create new category (Admin only)."""
    # Check if slug already exists
    existing_category = db.query(Category).filter(
        Category.slug == category_data.slug
    ).first()
    
    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category with this slug already exists"
        )
    
    # If parent_id provided, check if parent exists
    if category_data.parent_id:
        parent = db.query(Category).filter(
            Category.id == category_data.parent_id
        ).first()
        if not parent:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Parent category not found"
            )
    
    new_category = Category(**category_data.dict())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    
    return CategoryResponse.from_orm(new_category)

@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update category (Admin only)."""
    category = db.query(Category).filter(Category.id == category_id).first()
    
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Check slug uniqueness if updating slug
    if category_data.slug and category_data.slug != category.slug:
        existing = db.query(Category).filter(
            Category.slug == category_data.slug,
            Category.id != category_id
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category with this slug already exists"
            )
    
    # Update category
    update_data = category_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    
    return CategoryResponse.from_orm(category)

@router.delete("/{category_id}")
async def delete_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Delete category (Admin only)."""
    category = db.query(Category).filter(Category.id == category_id).first()
    
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Check if category has products
    product_count = db.query(Product).filter(Product.category_id == category_id).count()
    if product_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete category with existing products"
        )
    
    # Check if category has children
    children_count = db.query(Category).filter(Category.parent_id == category_id).count()
    if children_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete category with subcategories"
        )
    
    db.delete(category)
    db.commit()
    
    return {"message": "Category deleted successfully"}

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

# Product Image schemas
class ProductImageBase(BaseModel):
    url: str
    alt_text: Optional[str] = None
    is_primary: bool = False
    sort_order: int = 0

class ProductImageCreate(ProductImageBase):
    pass

class ProductImageResponse(ProductImageBase):
    id: str
    product_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Product Variant schemas
class ProductVariantBase(BaseModel):
    name: str = Field(..., max_length=100)
    value: str = Field(..., max_length=100)
    price_modifier: Decimal = 0
    stock_quantity: int = 0
    sku_suffix: Optional[str] = Field(None, max_length=50)
    is_active: bool = True

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariantUpdate(BaseModel):
    name: Optional[str] = None
    value: Optional[str] = None
    price_modifier: Optional[Decimal] = None
    stock_quantity: Optional[int] = None
    sku_suffix: Optional[str] = None
    is_active: Optional[bool] = None

class ProductVariantResponse(ProductVariantBase):
    id: str
    product_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Product schemas
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    short_description: Optional[str] = Field(None, max_length=500)
    sku: str = Field(..., max_length=100)
    price: Decimal = Field(..., gt=0)
    compare_price: Optional[Decimal] = Field(None, gt=0)
    cost_price: Optional[Decimal] = Field(None, gt=0)
    category_id: str
    subcategory_id: Optional[str] = None
    brand: Optional[str] = Field(None, max_length=100)
    material: Optional[str] = Field(None, max_length=100)
    weight: Optional[Decimal] = None
    dimensions: Optional[dict] = None
    stock_quantity: int = Field(0, ge=0)
    track_inventory: bool = True
    allow_backorder: bool = False
    is_active: bool = True
    is_featured: bool = False
    tags: Optional[List[str]] = None
    meta_title: Optional[str] = Field(None, max_length=200)
    meta_description: Optional[str] = Field(None, max_length=500)

class ProductCreate(ProductBase):
    images: Optional[List[ProductImageCreate]] = []
    variants: Optional[List[ProductVariantCreate]] = []

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    sku: Optional[str] = None
    price: Optional[Decimal] = None
    compare_price: Optional[Decimal] = None
    cost_price: Optional[Decimal] = None
    category_id: Optional[str] = None
    subcategory_id: Optional[str] = None
    brand: Optional[str] = None
    material: Optional[str] = None
    weight: Optional[Decimal] = None
    dimensions: Optional[dict] = None
    stock_quantity: Optional[int] = None
    track_inventory: Optional[bool] = None
    allow_backorder: Optional[bool] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    tags: Optional[List[str]] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class ProductResponse(ProductBase):
    id: str
    average_rating: Decimal
    total_reviews: int
    total_sold: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    images: List[ProductImageResponse] = []
    variants: List[ProductVariantResponse] = []
    
    class Config:
        from_attributes = True

class ProductListResponse(BaseModel):
    id: str
    name: str
    short_description: Optional[str] = None
    sku: str
    price: Decimal
    compare_price: Optional[Decimal] = None
    category_id: str
    brand: Optional[str] = None
    stock_quantity: int
    is_active: bool
    is_featured: bool
    average_rating: Decimal
    total_reviews: int
    created_at: datetime
    images: List[ProductImageResponse] = []
    
    class Config:
        from_attributes = True

# Product search and filter schemas
class ProductFilters(BaseModel):
    search: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    material: Optional[str] = None
    min_price: Optional[Decimal] = None
    max_price: Optional[Decimal] = None
    in_stock: Optional[bool] = None
    on_sale: Optional[bool] = None
    featured: Optional[bool] = None
    sort: str = "created_at"
    order: str = "desc"
    page: int = Field(1, ge=1)
    limit: int = Field(12, ge=1, le=100)

class ProductSearchResponse(BaseModel):
    products: List[ProductListResponse]
    pagination: dict
    filters: Optional[dict] = None

# Product recommendation schemas
class ProductRecommendationResponse(BaseModel):
    id: str
    name: str
    price: Decimal
    average_rating: Decimal
    image_url: Optional[str] = None
    
    class Config:
        from_attributes = True

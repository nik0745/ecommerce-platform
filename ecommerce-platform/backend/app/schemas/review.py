from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Optional

# Review schemas
class ReviewBase(BaseModel):
    product_id: str = Field(..., description="Product ID")
    rating: int = Field(..., ge=1, le=5, description="Rating from 1 to 5")
    title: Optional[str] = Field(None, max_length=100, description="Review title")
    comment: Optional[str] = Field(None, max_length=1000, description="Review comment")

class ReviewCreate(ReviewBase):
    pass

class ReviewUpdate(BaseModel):
    rating: Optional[int] = Field(None, ge=1, le=5, description="Rating from 1 to 5")
    title: Optional[str] = Field(None, max_length=100, description="Review title")
    comment: Optional[str] = Field(None, max_length=1000, description="Review comment")

class ReviewResponse(ReviewBase):
    id: str
    user_id: str
    helpful_count: int = 0
    created_at: datetime
    updated_at: datetime
    user: Optional[dict] = None  # Will contain user details
    product: Optional[dict] = None  # Will contain basic product details

    class Config:
        from_attributes = True

# Wishlist schemas
class WishlistResponse(BaseModel):
    id: str
    user_id: str
    product_id: str
    created_at: datetime
    product: Optional[dict] = None  # Will contain product details

    class Config:
        from_attributes = True

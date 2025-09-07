from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional

# Cart Item schemas
class CartItemBase(BaseModel):
    product_id: str = Field(..., description="Product ID")
    variant_id: Optional[str] = Field(None, description="Product variant ID")
    quantity: int = Field(..., ge=1, description="Quantity of items")

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1, description="New quantity")

class CartItemResponse(CartItemBase):
    id: str
    price_at_time: float
    current_price: Optional[float] = None
    total_price: Optional[float] = None
    product: dict  # Will contain product details
    variant: Optional[dict] = None  # Will contain variant details if applicable
    created_at: datetime

    class Config:
        from_attributes = True

# Cart schemas
class CartResponse(BaseModel):
    id: str
    user_id: str
    items: List[CartItemResponse] = []
    subtotal: Optional[float] = 0.0
    total_items: Optional[int] = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

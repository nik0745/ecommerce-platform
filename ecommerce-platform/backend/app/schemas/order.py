from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from enum import Enum

# Cart schemas
class CartItemBase(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=1)
    variant_data: Optional[dict] = None

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1)

class CartItemResponse(CartItemBase):
    id: str
    user_id: str
    price: Decimal
    added_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    id: str
    user_id: str
    items: List[CartItemResponse] = []
    subtotal: Decimal
    tax_amount: Decimal
    shipping_amount: Decimal
    discount_amount: Decimal
    total_amount: Decimal
    item_count: int
    updated_at: Optional[datetime] = None

# Order schemas
class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    RETURNED = "returned"
    REFUNDED = "refunded"

class PaymentStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"

class ShippingMethod(BaseModel):
    id: str
    name: str
    price: Decimal
    estimated_days: str

class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=1)
    variant_data: Optional[dict] = None

class OrderItemResponse(BaseModel):
    id: str
    product_id: str
    quantity: int
    price: Decimal
    total: Decimal
    variant_data: Optional[dict] = None
    
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    shipping_address: dict
    billing_address: Optional[dict] = None
    payment_method: str
    shipping_method: ShippingMethod
    coupon_code: Optional[str] = None
    notes: Optional[str] = None

class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None
    payment_status: Optional[PaymentStatus] = None
    shipping_status: Optional[str] = None
    tracking_number: Optional[str] = None
    carrier: Optional[str] = None
    notes: Optional[str] = None

class OrderResponse(BaseModel):
    id: str
    order_number: str
    customer_id: str
    status: str
    payment_status: str
    shipping_status: str
    subtotal: Decimal
    tax_amount: Decimal
    shipping_amount: Decimal
    discount_amount: Decimal
    total_amount: Decimal
    shipping_address: dict
    billing_address: Optional[dict] = None
    shipping_method: Optional[dict] = None
    tracking_number: Optional[str] = None
    carrier: Optional[str] = None
    tracking_url: Optional[str] = None
    estimated_delivery: Optional[datetime] = None
    payment_method: Optional[str] = None
    payment_id: Optional[str] = None
    coupon_code: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    items: List[OrderItemResponse] = []
    
    class Config:
        from_attributes = True

class OrderListResponse(BaseModel):
    id: str
    order_number: str
    status: str
    payment_status: str
    total_amount: Decimal
    created_at: datetime
    item_count: int
    
    class Config:
        from_attributes = True

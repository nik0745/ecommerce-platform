from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any

# Payment schemas
class PaymentCreate(BaseModel):
    razorpay_payment_id: str = Field(..., description="Razorpay payment ID")
    razorpay_order_id: str = Field(..., description="Razorpay order ID")
    razorpay_signature: str = Field(..., description="Razorpay signature for verification")

class PaymentResponse(BaseModel):
    id: str
    order_id: str
    payment_method: str
    razorpay_payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    razorpay_signature: Optional[str] = None
    amount: float
    currency: str = "INR"
    status: str
    payment_details: Optional[Dict[str, Any]] = None
    refund_id: Optional[str] = None
    refunded_amount: Optional[float] = None
    failure_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Razorpay order response
class RazorpayOrderResponse(BaseModel):
    order_id: str = Field(..., description="Razorpay order ID")
    amount: int = Field(..., description="Amount in paisa")
    currency: str = Field(default="INR", description="Currency")
    key: str = Field(..., description="Razorpay key ID")
    order_details: Dict[str, Any] = Field(..., description="Order details")

# Refund schemas
class RefundCreate(BaseModel):
    payment_id: str = Field(..., description="Payment ID to refund")
    amount: Optional[float] = Field(None, description="Refund amount (full refund if not specified)")
    reason: Optional[str] = Field(None, description="Refund reason")

class RefundResponse(BaseModel):
    id: str
    payment_id: str
    amount: float
    status: str
    refund_id: str
    created_at: datetime

    class Config:
        from_attributes = True

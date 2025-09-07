from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Integer, Numeric, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum
import uuid

# Cart Item model

# Order Status enum
class OrderStatus(enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed" 
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    RETURNED = "returned"
    REFUNDED = "refunded"

# Payment Status enum
class PaymentStatus(enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"

# Order model
class Order(Base):
    __tablename__ = "orders"
    __table_args__ = {"extend_existing": True}
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    order_number = Column(String(50), unique=True, nullable=False, index=True)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    status = Column(String(20), default="pending")
    payment_status = Column(String(20), default="pending")
    shipping_status = Column(String(20), default="not_shipped")
    
    # Amounts
    subtotal = Column(Numeric(10, 2), nullable=False)
    tax_amount = Column(Numeric(10, 2), default=0)
    shipping_amount = Column(Numeric(10, 2), default=0)
    discount_amount = Column(Numeric(10, 2), default=0)
    total_amount = Column(Numeric(10, 2), nullable=False)
    
    # Address information
    shipping_address = Column(JSON)
    billing_address = Column(JSON)
    
    # Shipping information
    shipping_method = Column(JSON)
    tracking_number = Column(String(100))
    carrier = Column(String(100))
    tracking_url = Column(String(500))
    estimated_delivery = Column(DateTime)
    
    # Payment information
    payment_method = Column(String(50))
    payment_id = Column(String(100))  # Razorpay payment ID
    
    # Other details
    coupon_code = Column(String(50))
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    customer = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Order {self.order_number}>"

# Order Item model
class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    order_id = Column(String, ForeignKey("orders.id"), nullable=False)
    product_id = Column(String, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    total = Column(Numeric(10, 2), nullable=False)
    variant_data = Column(JSON)  # Store selected variants
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")

    def __repr__(self):
        return f"<OrderItem {self.product.name} x{self.quantity}>"


# Payment model
class Payment(Base):
    __tablename__ = "payments"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    order_id = Column(String, ForeignKey("orders.id"), nullable=False)
    razorpay_payment_id = Column(String(100), unique=True)
    razorpay_order_id = Column(String(100))
    razorpay_signature = Column(String(500))
    
    # Payment details
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String(3), default="INR")
    status = Column(String(20), default="pending")  # pending, completed, failed, refunded
    payment_method = Column(String(50))  # card, netbanking, wallet, upi
    
    # Additional details
    gateway_response = Column(JSON)  # Store full gateway response
    refund_amount = Column(Numeric(10, 2), default=0)
    refund_id = Column(String(100))
    refund_status = Column(String(20), default="none")  # none, partial, full
    
    # Timestamps
    payment_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    order = relationship("Order", backref="payments")

    def __repr__(self):
        return f"<Payment {self.razorpay_payment_id} - {self.status}>"

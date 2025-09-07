from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.order import Order, OrderItem
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.models.user import User, Address
from app.schemas.order import OrderResponse, OrderCreate, OrderUpdate
from app.utils.dependencies import get_current_active_user, get_current_admin_user
from app.utils.email import send_order_confirmation_email
from datetime import datetime
from typing import List, Optional

router = APIRouter()

@router.get("/", response_model=List[OrderResponse])
async def get_user_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get user orders with pagination."""
    query = db.query(Order).filter(Order.user_id == current_user.id)
    
    if status:
        query = query.filter(Order.status == status)
    
    query = query.order_by(desc(Order.created_at))
    
    # Apply pagination
    offset = (page - 1) * limit
    total = query.count()
    orders = query.offset(offset).limit(limit).all()
    
    return orders

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get specific order details."""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    return OrderResponse.from_orm(order)

@router.post("/", response_model=OrderResponse)
async def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create new order from cart."""
    # Get user's cart
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty"
        )
    
    cart_items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty"
        )
    
    # Verify shipping address
    if order_data.shipping_address_id:
        shipping_address = db.query(Address).filter(
            Address.id == order_data.shipping_address_id,
            Address.user_id == current_user.id
        ).first()
        if not shipping_address:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Shipping address not found"
            )
    
    # Calculate totals and verify stock
    subtotal = 0
    order_items_data = []
    
    for cart_item in cart_items:
        # Check stock availability
        if cart_item.variant_id:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == cart_item.variant_id
            ).first()
            if not variant or variant.stock < cart_item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for {cart_item.product.name}"
                )
            current_price = variant.price
        else:
            if cart_item.product.stock < cart_item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for {cart_item.product.name}"
                )
            current_price = cart_item.product.price
        
        item_total = current_price * cart_item.quantity
        subtotal += item_total
        
        order_items_data.append({
            "product_id": cart_item.product_id,
            "variant_id": cart_item.variant_id,
            "quantity": cart_item.quantity,
            "price": current_price,
            "total": item_total
        })
    
    # Calculate final totals
    tax_amount = subtotal * 0.18  # 18% tax
    shipping_cost = 0 if subtotal > 500 else 50  # Free shipping over ₹500
    total_amount = subtotal + tax_amount + shipping_cost
    
    # Create order
    new_order = Order(
        user_id=current_user.id,
        order_number=f"ORD-{datetime.now().strftime('%Y%m%d')}-{datetime.now().microsecond}",
        status="pending",
        subtotal=subtotal,
        tax_amount=tax_amount,
        shipping_cost=shipping_cost,
        total_amount=total_amount,
        shipping_address_id=order_data.shipping_address_id,
        billing_address_id=order_data.billing_address_id,
        payment_method=order_data.payment_method,
        notes=order_data.notes
    )
    
    db.add(new_order)
    db.flush()  # Get the order ID
    
    # Create order items
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=new_order.id,
            **item_data
        )
        db.add(order_item)
    
    # Update stock
    for cart_item in cart_items:
        if cart_item.variant_id:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == cart_item.variant_id
            ).first()
            variant.stock -= cart_item.quantity
        else:
            cart_item.product.stock -= cart_item.quantity
    
    # Clear cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    
    db.commit()
    db.refresh(new_order)
    
    # Send order confirmation email
    try:
        await send_order_confirmation_email(current_user.email, new_order)
    except Exception as e:
        # Log error but don't fail the order
        print(f"Failed to send order confirmation email: {e}")
    
    return OrderResponse.from_orm(new_order)

@router.put("/{order_id}/cancel")
async def cancel_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cancel order (only if pending or confirmed)."""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    if order.status not in ["pending", "confirmed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order cannot be cancelled"
        )
    
    # Update order status
    order.status = "cancelled"
    order.cancelled_at = datetime.utcnow()
    
    # Restore stock
    order_items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    for item in order_items:
        if item.variant_id:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == item.variant_id
            ).first()
            if variant:
                variant.stock += item.quantity
        else:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.stock += item.quantity
    
    db.commit()
    
    return {"message": "Order cancelled successfully"}

@router.get("/{order_id}/track")
async def track_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get order tracking information."""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Return tracking timeline
    timeline = []
    
    if order.created_at:
        timeline.append({
            "status": "Order Placed",
            "timestamp": order.created_at,
            "description": "Your order has been placed successfully"
        })
    
    if order.confirmed_at:
        timeline.append({
            "status": "Order Confirmed",
            "timestamp": order.confirmed_at,
            "description": "Your order has been confirmed and is being prepared"
        })
    
    if order.shipped_at:
        timeline.append({
            "status": "Order Shipped",
            "timestamp": order.shipped_at,
            "description": f"Your order has been shipped. Tracking: {order.tracking_number}"
        })
    
    if order.delivered_at:
        timeline.append({
            "status": "Order Delivered",
            "timestamp": order.delivered_at,
            "description": "Your order has been delivered successfully"
        })
    
    if order.cancelled_at:
        timeline.append({
            "status": "Order Cancelled",
            "timestamp": order.cancelled_at,
            "description": "Your order has been cancelled"
        })
    
    return {
        "order_id": order.id,
        "order_number": order.order_number,
        "current_status": order.status,
        "timeline": timeline,
        "tracking_number": order.tracking_number
    }

# Admin routes
@router.get("/admin/all", response_model=List[OrderResponse])
async def get_all_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    status: Optional[str] = Query(None),
    user_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Get all orders (Admin only)."""
    query = db.query(Order)
    
    if status:
        query = query.filter(Order.status == status)
    if user_id:
        query = query.filter(Order.user_id == user_id)
    
    query = query.order_by(desc(Order.created_at))
    
    # Apply pagination
    offset = (page - 1) * limit
    total = query.count()
    orders = query.offset(offset).limit(limit).all()
    
    return orders

@router.put("/{order_id}/status")
async def update_order_status(
    order_id: str,
    order_data: OrderUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin_user)
):
    """Update order status (Admin only)."""
    order = db.query(Order).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Update status and timestamps
    old_status = order.status
    order.status = order_data.status
    
    current_time = datetime.utcnow()
    
    if order_data.status == "confirmed" and old_status != "confirmed":
        order.confirmed_at = current_time
    elif order_data.status == "shipped" and old_status != "shipped":
        order.shipped_at = current_time
        if order_data.tracking_number:
            order.tracking_number = order_data.tracking_number
    elif order_data.status == "delivered" and old_status != "delivered":
        order.delivered_at = current_time
    
    if order_data.notes:
        order.admin_notes = order_data.notes
    
    db.commit()
    
    return {"message": f"Order status updated to {order_data.status}"}

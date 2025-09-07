from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.order import Order, Payment
from app.models.user import User
from app.schemas.payment import PaymentCreate, PaymentResponse, RazorpayOrderResponse
from app.utils.dependencies import get_current_active_user
from app.utils.razorpay_client import razorpay_client, verify_payment_signature
from datetime import datetime
import json
import hmac
import hashlib
from typing import Optional

router = APIRouter()

@router.post("/create-order", response_model=RazorpayOrderResponse)
async def create_razorpay_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create Razorpay order for payment."""
    # Get order details
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id,
        Order.status == "pending"
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found or not eligible for payment"
        )
    
    # Create Razorpay order
    try:
        razorpay_order = razorpay_client.order.create({
            "amount": int(order.total_amount * 100),  # Convert to paisa
            "currency": "INR",
            "receipt": order.order_number,
            "notes": {
                "order_id": order.id,
                "user_id": current_user.id
            }
        })
        
        # Store Razorpay order ID in our order
        order.razorpay_order_id = razorpay_order["id"]
        db.commit()
        
        return RazorpayOrderResponse(
            order_id=razorpay_order["id"],
            amount=razorpay_order["amount"],
            currency=razorpay_order["currency"],
            key=razorpay_client.auth[0],  # Razorpay key ID
            order_details={
                "id": order.id,
                "order_number": order.order_number,
                "total_amount": order.total_amount
            }
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create payment order: {str(e)}"
        )

@router.post("/verify", response_model=PaymentResponse)
async def verify_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Verify Razorpay payment and update order status."""
    try:
        # Verify payment signature
        is_valid = verify_payment_signature(
            payment_data.razorpay_order_id,
            payment_data.razorpay_payment_id,
            payment_data.razorpay_signature
        )
        
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment signature"
            )
        
        # Get order
        order = db.query(Order).filter(
            Order.razorpay_order_id == payment_data.razorpay_order_id,
            Order.user_id == current_user.id
        ).first()
        
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )
        
        # Get payment details from Razorpay
        payment_details = razorpay_client.payment.fetch(payment_data.razorpay_payment_id)
        
        # Create payment record
        payment = Payment(
            order_id=order.id,
            payment_method="razorpay",
            razorpay_payment_id=payment_data.razorpay_payment_id,
            razorpay_order_id=payment_data.razorpay_order_id,
            razorpay_signature=payment_data.razorpay_signature,
            amount=payment_details["amount"] / 100,  # Convert from paisa
            currency=payment_details["currency"],
            status="completed",
            payment_details=payment_details
        )
        
        db.add(payment)
        
        # Update order status
        order.status = "confirmed"
        order.payment_status = "paid"
        order.confirmed_at = datetime.utcnow()
        
        db.commit()
        db.refresh(payment)
        
        return PaymentResponse.from_orm(payment)
        
    except HTTPException:
        raise
    except Exception as e:
        # Create failed payment record
        payment = Payment(
            order_id=order.id if 'order' in locals() else None,
            payment_method="razorpay",
            razorpay_payment_id=payment_data.razorpay_payment_id,
            razorpay_order_id=payment_data.razorpay_order_id,
            amount=0,
            status="failed",
            failure_reason=str(e)
        )
        db.add(payment)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Payment verification failed: {str(e)}"
        )

@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    """Handle Razorpay webhooks."""
    try:
        # Get webhook body and signature
        body = await request.body()
        signature = request.headers.get("x-razorpay-signature")
        
        if not signature:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing webhook signature"
            )
        
        # Verify webhook signature
        webhook_secret = "your_webhook_secret"  # Should be in environment variables
        expected_signature = hmac.new(
            webhook_secret.encode(),
            body,
            hashlib.sha256
        ).hexdigest()
        
        if not hmac.compare_digest(signature, expected_signature):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid webhook signature"
            )
        
        # Parse webhook data
        webhook_data = json.loads(body.decode())
        event = webhook_data.get("event")
        payload = webhook_data.get("payload", {})
        
        if event == "payment.captured":
            # Handle successful payment
            payment_entity = payload.get("payment", {}).get("entity", {})
            order_id = payment_entity.get("order_id")
            
            if order_id:
                # Update order and payment status
                order = db.query(Order).filter(
                    Order.razorpay_order_id == order_id
                ).first()
                
                if order:
                    order.status = "confirmed"
                    order.payment_status = "paid"
                    order.confirmed_at = datetime.utcnow()
                    db.commit()
        
        elif event == "payment.failed":
            # Handle failed payment
            payment_entity = payload.get("payment", {}).get("entity", {})
            order_id = payment_entity.get("order_id")
            
            if order_id:
                # Update payment status
                order = db.query(Order).filter(
                    Order.razorpay_order_id == order_id
                ).first()
                
                if order:
                    order.payment_status = "failed"
                    db.commit()
        
        return {"status": "ok"}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Webhook processing failed: {str(e)}"
        )

@router.get("/orders/{order_id}/payment-status")
async def get_payment_status(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get payment status for an order."""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    payment = db.query(Payment).filter(Payment.order_id == order_id).first()
    
    return {
        "order_id": order.id,
        "order_status": order.status,
        "payment_status": order.payment_status,
        "payment_details": PaymentResponse.from_orm(payment) if payment else None
    }

@router.post("/refund")
async def create_refund(
    payment_id: str,
    amount: Optional[float] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create refund for a payment."""
    # Get payment
    payment = db.query(Payment).join(Order).filter(
        Payment.razorpay_payment_id == payment_id,
        Order.user_id == current_user.id
    ).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    if payment.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot refund incomplete payment"
        )
    
    try:
        # Create refund in Razorpay
        refund_amount = amount or payment.amount
        refund = razorpay_client.payment.refund(payment_id, {
            "amount": int(refund_amount * 100),  # Convert to paisa
            "speed": "normal"
        })
        
        # Update payment status
        payment.status = "refunded"
        payment.refund_id = refund["id"]
        payment.refunded_amount = refund_amount
        
        # Update order status
        payment.order.status = "refunded"
        
        db.commit()
        
        return {
            "message": "Refund created successfully",
            "refund_id": refund["id"],
            "amount": refund_amount,
            "status": refund["status"]
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Refund creation failed: {str(e)}"
        )

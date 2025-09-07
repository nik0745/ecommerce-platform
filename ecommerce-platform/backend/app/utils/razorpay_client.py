import razorpay
import hmac
import hashlib
from app.core.config import settings

# Initialize Razorpay client
razorpay_client = razorpay.Client(
    auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
)

def verify_payment_signature(order_id: str, payment_id: str, signature: str) -> bool:
    """Verify Razorpay payment signature."""
    try:
        # Create signature string
        message = f"{order_id}|{payment_id}"
        
        # Generate expected signature
        expected_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            message.encode(),
            hashlib.sha256
        ).hexdigest()
        
        # Compare signatures
        return hmac.compare_digest(signature, expected_signature)
        
    except Exception:
        return False

def create_razorpay_order(amount: float, receipt: str, notes: dict = None) -> dict:
    """Create a Razorpay order."""
    try:
        order_data = {
            "amount": int(amount * 100),  # Convert to paisa
            "currency": "INR",
            "receipt": receipt,
        }
        
        if notes:
            order_data["notes"] = notes
            
        return razorpay_client.order.create(order_data)
        
    except Exception as e:
        raise Exception(f"Failed to create Razorpay order: {str(e)}")

def fetch_payment_details(payment_id: str) -> dict:
    """Fetch payment details from Razorpay."""
    try:
        return razorpay_client.payment.fetch(payment_id)
    except Exception as e:
        raise Exception(f"Failed to fetch payment details: {str(e)}")

def create_refund(payment_id: str, amount: float = None, speed: str = "normal") -> dict:
    """Create a refund for a payment."""
    try:
        refund_data = {"speed": speed}
        
        if amount:
            refund_data["amount"] = int(amount * 100)  # Convert to paisa
            
        return razorpay_client.payment.refund(payment_id, refund_data)
        
    except Exception as e:
        raise Exception(f"Failed to create refund: {str(e)}")

def fetch_refund_details(payment_id: str, refund_id: str) -> dict:
    """Fetch refund details."""
    try:
        return razorpay_client.payment.refund(payment_id, refund_id)
    except Exception as e:
        raise Exception(f"Failed to fetch refund details: {str(e)}")

def verify_webhook_signature(body: bytes, signature: str, webhook_secret: str) -> bool:
    """Verify Razorpay webhook signature."""
    try:
        expected_signature = hmac.new(
            webhook_secret.encode(),
            body,
            hashlib.sha256
        ).hexdigest()
        
        return hmac.compare_digest(signature, expected_signature)
        
    except Exception:
        return False

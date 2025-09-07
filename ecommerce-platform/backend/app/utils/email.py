import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from decouple import config
import logging

logger = logging.getLogger(__name__)

# Email configuration
SMTP_HOST = config("SMTP_HOST")
SMTP_PORT = config("SMTP_PORT", cast=int)
SMTP_USERNAME = config("SMTP_USERNAME")
SMTP_PASSWORD = config("SMTP_PASSWORD")
SMTP_FROM_EMAIL = config("SMTP_FROM_EMAIL")
SMTP_FROM_NAME = config("SMTP_FROM_NAME")
FRONTEND_URL = config("FRONTEND_URL")

async def send_email(to_email: str, subject: str, html_content: str):
    """Send email using SMTP."""
    try:
        # Create message
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = f"{SMTP_FROM_NAME} <{SMTP_FROM_EMAIL}>"
        message["To"] = to_email

        # Create HTML part
        html_part = MIMEText(html_content, "html")
        message.attach(html_part)

        # Create secure connection and send email
        context = ssl.create_default_context()
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls(context=context)
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            server.send_message(message)
        
        logger.info(f"Email sent successfully to {to_email}")
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {e}")
        raise

async def send_verification_email(email: str, first_name: str, token: str):
    """Send email verification email."""
    verification_url = f"{FRONTEND_URL}/verify-email?token={token}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Verify Your Email - GoCart</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px;">
                <h1 style="color: #007bff;">Welcome to GoCart!</h1>
            </div>
            
            <div style="padding: 30px 20px;">
                <h2>Hi {first_name},</h2>
                
                <p>Thank you for registering with GoCart! To complete your registration and start shopping, please verify your email address.</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{verification_url}" 
                       style="display: inline-block; padding: 12px 30px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Verify Email Address
                    </a>
                </div>
                
                <p>If the button doesn't work, you can also copy and paste the following link into your browser:</p>
                <p style="word-break: break-all; color: #666; font-size: 14px;">{verification_url}</p>
                
                <p style="margin-top: 30px; color: #666; font-size: 14px;">
                    This link will expire in 24 hours. If you didn't create an account with GoCart, you can safely ignore this email.
                </p>
            </div>
            
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px; color: #666; font-size: 12px;">
                <p>© 2024 GoCart. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    await send_email(email, "Verify Your Email - GoCart", html_content)

async def send_password_reset_email(email: str, first_name: str, token: str):
    """Send password reset email."""
    reset_url = f"{FRONTEND_URL}/reset-password?token={token}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Reset Your Password - GoCart</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px;">
                <h1 style="color: #007bff;">Password Reset</h1>
            </div>
            
            <div style="padding: 30px 20px;">
                <h2>Hi {first_name},</h2>
                
                <p>You recently requested to reset your password for your GoCart account. Click the button below to reset it.</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{reset_url}" 
                       style="display: inline-block; padding: 12px 30px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Reset Password
                    </a>
                </div>
                
                <p>If the button doesn't work, you can also copy and paste the following link into your browser:</p>
                <p style="word-break: break-all; color: #666; font-size: 14px;">{reset_url}</p>
                
                <p style="margin-top: 30px; color: #666; font-size: 14px;">
                    This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
                </p>
            </div>
            
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px; color: #666; font-size: 12px;">
                <p>© 2024 GoCart. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    await send_email(email, "Reset Your Password - GoCart", html_content)

async def send_order_confirmation_email(email: str, first_name: str, order_data: dict):
    """Send order confirmation email."""
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Order Confirmation - GoCart</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px;">
                <h1 style="color: #28a745;">Order Confirmed!</h1>
            </div>
            
            <div style="padding: 30px 20px;">
                <h2>Hi {first_name},</h2>
                
                <p>Thank you for your order! We've received your order and are preparing it for shipment.</p>
                
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
                    <h3>Order Details:</h3>
                    <p><strong>Order Number:</strong> {order_data.get('order_number')}</p>
                    <p><strong>Total Amount:</strong> ${order_data.get('total_amount')}</p>
                    <p><strong>Order Date:</strong> {order_data.get('created_at')}</p>
                </div>
                
                <p>You will receive another email with tracking information once your order ships.</p>
            </div>
            
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 5px; color: #666; font-size: 12px;">
                <p>© 2024 GoCart. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    await send_email(email, f"Order Confirmation #{order_data.get('order_number')}", html_content)

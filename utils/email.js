const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Email templates
const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Welcome to GoCart - Verify Your Email',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Verify Your Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to GoCart!</h1>
            <p>Your premium destination for jewellery & household items</p>
          </div>
          <div class="content">
            <h2>Hi ${data.firstName},</h2>
            <p>Thank you for joining GoCart! We're excited to have you as part of our community.</p>
            <p>To complete your registration and start shopping, please verify your email address by clicking the button below:</p>
            <div style="text-align: center;">
              <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${data.verificationUrl}</p>
            <p>This link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with GoCart, please ignore this email.</p>
            <p>Best regards,<br>The GoCart Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 GoCart. All rights reserved.</p>
            <p>This email was sent to ${data.email}</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordReset: (data) => ({
    subject: 'GoCart - Password Reset Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset</h1>
            <p>GoCart Account Security</p>
          </div>
          <div class="content">
            <h2>Hi ${data.firstName},</h2>
            <p>We received a request to reset your GoCart account password.</p>
            <p>Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${data.resetUrl}" class="button">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${data.resetUrl}</p>
            <p><strong>Important:</strong> This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
            <p>Best regards,<br>The GoCart Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 GoCart. All rights reserved.</p>
            <p>This email was sent to ${data.email}</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  orderConfirmation: (data) => ({
    subject: `GoCart - Order Confirmation #${data.orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .item { border-bottom: 1px solid #eee; padding: 10px 0; }
          .total { font-weight: bold; font-size: 18px; border-top: 2px solid #667eea; padding-top: 15px; margin-top: 15px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Order Confirmed!</h1>
            <p>Thank you for your purchase</p>
          </div>
          <div class="content">
            <h2>Hi ${data.customerName},</h2>
            <p>Your order has been confirmed and is being processed. Here are the details:</p>
            
            <div class="order-details">
              <h3>Order #${data.orderNumber}</h3>
              <p><strong>Order Date:</strong> ${data.orderDate}</p>
              <p><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>
              
              <h4>Items:</h4>
              ${data.items.map(item => `
                <div class="item">
                  <p><strong>${item.name}</strong></p>
                  <p>Quantity: ${item.quantity} × $${item.price} = $${item.total}</p>
                </div>
              `).join('')}
              
              <div class="total">
                <p><strong>Total: $${data.total}</strong></p>
              </div>
            </div>
            
            <p>We'll send you updates on your order status. You can also track your order in your account dashboard.</p>
            <p>If you have any questions, please contact our customer support team.</p>
            <p>Best regards,<br>The GoCart Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 GoCart. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  orderShipped: (data) => ({
    subject: `GoCart - Order #${data.orderNumber} Has Been Shipped!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Shipped</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .shipping-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚚 Order Shipped!</h1>
            <p>Your order is on its way</p>
          </div>
          <div class="content">
            <h2>Hi ${data.customerName},</h2>
            <p>Great news! Your order has been shipped and is on its way to you.</p>
            
            <div class="shipping-info">
              <h3>Order #${data.orderNumber}</h3>
              <p><strong>Tracking Number:</strong> ${data.trackingNumber}</p>
              <p><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>
              <p><strong>Shipping Method:</strong> ${data.shippingMethod}</p>
            </div>
            
            <p>You can track your package using the tracking number above.</p>
            <p>We hope you love your purchase! If you have any questions, our customer support team is here to help.</p>
            <p>Best regards,<br>The GoCart Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 GoCart. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Send email function
const sendEmail = async ({ to, subject, template, data, html, text }) => {
  try {
    const transporter = createTransporter();
    
    let mailOptions = {
      from: `"GoCart" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject
    };

    // Use template if provided
    if (template && emailTemplates[template]) {
      const templateData = emailTemplates[template](data);
      mailOptions.subject = templateData.subject;
      mailOptions.html = templateData.html;
    } else {
      // Use custom HTML/text if provided
      if (html) mailOptions.html = html;
      if (text) mailOptions.text = text;
    }

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;

  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

// Send bulk emails
const sendBulkEmails = async (emails) => {
  try {
    const transporter = createTransporter();
    const results = [];

    for (const email of emails) {
      try {
        const result = await transporter.sendMail(email);
        results.push({ success: true, messageId: result.messageId, to: email.to });
      } catch (error) {
        results.push({ success: false, error: error.message, to: email.to });
      }
    }

    return results;

  } catch (error) {
    console.error('Bulk email sending failed:', error);
    throw error;
  }
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email configuration is valid');
    return true;
  } catch (error) {
    console.error('Email configuration is invalid:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  testEmailConfig,
  emailTemplates
};



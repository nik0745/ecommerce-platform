# API Frontend Integration Guide

This document provides comprehensive information about all available API endpoints for frontend integration.

## Base URL
```
http://localhost:8000
```

## Authentication
Most endpoints require JWT token authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Health & System Endpoints

### Health Check
Check if the API is running.

**Endpoint:** `GET /health`  
**Headers:** None required  
**Response:**
```json
{
  "status": "healthy",
  "message": "GoCart E-commerce API is running!"
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/health' -H 'accept: application/json'
```

### Root Information
Get API information and documentation links.

**Endpoint:** `GET /`  
**Headers:** None required  
**Response:**
```json
{
  "message": "Welcome to GoCart E-commerce API",
  "docs": "http://localhost:8000/docs",
  "redoc": "http://localhost:8000/redoc"
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/' -H 'accept: application/json'
```

---

## 2. Authentication Endpoints

### User Registration
Register a new user account.

**Endpoint:** `POST /api/auth/register`  
**Headers:** `Content-Type: application/json`  
**Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "message": "User registered successfully. Please check your email to verify your account.",
  "user": {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "role": "user",
    "is_active": true,
    "is_email_verified": false,
    "created_at": "2025-09-07T14:58:53"
  },
  "access_token": "jwt_token",
  "refresh_token": "jwt_refresh_token",
  "token_type": "bearer"
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/auth/register' \
  -H 'Content-Type: application/json' \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Admin Registration
Register a new admin user (requires admin secret).

**Endpoint:** `POST /api/auth/admin/register?admin_secret=admin_secret_2024`  
**Headers:** `Content-Type: application/json`  
**Query Parameters:**
- `admin_secret`: Admin secret key (required)

**Body:**
```json
{
  "first_name": "Admin",
  "last_name": "User",
  "email": "admin@example.com",
  "password": "password123"
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/auth/admin/register?admin_secret=admin_secret_2024' \
  -H 'Content-Type: application/json' \
  -d '{
    "first_name": "Admin",
    "last_name": "User",
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### User Login
Authenticate and get access tokens.

**Endpoint:** `POST /api/auth/login`  
**Headers:** `Content-Type: application/json`  
**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "role": "user",
    "last_login": "2025-09-07T14:59:06.139341"
  },
  "access_token": "jwt_token",
  "refresh_token": "jwt_refresh_token",
  "token_type": "bearer"
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Refresh Token
Get new access token using refresh token.

**Endpoint:** `POST /api/auth/refresh`  
**Headers:** `Content-Type: application/json`  
**Body:**
```json
{
  "refresh_token": "your_refresh_token"
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/auth/refresh' \
  -H 'Content-Type: application/json' \
  -d '{"refresh_token": "your_refresh_token"}'
```

### Logout
Logout user (clear client-side tokens).

**Endpoint:** `POST /api/auth/logout`  
**Headers:** `Authorization: Bearer <token>`  

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/auth/logout' \
  -H 'Authorization: Bearer your_jwt_token'
```

---

## 3. User Profile Endpoints

### Get User Profile
Get current user's profile information.

**Endpoint:** `GET /api/users/profile`  
**Headers:** `Authorization: Bearer <token>`  

**Response:**
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "role": "user",
  "avatar": null,
  "is_active": true,
  "is_email_verified": false,
  "last_login": "2025-09-07T14:59:06.139341",
  "created_at": "2025-09-07T14:58:53"
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/users/profile' \
  -H 'Authorization: Bearer your_jwt_token'
```

### Update User Profile
Update current user's profile information.

**Endpoint:** `PUT /api/users/profile`  
**Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`  
**Body:**
```json
{
  "first_name": "John",
  "last_name": "Smith",
  "phone": "+1987654321"
}
```

**cURL:**
```bash
curl -X 'PUT' 'http://localhost:8000/api/users/profile' \
  -H 'Authorization: Bearer your_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "first_name": "John",
    "last_name": "Smith",
    "phone": "+1987654321"
  }'
```

### Change Password
Change user's password.

**Endpoint:** `PUT /api/users/password`  
**Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`  
**Body:**
```json
{
  "current_password": "old_password",
  "new_password": "new_password123"
}
```

**cURL:**
```bash
curl -X 'PUT' 'http://localhost:8000/api/users/password' \
  -H 'Authorization: Bearer your_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "current_password": "old_password",
    "new_password": "new_password123"
  }'
```

---

## 4. Address Management

### Get User Addresses
Get all addresses for the current user.

**Endpoint:** `GET /api/users/addresses`  
**Headers:** `Authorization: Bearer <token>`  

**Response:**
```json
[
  {
    "id": "address_uuid",
    "user_id": "user_uuid",
    "type": "SHIPPING",
    "first_name": "John",
    "last_name": "Doe",
    "company": null,
    "street": "123 Main St",
    "street2": null,
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA",
    "phone": "+1234567890",
    "is_default": true,
    "created_at": "2025-09-07T14:59:39",
    "updated_at": null
  }
]
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/users/addresses' \
  -H 'Authorization: Bearer your_jwt_token'
```

### Create Address
Create a new address for the current user.

**Endpoint:** `POST /api/users/addresses`  
**Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`  
**Body:**
```json
{
  "type": "SHIPPING",
  "first_name": "John",
  "last_name": "Doe",
  "street": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zip_code": "10001",
  "country": "USA",
  "phone": "+1234567890",
  "is_default": true
}
```

**Available address types:** `SHIPPING`, `BILLING`

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/users/addresses' \
  -H 'Authorization: Bearer your_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "type": "SHIPPING",
    "first_name": "John",
    "last_name": "Doe",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA",
    "is_default": true
  }'
```

### Update Address
Update an existing address.

**Endpoint:** `PUT /api/users/addresses/{address_id}`  
**Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`  
**Path Parameters:**
- `address_id`: Address UUID

**Body:** (All fields optional)
```json
{
  "street": "456 New St",
  "city": "Los Angeles",
  "state": "CA",
  "is_default": false
}
```

**cURL:**
```bash
curl -X 'PUT' 'http://localhost:8000/api/users/addresses/address_uuid' \
  -H 'Authorization: Bearer your_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "street": "456 New St",
    "city": "Los Angeles",
    "state": "CA"
  }'
```

### Delete Address
Delete an address.

**Endpoint:** `DELETE /api/users/addresses/{address_id}`  
**Headers:** `Authorization: Bearer <token>`  
**Path Parameters:**
- `address_id`: Address UUID

**cURL:**
```bash
curl -X 'DELETE' 'http://localhost:8000/api/users/addresses/address_uuid' \
  -H 'Authorization: Bearer your_jwt_token'
```

---

## 5. Product Endpoints

### Get Products
Get products with filtering and pagination.

**Endpoint:** `GET /api/products`  
**Query Parameters:**
- `search`: Search term (optional)
- `category`: Category ID (optional)
- `brand`: Brand name (optional)
- `min_price`: Minimum price (optional)
- `max_price`: Maximum price (optional)
- `in_stock`: Filter in-stock products (optional)
- `featured`: Filter featured products (optional)
- `sort`: Sort field - name|price|created_at (default: created_at)
- `order`: Sort order - asc|desc (default: desc)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 12, max: 100)

**Response:**
```json
{
  "products": [
    {
      "id": "product_uuid",
      "name": "Product Name",
      "description": "Product description",
      "sku": "PROD-001",
      "price": 29.99,
      "stock_quantity": 100,
      "is_active": true,
      "is_featured": false,
      "created_at": "2025-09-07T14:58:53"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 1,
    "total_items": 0,
    "limit": 12,
    "has_next_page": false,
    "has_prev_page": false
  }
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/products?page=1&limit=10&featured=true'
```

---

## 6. Category Endpoints

### Get Categories
Get all categories.

**Endpoint:** `GET /api/categories`  

**Response:**
```json
[
  {
    "id": "category_uuid",
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic products",
    "parent_id": null,
    "is_active": true,
    "is_featured": true,
    "sort_order": 1,
    "created_at": "2025-09-07T14:58:53"
  }
]
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/categories'
```

---

## 7. Admin Panel Endpoints

All admin endpoints require admin authentication.

### Admin Dashboard
Get dashboard statistics.

**Endpoint:** `GET /api/admin/dashboard`  
**Headers:** `Authorization: Bearer <admin_token>`  

**Response:**
```json
{
  "stats": {
    "total_users": 4,
    "total_products": 0,
    "total_orders": 0,
    "total_reviews": 0,
    "recent_revenue": 0.0
  },
  "recent_orders": []
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/admin/dashboard' \
  -H 'Authorization: Bearer admin_jwt_token'
```

### Get All Users (Admin)
Get all users with pagination and filtering.

**Endpoint:** `GET /api/admin/users`  
**Headers:** `Authorization: Bearer <admin_token>`  
**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50, max: 100)
- `search`: Search in name/email (optional)
- `role`: Filter by role (optional)

**Response:**
```json
[
  {
    "id": "user_uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "role": "user",
    "is_active": true,
    "is_email_verified": true,
    "created_at": "2025-09-07T14:58:53"
  }
]
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/admin/users?page=1&limit=10' \
  -H 'Authorization: Bearer admin_jwt_token'
```

### Create Admin User
Create a new admin user.

**Endpoint:** `POST /api/admin/users`  
**Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`  
**Body:**
```json
{
  "first_name": "Admin",
  "last_name": "User",
  "email": "newadmin@example.com",
  "password": "password123"
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/admin/users' \
  -H 'Authorization: Bearer admin_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "first_name": "Admin",
    "last_name": "User",
    "email": "newadmin@example.com",
    "password": "password123"
  }'
```

### Update User Role
Update a user's role.

**Endpoint:** `PUT /api/admin/users/{user_id}/role`  
**Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`  
**Path Parameters:**
- `user_id`: User UUID

**Body:**
```json
{
  "role": "admin"
}
```

**Available roles:** `user`, `admin`, `moderator`

**cURL:**
```bash
curl -X 'PUT' 'http://localhost:8000/api/admin/users/user_uuid/role' \
  -H 'Authorization: Bearer admin_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{"role": "admin"}'
```

### Update User Status
Activate or deactivate user account.

**Endpoint:** `PUT /api/admin/users/{user_id}/status`  
**Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`  
**Path Parameters:**
- `user_id`: User UUID

**Body:**
```json
{
  "is_active": false
}
```

**cURL:**
```bash
curl -X 'PUT' 'http://localhost:8000/api/admin/users/user_uuid/status' \
  -H 'Authorization: Bearer admin_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{"is_active": false}'
```

### Get Products (Admin)
Get all products for admin with advanced filtering.

**Endpoint:** `GET /api/admin/products`  
**Headers:** `Authorization: Bearer <admin_token>`  
**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50, max: 100)
- `search`: Search in name/description/SKU (optional)
- `category_id`: Filter by category (optional)
- `is_active`: Filter by active status (optional)

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/admin/products?page=1&limit=20' \
  -H 'Authorization: Bearer admin_jwt_token'
```

### Create Product (Admin)
Create a new product.

**Endpoint:** `POST /api/admin/products`  
**Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`  
**Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "short_description": "Short description",
  "sku": "PROD-001",
  "price": 29.99,
  "category_id": "category_uuid",
  "brand": "Brand Name",
  "stock_quantity": 100,
  "is_active": true,
  "is_featured": false
}
```

**cURL:**
```bash
curl -X 'POST' 'http://localhost:8000/api/admin/products' \
  -H 'Authorization: Bearer admin_jwt_token' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "New Product",
    "description": "Product description",
    "sku": "PROD-001",
    "price": 29.99,
    "category_id": "category_uuid",
    "stock_quantity": 100
  }'
```

### System Health (Admin)
Get system health status.

**Endpoint:** `GET /api/admin/system/health`  
**Headers:** `Authorization: Bearer <admin_token>`  

**Response:**
```json
{
  "database": "healthy",
  "api": "healthy",
  "timestamp": "2025-09-07T15:00:00"
}
```

**cURL:**
```bash
curl -X 'GET' 'http://localhost:8000/api/admin/system/health' \
  -H 'Authorization: Bearer admin_jwt_token'
```

---

## 8. Error Handling

All endpoints follow consistent error response format:

**Error Response:**
```json
{
  "detail": "Error message description"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `422`: Validation Error
- `500`: Internal Server Error

---

## 9. Rate Limiting

API includes rate limiting to prevent abuse. If you exceed rate limits, you'll receive:

**Status:** `429 Too Many Requests`
**Response:**
```json
{
  "detail": "Rate limit exceeded"
}
```

---

## 10. OpenAPI Documentation

Interactive API documentation is available at:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **OpenAPI JSON:** http://localhost:8000/openapi.json

---

## Notes

1. **Token Expiration:** Access tokens expire after a certain time. Use refresh tokens to get new access tokens.

2. **CORS:** API supports CORS for cross-origin requests from web applications.

3. **Content-Type:** Always use `application/json` for POST/PUT requests with JSON body.

4. **Address Types:** Use uppercase values for address types: `SHIPPING`, `BILLING`.

5. **Admin Secret:** The admin registration requires a secret key. In production, this should be a secure, environment-specific secret.

6. **UUIDs:** All entity IDs are UUID strings, not integers.

7. **Pagination:** Most list endpoints support pagination. Always check the pagination object in responses.

8. **Search:** Search is case-insensitive and supports partial matching.

This documentation covers all tested and working endpoints. For the most up-to-date API documentation, always refer to the Swagger UI at http://localhost:8000/docs.

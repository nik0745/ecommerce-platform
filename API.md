# GoCart API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "jwt_token_here"
}
```

### Login User
```http
POST /auth/login
```

**Request Body:**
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
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "jwt_token_here"
}
```

---

## 👤 User Endpoints

### Get User Profile
```http
GET /users/profile
```
*Requires Authentication*

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": {...},
    "preferences": {...}
  }
}
```

### Update User Profile
```http
PUT /users/profile
```
*Requires Authentication*

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1234567890"
}
```

---

## 🛍️ Product Endpoints

### Get All Products
```http
GET /products?page=1&limit=12&category=jewellery&sort=price&order=asc
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 12)
- `category`: Category ID or slug
- `sort`: Sort field (name, price, createdAt, rating)
- `order`: Sort order (asc, desc)

**Response:**
```json
{
  "products": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalProducts": 60,
    "limit": 12
  }
}
```

### Get Product by ID
```http
GET /products/:id
```

**Response:**
```json
{
  "product": {
    "id": "product_id",
    "name": "Gold Necklace",
    "description": "Beautiful gold necklace",
    "price": 999.99,
    "category": {...},
    "images": [...],
    "reviews": [...]
  }
}
```

---

## 📂 Category Endpoints

### Get All Categories
```http
GET /categories
```

**Response:**
```json
{
  "categories": [
    {
      "id": "category_id",
      "name": "Jewellery",
      "slug": "jewellery",
      "type": "jewellery",
      "children": [...]
    }
  ]
}
```

### Get Categories by Type
```http
GET /categories/type/jewellery
```

**Types:** `jewellery`, `household`, `general`

---

## 🛒 Cart Endpoints

### Get User Cart
```http
GET /cart
```
*Requires Authentication*

**Response:**
```json
{
  "cart": {
    "items": [
      {
        "id": "item_id",
        "product": {...},
        "quantity": 2,
        "price": 199.98
      }
    ],
    "total": 199.98,
    "itemCount": 2
  }
}
```

### Add Item to Cart
```http
POST /cart/add
```
*Requires Authentication*

**Request Body:**
```json
{
  "productId": "product_id",
  "quantity": 2
}
```

---

## 📦 Order Endpoints

### Create Order
```http
POST /orders
```
*Requires Authentication*

**Request Body:**
```json
{
  "items": [
    {
      "product": "product_id",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "card"
}
```

### Get User Orders
```http
GET /orders?page=1&limit=10
```
*Requires Authentication*

---

## 💳 Payment Endpoints

### Create Payment Intent
```http
POST /payments/create-payment-intent
```
*Requires Authentication*

**Request Body:**
```json
{
  "amount": 1999,
  "currency": "usd",
  "orderId": "order_id"
}
```

**Response:**
```json
{
  "clientSecret": "pi_client_secret",
  "paymentIntentId": "pi_payment_intent_id"
}
```

### Get Payment Methods
```http
GET /payments/methods
```

**Response:**
```json
{
  "paymentMethods": [
    {
      "id": "card",
      "name": "Credit/Debit Card",
      "description": "Pay with Visa, Mastercard, American Express, or Discover",
      "icon": "💳"
    }
  ]
}
```

---

## ⭐ Review Endpoints

### Get Product Reviews
```http
GET /reviews/product/:productId?page=1&limit=10&sort=createdAt&order=desc
```

**Response:**
```json
{
  "reviews": [
    {
      "id": "review_id",
      "rating": 5,
      "title": "Great product!",
      "comment": "I love this product...",
      "user": {
        "firstName": "John",
        "lastName": "Doe"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {...},
  "averageRating": 4.5
}
```

### Create Review
```http
POST /reviews
```
*Requires Authentication*

**Request Body:**
```json
{
  "productId": "product_id",
  "rating": 5,
  "title": "Great product!",
  "comment": "I love this product..."
}
```

---

## 🔒 Admin Endpoints

*All admin endpoints require admin role*

### Get All Users (Admin)
```http
GET /users/admin/all?page=1&limit=20&search=john&role=user
```

### Get All Products (Admin)
```http
GET /products/admin/all?page=1&limit=20&category=jewellery&status=active
```

### Get All Orders (Admin)
```http
GET /orders/admin/all?page=1&limit=20&status=pending&dateFrom=2024-01-01
```

---

## 📊 Response Formats

### Success Response
```json
{
  "message": "Operation successful",
  "data": {...}
}
```

### Error Response
```json
{
  "error": "Error message",
  "message": "Detailed error description",
  "statusCode": 400
}
```

### Pagination Response
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 100,
    "limit": 20,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## 🚨 Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

## 🔧 Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit info included in response headers
- **Exceeded**: Returns 429 status with retry-after header

---

## 📝 Notes

1. **Authentication**: Include JWT token in Authorization header for protected routes
2. **Validation**: All input is validated using express-validator
3. **Pagination**: Most list endpoints support pagination with page and limit parameters
4. **Filtering**: Many endpoints support filtering by various criteria
5. **Sorting**: List endpoints support sorting by different fields
6. **Images**: Product images are stored in Cloudinary and returned as URLs
7. **Soft Delete**: Deleted items are marked as inactive rather than removed

---

## 🧪 Testing

Use the test script to verify your setup:
```bash
npm run test:server
```

Start the development server:
```bash
npm run dev
```

Start with default environment:
```bash
npm run start:dev
```


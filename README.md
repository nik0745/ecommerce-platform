# MixIt - Complete E-commerce Platform

A modern, full-stack e-commerce platform built with React.js, FastAPI, and PostgreSQL. Features a comprehensive product catalog, secure payments with Razorpay, order management, and admin dashboard.

## 🌟 Overview

MixIt is a production-ready e-commerce solution that provides everything needed to run an online store. From user authentication and product browsing to secure payments and order fulfillment, this platform covers all aspects of modern e-commerce.

## ✨ Key Features

### 🛒 **Customer Features**
- **User Authentication**: Secure registration, login with JWT tokens
- **Product Catalog**: Advanced search, filtering, and categorization
- **Shopping Cart**: Persistent cart with quantity management
- **Wishlist**: Save products for later with easy management
- **Secure Checkout**: Multi-step checkout with address validation
- **Payment Integration**: Razorpay integration with multiple payment methods
- **Order Tracking**: Real-time order status and delivery tracking
- **Reviews & Ratings**: Product reviews with rating system
- **User Profile**: Account management with address book
- **Responsive Design**: Mobile-first responsive UI

### 👨‍💼 **Admin Features**
- **Dashboard Analytics**: Sales metrics, order statistics, user insights
- **Product Management**: CRUD operations with image upload
- **Order Management**: Order processing, status updates, fulfillment
- **User Management**: Customer accounts and role-based access
- **Category Management**: Hierarchical category organization
- **Review Moderation**: Manage and moderate product reviews

### 🔒 **Security & Performance**
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: User, Admin, and Moderator roles
- **Data Validation**: Comprehensive input validation and sanitization
- **Rate Limiting**: API rate limiting and abuse prevention
- **Password Security**: Strong password requirements and hashing
- **CORS Protection**: Secure cross-origin resource sharing

## 🏗️ Architecture
## 🏗️ Architecture

### **Frontend (React.js)**
```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.jsx       # Main layout with navigation
│   │   └── ProductCard.jsx  # Product display component
│   ├── pages/              # Route-based page components
│   │   ├── Home.jsx        # Landing page
│   │   ├── Products.jsx    # Product catalog
│   │   ├── ProductDetail.jsx # Individual product pages
│   │   ├── Cart.jsx        # Shopping cart
│   │   ├── Checkout.jsx    # Multi-step checkout
│   │   ├── Login.jsx       # User authentication
│   │   ├── Register.jsx    # User registration
│   │   ├── Profile.jsx     # User account management
│   │   ├── Orders.jsx      # Order history
│   │   ├── OrderDetail.jsx # Individual order details
│   │   ├── Wishlist.jsx    # Saved products
│   │   ├── Search.jsx      # Product search
│   │   ├── Categories.jsx  # Category browsing
│   │   ├── About.jsx       # Company information
│   │   ├── Contact.jsx     # Contact form
│   │   ├── FAQ.jsx         # Frequently asked questions
│   │   ├── PrivacyPolicy.jsx # Privacy policy
│   │   ├── TermsConditions.jsx # Terms and conditions
│   │   └── NotFound.jsx    # 404 error page
│   ├── contexts/           # React context providers
│   │   ├── AuthContext.jsx # Authentication state
│   │   └── CartContext.jsx # Shopping cart state
│   ├── services/           # API integration
│   │   └── api.js          # Axios configuration
│   ├── ui/                 # UI utility components
│   │   ├── LoadingSpinner.jsx # Loading indicators
│   │   ├── ErrorBoundary.jsx  # Error handling
│   │   ├── ProtectedRoute.jsx # Route protection
│   │   └── AdminRoute.jsx     # Admin route protection
│   └── utils/              # Utility functions
└── package.json
```

### **Backend (FastAPI)**
```
backend/
├── app/
│   ├── models/             # SQLAlchemy database models
│   │   ├── user.py         # User model with authentication
│   │   ├── product.py      # Product catalog model
│   │   ├── category.py     # Product categories
│   │   ├── order.py        # Order management
│   │   ├── cart.py         # Shopping cart
│   │   └── review.py       # Product reviews
│   ├── schemas/            # Pydantic schemas for validation
│   │   ├── user.py         # User data validation
│   │   ├── product.py      # Product data validation
│   │   ├── order.py        # Order data validation
│   │   └── auth.py         # Authentication schemas
│   ├── routes/             # API route handlers
│   │   ├── auth.py         # Authentication endpoints
│   │   ├── users.py        # User management
│   │   ├── products.py     # Product CRUD operations
│   │   ├── categories.py   # Category management
│   │   ├── cart.py         # Shopping cart operations
│   │   ├── orders.py       # Order processing
│   │   ├── payments.py     # Payment integration
│   │   └── reviews.py      # Review system
│   ├── core/               # Core application configuration
│   │   ├── config.py       # Application settings
│   │   ├── database.py     # Database connection
│   │   └── security.py     # Security utilities
│   ├── middleware/         # Custom middleware
│   │   ├── auth.py         # Authentication middleware
│   │   └── cors.py         # CORS configuration
│   ├── utils/              # Utility functions
│   │   ├── email.py        # Email services
│   │   ├── file_upload.py  # File handling
│   │   └── pagination.py   # Pagination utilities
│   └── main.py             # FastAPI application entry point
├── requirements.txt        # Python dependencies
└── Dockerfile             # Docker configuration
```

### **Database (PostgreSQL)**
- **Users**: Authentication, profiles, roles, addresses
- **Products**: Catalog with images, pricing, inventory
- **Categories**: Hierarchical organization with metadata
- **Orders**: Complete order lifecycle and tracking
- **Cart**: Persistent shopping cart items
- **Reviews**: Customer feedback and ratings
- **Payments**: Transaction history and status

## 🛠️ Technology Stack

### **Frontend**
- **React.js 18**: Modern React with hooks and context
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **React Query**: Server state management
- **Axios**: HTTP client for API calls
- **React Hook Form**: Form validation and handling
- **React Hot Toast**: Toast notifications
- **Heroicons**: Beautiful SVG icons
- **Vite**: Fast build tool and development server

### **Backend**
- **FastAPI**: Modern Python web framework
- **PostgreSQL**: Robust relational database
- **SQLAlchemy**: Python SQL toolkit and ORM
- **Pydantic**: Data validation using Python type hints
- **JWT**: JSON Web Tokens for authentication
- **Bcrypt**: Password hashing
- **Alembic**: Database migration tool
- **Uvicorn**: ASGI server implementation

### **Payment & Services**
- **Razorpay**: Payment gateway for Indian market
- **Cloudinary**: Image upload and optimization
- **Email Services**: SMTP email integration
- **Docker**: Containerization for deployment

### **Development Tools**
- **ESLint**: JavaScript linting
- **Prettier**: Code formatting
- **Black**: Python code formatting
- **Docker Compose**: Multi-container orchestration

## 📋 Prerequisites

## � Prerequisites

- **Node.js** (>=18.0.0)
- **Python** (>=3.8)
- **PostgreSQL** (>=13.0)
- **Docker & Docker Compose** (for containerized deployment)
- **Razorpay Account** (for payment processing)
- **Cloudinary Account** (for image storage)
- **SMTP Email Service** (for notifications)

## �🚀 Quick Start

### Option 1: Docker Setup (Recommended)

1. **Clone the Repository**
```bash
git clone <repository-url>
cd mixit
```

2. **Environment Configuration**
```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. **Configure Environment Variables**

**Backend (.env):**
```env
# Database
DATABASE_URL=postgresql://postgres:password@db:5432/ecommerce
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=ecommerce

# JWT Configuration
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**Frontend (.env):**
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

4. **Start with Docker**
```bash
docker-compose up -d
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Option 2: Local Development Setup

#### **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Database setup
createdb ecommerce  # Create PostgreSQL database
alembic upgrade head  # Run migrations

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### **Frontend Setup**
```bash
cd frontend
npm install
npm run dev  # Start development server
```

## 🗄️ Database Schema

### **Core Tables**
- **users**: User accounts, authentication, profiles
- **products**: Product catalog with pricing and inventory
- **categories**: Hierarchical category structure
- **orders**: Order management and tracking
- **order_items**: Individual items within orders
- **cart_items**: Shopping cart persistence
- **reviews**: Product reviews and ratings
- **addresses**: User shipping addresses
- **payments**: Payment transaction history

### **Key Relationships**
- Users have multiple addresses and orders
- Products belong to categories and have reviews
- Orders contain multiple order items
- Cart items are linked to users and products
- Reviews are created by users for products

## 📚 API Documentation

### **Authentication Endpoints**
```
POST /auth/register          # User registration
POST /auth/login            # User login
POST /auth/logout           # User logout
POST /auth/refresh          # Refresh access token
POST /auth/forgot-password  # Password reset request
POST /auth/reset-password   # Password reset confirmation
```

### **User Management**
```
GET    /users/me            # Get current user profile
PUT    /users/me            # Update user profile
DELETE /users/me            # Delete user account
GET    /users/me/addresses  # Get user addresses
POST   /users/me/addresses  # Add new address
PUT    /users/me/addresses/{id}  # Update address
DELETE /users/me/addresses/{id}  # Delete address
GET    /users/me/orders     # Get user orders
GET    /users/me/wishlist   # Get user wishlist
POST   /users/me/wishlist   # Add to wishlist
DELETE /users/me/wishlist/{product_id}  # Remove from wishlist
```

### **Product Management**
```
GET    /products           # Get products with filtering/pagination
GET    /products/{id}      # Get product details
POST   /products           # Create product (Admin)
PUT    /products/{id}      # Update product (Admin)
DELETE /products/{id}      # Delete product (Admin)
GET    /products/search    # Search products
GET    /products/featured  # Get featured products
POST   /products/{id}/images  # Upload product images (Admin)
```

### **Category Management**
```
GET    /categories         # Get all categories
GET    /categories/{id}    # Get category details
POST   /categories         # Create category (Admin)
PUT    /categories/{id}    # Update category (Admin)
DELETE /categories/{id}    # Delete category (Admin)
```

### **Shopping Cart**
```
GET    /cart              # Get user cart
POST   /cart/add          # Add item to cart
PUT    /cart/{item_id}    # Update cart item quantity
DELETE /cart/{item_id}    # Remove item from cart
DELETE /cart/clear        # Clear entire cart
```

### **Order Management**
```
GET    /orders            # Get user orders
POST   /orders            # Create new order
GET    /orders/{id}       # Get order details
PUT    /orders/{id}/cancel # Cancel order
GET    /orders/my-orders  # Get current user orders with filters
```

### **Payment Processing**
```
POST   /payments/create-order     # Create Razorpay order
POST   /payments/verify-payment  # Verify payment signature
GET    /payments/status/{order_id} # Get payment status
```

### **Review System**
```
GET    /reviews/product/{product_id}  # Get product reviews
POST   /reviews                      # Create review
PUT    /reviews/{id}                 # Update review
DELETE /reviews/{id}                 # Delete review
```

## 🎨 Frontend Pages

### **Public Pages**
- **Home** (`/`) - Hero section, featured products, categories
- **Products** (`/products`) - Product catalog with advanced filtering
- **Product Detail** (`/products/:id`) - Individual product pages
- **Search** (`/search`) - Advanced product search
- **Categories** (`/categories`) - Category browsing
- **About** (`/about`) - Company information
- **Contact** (`/contact`) - Contact form and information
- **FAQ** (`/faq`) - Frequently asked questions
- **Privacy Policy** (`/privacy-policy`) - Privacy policy
- **Terms & Conditions** (`/terms-conditions`) - Terms of service
- **Cart** (`/cart`) - Shopping cart (public access)

### **Protected User Pages**
- **Profile** (`/profile`) - Account management
- **Orders** (`/orders`) - Order history
- **Order Detail** (`/orders/:id`) - Individual order details
- **Wishlist** (`/wishlist`) - Saved products
- **Checkout** (`/checkout`) - Secure checkout process

### **Admin Dashboard** (Protected Routes)
- **Dashboard** (`/admin`) - Analytics and overview
- **Products** (`/admin/products`) - Product management
- **Orders** (`/admin/orders`) - Order management
- **Users** (`/admin/users`) - User management
- **Categories** (`/admin/categories`) - Category management
- **Analytics** (`/admin/analytics`) - Advanced analytics

## 🔧 Installation & Setup

## � Installation & Setup

### **Method 1: Docker Setup (Recommended)**

1. **Clone Repository**
```bash
git clone <repository-url>
cd mixit
```

2. **Configure Environment**
```bash
# Copy environment templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit the .env files with your credentials
```

3. **Start with Docker**
```bash
docker-compose up -d
```

4. **Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Admin Panel: http://localhost:3000/admin

### **Method 2: Local Development**

#### **Backend Setup**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup database
createdb ecommerce
alembic upgrade head

# Start server
uvicorn app.main:app --reload --port 8000
```

#### **Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🏃‍♂️ Running the Application

### **Development Mode**
```bash
# Backend (Terminal 1)
cd backend
uvicorn app.main:app --reload

# Frontend (Terminal 2)  
cd frontend
npm run dev
```

### **Production Mode**
```bash
# Build frontend
cd frontend && npm run build

# Start with Docker
docker-compose -f docker-compose.prod.yml up -d
```

## 🎯 Key Features Walkthrough

### **Customer Journey**
1. **Browse Products**: Visit homepage, explore categories, search products
2. **Product Details**: View detailed product information, images, reviews
3. **Add to Cart**: Add products to cart, manage quantities
4. **User Registration**: Create account or login
5. **Checkout Process**: Multi-step checkout with address and payment
6. **Payment**: Secure payment processing with Razorpay
7. **Order Tracking**: Track order status and delivery
8. **Reviews**: Leave product reviews and ratings

### **Admin Operations**
1. **Dashboard**: View sales analytics and key metrics
2. **Product Management**: Add, edit, delete products with images
3. **Order Processing**: Manage orders, update status, handle fulfillment
4. **User Management**: View customers, manage accounts
5. **Category Management**: Organize product hierarchy
6. **Analytics**: Detailed reports on sales, customers, products

## � Security Features

### **Authentication & Authorization**
- JWT-based authentication with refresh tokens
- Role-based access control (User, Admin, Moderator)
- Password hashing with bcrypt
- Session management and timeout

### **Data Protection**
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Rate limiting on API endpoints

### **Privacy & Compliance**
- GDPR-compliant data handling
- Privacy policy and terms of service
- Cookie consent management
- Data export and deletion capabilities

## 💳 Payment Integration

### **Razorpay Setup**
1. Create Razorpay account at https://razorpay.com
2. Get API keys from dashboard
3. Configure webhooks for payment verification
4. Set up payment methods (Cards, UPI, Net Banking, Wallets)

### **Supported Payment Methods**
- Credit/Debit Cards (Visa, Mastercard, RuPay)
- UPI (Google Pay, PhonePe, Paytm)
- Net Banking (All major banks)
- Digital Wallets (Paytm, Mobikwik, etc.)
- EMI options for eligible cards

## � Frontend Components

### **Reusable Components**
- **Layout**: Header, navigation, footer with responsive design
- **ProductCard**: Product display with wishlist and cart actions
- **LoadingSpinner**: Loading states throughout the app
- **ErrorBoundary**: Error handling and graceful degradation
- **ProtectedRoute**: Authentication-based route protection
- **AdminRoute**: Admin-only route protection

### **Context Providers**
- **AuthContext**: User authentication state management
- **CartContext**: Shopping cart state and operations

### **UI Features**
- Responsive design (mobile-first approach)
- Dark/light mode support
- Toast notifications for user feedback
- Loading states for better UX
- Error handling with user-friendly messages
- Form validation with real-time feedback

## 🗂️ Project Structure

## 🧪 Testing

Run the test suite:

```bash
npm test
```

## � Troubleshooting

### **Common Issues**

**Backend Issues:**
```bash
# Database connection error
# Check PostgreSQL service and credentials

# Migration issues
alembic current        # Check current migration
alembic upgrade head   # Run pending migrations

# Dependency issues  
pip install -r requirements.txt --upgrade
```

**Frontend Issues:**
```bash
# Build errors
npm install            # Reinstall dependencies
npm run build          # Check for build errors

# Development server issues
rm -rf node_modules package-lock.json
npm install            # Clean reinstall
```

**Docker Issues:**
```bash
docker-compose down -v  # Remove volumes
docker-compose build --no-cache  # Rebuild images
docker-compose up -d    # Restart services
```

### **Environment Variables**
Make sure all required environment variables are properly configured:

**Backend (.env):**
- DATABASE_URL
- SECRET_KEY
- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- EMAIL_PASSWORD
- CLOUDINARY_CLOUD_NAME

**Frontend (.env):**
- VITE_API_BASE_URL
- VITE_RAZORPAY_KEY_ID

## 🚀 Deployment

### **Production Deployment**

1. **Server Setup**
```bash
# Clone repository on server
git clone <repository-url> /opt/mixit
cd /opt/mixit

# Set production environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Configure production values
```

2. **SSL Certificate**
```bash
# Using Let's Encrypt
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

3. **Deploy with Docker**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### **CI/CD Pipeline**
The project includes GitHub Actions workflows for:
- Automated testing
- Security scanning
- Dependency updates
- Deployment automation

## 📊 Monitoring & Analytics

### **Application Monitoring**
- Health check endpoints
- Error tracking and logging
- Performance monitoring
- User analytics

### **Business Metrics**
- Sales analytics dashboard
- Customer behavior tracking
- Inventory management
- Revenue reporting

## 💡 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the Repository**
2. **Create Feature Branch** (`git checkout -b feature/amazing-feature`)
3. **Make Changes** with proper documentation
4. **Add Tests** for new functionality
5. **Commit Changes** (`git commit -m 'Add amazing feature'`)
6. **Push to Branch** (`git push origin feature/amazing-feature`)
7. **Open Pull Request** with detailed description

### Development Guidelines
- Follow existing code style and patterns
- Write comprehensive tests for both frontend and backend
- Update documentation for new features
- Use meaningful commit messages
- Include proper error handling
- Follow REST API conventions
- Use TypeScript for type safety where applicable

### Code Review Process
- All PRs require review from maintainers
- Automated tests must pass (frontend and backend)
- Code coverage should be maintained above 80%
- Security considerations must be addressed
- Performance impact should be evaluated

## 📈 Performance Optimization

### **Frontend Optimization**
- Code splitting with React.lazy()
- Image optimization with lazy loading
- Caching strategies with React Query
- Bundle size optimization
- Service worker for offline functionality

### **Backend Optimization**
- Database query optimization with proper indexing
- Response caching with Redis
- API rate limiting
- Background task processing
- Connection pooling

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🤝 Support

- **Documentation**: Complete API docs at `/docs` endpoint
- **Issues**: GitHub Issues for bug reports and feature requests  
- **Community**: Join our Discord for discussions
- **Email**: support@mixit-ecommerce.com

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete e-commerce functionality
- User management system
- Product and category management
- Shopping cart and orders
- Payment integration
- Review system
- File upload support

---

<p align="center">
  <strong>🛍️ Built with ❤️ using modern web technologies</strong><br>
  <em>A complete full-stack e-commerce solution ready for production</em>
</p>

<p align="center">
  <a href="#-overview">⬆️ Back to Top</a>
</p>

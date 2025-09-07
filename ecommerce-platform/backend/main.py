from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import uvicorn
import logging
import os
from decouple import config
from app.routes import auth

# Create directories if they don't exist
os.makedirs("static", exist_ok=True)
os.makedirs("uploads", exist_ok=True)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    logger.info("Starting up GoCart E-commerce API...")
    logger.info("Access documentation at: http://localhost:8000/docs")
    
    yield
    
    # Shutdown
    logger.info("Shutting down GoCart E-commerce API...")

# Create FastAPI app
app = FastAPI(
    title="GoCart E-commerce API",
    description="A comprehensive e-commerce platform API built with FastAPI",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.gocart.com"]
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"message": "An unexpected error occurred", "error": str(exc)}
    )

# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "message": "GoCart E-commerce API is running!"}

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Welcome to GoCart E-commerce API",
        "docs": "http://localhost:8000/docs",
        "redoc": "http://localhost:8000/redoc"
    }

# Sample endpoints to show in documentation
@app.get("/api/test")
async def test_endpoint():
    """Test endpoint for API documentation"""
    return {"message": "This is a test endpoint", "status": "working"}

@app.post("/api/test")
async def create_test():
    """Test POST endpoint"""
    return {"message": "POST request successful"}

# Comment out route imports until you create the actual route files
# Once you create your route files, uncomment these:

try:
    
    app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
except ImportError:
    logger.warning("Auth routes not found")

try:
    from app.routes import users
    app.include_router(users.router, prefix="/api/users", tags=["Users"])
except ImportError:
    logger.warning("Users routes not found")

try:
    from app.routes import products
    app.include_router(products.router, prefix="/api/products", tags=["Products"])
except ImportError:
    logger.warning("Products routes not found")

try:
    from app.routes import categories
    app.include_router(categories.router, prefix="/api/categories", tags=["Categories"])
except ImportError:
    logger.warning("Categories routes not found")

try:
    from app.routes import cart
    app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
except ImportError:
    logger.warning("Cart routes not found")

try:
    from app.routes import orders
    app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])
except ImportError:
    logger.warning("Orders routes not found")

try:
    from app.routes import payments
    app.include_router(payments.router, prefix="/api/payments", tags=["Payments"])
except ImportError:
    logger.warning("Payments routes not found")

try:
    from app.routes import reviews
    app.include_router(reviews.router, prefix="/api/reviews", tags=["Reviews"])
except ImportError:
    logger.warning("Reviews routes not found")

try:
    from app.routes import admin
    app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
except ImportError:
    logger.warning("Admin routes not found")

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Starting GoCart E-commerce API Server")
    print("=" * 60)
    print("📋 Access your API at:")
    print("   🏠 Root:       http://localhost:8000/")
    print("   📚 Docs:       http://localhost:8000/docs")
    print("   📖 ReDoc:      http://localhost:8000/redoc")
    print("   ❤️ Health:     http://localhost:8000/health")
    print("=" * 60)
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# Create FastAPI app
app = FastAPI(
    title="MixIt E-commerce API",
    description="A comprehensive e-commerce platform API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "message": "MixIt E-commerce API is running!",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "mixit-api"}

# Basic API endpoints for testing
@app.get("/api/products")
async def get_products():
    return {
        "products": [
            {"id": 1, "name": "Sample Product 1", "price": 99.99},
            {"id": 2, "name": "Sample Product 2", "price": 149.99}
        ]
    }

@app.get("/api/categories")
async def get_categories():
    return {
        "categories": [
            {"id": 1, "name": "Electronics"},
            {"id": 2, "name": "Clothing"}
        ]
    }

if __name__ == "__main__":
    uvicorn.run(
        "main_simple:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True
    )

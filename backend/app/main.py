"""
FastAPI Main Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .core.config import settings
from .api import api_router


def create_app() -> FastAPI:
    """Create and configure FastAPI application"""
    
    app = FastAPI(
        title=settings.API_TITLE,
        version=settings.API_VERSION,
        description=settings.API_DESCRIPTION,
        docs_url="/docs",
        redoc_url="/redoc",
    )
    
    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Mount static files for serving results
    app.mount(
        "/static/results",
        StaticFiles(directory=str(settings.RESULTS_DIR)),
        name="results"
    )
    
    # Include API routes
    app.include_router(api_router)
    
    @app.on_event("startup")
    async def startup_event():
        """Run on application startup"""
        print("🚀 Starting Satellite Damage Assessment API...")
        print(f"📍 API Docs: http://localhost:9000/docs")
        print(f"📍 Health Check: http://localhost:9000/api/health")
    
    @app.on_event("shutdown")
    async def shutdown_event():
        """Run on application shutdown"""
        print("👋 Shutting down API...")
    
    return app


# Create app instance
app = create_app()

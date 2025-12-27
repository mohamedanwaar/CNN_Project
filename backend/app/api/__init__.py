"""
API Routes Package
"""
from fastapi import APIRouter
from .routes import analysis, health

# Create main router
api_router = APIRouter()

# Include route modules
api_router.include_router(health.router)
api_router.include_router(analysis.router)

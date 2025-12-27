"""
Health Check API Routes
"""
import time
from fastapi import APIRouter

from ...models.schemas import HealthResponse
from ...services.analysis_service import damage_analysis_service
from ...core.config import settings

router = APIRouter(tags=["Health"])

# Track startup time
_startup_time = time.time()


@router.get(
    "/api/health",
    response_model=HealthResponse,
    summary="Health check endpoint",
    description="Check if the API is running and the ML model is loaded"
)
async def health_check() -> HealthResponse:
    """
    Returns the health status of the API.
    """
    return HealthResponse(
        status="healthy",
        version=settings.API_VERSION,
        model_loaded=damage_analysis_service.model_loaded,
        uptime=round(time.time() - _startup_time, 2)
    )


@router.get(
    "/",
    summary="Root endpoint",
    description="Welcome message and API info"
)
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Welcome to the Satellite Damage Assessment API",
        "version": settings.API_VERSION,
        "docs": "/docs",
        "health": "/api/health"
    }

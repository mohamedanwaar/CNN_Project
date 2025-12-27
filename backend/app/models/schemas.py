"""
Pydantic Models for API Request/Response
"""
from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum
from typing import Optional


class DamageClass(str, Enum):
    """Damage classification levels"""
    NO_DAMAGE = "no_damage"
    MINOR = "minor"
    MAJOR = "major"
    DESTROYED = "destroyed"


class DetailedStats(BaseModel):
    """Detailed damage statistics"""
    intact_area: float = Field(..., ge=0, le=100, description="Percentage of intact area")
    minor_damage_area: float = Field(..., ge=0, le=100, description="Percentage with minor damage")
    major_damage_area: float = Field(..., ge=0, le=100, description="Percentage with major damage")
    destroyed_area: float = Field(..., ge=0, le=100, description="Percentage destroyed")


class AnalysisResponse(BaseModel):
    """Response model for damage analysis"""
    id: str = Field(..., description="Unique analysis ID")
    damage_percentage: float = Field(..., ge=0, le=100, description="Overall damage percentage")
    damage_class: DamageClass = Field(..., description="Damage classification")
    confidence: float = Field(..., ge=0, le=100, description="Model confidence score")
    mask_url: Optional[str] = Field(None, description="URL to download segmentation mask")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Analysis timestamp")
    processing_time: float = Field(..., ge=0, description="Processing time in seconds")
    detailed_stats: DetailedStats = Field(..., description="Detailed damage breakdown")
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "analysis-12345",
                "damage_percentage": 45.5,
                "damage_class": "major",
                "confidence": 92.3,
                "mask_url": "/api/results/analysis-12345/mask",
                "timestamp": "2024-01-15T10:30:00Z",
                "processing_time": 2.1,
                "detailed_stats": {
                    "intact_area": 54.5,
                    "minor_damage_area": 15.2,
                    "major_damage_area": 20.3,
                    "destroyed_area": 10.0
                }
            }
        }


class HealthResponse(BaseModel):
    """Health check response"""
    status: str = Field(..., description="API health status")
    version: str = Field(..., description="API version")
    model_loaded: bool = Field(..., description="Whether ML model is loaded")
    uptime: float = Field(..., description="Uptime in seconds")


class ErrorResponse(BaseModel):
    """Error response model"""
    detail: str = Field(..., description="Error message")
    error_code: Optional[str] = Field(None, description="Error code for debugging")

"""
Pydantic Schemas for Disaster Events
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class DisasterBase(BaseModel):
    type: str = Field(default="FLOOD", description="Disaster classification: FLOOD, LANDSLIDE, CYCLONE, etc.")
    severity: str = Field(default="CRITICAL", description="Severity grade: CRITICAL, HIGH, MODERATE, LOW")
    location: str = Field(..., description="Geographical name of affected sector")
    status: str = Field(default="ACTIVE", description="Status: ACTIVE, MITIGATING, RESOLVED")
    probability: float = Field(default=0.89, ge=0.0, le=1.0)
    confidence: float = Field(default=0.92, ge=0.0, le=1.0)
    affected_population: int = Field(default=23400, ge=0)
    affected_area: Optional[float] = Field(default=38.4, description="Inundated area in km2")

class DisasterCreate(DisasterBase):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    geometry_json: Optional[str] = None

class DisasterResponse(DisasterBase):
    id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class DisasterListResponse(BaseModel):
    items: List[DisasterResponse]
    total: int

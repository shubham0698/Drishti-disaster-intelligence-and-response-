"""
Pydantic Schemas for Citizen Reports
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class CitizenReportCreate(BaseModel):
    location: str = Field(..., description="Location name or landmark")
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    incident_type: str = Field(default="FLOOD", description="FLOOD, ROAD_BLOCKAGE, BUILDING_DAMAGE, PERSON_TRAPPED, MEDICAL_EMERGENCY, OTHER")
    description: str
    severity: str = Field(default="HIGH", description="CRITICAL, HIGH, MEDIUM, LOW")
    depth_ft: Optional[float] = Field(default=3.0, ge=0.0)
    people_stranded: Optional[int] = Field(default=0, ge=0)
    reporter_name: Optional[str] = "Anonymous Citizen"
    reporter_phone: Optional[str] = None
    photo_metadata: Optional[Dict[str, Any]] = None

class CitizenReportResponse(BaseModel):
    id: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    incident_type: str
    description: str
    severity: str
    depth_ft: float
    people_stranded: int
    verification_status: str
    ai_confidence: float
    status: str
    reporter_name: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CitizenReportListResponse(BaseModel):
    items: List[CitizenReportResponse]
    total: int

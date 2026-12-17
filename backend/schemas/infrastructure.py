"""
Pydantic Schemas for Critical Infrastructure
"""
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field

class InfrastructureResponse(BaseModel):
    id: str
    name: str
    type: str # HOSPITAL, SCHOOL, SHELTER, ROAD, BRIDGE, EMERGENCY_CENTER
    location: str
    latitude: float
    longitude: float
    risk_status: str # SAFE, ELEVATED_RISK, INUNDATED, BLOCKED
    capacity: int
    available_capacity: int
    contact_phone: Optional[str] = None
    geometry: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class InfrastructureListResponse(BaseModel):
    items: List[InfrastructureResponse]
    total: int

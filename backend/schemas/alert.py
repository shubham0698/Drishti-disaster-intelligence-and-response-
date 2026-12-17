"""
Pydantic Schemas for Emergency Alerts
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class AlertBase(BaseModel):
    severity: str = Field(default="CRITICAL", description="CRITICAL, HIGH, MODERATE, ADVISORY")
    title: str
    description: str
    location: str
    risk_probability: float = Field(default=0.88, ge=0.0, le=1.0)
    confidence: float = Field(default=0.92, ge=0.0, le=1.0)
    recommended_action: str
    status: str = Field(default="ACTIVE", description="ACTIVE, ACKNOWLEDGED, RESOLVED")

class AlertCreate(AlertBase):
    disaster_id: Optional[str] = None
    target_channels: Optional[List[str]] = ["CELL_BROADCAST", "SMS", "CAP_1.2"]

class AlertResponse(AlertBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class AlertListResponse(BaseModel):
    items: List[AlertResponse]
    active_count: int

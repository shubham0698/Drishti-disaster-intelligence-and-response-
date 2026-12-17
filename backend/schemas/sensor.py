"""
Pydantic Schemas for Sensor Telemetry & Anomaly Detection
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class SensorBase(BaseModel):
    sensor_id: str
    name: str
    location: str
    river: Optional[str] = None
    sensor_type: str = Field(default="RIVER_LEVEL", description="RIVER_LEVEL, RAINFALL, TEMPERATURE, WATER_LEVEL, SOIL_MOISTURE")
    value: float
    unit: str = "m"
    status: str = Field(default="ONLINE", description="ONLINE, ANOMALY_ISOLATED, OFFLINE")
    confidence: float = Field(default=0.95, ge=0.0, le=1.0)
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class SensorCreate(SensorBase):
    pass

class SensorResponse(SensorBase):
    id: str
    last_updated: Optional[datetime] = None

    class Config:
        from_attributes = True

class SensorAnomalyReport(BaseModel):
    sensor_id: str
    observed_value: float
    expected_range: List[float] # [min, max]
    anomaly_score: float
    confidence: float
    status: str = "POTENTIALLY COMPROMISED"
    nearby_sensor_comparison: List[Dict[str, Any]]
    explanation: str

class MultiSourceVerificationResponse(BaseModel):
    overall_confidence: float
    verification_status: str # VERIFIED, PARTIALLY_VERIFIED, CONFLICTING, LOW_CONFIDENCE
    source_scores: Dict[str, float]
    conflicting_sources: List[str]
    summary: str

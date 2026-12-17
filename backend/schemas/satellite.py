"""
Pydantic Schemas for Satellite Observations & Flood Detection
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class SatelliteAnalyzeRequest(BaseModel):
    satellite: str = Field(default="Sentinel-1 SAR", description="Sentinel-1 or Sentinel-2")
    before_image_id: Optional[str] = "S1_20260824_PRE_SURGE"
    after_image_id: Optional[str] = "S1_20260831_POST_SURGE"
    threshold_db: Optional[float] = Field(default=-15.5, description="Backscatter water threshold in dB")
    polarization: Optional[str] = "VV+VH"

class SatelliteResponse(BaseModel):
    observation_id: str
    timestamp: datetime
    satellite: str
    flood_area_km2: float
    change_area_km2: float
    confidence: float
    geometry: Optional[Dict[str, Any]] = None
    processing_status: str = "PROCESSED"
    polarization: Optional[str] = "VV+VH"
    details: Optional[Dict[str, Any]] = None

class SatelliteListResponse(BaseModel):
    items: List[SatelliteResponse]

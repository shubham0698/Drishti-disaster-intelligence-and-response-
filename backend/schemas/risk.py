"""
Pydantic Schemas for Risk Assessment
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

class RiskAnalyzeRequest(BaseModel):
    rainfall: float = Field(default=120.0, description="Precipitation in mm (24h)")
    river_level: float = Field(default=8.5, description="River stage depth in meters")
    elevation: float = Field(default=560.0, description="Mean elevation in meters")
    slope: float = Field(default=2.5, description="Catchment slope degrees")
    river_distance: float = Field(default=250.0, description="Distance to riverbed in meters")
    historical_floods: int = Field(default=4, description="Count of historical inundation events")
    current_flood_extent: float = Field(default=38.4, description="Current flood surface in km2")
    population: int = Field(default=23400, description="Population residing in zone")
    drainage: float = Field(default=0.45, description="Drainage capacity index 0 to 1")
    infrastructure: int = Field(default=12, description="Critical infrastructure count in zone")

class RiskResponse(BaseModel):
    zone_id: Optional[str] = "ZONE-NE-01"
    risk_score: float = Field(..., description="Overall danger score 0-100")
    risk_level: str = Field(..., description="LOW, MODERATE, HIGH, CRITICAL")
    flood_probability: float = Field(..., ge=0.0, le=1.0)
    confidence: float = Field(..., ge=0.0, le=1.0)
    contributing_factors: Dict[str, float] = Field(default_factory=dict)
    forecast_6h: float = Field(default=0.91)
    forecast_12h: float = Field(default=0.94)
    forecast_24h: float = Field(default=0.88)
    model_type: str = "DEMO MODEL (Hydrological Ensemble v2)"

class RiskListResponse(BaseModel):
    items: List[RiskResponse]

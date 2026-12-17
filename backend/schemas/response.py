"""
Pydantic Schemas for Response Optimization and Evacuation Routing
"""
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field

# Response Optimization
class OptimizationZoneInput(BaseModel):
    zone_name: str
    population: int
    risk_level: str
    priority_weight: float = 1.0

class ResponseOptimizationRequest(BaseModel):
    population: int = Field(default=23400, ge=0)
    available_boats: int = Field(default=5, ge=0)
    ambulances: int = Field(default=8, ge=0)
    rescue_teams: int = Field(default=6, ge=0)
    medical_teams: int = Field(default=4, ge=0)
    shelters: int = Field(default=10, ge=0)
    affected_zones: Optional[List[OptimizationZoneInput]] = None

class ZoneAllocation(BaseModel):
    boats: int
    ambulances: int
    rescue_teams: int
    medical_teams: int
    shelters: int
    allocated_population: int
    unserved_population: int

class ResponseOptimizationResponse(BaseModel):
    status: str = "OPTIMAL"
    solver: str = "Google OR-Tools Mixed Integer Linear Programming (CBC Solver)"
    population_coverage_pct: float
    estimated_response_time_min: float
    unserved_population: int
    resource_utilization: Dict[str, float]
    allocations: Dict[str, ZoneAllocation]
    tactical_priorities: List[str]

# Evacuation Routing
class LatLonPoint(BaseModel):
    lat: float
    lon: float

class EvacuationRouteRequest(BaseModel):
    origin: LatLonPoint = Field(default_factory=lambda: LatLonPoint(lat=25.5788, lon=91.8933))
    destination: LatLonPoint = Field(default_factory=lambda: LatLonPoint(lat=25.5920, lon=91.9050))
    flood_zones: Optional[List[str]] = None
    road_blockage: float = Field(default=0.2, ge=0.0, le=1.0)
    risk_data: float = Field(default=0.4, ge=0.0, le=1.0)

class EvacuationRouteResponse(BaseModel):
    route_name: str
    route_status: str # CLEAR_ELEVATED, CAUTION, SUBMERGED
    distance_km: float
    estimated_time_minutes: float
    risk_score: float
    flood_clearance_m: float
    submerged_chokepoints_avoided: int
    route_geometry: Dict[str, Any] # GeoJSON Feature/LineString
    safety_instructions: List[str]

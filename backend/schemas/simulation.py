"""
Pydantic Schemas for Disaster Twin Simulation
"""
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field

class SimulationRequest(BaseModel):
    rainfall_change: float = Field(default=1.0, description="Precipitation surge multiplier (e.g. 1.0 = baseline, 1.5 = +50%)")
    river_level_change: float = Field(default=1.0, description="River stage depth surge multiplier")
    road_blockage: float = Field(default=0.2, ge=0.0, le=1.0, description="Fraction of transportation arterial chokepoints blocked")
    sensor_availability: float = Field(default=1.0, ge=0.0, le=1.0, description="Operational telemetry station fraction")
    resource_availability: float = Field(default=0.8, ge=0.0, le=1.0, description="Available fleet & crew fraction")

class ScenarioMetrics(BaseModel):
    flood_probability: float
    population_at_risk: int
    affected_area_km2: float
    affected_roads_count: int
    required_shelters: int
    required_boats: int
    required_ambulances: int

class SimulationResponse(BaseModel):
    status: str = "SIMULATION_CONVERGED"
    engine: str = "DRISHTI Hydrodynamic 2D Solver & Monte Carlo Engine"
    baseline: ScenarioMetrics
    simulated: ScenarioMetrics
    difference: Dict[str, Any]
    recommendations: List[str]
    high_risk_zones: List[str]

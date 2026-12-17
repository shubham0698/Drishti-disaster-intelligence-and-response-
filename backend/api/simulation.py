"""
Disaster Digital Twin Simulation API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any
from backend.services.simulation_service import simulation_service
from backend.schemas.simulation import SimulationRequest, SimulationResponse

router = APIRouter(prefix="/simulation", tags=["Simulation"])

@router.post("", response_model=SimulationResponse)
@router.post("/run", response_model=SimulationResponse)
def run_simulation(payload: SimulationRequest):
    """Execute hydrodynamic surge simulation under extreme rainfall and blockage conditions."""
    return simulation_service.run_simulation(
        rainfall_change=payload.rainfall_change,
        river_level_change=payload.river_level_change,
        road_blockage=payload.road_blockage,
        sensor_availability=payload.sensor_availability,
        resource_availability=payload.resource_availability
    )

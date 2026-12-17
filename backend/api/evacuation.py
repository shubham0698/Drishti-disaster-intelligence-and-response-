"""
Safe Evacuation Routing API Router for DRISHTI
Calculates hazard-weighted, elevation-safe corridors avoiding submerged roads.
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any
from backend.services.evacuation_service import evacuation_service
from backend.schemas.response import EvacuationRouteRequest, EvacuationRouteResponse

router = APIRouter(tags=["Evacuation"])

@router.post("/evacuation-route", response_model=EvacuationRouteResponse)
@router.post("/evacuation", response_model=EvacuationRouteResponse)
def compute_evacuation_route(payload: EvacuationRouteRequest):
    """Compute elevation-weighted shortest path avoiding flash flood chokepoints."""
    return evacuation_service.compute_evacuation_route(payload.model_dump())

@router.get("/optimization/evacuation")
def get_evacuation_corridor():
    """Retrieve pre-computed safe evacuation corridor for primary incident."""
    return evacuation_service.compute_evacuation_route({
        "origin": {"lat": 25.1250, "lon": 92.3680},
        "destination": {"lat": 25.5840, "lon": 91.8960},
        "road_blockage": 0.2,
        "risk_data": 0.4
    })

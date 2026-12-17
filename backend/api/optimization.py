"""
Tactical Emergency Resource Optimization API Router for DRISHTI
Solves Mixed Integer Linear Programming (MILP) dispatch schedules.
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any
from backend.services.optimization_service import optimization_service
from backend.schemas.response import ResponseOptimizationRequest, ResponseOptimizationResponse

router = APIRouter(tags=["Optimization"])

@router.post("/optimize-response", response_model=ResponseOptimizationResponse)
@router.post("/optimization", response_model=ResponseOptimizationResponse)
@router.post("/optimization/resources", response_model=ResponseOptimizationResponse)
def optimize_resources(payload: ResponseOptimizationRequest):
    """Execute OR-Tools MILP optimization to allocate boats, ambulances, and rescue teams."""
    return optimization_service.optimize_response(payload.model_dump())

@router.get("/optimization/resources")
def get_resource_plan():
    """Retrieve current optimal tactical deployment plan."""
    return optimization_service.optimize_response({
        "population": 23400,
        "available_boats": 5,
        "ambulances": 8,
        "rescue_teams": 6,
        "medical_teams": 4,
        "shelters": 10
    })

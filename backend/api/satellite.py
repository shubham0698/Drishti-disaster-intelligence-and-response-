"""
Satellite Earth Observation & Flood Inundation Detection API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List
from backend.services.satellite_service import satellite_service
from backend.schemas.satellite import SatelliteAnalyzeRequest, SatelliteResponse, SatelliteListResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/satellite", tags=["Satellite"])

@router.get("", response_model=Dict[str, Any])
def get_satellite_observations(authenticated: bool = Depends(verify_api_key_optional)):
    """Retrieve processed Sentinel-1 SAR passes and water extent polygons."""
    obs = satellite_service.get_latest_observations()
    return {
        "items": obs,
        "total": len(obs)
    }

@router.get("/sar-pass")
def get_sar_pass():
    """Returns the latest Sentinel-1 SAR pass overview."""
    obs = satellite_service.get_latest_observations()
    return obs[0] if obs else {}

@router.get("/{observation_id}")
def get_observation_by_id(observation_id: str):
    """Retrieve details for a specific satellite pass."""
    return satellite_service.get_observation_by_id(observation_id)

@router.post("/analyze")
def analyze_satellite_pass(payload: SatelliteAnalyzeRequest):
    """Run baseline SAR flood detection and change detection."""
    return satellite_service.analyze_pass(payload.model_dump())

@router.post("/run-pipeline")
def run_sar_pipeline():
    """Trigger real-time SAR segmentation pipeline on incoming telemetry pass."""
    return satellite_service.analyze_pass({"satellite": "Sentinel-1 SAR", "threshold_db": -15.5})

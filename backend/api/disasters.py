"""
Disaster Incidents API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List, Optional
from backend.services.disaster_service import disaster_service
from backend.schemas.disaster import DisasterCreate, DisasterResponse, DisasterListResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/disasters", tags=["Disasters"])

@router.get("", response_model=Dict[str, Any])
def get_all_disasters(authenticated: bool = Depends(verify_api_key_optional)):
    """Retrieve all active disaster threat profiles."""
    disasters = disaster_service.get_all_disasters()
    return {
        "items": disasters,
        "total": len(disasters)
    }

@router.get("/{disaster_id}")
def get_disaster_by_id(disaster_id: str):
    """Retrieve disaster incident details by ID."""
    disaster = disaster_service.get_disaster_by_id(disaster_id)
    if not disaster:
        raise HTTPException(status_code=404, detail=f"Disaster {disaster_id} not found")
    return disaster

@router.post("", response_model=Dict[str, Any])
def create_disaster(payload: DisasterCreate):
    """Register a new disaster event."""
    return disaster_service.create_disaster(payload.model_dump())

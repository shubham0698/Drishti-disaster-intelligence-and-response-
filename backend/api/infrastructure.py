"""
Critical Infrastructure & Relief Facilities API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List, Optional
from backend.services.infrastructure_service import infrastructure_service
from backend.schemas.infrastructure import InfrastructureResponse, InfrastructureListResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/infrastructure", tags=["Infrastructure"])

@router.get("", response_model=Dict[str, Any])
def get_infrastructures(
    type: Optional[str] = None,
    risk: Optional[str] = None,
    location: Optional[str] = None,
    authenticated: bool = Depends(verify_api_key_optional)
):
    """Retrieve filtered critical facilities (hospitals, schools, shelters, roads)."""
    items = infrastructure_service.get_infrastructure(
        type_filter=type,
        risk_filter=risk,
        location_filter=location
    )
    return {
        "items": items,
        "total": len(items)
    }

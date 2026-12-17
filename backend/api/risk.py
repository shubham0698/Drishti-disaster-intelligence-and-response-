"""
Hydrological Risk Assessment API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List
from backend.services.risk_service import risk_service
from backend.schemas.risk import RiskAnalyzeRequest, RiskResponse, RiskListResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/risk", tags=["Risk"])

@router.get("", response_model=Dict[str, Any])
def get_risk_overview(authenticated: bool = Depends(verify_api_key_optional)):
    """Retrieve current hydrological risk assessments across active sectors."""
    risk = risk_service.get_zone_risk("ZONE-NE-01")
    return {
        "items": [risk],
        "total": 1
    }

@router.get("/{zone_id}", response_model=RiskResponse)
def get_zone_risk(zone_id: str):
    """Retrieve risk breakdown for a specific disaster zone."""
    return risk_service.get_zone_risk(zone_id)

@router.post("/analyze", response_model=RiskResponse)
def analyze_risk(payload: RiskAnalyzeRequest):
    """Compute ML-driven flood probability and risk classification."""
    return risk_service.analyze_risk(payload.model_dump())

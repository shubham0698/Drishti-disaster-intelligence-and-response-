"""
Citizen Incident Reports & Situation Report (SITREP) API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List
from backend.services.report_service import report_service
from backend.schemas.report import CitizenReportCreate, CitizenReportResponse, CitizenReportListResponse

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("", response_model=Dict[str, Any])
@router.get("/citizen", response_model=Dict[str, Any])
def get_citizen_reports():
    """Retrieve crowd-sourced SOS reports and field incident verifications."""
    reports = report_service.get_citizen_reports()
    return {
        "items": reports,
        "total": len(reports)
    }

@router.post("", response_model=Dict[str, Any])
@router.post("/citizen", response_model=Dict[str, Any])
def submit_citizen_report(payload: CitizenReportCreate):
    """Submit a citizen incident report with geo-coordinates and water depth."""
    return report_service.add_citizen_report(payload.model_dump())

@router.get("/sitrep")
def get_situation_report():
    """Generate official markdown Situation Report (SITREP-04) for NDMA / State EOC."""
    return {"markdown": report_service.generate_sitrep_markdown()}

@router.get("/{report_id}")
def get_report_by_id(report_id: str):
    """Retrieve details for a specific citizen report."""
    report = report_service.get_report_by_id(report_id)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found")
    return report

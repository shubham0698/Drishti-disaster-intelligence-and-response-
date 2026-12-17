"""
Emergency Alert & Common Alerting Protocol (CAP) API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List, Optional
from backend.services.alert_service import alert_service
from backend.schemas.alert import AlertCreate, AlertResponse, AlertListResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/alerts", tags=["Alerts"])

@router.get("", response_model=Dict[str, Any])
def get_all_alerts(
    status: Optional[str] = None,
    authenticated: bool = Depends(verify_api_key_optional)
):
    """Retrieve all active and acknowledged disaster alerts."""
    alerts = alert_service.get_all_alerts(status=status)
    return {
        "items": alerts,
        "total": len(alerts),
        "active_count": len([a for a in alerts if a["status"] == "ACTIVE"])
    }

@router.get("/{alert_id}")
def get_alert_by_id(alert_id: str):
    """Retrieve details of a specific emergency alert."""
    alert = alert_service.get_alert_by_id(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found")
    return alert

@router.post("/generate")
def generate_alert(payload: Dict[str, Any]):
    """Automatically synthesize emergency alert from risk metrics."""
    return alert_service.generate_alert_from_risk(
        risk_probability=payload.get("risk_probability", 0.92),
        location=payload.get("location", "Sonapur NH6 Corridor"),
        confidence=payload.get("confidence", 0.94)
    )

@router.patch("/{alert_id}/acknowledge")
@router.post("/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: str):
    """Mark an emergency alert as acknowledged by the DEOC Commander."""
    res = alert_service.acknowledge_alert(alert_id)
    if not res:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found")
    return {"status": "SUCCESS", "alert": res}

@router.post("/broadcast")
def dispatch_broadcast(payload: Dict[str, Any]):
    """Trigger CAP 1.2 Multi-Channel Emergency Broadcast."""
    return alert_service.dispatch_broadcast(
        tier=payload.get("tier", "RED ALERT"),
        target_zone=payload.get("target_zone", "Zone A (Sonapur NH6)"),
        custom_message=payload.get("message")
    )

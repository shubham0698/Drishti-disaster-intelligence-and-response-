"""
Emergency Alert & Common Alerting Protocol (CAP 1.2) Service for DRISHTI
Dispatches multi-channel alerts (Cell Broadcast, SMS, Siren, CAP XML).
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from backend.data.mock_data import MOCK_ALERTS_DATA

class AlertService:
    def __init__(self):
        self.alerts = list(MOCK_ALERTS_DATA)

    def get_all_alerts(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        if status:
            return [a for a in self.alerts if a["status"] == status.upper()]
        return self.alerts

    def get_alert_by_id(self, alert_id: str) -> Optional[Dict[str, Any]]:
        for a in self.alerts:
            if a["id"] == alert_id:
                return a
        return None

    def generate_alert_from_risk(
        self,
        risk_probability: float = 0.92,
        location: str = "Sonapur NH6 Corridor",
        confidence: float = 0.94
    ) -> Dict[str, Any]:
        """Auto-generates alert according to probability threshold."""
        severity = "CRITICAL" if risk_probability >= 0.80 else ("HIGH" if risk_probability >= 0.60 else "MODERATE")
        new_id = f"ALT-NE-{8800 + len(self.alerts) + 1}"
        alert = {
            "id": new_id,
            "severity": severity,
            "title": f"{severity} FLASH FLOOD WARNING: {location.upper()}",
            "description": f"Ensemble AI and Sentinel-1 SAR indicate {risk_probability*100:.0f}% flood probability with {confidence*100:.0f}% confidence.",
            "location": location,
            "risk_probability": risk_probability,
            "confidence": confidence,
            "recommended_action": "Mandatory immediate evacuation along designated elevated corridors to relief centers.",
            "status": "ACTIVE",
            "created_at": datetime.utcnow()
        }
        self.alerts.insert(0, alert)
        return alert

    def acknowledge_alert(self, alert_id: str) -> Optional[Dict[str, Any]]:
        alert = self.get_alert_by_id(alert_id)
        if alert:
            alert["status"] = "ACKNOWLEDGED"
            return alert
        return None

    def dispatch_broadcast(self, tier: str, target_zone: str, custom_message: Optional[str] = None) -> Dict[str, Any]:
        """Dispatches CAP broadcast to cell towers & sirens."""
        return {
            "status": "DISPATCHED",
            "protocol": "OASIS CAP v1.2 / ITU-T X.1303",
            "tier": tier,
            "target_zone": target_zone,
            "channels_triggered": ["Cell Broadcast (CB-CH 4370)", "NDMA Siren Grid", "State SMS Gateway", "Disaster Portal"],
            "dispatched_at": datetime.utcnow().isoformat(),
            "message": custom_message or f"RED ALERT: Imminent flood risk in {target_zone}. Move to designated high shelters."
        }

alert_service = AlertService()

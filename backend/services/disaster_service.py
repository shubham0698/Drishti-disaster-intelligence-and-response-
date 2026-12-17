"""
Disaster Intelligence & Incident Management Service for DRISHTI
Coordinates active disaster telemetry, severity assessments, and situation overviews.
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from backend.data.mock_data import MOCK_DISASTERS_DATA, MOCK_ALERTS_DATA, MOCK_SENSORS_DATA
from backend.data.sample_data import SAMPLE_FLOOD_POLYGONS
from backend.ai.risk_prediction import risk_predictor
from backend.ai.flood_detection import flood_detector

class DisasterService:
    def __init__(self):
        self.disasters = list(MOCK_DISASTERS_DATA)

    def get_all_disasters(self) -> List[Dict[str, Any]]:
        return self.disasters

    def get_disaster_by_id(self, disaster_id: str) -> Optional[Dict[str, Any]]:
        for d in self.disasters:
            if d["id"] == disaster_id:
                return d
        return None

    def create_disaster(self, data: Dict[str, Any]) -> Dict[str, Any]:
        new_id = f"DIS-NE-{len(self.disasters)+1:02d}"
        item = {
            "id": new_id,
            "type": data.get("type", "FLOOD"),
            "severity": data.get("severity", "CRITICAL"),
            "location": data["location"],
            "latitude": data.get("latitude", 25.1250),
            "longitude": data.get("longitude", 92.3680),
            "status": "ACTIVE",
            "probability": data.get("probability", 0.89),
            "confidence": data.get("confidence", 0.92),
            "affected_population": data.get("affected_population", 23400),
            "affected_area_km2": data.get("affected_area", 38.4),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        self.disasters.insert(0, item)
        return item

    def get_command_center_summary(self) -> Dict[str, Any]:
        """Provides holistic high-level situation metrics."""
        primary = self.disasters[0] if self.disasters else {}
        return {
            "active_disasters_count": len(self.disasters),
            "total_exposed_population": sum(d.get("affected_population", 0) for d in self.disasters),
            "critical_alerts_count": len([a for a in MOCK_ALERTS_DATA if a["severity"] == "CRITICAL"]),
            "inundation_extent_km2": 42.8,
            "system_confidence": 0.94,
            "primary_disaster": primary,
            "eoc_location": "NER-EOC Shillong (8 NE States Response Node)"
        }

disaster_service = DisasterService()

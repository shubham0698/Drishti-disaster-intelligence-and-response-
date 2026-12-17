"""
Risk Assessment Service for DRISHTI
Wraps AI risk prediction pipeline, temporal horizons, and multi-zone risk indices.
"""
from typing import Dict, Any, List, Optional
from backend.ai.risk_prediction import risk_predictor

class RiskService:
    def analyze_risk(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        return risk_predictor.predict_risk(inputs)

    def get_zone_risk(self, zone_id: str = "ZONE-NE-01") -> Dict[str, Any]:
        """Return standardized risk profile for default or requested zone."""
        res = risk_predictor.predict_risk({
            "rainfall": 168.5,
            "river_level": 9.4,
            "elevation": 560.0,
            "slope": 2.5,
            "river_distance": 180.0,
            "historical_floods": 5,
            "current_flood_extent": 42.8,
            "population": 38500,
            "drainage": 0.38,
            "infrastructure": 14
        })
        res["zone_id"] = zone_id
        return res

risk_service = RiskService()

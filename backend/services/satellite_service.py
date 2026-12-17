"""
Satellite Earth Observation & SAR Analytics Service for DRISHTI
Coordinates Sentinel-1 C-Band SAR and Sentinel-2 Multi-Spectral image passes.
"""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from backend.ai.flood_detection import flood_detector
from backend.data.sample_data import SAMPLE_FLOOD_POLYGONS

class SatelliteService:
    def __init__(self):
        self.observations = [
            {
                "observation_id": "SAT-S1-20260831-NER",
                "timestamp": datetime.utcnow() - timedelta(minutes=30),
                "satellite": "Sentinel-1 SAR (IW Mode, Dual-Pol VV+VH)",
                "flood_area_km2": 42.8,
                "change_area_km2": 21.7,
                "confidence": 0.94,
                "geometry": SAMPLE_FLOOD_POLYGONS["ZONE_A_SONAPUR"]["geometry"],
                "processing_status": "PROCESSED",
                "polarization": "VV+VH",
                "orbit_direction": "DESCENDING",
                "details": {
                    "speckle_filter": "Enhanced Lee 5x5",
                    "db_threshold": -15.5,
                    "resolution_m": 20.0,
                    "pixel_count": 13375
                }
            }
        ]

    def get_latest_observations(self) -> List[Dict[str, Any]]:
        return self.observations

    def get_observation_by_id(self, obs_id: str) -> Optional[Dict[str, Any]]:
        for o in self.observations:
            if o["observation_id"] == obs_id:
                return o
        return self.observations[0]

    def analyze_pass(self, params: Dict[str, Any]) -> Dict[str, Any]:
        detection = flood_detector.detect_flood(
            threshold_db=params.get("threshold_db", -15.5)
        )
        obs_id = f"SAT-S1-{datetime.utcnow().strftime('%Y%m%d%H%M')}"
        res = {
            "observation_id": obs_id,
            "timestamp": datetime.utcnow(),
            "satellite": params.get("satellite", "Sentinel-1 SAR"),
            "flood_area_km2": detection["flood_area_km2"],
            "change_area_km2": detection["change_area_km2"],
            "confidence": detection["confidence"],
            "geometry": detection["geometry"],
            "processing_status": "PROCESSED",
            "polarization": detection.get("polarization", "VV+VH"),
            "details": {
                "threshold_db": detection["threshold_db"],
                "model_architecture": detection["model_architecture"]
            }
        }
        self.observations.insert(0, res)
        return res

satellite_service = SatelliteService()

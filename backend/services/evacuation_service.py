"""
Evacuation Routing Service for DRISHTI
Wraps NetworkX shortest path with elevation and inundation penalty constraints.
"""
from typing import Dict, Any, Optional
from backend.optimization.evacuation_router import evacuation_router

class EvacuationService:
    def compute_evacuation_route(self, params: Dict[str, Any]) -> Dict[str, Any]:
        origin = params.get("origin", {})
        dest = params.get("destination", {})

        origin_lat = origin.get("lat", 25.1250) if isinstance(origin, dict) else 25.1250
        origin_lon = origin.get("lon", 92.3680) if isinstance(origin, dict) else 92.3680
        dest_lat = dest.get("lat", 25.5840) if isinstance(dest, dict) else 25.5840
        dest_lon = dest.get("lon", 91.8960) if isinstance(dest, dict) else 91.8960

        return evacuation_router.compute_safe_route(
            origin_lat=origin_lat,
            origin_lon=origin_lon,
            dest_lat=dest_lat,
            dest_lon=dest_lon,
            road_blockage=params.get("road_blockage", 0.2),
            risk_data=params.get("risk_data", 0.4)
        )

evacuation_service = EvacuationService()

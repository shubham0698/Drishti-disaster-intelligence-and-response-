"""
Infrastructure & Facility Management Service for DRISHTI
Filters hospitals, shelters, roads, bridges, and emergency command centers.
"""
from typing import Dict, Any, List, Optional
from backend.data.mock_data import MOCK_INFRASTRUCTURE_DATA

class InfrastructureService:
    def __init__(self):
        self.items = list(MOCK_INFRASTRUCTURE_DATA)

    def get_infrastructure(
        self,
        type_filter: Optional[str] = None,
        risk_filter: Optional[str] = None,
        location_filter: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        results = self.items
        if type_filter:
            results = [i for i in results if i["type"] == type_filter.upper()]
        if risk_filter:
            results = [i for i in results if i["risk_status"] == risk_filter.upper()]
        if location_filter:
            results = [i for i in results if location_filter.lower() in i["location"].lower()]
        return results

infrastructure_service = InfrastructureService()

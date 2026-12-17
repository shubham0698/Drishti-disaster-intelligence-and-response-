"""
Resource Optimization Service for DRISHTI
Wraps OR-Tools solver for emergency vehicle and squad deployment.
"""
from typing import Dict, Any, List, Optional
from backend.optimization.resource_optimizer import resource_optimizer

class OptimizationService:
    def optimize_response(self, params: Dict[str, Any]) -> Dict[str, Any]:
        return resource_optimizer.optimize(
            population=params.get("population", 23400),
            available_boats=params.get("available_boats", 5),
            ambulances=params.get("ambulances", 8),
            rescue_teams=params.get("rescue_teams", 6),
            medical_teams=params.get("medical_teams", 4),
            shelters=params.get("shelters", 10),
            zones_data=params.get("affected_zones")
        )

optimization_service = OptimizationService()

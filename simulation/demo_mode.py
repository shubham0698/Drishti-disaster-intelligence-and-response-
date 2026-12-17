"""
DRISHTI 12-Step Automated Demo Sequence for SIH 2026 Evaluation
Simulates the entire life cycle of disaster detection, verification, prediction, impact, alert, routing, and response.
"""
from typing import List, Dict, Any

DEMO_STEPS: List[Dict[str, Any]] = [
    {
        "step_num": 1,
        "title": "Normal Operational Baseline",
        "description": "DEOC telemetry shows normal monsoon rainfall (12mm/24h). Mula-Mutha and Pavana rivers flowing at safe 4.6m level.",
        "kpis": {"alerts": 0, "pop_at_risk": 0, "villages": 0, "confidence": 98, "flood_prob": 12},
        "phase": "MONITORING",
        "map_state": "NORMAL",
        "badge_color": "#22c55e"
    },
    {
        "step_num": 2,
        "title": "Catchment Rainfall Surges",
        "description": "Heavy Western Ghats convective storm triggers sudden +140mm rainfall surge in Mulshi & Khadakwasla catchments.",
        "kpis": {"alerts": 1, "pop_at_risk": 3200, "villages": 2, "confidence": 95, "flood_prob": 45},
        "phase": "HYDROLOGICAL INFLOW",
        "map_state": "RAINFALL_SURGE",
        "badge_color": "#eab308"
    },
    {
        "step_num": 3,
        "title": "AI Risk Engine Predicts Inundation",
        "description": "XGBoost ML engine predicts 64% flood probability for Mulshi lowlands based on soil saturation & topography.",
        "kpis": {"alerts": 1, "pop_at_risk": 6800, "villages": 5, "confidence": 92, "flood_prob": 64},
        "phase": "ML PREDICTION",
        "map_state": "RISK_ELEVATION",
        "badge_color": "#f97316"
    },
    {
        "step_num": 4,
        "title": "Sentinel-1 SAR Satellite Ingestion",
        "description": "Copernicus Sentinel-1 SAR pass acquired. Raw synthetic aperture radar reveals backscatter drop in Mulshi basin.",
        "kpis": {"alerts": 2, "pop_at_risk": 11200, "villages": 7, "confidence": 94, "flood_prob": 72},
        "phase": "SATELLITE DETECTION",
        "map_state": "SAR_OVERLAY",
        "badge_color": "#3b82f6"
    },
    {
        "step_num": 5,
        "title": "Geospatial Water Mask & Flood Extent Expansion",
        "description": "Differential SAR change algorithm vectorizes 38.4 km² inundation (+21.7 km² expansion beyond baseline riverbed).",
        "kpis": {"alerts": 2, "pop_at_risk": 16400, "villages": 10, "confidence": 93, "flood_prob": 79},
        "phase": "SPATIAL VECTORIZATION",
        "map_state": "FLOOD_EXPANSION",
        "badge_color": "#f97316"
    },
    {
        "step_num": 6,
        "title": "Population & Critical Infrastructure Exposure",
        "description": "GeoPandas spatial join computes 23,400 residents, 14 villages, 3 hospitals, and 7 road corridors exposed.",
        "kpis": {"alerts": 2, "pop_at_risk": 23400, "villages": 14, "confidence": 91, "flood_prob": 87},
        "phase": "IMPACT ANALYSIS",
        "map_state": "EXPOSURE_JOIN",
        "badge_color": "#ef4444"
    },
    {
        "step_num": 7,
        "title": "IoT River Gauge Anomaly Occurs (Sensor #002)",
        "description": "Sensor #002 spikes errantly to 12.7m (+165% above surrounding sensors reading ~4.8m). Potential hardware fault.",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 76, "flood_prob": 87},
        "phase": "TELEMETRY INGESTION",
        "map_state": "ANOMALY_TRIGGERED",
        "badge_color": "#eab308"
    },
    {
        "step_num": 8,
        "title": "Isolation Forest & Multi-Source Trust Verification",
        "description": "System flags Sensor #002 as 'POTENTIALLY COMPROMISED' (Trust: 32%). Cross-validates satellite & weather consensus (86%).",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 89, "flood_prob": 87},
        "phase": "DATA VERIFICATION",
        "map_state": "SENSOR_ISOLATED",
        "badge_color": "#8b5cf6"
    },
    {
        "step_num": 9,
        "title": "Critical Flash Alert & Automated Broadcasting",
        "description": "Red Alert dispatched to NDRF, SDRF, and civil defense. Citizen alert sent to 23,400 residents in Zone A, B, and C.",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 89, "flood_prob": 87},
        "phase": "EARLY WARNING",
        "map_state": "ALERT_ACTIVE",
        "badge_color": "#ef4444"
    },
    {
        "step_num": 10,
        "title": "OR-Tools Emergency Resource Allocation",
        "description": "Integer programming solver optimizes dispatch: 2 boats + 5 rescue teams to Zone A, 3 ambulances to Zone B, 1 boat to Zone C.",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 89, "flood_prob": 87},
        "phase": "RESOURCE OPTIMIZATION",
        "map_state": "RESOURCE_DISPATCH",
        "badge_color": "#06b6d4"
    },
    {
        "step_num": 11,
        "title": "NetworkX Multi-Criteria Safe Evacuation Routing",
        "description": "Graph router isolates submerged Paud Rd (NH-48 blockage 72%) and calculates elevated bypass to Balewadi Relief Center.",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 89, "flood_prob": 87},
        "phase": "EVACUATION ROUTING",
        "map_state": "EVAC_ROUTE_ACTIVE",
        "badge_color": "#10b981"
    },
    {
        "step_num": 12,
        "title": "Tactical Emergency Operations Plan Locked",
        "description": "All operational units deployed, 94.2% population coverage secured, average response time reduced to 18.5 minutes.",
        "kpis": {"alerts": 3, "pop_at_risk": 23400, "villages": 14, "confidence": 91, "flood_prob": 87},
        "phase": "TACTICAL EXECUTION",
        "map_state": "FULL_COMMAND_READY",
        "badge_color": "#22c55e"
    }
]

class DemoSequenceController:
    """Controls step advancement and telemetry simulation state."""
    
    def __init__(self):
        self.steps = DEMO_STEPS

    def get_step(self, step_index: int) -> Dict[str, Any]:
        """Returns clamped step object."""
        idx = max(0, min(len(self.steps) - 1, step_index))
        return self.steps[idx]

    def total_steps(self) -> int:
        return len(self.steps)

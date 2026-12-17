"""
SIH 2026 12-Step Demonstration Controller API Router for DRISHTI
Simulates end-to-end disaster progression from normal conditions to AI mitigation.
"""
from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List

router = APIRouter(prefix="/demo", tags=["Demo Mode"])

DEMO_STEPS = [
    {
        "step": 1,
        "phase": "NORMAL",
        "title": "Baseline Catchment Monitoring",
        "description": "All river gauges within normal bounds (5.4m). Sentinel-1 baseline passes clear.",
        "metrics": {"river_level_m": 5.4, "flood_prob": 0.12, "active_alerts": 0}
    },
    {
        "step": 2,
        "phase": "RAIN_INCREASE",
        "title": "Precipitation Surge in Cherrapunji/Sohra",
        "description": "AWS pluviometer records 248mm torrential cloudburst. Inflow to Barak catchment accelerating.",
        "metrics": {"river_level_m": 7.8, "flood_prob": 0.58, "active_alerts": 1}
    },
    {
        "step": 3,
        "phase": "FLOOD_DETECTION",
        "title": "Copernicus Sentinel-1 SAR Water Inundation",
        "description": "Satellite C-band SAR detects +21.7 km² water surface expansion along Sonapur NH6.",
        "metrics": {"flood_area_km2": 42.8, "change_area_km2": 21.7, "confidence": 0.94}
    },
    {
        "step": 4,
        "phase": "RISK_INCREASE",
        "title": "Hydrological AI Model Escalation",
        "description": "Multi-variable ML ensemble calculates 92% flood probability (CRITICAL risk tier).",
        "metrics": {"flood_prob": 0.92, "risk_level": "CRITICAL", "exposed_population": 38500}
    },
    {
        "step": 5,
        "phase": "SENSOR_ANOMALY",
        "title": "Isolation Forest Detects Drift",
        "description": "Sensor SEN-NE-002 spikes to 14.8m (+170% vs 9.4m cluster average). Quarantined as POTENTIALLY COMPROMISED.",
        "metrics": {"anomaly_sensor": "SEN-NE-002", "status": "ANOMALY_ISOLATED", "confidence": 0.31}
    },
    {
        "step": 6,
        "phase": "DATA_VERIFICATION",
        "title": "Multi-Source Cross Validation",
        "description": "89.5% consensus across SAR, IMD Radar, and verified gauges confirms ground truth.",
        "metrics": {"overall_confidence": 0.895, "status": "PARTIALLY_VERIFIED"}
    },
    {
        "step": 7,
        "phase": "CRITICAL_ALERT",
        "title": "CAP 1.2 Multi-Channel Alert Dispatch",
        "description": "Automated RED FLASH FLOOD WARNING broadcast to 38,500 residents via Cell Broadcast and siren network.",
        "metrics": {"alert_id": "ALT-NE-8801", "severity": "CRITICAL", "channels": 4}
    },
    {
        "step": 8,
        "phase": "RESPONSE_OPTIMIZATION",
        "title": "Google OR-Tools MILP Solver Dispatch",
        "description": "Optimal tactical deployment: 5 rescue boats, 8 ambulances, 6 rescue squads allocated across 3 sectors.",
        "metrics": {"coverage_rate": 96.5, "unserved_population": 850, "status": "OPTIMAL"}
    },
    {
        "step": 9,
        "phase": "EVACUATION",
        "title": "Safest Elevated Ridge Routing",
        "description": "Computes Mawphlang High Ridge -> NH40 Shillong Bypass corridor, avoiding submerged Sonapur Tunnel.",
        "metrics": {"distance_km": 38.6, "flood_clearance_m": 48.5, "chokepoints_avoided": 3}
    },
    {
        "step": 10,
        "phase": "FINAL_RESPONSE_PLAN",
        "title": "Complete Multi-Agency Action Matrix",
        "description": "Triage center activated at JN Stadium Polo Grounds (2,750 bed capacity ready). SITREP generated.",
        "metrics": {"triage_shelter": "JN Stadium Polo Grounds", "sitrep": "SITREP-04"}
    }
]

demo_state = {
    "current_step_index": 0,
    "is_running": False
}

@router.get("/steps")
def get_demo_steps():
    """Retrieve list of all 10 demonstration steps."""
    return DEMO_STEPS

@router.get("/step/{step_id}")
def get_demo_step(step_id: int):
    """Retrieve details for a specific step (1-indexed)."""
    idx = max(0, min(len(DEMO_STEPS) - 1, step_id - 1))
    return DEMO_STEPS[idx]

@router.post("/start")
def start_demo():
    """Initialize and trigger the 10-step autonomous simulation."""
    demo_state["is_running"] = True
    demo_state["current_step_index"] = 0
    return {
        "status": "DEMO_STARTED",
        "current_step": DEMO_STEPS[0],
        "total_steps": len(DEMO_STEPS)
    }

@router.post("/reset")
def reset_demo():
    """Reset demonstration sequence back to Step 1."""
    demo_state["is_running"] = False
    demo_state["current_step_index"] = 0
    return {
        "status": "DEMO_RESET",
        "current_step": DEMO_STEPS[0]
    }

@router.get("/status")
def get_demo_status():
    """Get current active stage and progression."""
    idx = demo_state["current_step_index"]
    return {
        "is_running": demo_state["is_running"],
        "step_number": idx + 1,
        "total_steps": len(DEMO_STEPS),
        "stage": DEMO_STEPS[idx]["phase"],
        "data": DEMO_STEPS[idx]
    }

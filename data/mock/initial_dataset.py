"""
DRISHTI Initial Scenario State & Database Seeding
"""
from datetime import datetime
from data.mock.pune_gis_data import (
    PUNE_CENTER, PUNE_DISTRICT_BOUNDARY, RIVERS_GEOJSON,
    ROADS_GEOJSON, FLOOD_POLYGONS, INFRASTRUCTURE_DATA,
    SENSORS_DATA, AFFECTED_VILLAGES
)

INITIAL_SYSTEM_STATE = {
    "district": "Pune District, Maharashtra",
    "eoc_name": "District Emergency Operations Center (DEOC)",
    "status": "SYSTEM ONLINE",
    "timestamp": datetime.utcnow().isoformat(),
    "last_update": "2 minutes ago",
    "active_alerts_count": 3,
    "population_at_risk": 23400,
    "affected_villages_count": 14,
    "system_confidence_pct": 89.0,
    "satellite_observation": {
        "satellite": "Sentinel-1 SAR",
        "sensor_mode": "Interferometric Wide (IW) - VV/VH",
        "pass_time": "Today, 13:42 IST",
        "last_observation_ago": "14 minutes ago",
        "flood_extent_sqkm": 38.4,
        "change_sqkm": 21.7,
        "confidence_pct": 92.0,
        "baseline_water_sqkm": 16.7
    },
    "critical_focus_zone": {
        "zone_code": "ZONE_A",
        "name": "Mulshi Region",
        "risk_level": "CRITICAL",
        "flood_probability_pct": 87.0,
        "affected_population": 8420,
        "expected_escalation": "2–4 hours",
        "last_observation": "14 minutes ago",
        "confidence_pct": 91.0,
        "hospitals_count": 2,
        "schools_count": 4,
        "roads_count": 4
    },
    "alerts": [
        {
            "id": "ALT-001",
            "code": "ALERT-CRITICAL-01",
            "severity": "CRITICAL",
            "title": "Flood Risk Escalation Detected",
            "location": "Mulshi Region",
            "description": "Satellite SAR backscatter reduction (-3.8 dB) indicates rapid inundation expansion across Mulshi riparian basin. Risk escalation projected over next 2-4 hours.",
            "confidence": 91.0,
            "risk_change": "64% -> 87%",
            "status": "ACTIVE",
            "timestamp": "10 mins ago"
        },
        {
            "id": "ALT-002",
            "code": "ALERT-ANOMALY-02",
            "severity": "WARNING",
            "title": "IoT Telemetry Anomaly Detected",
            "location": "Sensor #17 (Paud Basin Outlet)",
            "description": "River-level measurement inconsistent with upstream Khadakwasla and downstream Sangam network. Isolation Forest flagged reading (+4.1m deviation).",
            "confidence": 94.0,
            "risk_change": "Data Trust 32%",
            "status": "INVESTIGATING",
            "timestamp": "18 mins ago"
        },
        {
            "id": "ALT-003",
            "code": "ALERT-HIGH-03",
            "severity": "HIGH",
            "title": "Road Blockage Inundation Warning",
            "location": "NH-48 Corridor (KM 82-89)",
            "description": "Rising runoff from Pavana overflow threatening NH-48 low underpass. Predictive transit impedance 72%. Diversion routes recommended.",
            "confidence": 88.0,
            "risk_change": "Prob: 72%",
            "status": "ACTIVE",
            "timestamp": "25 mins ago"
        }
    ],
    "resource_inventory": {
        "rescue_teams": {"total": 20, "deployed": 12, "available": 8},
        "ambulances": {"total": 8, "deployed": 5, "available": 3},
        "boats": {"total": 5, "deployed": 3, "available": 2},
        "medical_teams": {"total": 3, "deployed": 2, "available": 1},
        "shelters": {"total": 10, "active": 6, "capacity": 15500, "current_occupancy": 3980}
    },
    "risk_confidence_breakdown": {
        "satellite_agreement_pct": 89.0,
        "weather_agreement_pct": 91.0,
        "sensor_agreement_pct": 32.0,
        "historical_correlation_pct": 84.0,
        "citizen_reports_weight_pct": 78.0,
        "overall_confidence_pct": 86.0
    }
}

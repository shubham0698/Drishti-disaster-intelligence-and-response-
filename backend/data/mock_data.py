"""
Comprehensive, Internally Consistent Disaster Intelligence Mock Dataset for DRISHTI
SIH 2026 Emergency Decision Support System.
Region: North East India (NER-EOC Shillong Hub - 8 NE States)
"""
from datetime import datetime, timedelta

MOCK_DISASTERS_DATA = [
    {
        "id": "DIS-NE-2026-01",
        "type": "FLOOD",
        "severity": "CRITICAL",
        "location": "Sonapur NH6 Corridor & Barak Riparian Lowlands",
        "latitude": 25.1250,
        "longitude": 92.3680,
        "status": "ACTIVE",
        "probability": 0.92,
        "confidence": 0.94,
        "affected_population": 38500,
        "affected_area_km2": 42.8,
        "created_at": datetime.utcnow() - timedelta(hours=3),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "DIS-NE-2026-02",
        "type": "LANDSLIDE",
        "severity": "HIGH",
        "location": "Sonapur Tunnel Mountain Ridge & Chokepoints",
        "latitude": 25.1180,
        "longitude": 92.3520,
        "status": "ACTIVE",
        "probability": 0.88,
        "confidence": 0.91,
        "affected_population": 6200,
        "affected_area_km2": 8.5,
        "created_at": datetime.utcnow() - timedelta(hours=2),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "DIS-NE-2026-03",
        "type": "FLOOD",
        "severity": "HIGH",
        "location": "Imphal Valley (Lamphelpat & Nambul Riparian Basin)",
        "latitude": 24.8170,
        "longitude": 93.9368,
        "status": "ACTIVE",
        "probability": 0.84,
        "confidence": 0.89,
        "affected_population": 24200,
        "affected_area_km2": 28.6,
        "created_at": datetime.utcnow() - timedelta(hours=4),
        "updated_at": datetime.utcnow()
    }
]

MOCK_SENSORS_DATA = [
    {
        "id": "SEN-NE-001",
        "sensor_id": "SEN-NE-001",
        "name": "Sonapur Barak Gauge Node 01",
        "sensor_type": "RIVER_LEVEL",
        "location": "Sonapur NH6 Bridge, Meghalaya",
        "river": "Barak / Lubha River",
        "latitude": 25.1215,
        "longitude": 92.3650,
        "value": 9.4,
        "unit": "m",
        "warning_threshold": 7.5,
        "danger_threshold": 9.0,
        "status": "ONLINE",
        "confidence": 0.98
    },
    {
        "id": "SEN-NE-002",
        "sensor_id": "SEN-NE-002",
        "name": "Sonapur Tunnel Inflow Acoustic Gauge",
        "sensor_type": "RIVER_LEVEL",
        "location": "Sonapur Tunnel Chokepoint (Silt Clogged)",
        "river": "Sonapur Mountain Stream",
        "latitude": 25.1180,
        "longitude": 92.3520,
        "value": 14.8, # Anomaly: +170% drift vs neighbors
        "unit": "m",
        "warning_threshold": 6.0,
        "danger_threshold": 8.0,
        "status": "ANOMALY_ISOLATED",
        "confidence": 0.31
    },
    {
        "id": "SEN-NE-003",
        "sensor_id": "SEN-NE-003",
        "name": "Umiam Dam Spillway Level Station",
        "sensor_type": "RIVER_LEVEL",
        "location": "Umiam Lake Hydro Outflow, Shillong",
        "river": "Umiam River",
        "latitude": 25.6600,
        "longitude": 91.8900,
        "value": 8.2,
        "unit": "m",
        "warning_threshold": 7.0,
        "danger_threshold": 8.5,
        "status": "ONLINE",
        "confidence": 0.97
    },
    {
        "id": "SEN-NE-004",
        "sensor_id": "SEN-NE-004",
        "name": "Imphal River Lamphelpat Station",
        "sensor_type": "RIVER_LEVEL",
        "location": "Lamphelpat Lowland Embankment, Imphal",
        "river": "Imphal River",
        "latitude": 24.8170,
        "longitude": 93.9368,
        "value": 7.6,
        "unit": "m",
        "warning_threshold": 6.5,
        "danger_threshold": 7.8,
        "status": "ONLINE",
        "confidence": 0.94
    },
    {
        "id": "SEN-NE-005",
        "sensor_id": "SEN-NE-005",
        "name": "Guwahati Pandu Hydro Telemetry Station",
        "sensor_type": "RIVER_LEVEL",
        "location": "Pandu Ghat Riparian Embankment, Guwahati",
        "river": "Brahmaputra",
        "latitude": 26.1600,
        "longitude": 91.7000,
        "value": 49.8,
        "unit": "m",
        "warning_threshold": 49.0,
        "danger_threshold": 50.0,
        "status": "ONLINE",
        "confidence": 0.96
    },
    {
        "id": "SEN-NE-006",
        "sensor_id": "SEN-NE-006",
        "name": "Cherrapunji AWS Catchment Pluviometer",
        "sensor_type": "RAINFALL",
        "location": "Sohra Ridge Automated Station",
        "river": "Wah Umngot Catchment",
        "latitude": 25.2700,
        "longitude": 91.7300,
        "value": 248.0,
        "unit": "mm",
        "warning_threshold": 150.0,
        "danger_threshold": 200.0,
        "status": "ONLINE",
        "confidence": 0.99
    }
]

MOCK_ALERTS_DATA = [
    {
        "id": "ALT-NE-8801",
        "severity": "CRITICAL",
        "title": "RED FLASH FLOOD & MUD INUNDATION WARNING: SONAPUR NH6",
        "description": "Copernicus Sentinel-1 SAR and IoT telemetry indicate extreme river stage surge (9.4m) along Sonapur NH6. Inundation depth exceeds 2.6m across riparian lowlands. Evacuate immediately.",
        "location": "Sonapur NH6 Logistics Corridor & Barak Basin",
        "risk_probability": 0.92,
        "confidence": 0.94,
        "recommended_action": "Execute immediate mandatory evacuation via Mawphlang / NH40 Shillong High Ridge bypass to JN Stadium Polo Grounds Hub. Avoid Sonapur Tunnel.",
        "status": "ACTIVE",
        "created_at": datetime.utcnow() - timedelta(minutes=25)
    },
    {
        "id": "ALT-NE-8802",
        "severity": "HIGH",
        "title": "EMBANKMENT OVERFLOW ADVISORY: IMPHAL VALLEY (LAMPHELPAT)",
        "description": "Imphal River backflow entering residential lowlands in Ward 4. Water depth 1.2m and rising at 14cm/hr. Dispatching NDRF 1st Bn watercraft.",
        "location": "Lamphelpat & Nambul Riparian Sector, Imphal",
        "risk_probability": 0.84,
        "confidence": 0.89,
        "recommended_action": "Move to higher ground and municipal shelters. Avoid low-lying underpasses and bridge approaches.",
        "status": "ACTIVE",
        "created_at": datetime.utcnow() - timedelta(minutes=45)
    },
    {
        "id": "ALT-NE-8803",
        "severity": "MODERATE",
        "title": "BRAHMAPUTRA HIGH STAGE ADVISORY: PANDU GHAT GUWAHATI",
        "description": "Water level reaching 49.8m (Warning Mark 49.0m). Ferries suspended on North Guwahati crossings.",
        "location": "Pandu Ghat Riparian Colony, Guwahati",
        "risk_probability": 0.68,
        "confidence": 0.92,
        "recommended_action": "All non-essential maritime transit halted. Maintain flood-wall monitoring.",
        "status": "ACKNOWLEDGED",
        "created_at": datetime.utcnow() - timedelta(hours=1, minutes=10)
    }
]

MOCK_INFRASTRUCTURE_DATA = [
    {
        "id": "INF-NE-01",
        "name": "NEIGRIHMS Tertiary Super-Speciality Hospital",
        "type": "HOSPITAL",
        "location": "Mawdiangdiang, Shillong",
        "latitude": 25.5925,
        "longitude": 91.9380,
        "risk_status": "SAFE",
        "capacity": 750,
        "available_capacity": 480,
        "contact_phone": "+91 364 2538011"
    },
    {
        "id": "INF-NE-02",
        "name": "JN Stadium Polo Grounds Regional Relief Hub",
        "type": "SHELTER",
        "location": "Polo Ground Sector 2, Shillong",
        "latitude": 25.5840,
        "longitude": 91.8960,
        "risk_status": "SAFE",
        "capacity": 3500,
        "available_capacity": 2750,
        "contact_phone": "+91 364 2224010"
    },
    {
        "id": "INF-NE-03",
        "name": "RIMS Regional Institute of Medical Sciences",
        "type": "HOSPITAL",
        "location": "Lamphelpat, Imphal",
        "latitude": 24.8190,
        "longitude": 93.9240,
        "risk_status": "ELEVATED_RISK",
        "capacity": 1050,
        "available_capacity": 320,
        "contact_phone": "+91 385 2414629"
    },
    {
        "id": "INF-NE-04",
        "name": "Gauhati Medical College Hospital (GMCH)",
        "type": "HOSPITAL",
        "location": "Bhangagarh, Guwahati",
        "latitude": 26.1550,
        "longitude": 91.7710,
        "risk_status": "SAFE",
        "capacity": 1800,
        "available_capacity": 620,
        "contact_phone": "+91 361 2529457"
    },
    {
        "id": "INF-NE-05",
        "name": "Sonapur NH6 Logistics Culvert & Tunnel",
        "type": "ROAD",
        "location": "East Jaintia Hills NH6 Section",
        "latitude": 25.1180,
        "longitude": 92.3520,
        "risk_status": "BLOCKED",
        "capacity": 0,
        "available_capacity": 0,
        "contact_phone": "NER-EOC Hotline 1070"
    }
]

MOCK_CITIZEN_REPORTS_DATA = [
    {
        "id": "CIT-NE-901",
        "location": "Sonapur NH6 Market Sector (Near Bridge)",
        "latitude": 25.1210,
        "longitude": 92.3620,
        "incident_type": "FLOOD",
        "description": "Flash mudflow entering shops and houses. 6 family members stranded on roof.",
        "severity": "CRITICAL",
        "depth_ft": 4.5,
        "people_stranded": 6,
        "verification_status": "VERIFIED",
        "ai_confidence": 0.94,
        "status": "RESCUE_DISPATCHED",
        "reporter_name": "Tsering Doma",
        "reporter_phone": "+91 98620 44120",
        "created_at": datetime.utcnow() - timedelta(minutes=14)
    },
    {
        "id": "CIT-NE-902",
        "location": "Lamphelpat Lowland Ward 4, Imphal",
        "latitude": 24.8150,
        "longitude": 93.9320,
        "incident_type": "FLOOD",
        "description": "Imphal River backflow entering residential colony. Need evacuation boat for 4 elders.",
        "severity": "HIGH",
        "depth_ft": 3.5,
        "people_stranded": 4,
        "verification_status": "VERIFIED",
        "ai_confidence": 0.89,
        "status": "ACTIVE",
        "reporter_name": "Laishram Tomba",
        "reporter_phone": "+91 94360 89102",
        "created_at": datetime.utcnow() - timedelta(minutes=28)
    },
    {
        "id": "CIT-NE-903",
        "location": "Pandu Ghat Riparian Colony, Guwahati",
        "latitude": 26.1580,
        "longitude": 91.6980,
        "incident_type": "FLOOD",
        "description": "Water approaching embankment. Cattle sheds need urgent relocation.",
        "severity": "MEDIUM",
        "depth_ft": 2.5,
        "people_stranded": 2,
        "verification_status": "VERIFIED",
        "ai_confidence": 0.86,
        "status": "ACTIVE",
        "reporter_name": "Biren Saikia",
        "reporter_phone": "+91 97060 11094",
        "created_at": datetime.utcnow() - timedelta(minutes=45)
    }
]

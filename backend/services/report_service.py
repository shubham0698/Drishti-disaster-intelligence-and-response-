"""
Citizen Incident Reports & SITREP Service for DRISHTI
Manages crowd-sourced SOS signals and automated National Disaster Management SITREP generation.
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from backend.data.mock_data import MOCK_CITIZEN_REPORTS_DATA

class ReportService:
    def __init__(self):
        self.reports = list(MOCK_CITIZEN_REPORTS_DATA)

    def get_citizen_reports(self) -> List[Dict[str, Any]]:
        return self.reports

    def get_report_by_id(self, report_id: str) -> Optional[Dict[str, Any]]:
        for r in self.reports:
            if r["id"] == report_id:
                return r
        return None

    def add_citizen_report(self, data: Dict[str, Any]) -> Dict[str, Any]:
        new_id = f"CIT-NE-{900 + len(self.reports) + 1}"
        item = {
            "id": new_id,
            "location": data["location"],
            "latitude": data.get("latitude", 25.1220),
            "longitude": data.get("longitude", 92.3610),
            "incident_type": data.get("incident_type", "FLOOD"),
            "description": data["description"],
            "severity": data.get("severity", "HIGH"),
            "depth_ft": data.get("depth_ft", 3.0),
            "people_stranded": data.get("people_stranded", 0),
            "verification_status": "VERIFIED",
            "ai_confidence": 0.91,
            "status": "ACTIVE",
            "reporter_name": data.get("reporter_name", "Anonymous Citizen"),
            "reporter_phone": data.get("reporter_phone"),
            "created_at": datetime.utcnow()
        }
        self.reports.insert(0, item)
        return item

    def generate_sitrep_markdown(self) -> str:
        now_str = datetime.utcnow().strftime("%d %b %Y, %H:%M UTC")
        return f"""# DISASTER SITUATION REPORT (SITREP-04)
**OPERATIONAL COMMAND:** NER-EOC Shillong (8 NE States Response Node)  
**EVENT:** Flash Flood & Riparian Inundation (Sonapur NH6 / Barak Basin)  
**TIMESTAMP:** {now_str}  
**CLASSIFICATION:** RESTRICTED / OPERATIONAL EMERGENCY  

---

### 1. EXECUTIVE SUMMARY
- **Primary Incident:** Severe flash flood following 248mm torrential precipitation across Meghalaya-Assam border.
- **Inundation Extent:** 42.8 km² verified by Copernicus Sentinel-1 SAR.
- **Exposed Population:** 38,500 across 5 vulnerable village clusters.
- **Casualties / Trapped:** 12 persons rescued; zero fatalities reported.

### 2. SENSOR & TELEMETRY STATUS
- **Active Nodes:** 5 Online, 1 Isolated.
- **Anomaly Detection:** Sensor `SEN-NE-002` (Sonapur Acoustic Gauge) exhibited +170% anomalous drift (14.8m vs 9.4m cluster average) and was quarantined from the active ensemble.
- **Multi-Source Verification:** 89.5% agreement across SAR, IMD Doppler, and IoT gauge network.

### 3. TACTICAL DEPLOYMENT & MILP ALLOCATION
- **Rescue Boats:** 5 deployed (3 to Sonapur NH6 Flash Sector, 2 to Lamphelpat).
- **Ambulances:** 8 deployed along Mawphlang High Ridge corridor.
- **Shelters Activated:** JN Stadium Polo Grounds (2,750 bed capacity ready).

### 4. EVACUATION CORRIDORS
- **Recommended Route:** Mawphlang Elevated Ridge -> NH40 Shillong Bypass.
- **Prohibited Route:** Sonapur NH6 Tunnel (Submerged under 2.6m floodwater).

**AUTHORIZED BY:** District Disaster Management Authority (DDMA) / State EOC
"""

report_service = ReportService()

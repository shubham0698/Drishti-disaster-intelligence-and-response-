"""
DRISHTI Citizen Incident Reporting & Situation Report (SITREP) Service
"""
from typing import Dict, Any, List
from datetime import datetime

class ReportService:
    def __init__(self):
        self.citizen_reports: List[Dict[str, Any]] = [
            {
                "report_id": "CIT-8821",
                "timestamp": "2026-10-24T14:15:00Z",
                "reporter_name": "Ramesh Deshmukh",
                "phone": "+91 98230 XXXXX",
                "location_name": "Paud Village Ward 3",
                "lat": 18.5340,
                "lon": 73.6150,
                "category": "Waterlogging (Waist Deep)",
                "water_depth_ft": 4.5,
                "people_stranded": 6,
                "urgency": "HIGH",
                "verified": True,
                "status": "RESCUE_TEAM_DISPATCHED",
                "notes": "Elderly citizens stranded on first floor near ZP School."
            },
            {
                "report_id": "CIT-8822",
                "timestamp": "2026-10-24T14:28:00Z",
                "reporter_name": "Anita Kulkarni",
                "phone": "+91 94223 XXXXX",
                "location_name": "Pirangut Industrial Culvert",
                "lat": 18.5100,
                "lon": 73.6800,
                "category": "Culvert Overflow & Road Block",
                "water_depth_ft": 3.0,
                "people_stranded": 0,
                "urgency": "MEDIUM",
                "verified": True,
                "status": "POLICE_TRAFFIC_DIVERTED",
                "notes": "NH-48 link culvert completely submerged, small cars turning back."
            }
        ]

    def get_citizen_reports(self) -> List[Dict[str, Any]]:
        return self.citizen_reports

    def add_citizen_report(self, report_data: Dict[str, Any]) -> Dict[str, Any]:
        report_id = f"CIT-{len(self.citizen_reports) + 8821}"
        new_report = {
            "report_id": report_id,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "reporter_name": report_data.get("reporter_name", "Anonymous Citizen"),
            "phone": report_data.get("phone", "N/A"),
            "location_name": report_data.get("location_name", "Pune District"),
            "lat": float(report_data.get("lat", 18.5204)),
            "lon": float(report_data.get("lon", 73.8567)),
            "category": report_data.get("category", "Waterlogging"),
            "water_depth_ft": float(report_data.get("water_depth_ft", 2.0)),
            "people_stranded": int(report_data.get("people_stranded", 0)),
            "urgency": report_data.get("urgency", "MEDIUM"),
            "verified": True,
            "status": "LOGGED_INTO_DEOC",
            "notes": report_data.get("notes", "")
        }
        self.citizen_reports.insert(0, new_report)
        return new_report

    def generate_sitrep_markdown(self) -> str:
        return f"""# DISASTER INCIDENT SITUATION REPORT (SITREP)
**Issued by:** District Emergency Operations Center (DEOC), Pune
**Date/Time:** 24 October 2026, 15:00 IST
**Disaster Code:** FL-2026-MH-PUN-001 (Monsoon Inundation & Dam Surge)

---
### 1. EXECUTIVE SUMMARY
- **Total Exposed Population:** 23,400 citizens across 14 rural settlements
- **Sentinel-1 SAR Inundation Area:** 38.4 km² (+21.7 km² expansion above baseline)
- **Active Alerts:** 3 CAP Red Alerts active in Mulshi, Haveli, and Maval corridors
- **Sensor Trust Health:** Sensor #002 isolated due to spatial deviation (+165% spike)

### 2. TACTICAL ASSET DEPLOYMENT
- **NDRF / SDRF Personnel:** 20 teams mobilized (5 assigned to Mulshi, 4 to Haveli, 3 to Maval)
- **Watercraft:** 4 Motorized rescue boats active in riparian zones
- **Ambulances & ALS Units:** 8 ambulances routed via high-ground bypasses
- **Emergency Relief Camps:** 10 active shelters with capacity of 18,500 beds

### 3. EVACUATION & LOGISTICS STATUS
- **Safe Evacuation Corridor:** North Maval elevated ridge to Balewadi Sports Complex (35 mins)
- **Impassable Corridors:** Paud Road - Chandani Chowk corridor (89% submerged)
"""

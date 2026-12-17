"""
DRISHTI Geospatial Data Definitions: Pune District, Maharashtra
Contains GeoJSON geometries, infrastructure coordinates, IoT sensor placements,
river networks, and road corridors.
"""

PUNE_CENTER = {"lat": 18.5204, "lon": 73.8567, "zoom": 11}

# District Boundary Coordinates (Simplified polygon for Pune administrative perimeter)
PUNE_DISTRICT_BOUNDARY = {
    "type": "Feature",
    "properties": {"name": "Pune District", "state": "Maharashtra", "area_sqkm": 15643},
    "geometry": {
        "type": "Polygon",
        "coordinates": [[
            [73.30, 18.90], [73.60, 19.15], [74.20, 19.10], [74.70, 18.80],
            [74.90, 18.40], [74.60, 17.90], [73.90, 17.95], [73.40, 18.20],
            [73.20, 18.60], [73.30, 18.90]
        ]]
    }
}

# Rivers Network
RIVERS_GEOJSON = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": {"name": "Mula-Mutha River", "length_km": 42.5, "warning_level_m": 8.5},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.720, 18.530], [73.765, 18.535], [73.820, 18.525],
                    [73.870, 18.530], [73.930, 18.545], [74.010, 18.560]
                ]
            }
        },
        {
            "type": "Feature",
            "properties": {"name": "Pavana River", "length_km": 36.0, "warning_level_m": 7.8},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.650, 18.650], [73.720, 18.630], [73.790, 18.610],
                    [73.820, 18.550], [73.870, 18.530]
                ]
            }
        },
        {
            "type": "Feature",
            "properties": {"name": "Indrayani River", "length_km": 54.0, "warning_level_m": 8.0},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.550, 18.750], [73.680, 18.720], [73.820, 18.700],
                    [73.950, 18.680], [74.100, 18.650]
                ]
            }
        }
    ]
}

# Road Corridors
ROADS_GEOJSON = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": {"name": "NH-48 (Mumbai-Pune Corridor)", "status": "PARTIALLY_FLOODED", "risk": "HIGH", "blockage_prob": 72.0},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.600, 18.750], [73.700, 18.650], [73.760, 18.580],
                    [73.800, 18.520], [73.850, 18.450], [73.920, 18.350]
                ]
            }
        },
        {
            "type": "Feature",
            "properties": {"name": "Paud Road - Mulshi Highway", "status": "CRITICAL_INUNDATION", "risk": "CRITICAL", "blockage_prob": 89.0},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.820, 18.510], [73.750, 18.500], [73.680, 18.515],
                    [73.580, 18.530], [73.500, 18.540]
                ]
            }
        },
        {
            "type": "Feature",
            "properties": {"name": "Pune-Ahmednagar Highway (SH-27)", "status": "OPERATIONAL", "risk": "LOW", "blockage_prob": 12.0},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.880, 18.550], [73.950, 18.600], [74.050, 18.680], [74.150, 18.750]
                ]
            }
        },
        {
            "type": "Feature",
            "properties": {"name": "Sinhagad Road Corridor", "status": "MODERATE_WATERLOGGING", "risk": "MODERATE", "blockage_prob": 45.0},
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.840, 18.500], [73.810, 18.460], [73.780, 18.420], [73.750, 18.380]
                ]
            }
        }
    ]
}

# Flood Inundation Polygons (Detected via SAR + Hydrological DEM)
FLOOD_POLYGONS = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": {
                "zone_id": "ZONE_A",
                "name": "Flood Zone A - Mulshi Riparian Belt",
                "risk": "CRITICAL",
                "flood_prob": 87,
                "affected_pop": 8420,
                "hospitals": 2,
                "schools": 4,
                "roads": 4,
                "confidence": 91,
                "depth_m": 2.4
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [73.52, 18.50], [73.58, 18.52], [73.65, 18.55],
                    [73.68, 18.51], [73.62, 18.47], [73.54, 18.46],
                    [73.52, 18.50]
                ]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "zone_id": "ZONE_B",
                "name": "Flood Zone B - Haveli / Khadakwasla Basin",
                "risk": "HIGH",
                "flood_prob": 74,
                "affected_pop": 4200,
                "hospitals": 1,
                "schools": 3,
                "roads": 2,
                "confidence": 88,
                "depth_m": 1.6
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [73.74, 18.43], [73.80, 18.46], [73.83, 18.44],
                    [73.81, 18.40], [73.76, 18.39], [73.74, 18.43]
                ]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "zone_id": "ZONE_C",
                "name": "Flood Zone C - Maval Lowland Corridor",
                "risk": "HIGH",
                "flood_prob": 68,
                "affected_pop": 3100,
                "hospitals": 0,
                "schools": 5,
                "roads": 1,
                "confidence": 85,
                "depth_m": 1.2
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [73.62, 18.70], [73.70, 18.73], [73.73, 18.69],
                    [73.68, 18.65], [73.63, 18.66], [73.62, 18.70]
                ]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "zone_id": "ZONE_D",
                "name": "Flood Zone D - Daund Agricultural Buffer",
                "risk": "MODERATE",
                "flood_prob": 52,
                "affected_pop": 7680,
                "hospitals": 0,
                "schools": 2,
                "roads": 0,
                "confidence": 82,
                "depth_m": 0.8
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [74.45, 18.42], [74.55, 18.48], [74.62, 18.45],
                    [74.58, 18.38], [74.48, 18.36], [74.45, 18.42]
                ]]
            }
        }
    ]
}

# Critical Infrastructure Locations
INFRASTRUCTURE_DATA = [
    # Hospitals
    {"id": "HOSP-01", "name": "Sassoon General Hospital", "category": "HOSPITAL", "lat": 18.5262, "lon": 73.8742, "capacity": 1200, "status": "OPERATIONAL", "risk": "SAFE"},
    {"id": "HOSP-02", "name": "Deenanath Mangeshkar Hospital", "category": "HOSPITAL", "lat": 18.5020, "lon": 73.8340, "capacity": 850, "status": "OPERATIONAL", "risk": "MODERATE"},
    {"id": "HOSP-03", "name": "Mulshi Rural Emergency Clinic", "category": "HOSPITAL", "lat": 18.5120, "lon": 73.5540, "capacity": 120, "status": "AT_RISK", "risk": "CRITICAL"},
    {"id": "HOSP-04", "name": "Sahyadri Hospital Kothrud", "category": "HOSPITAL", "lat": 18.5074, "lon": 73.8066, "capacity": 300, "status": "OPERATIONAL", "risk": "SAFE"},

    # Shelters
    {"id": "SHEL-01", "name": "Shivajinagar Relief Complex", "category": "SHELTER", "lat": 18.5314, "lon": 73.8446, "capacity": 3500, "occupancy": 820, "risk": "SAFE"},
    {"id": "SHEL-02", "name": "Balewadi Sports Complex Center", "category": "SHELTER", "lat": 18.5772, "lon": 73.7665, "capacity": 5000, "occupancy": 1450, "risk": "SAFE"},
    {"id": "SHEL-03", "name": "Mulshi Tehsil Emergency Camp", "category": "SHELTER", "lat": 18.5420, "lon": 73.6120, "capacity": 1200, "occupancy": 980, "risk": "MODERATE"},
    {"id": "SHEL-04", "name": "Haveli Community Relief Hall", "category": "SHELTER", "lat": 18.4720, "lon": 73.8920, "capacity": 2000, "occupancy": 410, "risk": "SAFE"},
    {"id": "SHEL-05", "name": "Khed Government High Ground Shelter", "category": "SHELTER", "lat": 18.8400, "lon": 73.9100, "capacity": 1800, "occupancy": 320, "risk": "SAFE"},

    # Schools (designated auxiliary shelters)
    {"id": "SCH-01", "name": "Mulshi Zilla Parishad School", "category": "SCHOOL", "lat": 18.5180, "lon": 73.5780, "capacity": 450, "status": "SUBMERGED_GROUND", "risk": "CRITICAL"},
    {"id": "SCH-02", "name": "Paud Valley Secondary School", "category": "SCHOOL", "lat": 18.5310, "lon": 73.6080, "capacity": 600, "status": "AT_RISK", "risk": "HIGH"},
    {"id": "SCH-03", "name": "Haveli Central Model School", "category": "SCHOOL", "lat": 18.4550, "lon": 73.8450, "capacity": 800, "status": "AVAILABLE", "risk": "SAFE"}
]

# IoT Hydrological Sensors (Demonstrating spatial cross-validation and anomaly detection)
SENSORS_DATA = [
    {
        "id": 1,
        "sensor_code": "SN-001",
        "name": "Khadakwasla Dam Spillway Sensor",
        "lat": 18.4412,
        "lon": 73.7620,
        "river": "Mutha River",
        "water_level_m": 4.8,
        "danger_m": 9.0,
        "status": "NORMAL",
        "reliability": 98.4,
        "nearby_readings": [4.6, 4.9, 4.7]
    },
    {
        "id": 2,
        "sensor_code": "SN-002",
        "name": "Mulshi Bridge Point Telemetry",
        "lat": 18.5140,
        "lon": 73.5380,
        "river": "Mula Tributary",
        "water_level_m": 12.7, # ANOMALOUS: 12.7m while neighbors are ~4.8m
        "danger_m": 9.5,
        "status": "POTENTIALLY COMPROMISED",
        "reliability": 32.0,
        "anomaly_reason": "Value 12.7m is +165% above spatial neighbor mean (4.77m); radar cross-section shows no equivalent backscatter surge.",
        "nearby_readings": [4.8, 4.6, 4.9]
    },
    {
        "id": 3,
        "sensor_code": "SN-003",
        "name": "Mula-Mutha Sangam Gauge",
        "lat": 18.5280,
        "lon": 73.8710,
        "river": "Mula-Mutha Confluence",
        "water_level_m": 4.6,
        "danger_m": 8.5,
        "status": "NORMAL",
        "reliability": 97.2,
        "nearby_readings": [4.8, 4.9, 5.1]
    },
    {
        "id": 4,
        "sensor_code": "SN-004",
        "name": "Mutha River Deccan Gauge",
        "lat": 18.5170,
        "lon": 73.8420,
        "river": "Mutha River",
        "water_level_m": 4.9,
        "danger_m": 8.5,
        "status": "NORMAL",
        "reliability": 95.8,
        "nearby_readings": [4.8, 4.6, 5.1]
    },
    {
        "id": 5,
        "sensor_code": "SN-005",
        "name": "Pavana River Chinchwad Node",
        "lat": 18.6250,
        "lon": 73.7910,
        "river": "Pavana River",
        "water_level_m": 5.1,
        "danger_m": 8.0,
        "status": "NORMAL",
        "reliability": 96.5,
        "nearby_readings": [4.9, 5.3, 5.0]
    },
    {
        "id": 17,
        "sensor_code": "SN-017",
        "name": "Paud Basin Discharge Sensor #17",
        "lat": 18.5340,
        "lon": 73.6150,
        "river": "Mula River",
        "water_level_m": 8.9, # Warning level
        "danger_m": 9.0,
        "status": "WARNING",
        "reliability": 94.0,
        "anomaly_reason": "Rapid spike in discharge rate (64% -> 87% risk correlation with upstream catchment)",
        "nearby_readings": [8.4, 8.6, 8.8]
    }
]

# Villages at risk
AFFECTED_VILLAGES = [
    {"name": "Mulshi Gaon", "population": 3200, "flood_prob": 89, "risk": "CRITICAL", "evacuation_status": "ORDERED"},
    {"name": "Paud", "population": 2850, "flood_prob": 85, "risk": "CRITICAL", "evacuation_status": "ORDERED"},
    {"name": "Pirangut Lows", "population": 2370, "flood_prob": 82, "risk": "CRITICAL", "evacuation_status": "IN_PROGRESS"},
    {"name": "Khadakwasla West", "population": 2100, "flood_prob": 76, "risk": "HIGH", "evacuation_status": "STANDBY"},
    {"name": "Kirloskarwadi", "population": 1540, "flood_prob": 74, "risk": "HIGH", "evacuation_status": "STANDBY"},
    {"name": "Donje", "population": 1220, "flood_prob": 70, "risk": "HIGH", "evacuation_status": "STANDBY"},
    {"name": "Khed Shivapur", "population": 1980, "flood_prob": 68, "risk": "HIGH", "evacuation_status": "ALERTED"},
    {"name": "Talegaon Riparian", "population": 1840, "flood_prob": 65, "risk": "HIGH", "evacuation_status": "ALERTED"},
    {"name": "Akurdi Ghat", "population": 1260, "flood_prob": 63, "risk": "HIGH", "evacuation_status": "ALERTED"},
    {"name": "Urse", "population": 1100, "flood_prob": 61, "risk": "MODERATE", "evacuation_status": "ADVISED"},
    {"name": "Daund Canal Zone", "population": 1650, "flood_prob": 54, "risk": "MODERATE", "evacuation_status": "ADVISED"},
    {"name": "Shirur East", "population": 1420, "flood_prob": 51, "risk": "MODERATE", "evacuation_status": "ADVISED"},
    {"name": "Manchar Riverside", "population": 1180, "flood_prob": 49, "risk": "MODERATE", "evacuation_status": "ADVISED"},
    {"name": "Ambegaon Khurd", "population": 690, "flood_prob": 48, "risk": "MODERATE", "evacuation_status": "ADVISED"}
]

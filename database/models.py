"""
DRISHTI Database Models
Schema definitions for Disaster Intelligence & Emergency Response System.
"""
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, JSON, ForeignKey, Text, Enum
)
from sqlalchemy.orm import relationship
from database.connection import Base

class DisasterEvent(Base):
    __tablename__ = "disaster_events"

    id = Column(Integer, primary_key=True, index=True)
    event_code = Column(String(50), unique=True, index=True, default="DIS-PUNE-2026-01")
    name = Column(String(100), nullable=False)
    disaster_type = Column(String(50), default="FLOOD")
    region = Column(String(100), default="Pune District, Maharashtra")
    severity = Column(String(20), default="CRITICAL") # CRITICAL, HIGH, MODERATE, LOW
    status = Column(String(20), default="ACTIVE")     # ACTIVE, CONTAINED, RESOLVED
    latitude = Column(Float, default=18.5204)
    longitude = Column(Float, default=73.8567)
    affected_population = Column(Integer, default=23400)
    affected_villages = Column(Integer, default=14)
    flood_extent_sqkm = Column(Float, default=38.4)
    system_confidence = Column(Float, default=89.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    flood_zones = relationship("FloodZone", back_populates="disaster_event")
    alerts = relationship("EmergencyAlert", back_populates="disaster_event")

class FloodZone(Base):
    __tablename__ = "flood_zones"

    id = Column(Integer, primary_key=True, index=True)
    disaster_event_id = Column(Integer, ForeignKey("disaster_events.id"), nullable=True)
    zone_code = Column(String(50), index=True) # e.g. "ZONE_A"
    name = Column(String(100), nullable=False)  # "Flood Zone A - Mulshi"
    risk_level = Column(String(20), default="CRITICAL")
    flood_probability = Column(Float, default=87.0)
    affected_population = Column(Integer, default=8420)
    hospitals_count = Column(Integer, default=2)
    schools_count = Column(Integer, default=4)
    roads_count = Column(Integer, default=4)
    confidence = Column(Float, default=91.0)
    polygon_geojson = Column(JSON, nullable=True) # Spatial geometry representation
    created_at = Column(DateTime, default=datetime.utcnow)

    disaster_event = relationship("DisasterEvent", back_populates="flood_zones")

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    location_name = Column(String(100), nullable=False)
    rainfall_mm = Column(Float, default=142.5)
    elevation_m = Column(Float, default=560.0)
    slope_deg = Column(Float, default=4.2)
    dist_river_m = Column(Float, default=120.0)
    drainage_index = Column(Float, default=0.28)
    soil_saturation = Column(Float, default=0.88)
    flood_probability = Column(Float, default=87.0)
    risk_classification = Column(String(20), default="CRITICAL") # LOW, MODERATE, HIGH, CRITICAL
    ml_model_version = Column(String(50), default="XGBoost-Ensemble-v2.4")
    created_at = Column(DateTime, default=datetime.utcnow)

class SatelliteObservation(Base):
    __tablename__ = "satellite_observations"

    id = Column(Integer, primary_key=True, index=True)
    satellite_name = Column(String(50), default="Sentinel-1 SAR")
    sensor_type = Column(String(50), default="C-band SAR (VV/VH)")
    observation_time = Column(DateTime, default=datetime.utcnow)
    flood_extent_sqkm = Column(Float, default=38.4)
    baseline_water_sqkm = Column(Float, default=16.7)
    water_change_sqkm = Column(Float, default=21.7)
    detection_confidence = Column(Float, default=92.0)
    raw_image_url = Column(String(255), nullable=True)
    flood_mask_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Sensor(Base):
    __tablename__ = "sensors"

    id = Column(Integer, primary_key=True, index=True)
    sensor_code = Column(String(50), unique=True, index=True)
    name = Column(String(100), nullable=False)
    sensor_type = Column(String(50), default="ULTRASONIC_WATER_LEVEL")
    river_name = Column(String(100), default="Mula-Mutha River")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    current_water_level_m = Column(Float, default=4.8)
    danger_threshold_m = Column(Float, default=9.0)
    status = Column(String(20), default="NORMAL") # NORMAL, WARNING, CRITICAL, COMPROMISED
    reliability_score = Column(Float, default=96.0)
    last_ping = Column(DateTime, default=datetime.utcnow)

class SensorAnomaly(Base):
    __tablename__ = "sensor_anomalies"

    id = Column(Integer, primary_key=True, index=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"))
    sensor_code = Column(String(50))
    reported_value = Column(Float, nullable=False)
    neighbor_avg_value = Column(Float, nullable=False)
    satellite_consistency = Column(String(20), default="LOW")
    anomaly_score = Column(Float, default=-0.78)
    data_confidence = Column(Float, default=32.0)
    status = Column(String(50), default="POTENTIALLY COMPROMISED")
    verification_notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    id = Column(Integer, primary_key=True, index=True)
    disaster_event_id = Column(Integer, ForeignKey("disaster_events.id"), nullable=True)
    alert_code = Column(String(50), index=True)
    severity = Column(String(20), default="CRITICAL") # CRITICAL, HIGH, MODERATE, INFO
    title = Column(String(150), nullable=False)
    location = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    confidence = Column(Float, default=91.0)
    risk_change = Column(String(50), default="64% -> 87%")
    status = Column(String(20), default="ACTIVE") # ACTIVE, INVESTIGATING, ACKNOWLEDGED, RESOLVED
    created_at = Column(DateTime, default=datetime.utcnow)

    disaster_event = relationship("DisasterEvent", back_populates="alerts")

class Infrastructure(Base):
    __tablename__ = "infrastructures"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50)) # HOSPITAL, SCHOOL, SHELTER, ROAD, BRIDGE, POLICE
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    capacity = Column(Integer, default=500)
    current_occupancy = Column(Integer, default=0)
    is_operational = Column(Boolean, default=True)
    flood_risk_level = Column(String(20), default="LOW")
    contact_phone = Column(String(20), nullable=True)

class EvacuationRoute(Base):
    __tablename__ = "evacuation_routes"

    id = Column(Integer, primary_key=True, index=True)
    route_code = Column(String(50), unique=True)
    origin_zone = Column(String(100), nullable=False)
    destination_shelter = Column(String(100), nullable=False)
    distance_km = Column(Float, default=14.2)
    estimated_time_min = Column(Float, default=26.0)
    route_risk_score = Column(Float, default=0.14) # 0 (safest) to 1.0 (blocked)
    path_geojson = Column(JSON, nullable=True)
    safety_classification = Column(String(20), default="SAFEST_RECOMMENDED")
    created_at = Column(DateTime, default=datetime.utcnow)

class EmergencyResource(Base):
    __tablename__ = "emergency_resources"

    id = Column(Integer, primary_key=True, index=True)
    resource_type = Column(String(50)) # RESCUE_TEAM, AMBULANCE, BOAT, MEDICAL_TEAM, SHELTER
    total_count = Column(Integer, default=0)
    deployed_count = Column(Integer, default=0)
    available_count = Column(Integer, default=0)
    unit_location = Column(String(100), default="Pune Central Depot")

class ResponsePlan(Base):
    __tablename__ = "response_plans"

    id = Column(Integer, primary_key=True, index=True)
    plan_code = Column(String(50), unique=True)
    zone_allocations = Column(JSON) # e.g. {"Zone A": {"boats": 2, "rescue_teams": 5}, ...}
    resource_utilization_pct = Column(Float, default=84.5)
    population_coverage_pct = Column(Float, default=94.2)
    estimated_response_time_min = Column(Float, default=18.5)
    created_at = Column(DateTime, default=datetime.utcnow)

class SimulationScenario(Base):
    __tablename__ = "simulation_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    scenario_name = Column(String(100), default="Heavy Monsoon Inundation")
    rainfall_increase_pct = Column(Float, default=50.0)
    river_level_m = Column(Float, default=9.2)
    road_blockage_pct = Column(Float, default=30.0)
    sensor_availability_pct = Column(Float, default=90.0)
    projected_flood_prob = Column(Float, default=87.0)
    projected_pop_risk = Column(Integer, default=23400)
    projected_roads_affected = Column(Integer, default=7)
    additional_shelters_req = Column(Integer, default=2)
    additional_boats_req = Column(Integer, default=3)
    created_at = Column(DateTime, default=datetime.utcnow)

class CitizenReport(Base):
    __tablename__ = "citizen_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_code = Column(String(50), unique=True, index=True)
    location = Column(String(150), nullable=False)
    incident_type = Column(String(50), default="Flood") # Flood, Road Blockage, Building Damage, Person Trapped, Medical Emergency, Other
    description = Column(Text, nullable=False)
    severity = Column(String(20), default="HIGH")
    latitude = Column(Float, default=18.5204)
    longitude = Column(Float, default=73.8567)
    photo_url = Column(String(255), nullable=True)
    ai_verification_confidence = Column(Float, default=88.5)
    location_verified = Column(Boolean, default=True)
    status = Column(String(30), default="VERIFIED_DISPATCHED") # PENDING, VERIFIED_DISPATCHED, UNDER_REVIEW, RESOLVED
    created_at = Column(DateTime, default=datetime.utcnow)

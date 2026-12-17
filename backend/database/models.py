"""
SQLAlchemy & GeoAlchemy2 Database Models for DRISHTI
Full PostgreSQL / PostGIS schema with SQLite geometry compatibility.
"""
from datetime import datetime
import json
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, Enum as SQLEnum, Index
)
from sqlalchemy.orm import relationship
from backend.database.connection import Base

class DisasterEvent(Base):
    __tablename__ = "disaster_events"

    id = Column(String(50), primary_key=True, index=True)
    type = Column(String(50), nullable=False, default="FLOOD") # FLOOD, LANDSLIDE, CYCLONE, etc.
    severity = Column(String(20), nullable=False, default="CRITICAL") # CRITICAL, HIGH, MODERATE, LOW
    location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(String(30), default="ACTIVE") # ACTIVE, MITIGATING, RESOLVED
    probability = Column(Float, default=0.85)
    confidence = Column(Float, default=0.90)
    affected_population = Column(Integer, default=0)
    affected_area_km2 = Column(Float, default=0.0)
    geometry_json = Column(Text, nullable=True) # GeoJSON representation
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    flood_zones = relationship("FloodZone", back_populates="disaster")
    risk_assessments = relationship("RiskAssessment", back_populates="disaster")
    alerts = relationship("EmergencyAlert", back_populates="disaster")

    __table_args__ = (
        Index("ix_disaster_location_type", "location", "type"),
    )

class FloodZone(Base):
    __tablename__ = "flood_zones"

    id = Column(String(50), primary_key=True, index=True)
    disaster_id = Column(String(50), ForeignKey("disaster_events.id"), nullable=True)
    zone_name = Column(String(100), nullable=False)
    inundation_depth_m = Column(Float, default=1.5)
    risk_level = Column(String(20), default="HIGH")
    area_km2 = Column(Float, default=12.5)
    geometry_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    disaster = relationship("DisasterEvent", back_populates="flood_zones")

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(String(50), primary_key=True, index=True)
    disaster_id = Column(String(50), ForeignKey("disaster_events.id"), nullable=True)
    zone_id = Column(String(50), nullable=True)
    risk_score = Column(Float, default=85.0) # 0 - 100
    risk_level = Column(String(20), default="CRITICAL") # LOW, MODERATE, HIGH, CRITICAL
    flood_probability = Column(Float, default=0.89)
    confidence = Column(Float, default=0.92)
    rainfall_mm = Column(Float, default=120.0)
    river_level_m = Column(Float, default=8.5)
    contributing_factors_json = Column(Text, default="{}")
    forecast_6h = Column(Float, default=0.91)
    forecast_12h = Column(Float, default=0.94)
    forecast_24h = Column(Float, default=0.88)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    disaster = relationship("DisasterEvent", back_populates="risk_assessments")

class SatelliteObservation(Base):
    __tablename__ = "satellite_observations"

    id = Column(String(50), primary_key=True, index=True)
    satellite = Column(String(50), default="Sentinel-1 SAR") # Sentinel-1, Sentinel-2
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    flood_area_km2 = Column(Float, default=38.4)
    change_area_km2 = Column(Float, default=21.7)
    confidence = Column(Float, default=0.94)
    geometry_json = Column(Text, nullable=True)
    processing_status = Column(String(30), default="PROCESSED") # PENDING, PROCESSING, PROCESSED, FAILED
    polarization = Column(String(20), default="VV+VH")
    orbit_direction = Column(String(20), default="DESCENDING")

class Sensor(Base):
    __tablename__ = "sensors"

    id = Column(String(50), primary_key=True, index=True)
    sensor_id = Column(String(50), unique=True, index=True)
    name = Column(String(100), nullable=False)
    sensor_type = Column(String(30), default="RIVER_LEVEL") # RIVER_LEVEL, RAINFALL, TEMPERATURE, WATER_LEVEL, SOIL_MOISTURE
    location = Column(String(150), nullable=False)
    river = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    value = Column(Float, default=0.0)
    unit = Column(String(20), default="m")
    warning_threshold = Column(Float, default=7.0)
    danger_threshold = Column(Float, default=9.0)
    status = Column(String(30), default="ONLINE") # ONLINE, ANOMALY_ISOLATED, OFFLINE, MAINTENANCE
    confidence = Column(Float, default=0.95)
    last_updated = Column(DateTime, default=datetime.utcnow, index=True)

    anomalies = relationship("SensorAnomaly", back_populates="sensor")

class SensorAnomaly(Base):
    __tablename__ = "sensor_anomalies"

    id = Column(String(50), primary_key=True, index=True)
    sensor_id = Column(String(50), ForeignKey("sensors.id"), nullable=False)
    observed_value = Column(Float, nullable=False)
    expected_range_min = Column(Float, nullable=False)
    expected_range_max = Column(Float, nullable=False)
    anomaly_score = Column(Float, default=0.88)
    confidence = Column(Float, default=0.93)
    status = Column(String(50), default="POTENTIALLY COMPROMISED")
    nearby_comparison_json = Column(Text, default="[]")
    detected_at = Column(DateTime, default=datetime.utcnow, index=True)

    sensor = relationship("Sensor", back_populates="anomalies")

class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    id = Column(String(50), primary_key=True, index=True)
    disaster_id = Column(String(50), ForeignKey("disaster_events.id"), nullable=True)
    severity = Column(String(30), default="CRITICAL") # CRITICAL, HIGH, MODERATE, ADVISORY
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(200), nullable=False)
    risk_probability = Column(Float, default=0.88)
    confidence = Column(Float, default=0.92)
    recommended_action = Column(Text, nullable=False)
    status = Column(String(30), default="ACTIVE", index=True) # ACTIVE, ACKNOWLEDGED, RESOLVED
    target_channels_json = Column(Text, default='["CELL_BROADCAST","SMS","CAP_1.2"]')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    disaster = relationship("DisasterEvent", back_populates="alerts")

class AffectedArea(Base):
    __tablename__ = "affected_areas"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    district = Column(String(100), default="North East Hub")
    population = Column(Integer, default=15000)
    risk_level = Column(String(20), default="HIGH")
    geometry_json = Column(Text, nullable=True)
    inundated_pct = Column(Float, default=45.0)

class Infrastructure(Base):
    __tablename__ = "infrastructure"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    type = Column(String(50), default="HOSPITAL") # HOSPITAL, SCHOOL, SHELTER, ROAD, BRIDGE, EMERGENCY_CENTER
    location = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    risk_status = Column(String(30), default="SAFE") # SAFE, ELEVATED_RISK, INUNDATED, BLOCKED
    capacity = Column(Integer, default=500)
    available_capacity = Column(Integer, default=320)
    contact_phone = Column(String(30), nullable=True)
    geometry_json = Column(Text, nullable=True)

class EvacuationRoute(Base):
    __tablename__ = "evacuation_routes"

    id = Column(String(50), primary_key=True, index=True)
    route_name = Column(String(150), nullable=False)
    origin = Column(String(100), nullable=False)
    destination = Column(String(100), nullable=False)
    distance_km = Column(Float, default=18.4)
    estimated_time_minutes = Column(Float, default=32.0)
    risk_score = Column(Float, default=0.08) # 0 (safest) to 1 (blocked)
    route_status = Column(String(30), default="CLEAR_ELEVATED") # CLEAR_ELEVATED, CAUTION, SUBMERGED
    flood_clearance_m = Column(Float, default=45.0)
    geometry_json = Column(Text, nullable=True) # GeoJSON LineString
    created_at = Column(DateTime, default=datetime.utcnow)

class EmergencyResource(Base):
    __tablename__ = "emergency_resources"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    resource_type = Column(String(50), default="BOAT") # BOAT, AMBULANCE, RESCUE_TEAM, MEDICAL_TEAM, SHELTER
    depot_location = Column(String(150), nullable=False)
    quantity = Column(Integer, default=10)
    allocated = Column(Integer, default=0)
    available = Column(Integer, default=10)
    status = Column(String(30), default="READY") # READY, DEPLOYED, MAINTENANCE

class ResponsePlan(Base):
    __tablename__ = "response_plans"

    id = Column(String(50), primary_key=True, index=True)
    status = Column(String(30), default="OPTIMAL")
    solver = Column(String(100), default="OR-Tools MILP")
    population_coverage_pct = Column(Float, default=94.5)
    estimated_response_time_min = Column(Float, default=18.0)
    allocations_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=datetime.utcnow)

class SimulationScenario(Base):
    __tablename__ = "simulation_scenarios"

    id = Column(String(50), primary_key=True, index=True)
    scenario_name = Column(String(150), default="100-Year Monsoon Surge")
    rainfall_change = Column(Float, default=1.0)
    river_level_change = Column(Float, default=1.0)
    road_blockage = Column(Float, default=0.2)
    sensor_availability = Column(Float, default=1.0)
    resource_availability = Column(Float, default=0.8)
    simulated_inundation_km2 = Column(Float, default=60.1)
    simulated_exposed_pop = Column(Float, default=23400)
    results_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=datetime.utcnow)

class CitizenReport(Base):
    __tablename__ = "citizen_reports"

    id = Column(String(50), primary_key=True, index=True)
    location = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    incident_type = Column(String(50), default="FLOOD") # FLOOD, ROAD_BLOCKAGE, BUILDING_DAMAGE, PERSON_TRAPPED, MEDICAL_EMERGENCY, OTHER
    description = Column(Text, nullable=False)
    severity = Column(String(30), default="HIGH") # CRITICAL, HIGH, MEDIUM, LOW
    depth_ft = Column(Float, default=3.0)
    people_stranded = Column(Integer, default=0)
    photo_metadata_json = Column(Text, default="{}")
    verification_status = Column(String(30), default="VERIFIED") # VERIFIED, PENDING, REJECTED
    ai_confidence = Column(Float, default=0.91)
    status = Column(String(30), default="ACTIVE") # ACTIVE, RESCUE_DISPATCHED, RESOLVED
    reporter_name = Column(String(100), default="Anonymous Citizen")
    reporter_phone = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

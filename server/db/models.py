"""
DRISHTI Declarative SQLAlchemy 2.0 & GeoAlchemy2 Data Models
"""
import os
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, Boolean, Text, func, select
from geoalchemy2 import Geometry
from .spatial_engine import Base, engine, SessionLocal, POSTGIS_ENABLED

class DisasterEvent(Base):
    __tablename__ = "disaster_events"
    
    id = Column(String(64), primary_key=True, index=True)
    event_type = Column(String(64), nullable=False, index=True)
    severity = Column(String(32), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    location_name = Column(String(255), nullable=False)
    
    # PostGIS Point Geometry in WGS84 (EPSG:4326)
    geometry = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    
    affected_radius_km = Column(Float, nullable=False, default=5.0)
    inundation_depth_m = Column(Float, nullable=False, default=0.0)
    water_level_m = Column(Float, nullable=False, default=0.0)
    confidence_pct = Column(Float, nullable=False, default=90.0)
    status = Column(String(32), nullable=False, default="ACTIVE")
    
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)

class FloodInundationZone(Base):
    __tablename__ = "flood_inundation_zones"
    
    id = Column(String(64), primary_key=True, index=True)
    zone_code = Column(String(64), unique=True, nullable=False)
    basin_name = Column(String(128), nullable=False)
    hazard_level = Column(String(32), nullable=False)
    
    # PostGIS Polygon Boundary in EPSG:4326
    boundary = Column(Geometry(geometry_type='POLYGON', srid=4326), nullable=False)
    
    area_sqkm = Column(Float, nullable=False)
    water_depth_avg_m = Column(Float, nullable=False)
    estimated_population = Column(Integer, nullable=False, default=0)
    dem_elevation_min_m = Column(Float, nullable=False)
    dem_elevation_max_m = Column(Float, nullable=False)
    sar_pass_id = Column(String(64), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

class CriticalInfrastructure(Base):
    __tablename__ = "critical_infrastructure"
    
    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)
    geometry = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    elevation_m = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False, default=0)
    current_occupancy = Column(Integer, nullable=False, default=0)
    operational_status = Column(String(32), nullable=False, default="OPERATIONAL")
    inundation_risk_score = Column(Float, nullable=False, default=0.0)

# Spatial Query Helper Functions
def find_disasters_within_radius(session, center_lng: float, center_lat: float, radius_km: float):
    """
    Executes PostGIS ST_DWithin query using SQLAlchemy geography cast
    """
    center_point = func.ST_SetSRID(func.ST_MakePoint(center_lng, center_lat), 4326)
    radius_meters = radius_km * 1000.0
    
    stmt = (
        select(DisasterEvent)
        .where(
            func.ST_DWithin(
                func.Geography(DisasterEvent.geometry),
                func.Geography(center_point),
                radius_meters
            )
        )
        .order_by(DisasterEvent.inundation_depth_m.desc())
    )
    return session.scalars(stmt).all()

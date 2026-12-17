"""
Database package for DRISHTI
"""
from database.connection import Base, engine, SessionLocal, get_db
from database.models import (
    DisasterEvent, FloodZone, RiskAssessment, SatelliteObservation,
    Sensor, SensorAnomaly, EmergencyAlert, Infrastructure,
    EvacuationRoute, EmergencyResource, ResponsePlan,
    SimulationScenario, CitizenReport
)

# Initialize database schema
Base.metadata.create_all(bind=engine)

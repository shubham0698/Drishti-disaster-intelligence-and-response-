"""
Database CRUD Operations for DRISHTI Backend
High-performance database querying and record updates.
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from backend.database import models

# Disasters
def get_disasters(db: Session, skip: int = 0, limit: int = 100) -> List[models.DisasterEvent]:
    return db.query(models.DisasterEvent).offset(skip).limit(limit).all()

def get_disaster_by_id(db: Session, disaster_id: str) -> Optional[models.DisasterEvent]:
    return db.query(models.DisasterEvent).filter(models.DisasterEvent.id == disaster_id).first()

def create_disaster(db: Session, disaster_data: Dict[str, Any]) -> models.DisasterEvent:
    obj = models.DisasterEvent(**disaster_data)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

# Sensors
def get_sensors(db: Session) -> List[models.Sensor]:
    return db.query(models.Sensor).all()

def get_sensor_by_id(db: Session, sensor_id: str) -> Optional[models.Sensor]:
    return db.query(models.Sensor).filter(
        (models.Sensor.id == sensor_id) | (models.Sensor.sensor_id == sensor_id)
    ).first()

def create_sensor(db: Session, sensor_data: Dict[str, Any]) -> models.Sensor:
    obj = models.Sensor(**sensor_data)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

# Alerts
def get_alerts(db: Session, status: Optional[str] = None) -> List[models.EmergencyAlert]:
    query = db.query(models.EmergencyAlert)
    if status:
        query = query.filter(models.EmergencyAlert.status == status)
    return query.order_by(models.EmergencyAlert.created_at.desc()).all()

def get_alert_by_id(db: Session, alert_id: str) -> Optional[models.EmergencyAlert]:
    return db.query(models.EmergencyAlert).filter(models.EmergencyAlert.id == alert_id).first()

def acknowledge_alert(db: Session, alert_id: str) -> Optional[models.EmergencyAlert]:
    alert = get_alert_by_id(db, alert_id)
    if alert:
        alert.status = "ACKNOWLEDGED"
        db.commit()
        db.refresh(alert)
    return alert

# Infrastructure
def get_infrastructures(
    db: Session,
    type_filter: Optional[str] = None,
    risk_filter: Optional[str] = None
) -> List[models.Infrastructure]:
    query = db.query(models.Infrastructure)
    if type_filter:
        query = query.filter(models.Infrastructure.type == type_filter.upper())
    if risk_filter:
        query = query.filter(models.Infrastructure.risk_status == risk_filter.upper())
    return query.all()

# Citizen Reports
def get_citizen_reports(db: Session) -> List[models.CitizenReport]:
    return db.query(models.CitizenReport).order_by(models.CitizenReport.created_at.desc()).all()

def create_citizen_report(db: Session, report_data: Dict[str, Any]) -> models.CitizenReport:
    obj = models.CitizenReport(**report_data)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

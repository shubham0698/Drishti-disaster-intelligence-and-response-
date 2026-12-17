"""
IoT Sensor Telemetry & Anomaly Isolation API Router for DRISHTI
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List
from backend.services.sensor_service import sensor_service
from backend.schemas.sensor import SensorResponse, SensorAnomalyReport, MultiSourceVerificationResponse
from backend.dependencies import verify_api_key_optional

router = APIRouter(prefix="/sensors", tags=["Sensors"])

@router.get("", response_model=Dict[str, Any])
def get_all_sensors(authenticated: bool = Depends(verify_api_key_optional)):
    """Retrieve all operational river and hydrological sensors."""
    sensors = sensor_service.get_all_sensors()
    return {
        "items": sensors,
        "total": len(sensors)
    }

@router.get("/{sensor_id}")
def get_sensor_by_id(sensor_id: str):
    """Retrieve telemetry for a specific sensor node."""
    sensor = sensor_service.get_sensor_by_id(sensor_id)
    if not sensor:
        raise HTTPException(status_code=404, detail=f"Sensor {sensor_id} not found")
    return sensor

@router.post("/analyze")
def analyze_sensor_reading(payload: Dict[str, Any]):
    """Run anomaly detection and spatial peer neighborhood validation on sensor node."""
    sensor_id = payload.get("sensor_id", "SEN-NE-002")
    return sensor_service.analyze_sensor(sensor_id)

@router.post("/{sensor_code}/isolate")
def isolate_sensor_node(sensor_code: str):
    """Quarantine an anomalous sensor node from active decision models."""
    return sensor_service.isolate_sensor(sensor_code)

@router.get("/verify/multi-source", response_model=MultiSourceVerificationResponse)
def verify_multi_source_data():
    """Cross-validate telemetry across Satellite, Radar, IoT, and Historical baselines."""
    return sensor_service.verify_multi_source_data()

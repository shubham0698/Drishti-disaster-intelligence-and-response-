"""
DRISHTI FastAPI High-Performance Geospatial Backend
Provides REST endpoints and WebSocket channels for GIS, Alerts, Satellite AI, and Tactical Optimization.
"""
from fastapi import FastAPI, HTTPException, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List
import asyncio
import json

from services.disaster_service import disaster_service
from services.satellite_service import SatelliteService
from services.weather_service import WeatherService
from services.sensor_service import SensorService
from services.alert_service import AlertService
from services.report_service import ReportService
from simulation.demo_mode import DemoSequenceController

app = FastAPI(
    title="DRISHTI - Disaster Intelligence & Response API",
    description="SIH 2026 Emergency Decision Support System Backend",
    version="2.4.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

satellite_svc = SatelliteService()
weather_svc = WeatherService()
sensor_svc = SensorService()
alert_svc = AlertService()
report_svc = ReportService()
demo_controller = DemoSequenceController()

@app.get("/api/health")
def health_check():
    return {"status": "HEALTHY", "system": "DRISHTI DEOC Core", "version": "2.4.0"}

@app.get("/api/summary")
def get_summary():
    return disaster_service.get_command_center_summary()

@app.get("/api/gis/layers")
def get_gis_layers():
    return disaster_service.get_gis_layers()

@app.get("/api/satellite/sar-pass")
def get_sar_pass():
    return satellite_svc.get_latest_sar_pass()

@app.post("/api/satellite/run-pipeline")
def run_sar_pipeline():
    return disaster_service.run_satellite_analysis()

@app.get("/api/weather/current")
def get_weather():
    return weather_svc.get_current_weather()

@app.get("/api/sensors")
def get_sensors():
    return sensor_svc.get_sensor_diagnostics()

@app.post("/api/sensors/{sensor_code}/isolate")
def isolate_sensor(sensor_code: str):
    return sensor_svc.isolate_sensor(sensor_code)

@app.get("/api/alerts")
def get_alerts():
    return disaster_service.get_alerts()

@app.post("/api/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: str):
    return disaster_service.acknowledge_alert(alert_id)

@app.post("/api/alerts/broadcast")
def dispatch_broadcast(payload: Dict[str, Any]):
    return alert_svc.dispatch_broadcast(
        tier=payload.get("tier", "RED ALERT"),
        target_zone=payload.get("target_zone", "Zone A (Mulshi)"),
        custom_message=payload.get("message")
    )

@app.get("/api/optimization/resources")
def get_resource_plan():
    return disaster_service.optimize_response_plan()

@app.get("/api/optimization/evacuation")
def get_evacuation_routes(origin: str = "MULSHI_CORE"):
    return disaster_service.compute_evacuation()

@app.post("/api/simulation/run")
def run_simulation(payload: Dict[str, Any]):
    return disaster_service.run_simulation_scenario(
        rainfall_pct=payload.get("rainfall_increase_pct", 50.0),
        river_level=payload.get("river_level_m", 9.2),
        blockage_pct=payload.get("road_blockage_pct", 30.0),
        sensor_avail=payload.get("sensor_availability_pct", 90.0)
    )

@app.get("/api/reports/citizen")
def get_citizen_reports():
    return report_svc.get_citizen_reports()

@app.post("/api/reports/citizen")
def add_citizen_report(report: Dict[str, Any]):
    return report_svc.add_citizen_report(report)

@app.get("/api/reports/sitrep")
def get_sitrep():
    return {"markdown": report_svc.generate_sitrep_markdown()}

@app.get("/api/demo/steps")
def get_demo_steps():
    return demo_controller.steps

@app.get("/api/demo/step/{step_id}")
def get_demo_step(step_id: int):
    return demo_controller.get_step(step_id - 1)

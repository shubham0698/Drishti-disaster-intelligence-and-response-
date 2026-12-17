"""
DRISHTI Core Disaster Intelligence Orchestrator Service
Integrates Satellite, Weather, Sensors, AI Detection, Risk Prediction, Routing, and Resource Optimization.
"""
from typing import Dict, Any, List
from data.mock.initial_dataset import INITIAL_SYSTEM_STATE
from data.mock.pune_gis_data import (
    PUNE_CENTER, PUNE_DISTRICT_BOUNDARY, RIVERS_GEOJSON,
    ROADS_GEOJSON, FLOOD_POLYGONS, INFRASTRUCTURE_DATA,
    SENSORS_DATA, AFFECTED_VILLAGES
)
from ai.flood_detection.detector import FloodDetectionPipeline
from ai.risk_prediction.predictor import FloodRiskPredictor
from ai.anomaly_detection.sensor_anomaly.py import SensorAnomalyDetector if False else None
from ai.anomaly_detection.sensor_anomaly import SensorAnomalyDetector
from optimization.resource_allocation import EmergencyResourceOptimizer
from optimization.evacuation import SafeEvacuationRouter
from simulation.disaster_simulator import DisasterSimulator
from geospatial.vector.spatial_ops import SpatialImpactEngine

class DisasterService:
    """
    Core business logic engine powering DRISHTI.
    Maintains clean separation between Streamlit UI, FastAPI endpoints, and AI/Optimization solvers.
    """

    def __init__(self):
        self.state = dict(INITIAL_SYSTEM_STATE)
        self.flood_detector = FloodDetectionPipeline()
        self.risk_predictor = FloodRiskPredictor()
        self.sensor_anomaly_detector = SensorAnomalyDetector()
        self.resource_optimizer = EmergencyResourceOptimizer()
        self.evacuation_router = SafeEvacuationRouter()
        self.simulator = DisasterSimulator()
        self.spatial_engine = SpatialImpactEngine(
            flood_features=FLOOD_POLYGONS["features"],
            infrastructures=INFRASTRUCTURE_DATA,
            roads=ROADS_GEOJSON["features"]
        )

    def get_command_center_summary(self) -> Dict[str, Any]:
        """Provides the main DEOC situation summary and KPIs."""
        spatial_impact = self.spatial_engine.evaluate_infrastructure_exposure()
        road_impact = self.spatial_engine.evaluate_road_blockages()

        return {
            "header": {
                "system_name": "DRISHTI",
                "system_tagline": "Disaster Risk Intelligence using Satellite, Geospatial AI & Real-Time Alerts",
                "status": "SYSTEM ONLINE",
                "operations_center": "District Emergency Operations Center (DEOC)",
                "region": "Pune District, Maharashtra",
                "last_update": "2 minutes ago",
                "timestamp": self.state["timestamp"]
            },
            "kpi_metrics": {
                "active_alerts": self.state["active_alerts_count"],
                "population_at_risk": self.state["population_at_risk"],
                "affected_villages": self.state["affected_villages_count"],
                "system_confidence_pct": self.state["system_confidence_pct"],
                "flood_extent_sqkm": self.state["satellite_observation"]["flood_extent_sqkm"]
            },
            "live_situation": self.state["critical_focus_zone"],
            "satellite_summary": self.state["satellite_observation"],
            "confidence_matrix": self.state["risk_confidence_breakdown"],
            "impact_summary": {
                "hospitals_at_risk": 3,
                "roads_at_risk": 7,
                "schools_at_risk": 12,
                "shelters_active": 10,
                "motorized_boats": 5,
                "ambulances": 8
            }
        }

    def get_gis_layers(self) -> Dict[str, Any]:
        """Returns all geospatial layers for Folium / PyDeck / Leaflet visualization."""
        return {
            "center": PUNE_CENTER,
            "district_boundary": PUNE_DISTRICT_BOUNDARY,
            "rivers": RIVERS_GEOJSON,
            "roads": ROADS_GEOJSON,
            "flood_polygons": FLOOD_POLYGONS,
            "infrastructures": INFRASTRUCTURE_DATA,
            "sensors": SENSORS_DATA,
            "villages": AFFECTED_VILLAGES
        }

    def get_alerts(self) -> List[Dict[str, Any]]:
        """Returns active system alerts with severity, confidence, and action statuses."""
        return self.state["alerts"]

    def acknowledge_alert(self, alert_id: str) -> Dict[str, Any]:
        """Marks alert as acknowledged by DEOC Commander."""
        for alert in self.state["alerts"]:
            if alert["id"] == alert_id:
                alert["status"] = "ACKNOWLEDGED"
                return {"status": "SUCCESS", "alert": alert}
        return {"status": "NOT_FOUND"}

    def run_satellite_analysis(self) -> Dict[str, Any]:
        """Runs the 8-stage Sentinel-1 SAR change detection pipeline."""
        return self.flood_detector.execute_pipeline()

    def evaluate_sensor_telemetry(self) -> List[Dict[str, Any]]:
        """Runs Isolation Forest and spatial peer cross-validation across all river sensors."""
        results = []
        for sensor in SENSORS_DATA:
            eval_res = self.sensor_anomaly_detector.evaluate_sensor(
                sensor_code=sensor["sensor_code"],
                sensor_name=sensor["name"],
                reported_value_m=sensor["water_level_m"],
                neighbor_readings_m=sensor.get("nearby_readings", [4.7, 4.8]),
                satellite_agreement="LOW" if sensor.get("status") == "POTENTIALLY COMPROMISED" else "HIGH"
            )
            results.append(eval_res)
        return results

    def compute_risk_prediction(self, rainfall: float = 142.5, discharge: float = 32000.0) -> Dict[str, Any]:
        """Runs the ML risk engine."""
        return self.risk_predictor.predict_risk(rainfall_mm_24h=rainfall, upstream_discharge_cusecs=discharge)

    def optimize_response_plan(self) -> Dict[str, Any]:
        """Runs Google OR-Tools integer allocation solver."""
        return self.resource_optimizer.optimize_allocations()

    def compute_evacuation(self) -> Dict[str, Any]:
        """Runs NetworkX safe evacuation routing algorithm."""
        return self.evacuation_router.compute_evacuation_routes()

    def run_simulation_scenario(self, rainfall_pct: float, river_level: float, blockage_pct: float, sensor_avail: float) -> Dict[str, Any]:
        """Executes what-if digital twin scenario."""
        return self.simulator.run_simulation(
            rainfall_increase_pct=rainfall_pct,
            river_level_m=river_level,
            road_blockage_pct=blockage_pct,
            sensor_availability_pct=sensor_avail
        )

# Global singleton
disaster_service = DisasterService()

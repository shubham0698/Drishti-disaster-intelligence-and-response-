"""
DRISHTI IoT River Gauge Telemetry & Diagnostics Service
"""
from typing import Dict, Any, List
from data.mock.pune_gis_data import SENSORS_DATA
from ai.anomaly_detection.sensor_anomaly import SensorAnomalyDetector

class SensorService:
    def __init__(self):
        self.sensors = list(SENSORS_DATA)
        self.detector = SensorAnomalyDetector()

    def get_all_sensors(self) -> List[Dict[str, Any]]:
        return self.sensors

    def get_sensor_diagnostics(self) -> List[Dict[str, Any]]:
        evaluations = []
        for s in self.sensors:
            eval_res = self.detector.evaluate_sensor(
                sensor_code=s["sensor_code"],
                sensor_name=s["name"],
                reported_value_m=s["water_level_m"],
                neighbor_readings_m=s.get("nearby_readings", [4.7, 4.8]),
                satellite_agreement="LOW" if s.get("status") == "POTENTIALLY COMPROMISED" else "HIGH"
            )
            evaluations.append(eval_res)
        return evaluations

    def isolate_sensor(self, sensor_code: str) -> Dict[str, Any]:
        for s in self.sensors:
            if s["sensor_code"] == sensor_code:
                s["status"] = "ISOLATED_BY_OPERATOR"
                s["weight_in_model"] = 0.0
                return {"status": "SUCCESS", "sensor": s}
        return {"status": "NOT_FOUND"}

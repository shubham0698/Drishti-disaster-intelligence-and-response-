"""
Unit tests for DRISHTI Machine Learning Risk Engine
"""
import unittest
from ai.risk_prediction.predictor import FloodRiskPredictor
from ai.anomaly_detection.sensor_anomaly import SensorAnomalyDetector

class TestRiskEngine(unittest.TestCase):
    def setUp(self):
        self.predictor = FloodRiskPredictor()
        self.anomaly_detector = SensorAnomalyDetector()

    def test_high_rainfall_high_risk(self):
        res = self.predictor.predict_risk(
            rainfall_mm_24h=180.0,
            distance_to_river_m=80.0,
            soil_saturation_pct=95.0,
            upstream_discharge_cusecs=38000.0
        )
        self.assertIn(res["risk_classification"], ["HIGH", "CRITICAL"])
        self.assertGreater(res["flood_probability_pct"], 60.0)

    def test_low_rainfall_low_risk(self):
        res = self.predictor.predict_risk(
            rainfall_mm_24h=15.0,
            distance_to_river_m=2500.0,
            soil_saturation_pct=20.0,
            upstream_discharge_cusecs=4000.0
        )
        self.assertIn(res["risk_classification"], ["LOW", "MODERATE"])
        self.assertLess(res["flood_probability_pct"], 45.0)

    def test_sensor_anomaly_detection(self):
        # Sensor reports 12.7m while neighbors report 4.8m
        eval_res = self.anomaly_detector.evaluate_sensor(
            sensor_code="S-002",
            sensor_name="Paud Gauge",
            reported_value_m=12.7,
            neighbor_readings_m=[4.6, 4.8, 4.9]
        )
        self.assertTrue(eval_res["is_anomaly"])
        self.assertEqual(eval_res["anomaly_status"], "POTENTIALLY COMPROMISED")
        self.assertLess(eval_res["data_confidence_pct"], 40.0)

if __name__ == "__main__":
    unittest.main()

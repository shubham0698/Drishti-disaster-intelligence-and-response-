"""
Unit tests for DRISHTI Geospatial vector operations
"""
import unittest
from geospatial.vector.spatial_ops import SpatialImpactEngine
from data.mock.pune_gis_data import FLOOD_POLYGONS, INFRASTRUCTURE_DATA, ROADS_GEOJSON

class TestGeospatialEngine(unittest.TestCase):
    def setUp(self):
        self.engine = SpatialImpactEngine(
            flood_features=FLOOD_POLYGONS["features"],
            infrastructures=INFRASTRUCTURE_DATA,
            roads=ROADS_GEOJSON["features"]
        )

    def test_infrastructure_exposure(self):
        exposure = self.engine.evaluate_infrastructure_exposure()
        self.assertGreater(len(exposure["exposed_assets"]), 0)
        self.assertIn("Rural Hospital Paud", [a["name"] for a in exposure["exposed_assets"]])

    def test_road_blockages(self):
        road_impact = self.engine.evaluate_road_blockages()
        self.assertGreater(len(road_impact["blocked_roads"]), 0)

if __name__ == "__main__":
    unittest.main()

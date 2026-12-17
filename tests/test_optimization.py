"""
Unit tests for DRISHTI Optimization & Evacuation Engine
"""
import unittest
from optimization.resource_allocation import EmergencyResourceOptimizer
from optimization.evacuation import SafeEvacuationRouter

class TestOptimizationEngine(unittest.TestCase):
    def setUp(self):
        self.optimizer = EmergencyResourceOptimizer()
        self.router = SafeEvacuationRouter()

    def test_resource_allocation_bounds(self):
        res = self.optimizer.optimize_allocations()
        self.assertEqual(res["status"], "OPTIMAL_SOLUTION_CONVERGED")
        self.assertIn("Zone A (Mulshi Region)", res["zone_allocations"])
        zone_a = res["zone_allocations"]["Zone A (Mulshi Region)"]
        self.assertEqual(zone_a["severity"], "CRITICAL")
        self.assertGreater(zone_a["assigned_boats"], 0)

    def test_evacuation_routing(self):
        routes = self.router.compute_evacuation_routes(origin="MULSHI_CORE")
        self.assertIn("primary_safe_route", routes)
        self.assertIn("unrecommended_direct_route", routes)
        
        safe = routes["primary_safe_route"]
        direct = routes["unrecommended_direct_route"]
        
        # Safe route should have much lower risk score than direct route
        self.assertLess(safe["route_risk_score"], direct["route_risk_score"])

if __name__ == "__main__":
    unittest.main()

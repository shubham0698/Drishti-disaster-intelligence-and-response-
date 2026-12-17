"""
Unit tests for DRISHTI Common Alerting Protocol Service
"""
import unittest
from services.alert_service import AlertService

class TestAlertService(unittest.TestCase):
    def setUp(self):
        self.service = AlertService()

    def test_broadcast_dispatch(self):
        initial_count = len(self.service.get_broadcast_history())
        new_b = self.service.dispatch_broadcast(tier="RED ALERT", target_zone="Zone A (Mulshi)")
        self.assertEqual(len(self.service.get_broadcast_history()), initial_count + 1)
        self.assertEqual(new_b["tier"], "RED ALERT")
        self.assertGreater(new_b["recipients_reached"], 0)

if __name__ == "__main__":
    unittest.main()

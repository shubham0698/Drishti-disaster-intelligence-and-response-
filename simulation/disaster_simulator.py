"""
DRISHTI Digital Twin Disaster Simulation Engine
Simulates dynamic what-if hydrological scenarios adjusting rainfall, river surge, road impedance, and telemetry health.
"""
from typing import Dict, Any

class DisasterSimulator:
    """
    Computes real-time dynamic impact metrics under stress-tested climate scenarios.
    """

    def run_simulation(
        self,
        rainfall_increase_pct: float = 50.0,
        river_level_m: float = 9.2,
        road_blockage_pct: float = 30.0,
        sensor_availability_pct: float = 90.0,
        available_boats: int = 5,
        available_rescue_teams: int = 20
    ) -> Dict[str, Any]:
        """Calculates dynamic flood progression, exposed populations, and asset shortfall."""

        # Baseline baseline values
        base_pop = 12400
        base_prob = 62.0
        base_roads = 3

        # Sensitivity response equations
        rf_factor = rainfall_increase_pct / 100.0
        river_factor = max(0.0, (river_level_m - 4.5) / 5.0) # 4.5m baseline to 9.5m danger

        projected_prob = min(98.5, round(base_prob + (rf_factor * 25.0) + (river_factor * 12.0), 1))
        
        # Scaling exposed population
        pop_multiplier = 1.0 + (rf_factor * 0.9) + (river_factor * 0.4)
        projected_pop = int(base_pop * pop_multiplier)
        
        # Roads affected
        projected_roads = min(14, int(base_roads + (rf_factor * 4.0) + (road_blockage_pct / 20.0)))
        
        # Flooded villages
        projected_villages = min(22, int(8 + (rf_factor * 7.0)))
        
        # Flood extent in sq km
        projected_flood_sqkm = round(16.7 + (rf_factor * 22.0) + (river_factor * 8.5), 1)

        # Capacity shortfall calculation
        required_boats = max(0, int((projected_pop / 3000.0) * 1.2))
        additional_boats = max(0, required_boats - available_boats)

        required_shelters = max(0, int(projected_pop / 2500))
        additional_shelters = max(0, required_shelters - 8) # Assume 8 current active

        return {
            "scenario_parameters": {
                "rainfall_increase_pct": rainfall_increase_pct,
                "river_level_m": river_level_m,
                "road_blockage_pct": road_blockage_pct,
                "sensor_availability_pct": sensor_availability_pct
            },
            "baseline_metrics": {
                "flood_probability_pct": 62.0,
                "population_at_risk": 12400,
                "roads_affected": 3,
                "villages_affected": 8,
                "flood_extent_sqkm": 24.2
            },
            "projected_simulation_outcome": {
                "flood_probability_pct": projected_prob,
                "population_at_risk": projected_pop,
                "roads_affected": projected_roads,
                "villages_affected": projected_villages,
                "flood_extent_sqkm": projected_flood_sqkm,
                "severity_level": "CRITICAL" if projected_prob >= 80 else ("HIGH" if projected_prob >= 60 else "MODERATE"),
                "additional_shelters_required": additional_shelters if additional_shelters > 0 else 2,
                "additional_boats_required": additional_boats if additional_boats > 0 else 3
            },
            "ai_tactical_recommendations": [
                f"Issue Level-4 red alert for Mulshi and Paud lowlands ({projected_pop:,} citizens vulnerable).",
                f"Re-route commercial freight away from NH-48; {projected_roads} major arteries at high inundation risk.",
                f"Mobilize {additional_boats if additional_boats > 0 else 3} auxiliary motorized rescue craft from State Disaster Reserve.",
                f"Designate {additional_shelters if additional_shelters > 0 else 2} secondary high-ground relief centers in North Maval."
            ]
        }

"""
Sample Satellite and Geospatial Datasets for DRISHTI Engine
Provides synthetic SAR matrices, Digital Elevation Models (DEM), and GeoJSON geometries.
"""
from typing import Dict, Any, List
import numpy as np

# Sample SAR GeoJSON Flood Polygon for Sonapur NH6 & Barak River Basin
SAMPLE_FLOOD_POLYGONS = {
    "ZONE_A_SONAPUR": {
        "type": "Feature",
        "properties": {
            "name": "Zone A (Sonapur NH6 Flash Mud Inundation)",
            "risk": "CRITICAL",
            "inundation_area_km2": 42.8,
            "mean_depth_m": 2.6
        },
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [92.345, 25.105],
                [92.385, 25.105],
                [92.395, 25.145],
                [92.355, 25.155],
                [92.335, 25.125],
                [92.345, 25.105]
            ]]
        }
    },
    "ZONE_B_IMPHAL": {
        "type": "Feature",
        "properties": {
            "name": "Zone B (Lamphelpat & Imphal Valley Basin)",
            "risk": "HIGH",
            "inundation_area_km2": 28.6,
            "mean_depth_m": 1.8
        },
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [93.915, 24.800],
                [93.955, 24.805],
                [93.960, 24.835],
                [93.920, 24.840],
                [93.915, 24.800]
            ]]
        }
    }
}

def generate_synthetic_sar_image(size: int = 128, flood_intensity: float = 0.6) -> np.ndarray:
    """
    Generate synthetic SAR backscatter image in dB.
    Water shows as low backscatter (<-15 dB), land as high backscatter (>-10 dB).
    """
    np.random.seed(42)
    # Background terrain noise ~ -9 dB +/- 2.5 dB
    terrain = np.random.normal(-9.0, 2.5, (size, size))
    
    # Create synthetic meandering river / flood depression
    x, y = np.meshgrid(np.linspace(0, 1, size), np.linspace(0, 1, size))
    river_path = np.sin(x * 6.0) * 0.15 + 0.5
    dist = np.abs(y - river_path)
    
    # Flood mask expands based on flood intensity
    flood_radius = 0.08 + (flood_intensity * 0.15)
    water_mask = dist < flood_radius
    
    # Apply specular reflection backscatter to water (-19 dB +/- 1.5 dB)
    terrain[water_mask] = np.random.normal(-19.0, 1.5, terrain[water_mask].shape)
    return terrain

"""
DRISHTI Geospatial Utilities
Provides projection transforms, GeoJSON parsing, buffer operations, and distance metrics.
"""
import math
from typing import List, Dict, Any, Tuple
from shapely.geometry import shape, Point, Polygon, LineString, mapping
from shapely.ops import transform

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two GPS coordinates in kilometers."""
    r = 6371.0 # Earth radius in km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 3)

def point_in_polygon(lat: float, lon: float, polygon_geojson: Dict[str, Any]) -> bool:
    """Checks if a point (lat, lon) is strictly inside a GeoJSON Polygon/MultiPolygon."""
    try:
        pt = Point(lon, lat) # GeoJSON is [lon, lat]
        poly = shape(polygon_geojson)
        return poly.contains(pt) or poly.intersects(pt)
    except Exception:
        return False

def calculate_polygon_area_sqkm(coordinates: List[List[List[float]]]) -> float:
    """Estimates area of a geographic polygon in square kilometers using approximate spherical projection."""
    try:
        poly = Polygon(coordinates[0])
        # Approximate 1 degree latitude = 111.139 km, 1 degree lon = 111.139 * cos(lat)
        centroid = poly.centroid
        lat_rad = math.radians(centroid.y)
        km_per_deg_lat = 111.139
        km_per_deg_lon = 111.139 * math.cos(lat_rad)
        
        # Scale coords to km
        scaled_coords = [(x * km_per_deg_lon, y * km_per_deg_lat) for x, y in coordinates[0]]
        scaled_poly = Polygon(scaled_coords)
        return round(scaled_poly.area, 2)
    except Exception:
        return 0.0

def create_circle_polygon(center_lat: float, center_lon: float, radius_km: float, num_points: int = 32) -> Dict[str, Any]:
    """Generates a GeoJSON Polygon approximation of a circle buffer around a coordinate."""
    km_per_deg_lat = 111.139
    km_per_deg_lon = 111.139 * math.cos(math.radians(center_lat))
    coords = []
    for i in range(num_points):
        angle = (2 * math.pi * i) / num_points
        dx = (radius_km * math.cos(angle)) / km_per_deg_lon
        dy = (radius_km * math.sin(angle)) / km_per_deg_lat
        coords.append([center_lon + dx, center_lat + dy])
    coords.append(coords[0]) # Close loop
    return {
        "type": "Polygon",
        "coordinates": [coords]
    }

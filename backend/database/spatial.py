"""
Spatial Database Query Helpers and GeoJSON Utilities for DRISHTI
Performs spatial operations and boundary geometry checks.
"""
from typing import Dict, Any, List, Optional
import json
from shapely.geometry import shape, Point, Polygon, mapping

def point_in_flood_zone(lat: float, lon: float, flood_polygon_geojson: Dict[str, Any]) -> bool:
    """Check if point is inside a given flood polygon."""
    try:
        poly = shape(flood_polygon_geojson)
        pt = Point(lon, lat) # shapely uses (x=lon, y=lat)
        return poly.contains(pt) or poly.touches(pt)
    except Exception:
        return False

def calculate_flood_intersection_area_km2(poly1_geojson: Dict[str, Any], poly2_geojson: Dict[str, Any]) -> float:
    """Calculate intersection area in square kilometers."""
    try:
        p1 = shape(poly1_geojson)
        p2 = shape(poly2_geojson)
        inter = p1.intersection(p2)
        # Approximate 1 degree ~ 111 km
        area_deg2 = inter.area
        return float(area_deg2 * (111.0 ** 2))
    except Exception:
        return 0.0

def filter_infrastructure_in_flood_zone(
    infrastructures: List[Dict[str, Any]],
    flood_polygon_geojson: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """Filter list of infrastructure items that fall inside or within 500m of flood polygon."""
    try:
        poly = shape(flood_polygon_geojson)
        buffered_poly = poly.buffer(0.005) # approx 550m
        affected = []
        for item in infrastructures:
            lat = item.get("latitude") or item.get("lat")
            lon = item.get("longitude") or item.get("lon") or item.get("lng")
            if lat is not None and lon is not None:
                pt = Point(lon, lat)
                if buffered_poly.contains(pt):
                    affected.append(item)
        return affected
    except Exception:
        return []

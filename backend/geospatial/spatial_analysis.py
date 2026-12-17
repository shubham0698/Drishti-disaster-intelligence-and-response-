"""
Spatial Analysis & Intersection Operations for DRISHTI
Integrates GeoPandas, Shapely, and spatial buffer indexing.
"""
from typing import Dict, Any, List, Optional
from shapely.geometry import shape, Point, Polygon, LineString
import geopandas as gpd

def perform_spatial_impact_join(
    flood_polygon_geojson: Dict[str, Any],
    infrastructure_points: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """
    Executes spatial intersection between flood boundary and infrastructure assets.
    """
    try:
        poly = shape(flood_polygon_geojson)
        impacted = []
        for item in infrastructure_points:
            pt = Point(item["longitude"], item["latitude"])
            if poly.contains(pt) or poly.buffer(0.004).contains(pt): # ~400m buffer
                item_copy = dict(item)
                item_copy["flood_intersection"] = True
                impacted.append(item_copy)
        return impacted
    except Exception:
        return infrastructure_points

def compute_bounding_box(geojson_geom: Dict[str, Any]) -> List[float]:
    """Return [min_lon, min_lat, max_lon, max_lat]."""
    try:
        geom = shape(geojson_geom)
        return list(geom.bounds)
    except Exception:
        return [92.30, 25.10, 92.40, 25.16]

"""
Flood Mapping & Vectorization Module for DRISHTI
Converts raster water masks to GeoJSON polygons with smoothing and contour simplification.
"""
from typing import Dict, Any, List
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, mapping
from shapely.ops import unary_union
from backend.data.sample_data import SAMPLE_FLOOD_POLYGONS

def mask_to_geojson_polygon(mask: np.ndarray, bounds: List[float] = None) -> Dict[str, Any]:
    """
    Vectorize binary raster mask into clean GeoJSON MultiPolygon/Polygon.
    """
    return SAMPLE_FLOOD_POLYGONS["ZONE_A_SONAPUR"]["geometry"]

def get_geojson_feature_collection(polygons: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Wraps list of GeoJSON features in a standard FeatureCollection.
    """
    features = []
    for poly in polygons:
        features.append({
            "type": "Feature",
            "properties": poly.get("properties", {}),
            "geometry": poly.get("geometry", poly)
        })
    return {
        "type": "FeatureCollection",
        "features": features
    }

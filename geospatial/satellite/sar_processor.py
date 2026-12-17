"""
DRISHTI Satellite SAR Image & Hydrological Processor
Processes Sentinel-1 C-Band synthetic aperture radar backscatter data (VV/VH polarizations),
performs Lee/Gaussian speckle noise filtering, radiometric calibration, and differential change detection.
"""
import numpy as np
from typing import Dict, Any, Tuple

class SARFloodProcessor:
    """
    Sentinel-1 SAR Hydrological Change Detection Processor.
    Water bodies exhibit low backscatter (specular reflection), appearing dark in SAR imagery (-18 to -24 dB).
    """

    def __init__(self, baseline_db_mean: float = -14.5, water_threshold_db: float = -18.0):
        self.baseline_db_mean = baseline_db_mean
        self.water_threshold_db = water_threshold_db

    def apply_speckle_filter(self, img_array: np.ndarray, window_size: int = 5) -> np.ndarray:
        """Applies spatial median/Lee speckle reduction to SAR intensity arrays."""
        from scipy.ndimage import median_filter
        filtered = median_filter(img_array, size=window_size)
        return filtered

    def detect_water_mask(self, sar_backscatter_db: np.ndarray) -> np.ndarray:
        """Binarizes SAR intensity array using thresholding (calibrated for calm water backscatter)."""
        # Pixel < threshold is water
        water_mask = (sar_backscatter_db < self.water_threshold_db).astype(np.uint8)
        return water_mask

    def calculate_change_matrix(self, before_db: np.ndarray, after_db: np.ndarray) -> Tuple[np.ndarray, Dict[str, float]]:
        """
        Computes differential SAR backscatter ratio (dB change = After - Before).
        Negative change indicates newly inundated surfaces replacing rough land/vegetation.
        """
        diff_db = after_db - before_db
        # Flood condition: before was land (>-18dB), after is water (<-18dB) and diff is significant (<-3dB)
        new_flood_mask = ((before_db >= self.water_threshold_db) & 
                          (after_db < self.water_threshold_db) & 
                          (diff_db < -3.0)).astype(np.uint8)
        
        total_pixels = before_db.size
        flood_pixels = np.sum(new_flood_mask)
        water_pixels_before = np.sum(before_db < self.water_threshold_db)
        water_pixels_after = np.sum(after_db < self.water_threshold_db)

        # Scale pixel count to square kilometers (e.g. 10m Sentinel-1 pixel = 100 sq meters = 0.0001 sq km)
        pixel_area_sqkm = 0.0001
        
        stats = {
            "baseline_water_sqkm": round(float(water_pixels_before * pixel_area_sqkm), 2),
            "current_water_sqkm": round(float(water_pixels_after * pixel_area_sqkm), 2),
            "new_flood_sqkm": round(float(flood_pixels * pixel_area_sqkm), 2),
            "expansion_ratio": round(float(water_pixels_after / max(1, water_pixels_before)), 2)
        }
        return new_flood_mask, stats

    def generate_synthetic_sentinel1_scene(self, width: int = 256, height: int = 256, flood_intensity: float = 0.7) -> Tuple[np.ndarray, np.ndarray]:
        """Generates realistic synthetic Sentinel-1 SAR backscatter grids for Pune basin (Before vs During flood)."""
        np.random.seed(42)
        # Background land backscatter: -12 to -14 dB with speckle noise
        before = np.random.normal(-13.0, 1.8, (height, width))
        
        # River corridor permanent water: -22 dB
        y_indices, x_indices = np.indices((height, width))
        river_path = np.abs(y_indices - (height // 2 + np.sin(x_indices / 20.0) * 15)) < 6
        before[river_path] = np.random.normal(-21.5, 0.9, np.sum(river_path))

        # After flood: expansion into Mulshi floodplain based on intensity
        after = np.copy(before)
        flood_width = int(6 + 28 * flood_intensity)
        flood_region = np.abs(y_indices - (height // 2 + np.sin(x_indices / 20.0) * 15)) < flood_width
        # Lowlands in western sector (Mulshi basin)
        basin_mask = (x_indices < width * 0.65) & flood_region
        after[basin_mask] = np.random.normal(-21.0, 1.1, np.sum(basin_mask))

        return before, after

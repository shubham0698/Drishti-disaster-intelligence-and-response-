"""
Raster Processing & Sentinel SAR / Optical Analytics for DRISHTI
Performs NDWI (Normalized Difference Water Index) and SAR backscatter calibration.
"""
from typing import Tuple, Optional
import numpy as np

def compute_ndwi(green_band: np.ndarray, nir_band: np.ndarray) -> np.ndarray:
    """
    Normalized Difference Water Index (McFeeters): (Green - NIR) / (Green + NIR)
    Water typically has NDWI > 0.0 to 0.2.
    """
    denom = green_band + nir_band
    denom[denom == 0] = 1e-6
    return (green_band - nir_band) / denom

def apply_sar_threshold(sar_db_image: np.ndarray, threshold_db: float = -15.5) -> np.ndarray:
    """
    Classifies water surface where SAR backscatter is lower than threshold.
    """
    return sar_db_image < threshold_db

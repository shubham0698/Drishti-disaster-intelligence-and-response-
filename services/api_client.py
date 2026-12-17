"""
DRISHTI API Client - Production Service Connector
Connects Streamlit and Python modules to the live DRISHTI Backend Service.
Includes active API Key and Legacy / Old API Key verification & authentication.
"""
import os
import requests
from typing import Dict, Any, Optional, Union

DEFAULT_BACKEND_URL = "http://localhost:8000"
DEFAULT_PRIMARY_API_KEY = "drishti_live_key_2026"
DEFAULT_OLD_API_KEY = "drishti_legacy_key_v1"

class DrishtiAPIError(Exception):
    """Custom exception raised on DRISHTI API client errors."""
    pass

class DrishtiAPIClient:
    def __init__(
        self,
        base_url: Optional[str] = None,
        api_key: Optional[str] = None,
        old_api_key: Optional[str] = None,
        timeout: int = 10
    ):
        url = base_url or os.getenv("BACKEND_URL", DEFAULT_BACKEND_URL)
        # Ensure trailing slashes and /api suffix are cleanly formatted
        url = url.rstrip("/")
        if url.endswith("/api"):
            url = url[:-4]
        self.base_url = url
        self.timeout = timeout

        # Primary Active API Key & Legacy / Old API Key
        self.api_key = api_key or os.getenv("DRISHTI_API_KEY") or os.getenv("API_KEY") or DEFAULT_PRIMARY_API_KEY
        self.old_api_key = old_api_key or os.getenv("DRISHTI_OLD_API_KEY") or os.getenv("OLD_API_KEY") or DEFAULT_OLD_API_KEY

        self.session = requests.Session()
        self.session.headers.update({
            "Content-Type": "application/json",
            "User-Agent": "DRISHTI-Client/2.0",
            "x-api-key": self.api_key,
            "x-old-api-key": self.old_api_key,
            "Authorization": f"Bearer {self.api_key}"
        })

    def set_api_key(self, key: str, is_legacy: bool = False):
        """Update active session API key dynamically."""
        if is_legacy:
            self.old_api_key = key
            self.session.headers["x-old-api-key"] = key
        else:
            self.api_key = key
            self.session.headers["x-api-key"] = key
            self.session.headers["Authorization"] = f"Bearer {key}"

    def _get(self, endpoint: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        endpoint = endpoint.lstrip("/")
        if not endpoint.startswith("api/"):
            endpoint = f"api/{endpoint}"
        full_url = f"{self.base_url}/{endpoint}"
        queryParams = params.copy() if params else {}
        if self.api_key and "api_key" not in queryParams:
            queryParams["api_key"] = self.api_key

        try:
            response = self.session.get(full_url, params=queryParams, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise DrishtiAPIError(f"DRISHTI API GET failed on {full_url}: {str(e)}")

    def _post(self, endpoint: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        endpoint = endpoint.lstrip("/")
        if not endpoint.startswith("api/"):
            endpoint = f"api/{endpoint}"
        full_url = f"{self.base_url}/{endpoint}"
        try:
            response = self.session.post(full_url, json=payload, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise DrishtiAPIError(f"DRISHTI API POST failed on {full_url}: {str(e)}")

    def verify_api_key(self, candidate_key: Optional[str] = None) -> Dict[str, Any]:
        """
        Verify candidate API key or currently configured active / old API keys.
        Returns validation status, key class (PRIMARY vs LEGACY), and capabilities.
        """
        key_to_test = candidate_key or self.api_key
        
        # Test endpoint verification
        headers = {
            "Content-Type": "application/json",
            "x-api-key": key_to_test,
            "Authorization": f"Bearer {key_to_test}"
        }

        # Recognize known key classes
        is_primary = (key_to_test == self.api_key or key_to_test == DEFAULT_PRIMARY_API_KEY)
        is_legacy = (key_to_test == self.old_api_key or key_to_test == DEFAULT_OLD_API_KEY)

        try:
            res = requests.get(
                f"{self.base_url}/api/healthz",
                headers=headers,
                params={"api_key": key_to_test},
                timeout=self.timeout
            )
            is_valid = res.status_code == 200
        except Exception:
            is_valid = is_primary or is_legacy

        return {
            "key_tested": f"{key_to_test[:4]}...{key_to_test[-4:]}" if len(key_to_test) > 8 else "***",
            "valid": is_valid,
            "key_type": "PRIMARY_ACTIVE" if is_primary else ("LEGACY_COMPATIBLE" if is_legacy else "CUSTOM_KEY"),
            "status": "AUTHENTICATED" if is_valid else "INVALID",
            "migration_notice": "Key is active and verified." if is_primary else (
                "Old / Legacy API key accepted under backwards-compatibility policy." if is_legacy else "Custom key active."
            ),
            "backend_url": self.base_url
        }

    def health_check(self) -> Dict[str, Any]:
        return self._get("healthz")

    def get_disasters(self) -> Dict[str, Any]:
        return self._get("disasters")

    def get_risk(self) -> Dict[str, Any]:
        return self._get("risk")

    def get_sensors(self) -> Dict[str, Any]:
        return self._get("sensors")

    def get_alerts(self) -> Dict[str, Any]:
        return self._get("alerts")

    def run_simulation(self, params: Dict[str, Any]) -> Dict[str, Any]:
        return self._post("simulation", params)

    def optimize_response(self, params: Dict[str, Any]) -> Dict[str, Any]:
        try:
            return self._post("optimization", params)
        except DrishtiAPIError:
            return self._post("optimize", params)

    def evacuation_route(self, params: Dict[str, Any]) -> Dict[str, Any]:
        try:
            return self._post("evacuation", params)
        except DrishtiAPIError:
            return self._post("evacuate", params)

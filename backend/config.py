"""
DRISHTI Backend Configuration Module
Loads environment variables, default paths, and system settings.
"""
import os
from pathlib import Path
from typing import List

try:
    from pydantic_settings import BaseSettings, SettingsConfigDict
    class Settings(BaseSettings):
        PROJECT_NAME: str = "DRISHTI - Disaster Risk Intelligence & Response"
        VERSION: str = "1.0.0"
        API_PREFIX: str = "/api"
        ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

        DATABASE_URL: str = os.getenv(
            "DATABASE_URL",
            f"sqlite:///{Path(__file__).resolve().parent.parent}/drishti.db"
        )

        WEATHER_API_KEY: str = os.getenv("WEATHER_API_KEY", "")
        SATELLITE_API_KEY: str = os.getenv("SATELLITE_API_KEY", "")
        OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "")
        ISRO_BHUVAN_TOKEN: str = os.getenv("ISRO_BHUVAN_TOKEN", "")

        CORS_ORIGINS: List[str] = [
            "http://localhost:3000",
            "http://localhost:8501",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:8501",
            "*"
        ]
        PRIMARY_API_KEY: str = os.getenv("DRISHTI_API_KEY", "drishti_live_key_2026")
        LEGACY_API_KEY: str = os.getenv("DRISHTI_OLD_API_KEY", "drishti_legacy_key_v1")

        DEMO_MODE_ENABLED: bool = True
        MODEL_DIR: Path = Path(__file__).resolve().parent.parent / "models"

        model_config = SettingsConfigDict(
            env_file=str(Path(__file__).resolve().parent.parent / ".env"),
            env_file_encoding="utf-8",
            extra="ignore"
        )

except ImportError:
    from pydantic import BaseModel
    class Settings(BaseModel):
        PROJECT_NAME: str = "DRISHTI - Disaster Risk Intelligence & Response"
        VERSION: str = "1.0.0"
        API_PREFIX: str = "/api"
        ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

        DATABASE_URL: str = os.getenv(
            "DATABASE_URL",
            f"sqlite:///{Path(__file__).resolve().parent.parent}/drishti.db"
        )

        WEATHER_API_KEY: str = os.getenv("WEATHER_API_KEY", "")
        SATELLITE_API_KEY: str = os.getenv("SATELLITE_API_KEY", "")
        OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "")
        ISRO_BHUVAN_TOKEN: str = os.getenv("ISRO_BHUVAN_TOKEN", "")

        CORS_ORIGINS: List[str] = [
            "http://localhost:3000",
            "http://localhost:8501",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:8501",
            "*"
        ]
        PRIMARY_API_KEY: str = os.getenv("DRISHTI_API_KEY", "drishti_live_key_2026")
        LEGACY_API_KEY: str = os.getenv("DRISHTI_OLD_API_KEY", "drishti_legacy_key_v1")

        DEMO_MODE_ENABLED: bool = True
        MODEL_DIR: Path = Path(__file__).resolve().parent.parent / "models"

settings = Settings()

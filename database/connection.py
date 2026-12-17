"""
DRISHTI Database Connection Manager
Provides unified SQLAlchemy session handling with PostGIS support and SQLite fallback for local testing.
"""
import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

logger = logging.getLogger("drishti.database")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./drishti.db")
USE_SQLITE_FALLBACK = os.getenv("USE_SQLITE_FALLBACK", "True").lower() in ("true", "1", "yes")

# If PostgreSQL is not reachable, fallback to SQLite for portable demonstration
try:
    if "postgresql" in DATABASE_URL and USE_SQLITE_FALLBACK:
        # Check connection or fallback gracefully
        engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        # Test connection
        with engine.connect() as conn:
            pass
        logger.info(f"Connected to primary database: {DATABASE_URL}")
    elif "sqlite" in DATABASE_URL:
        engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
        logger.info("Using SQLite database engine")
    else:
        engine = create_engine(DATABASE_URL)
except Exception as e:
    logger.warning(f"Failed to connect to {DATABASE_URL}: {e}. Falling back to SQLite local storage.")
    DATABASE_URL = "sqlite:///./drishti.db"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Dependency for FastAPI route session handling."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

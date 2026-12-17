import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Read variables from environment with fallback defaults
POSTGIS_ENABLED = os.getenv("POSTGIS_ENABLED", "true").lower() == "true"
DB_POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "5"))
DB_MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "10"))
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/drishti_db")

# Initialize PostgreSQL connection pool
engine = create_engine(
    DATABASE_URL,
    pool_size=DB_POOL_SIZE,
    max_overflow=DB_MAX_OVERFLOW,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Database session generator with auto-closing pool lifecycle."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

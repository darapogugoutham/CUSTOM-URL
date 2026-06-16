import os
import json
from dotenv import load_dotenv

load_dotenv()


def normalize_database_url(url: str) -> str:
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


def parse_cors_origins() -> list[str]:
    raw_origins = os.getenv("CORS_ORIGINS")
    default_origins = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    if not raw_origins:
        return default_origins

    try:
        parsed = json.loads(raw_origins)
        if isinstance(parsed, list):
            return [origin for origin in parsed if isinstance(origin, str)]
    except json.JSONDecodeError:
        pass

    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


class Settings:
    """Application settings"""
    
    # App
    APP_NAME = "SmartLink AI"
    APP_VERSION = "1.0.0"
    DEBUG = os.getenv("DEBUG", "False").lower() == "true"
    
    # Database
    DB_USER = os.getenv("DB_USER", "goutham")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "5433")
    DB_NAME = os.getenv("DB_NAME", "urlshortener")
    DATABASE_URL = normalize_database_url(os.getenv(
        "DATABASE_URL",
        f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    ))
    
    # Redis
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # JWT
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production")
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 30
    REFRESH_TOKEN_EXPIRE_DAYS = 7
    
    # Short URL
    SHORT_URL_LENGTH = 6
    SHORT_URL_BASE = os.getenv("SHORT_URL_BASE", "http://localhost:8000")
    
    # CORS
    CORS_ORIGINS = parse_cors_origins()
    CORS_ORIGIN_REGEX = os.getenv("CORS_ORIGIN_REGEX", r"https://.*\.vercel\.app")
    
    # Rate Limiting
    RATE_LIMIT_REQUESTS = 100
    RATE_LIMIT_PERIOD = 60  # seconds
    
    # Celery
    CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/1")
    CELERY_RESULT_BACKEND = os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/2")
    
    # QR Code
    QR_CODE_SIZE = 10
    QR_CODE_BORDER = 2
    QR_CODE_DIR = os.getenv("QR_CODE_DIR", "qr_codes")
    
    # Analytics
    ANALYTICS_BATCH_SIZE = 100
    ANALYTICS_BATCH_TIMEOUT = 60  # seconds


settings = Settings()

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .core.config import settings
from .api import auth, urls, analytics, dashboard, qr, campaigns
from .services.url_service import resolve_short_url
from .services.repository import URLRepository

app = FastAPI(
    title="SmartLink AI",
    description="Intelligent Link Management Platform",
    version="1.0.0"
)


@app.on_event("startup")
def create_tables():
    """Create database tables when the API starts."""
    Base.metadata.create_all(bind=engine)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(urls.router)
app.include_router(analytics.router)
app.include_router(dashboard.router)
app.include_router(qr.router)
app.include_router(campaigns.router)


# ==================== Public Endpoints ====================

@app.get("/")
def home():
    """API info"""
    return {
        "name": "SmartLink AI",
        "description": "Intelligent Link Management Platform",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "SmartLink AI API"
    }


@app.get("/{short_code}")
def redirect_to_url(
    short_code: str,
    password: str = None,
    db: Session = Depends(get_db)
):
    """Redirect to original URL"""
    long_url = resolve_short_url(db, short_code, password)
    
    if not long_url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found or has expired"
        )
    
    return RedirectResponse(url=long_url)


@app.get("/preview/{short_code}")
def preview_url(
    short_code: str,
    db: Session = Depends(get_db)
):
    """Get URL preview without redirecting"""
    url = URLRepository.get_by_short_code(db, short_code)
    
    if not url or not url.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    return {
        "short_code": url.short_code,
        "long_url": url.long_url,
        "created_at": url.created_at,
        "total_clicks": url.total_clicks
    }

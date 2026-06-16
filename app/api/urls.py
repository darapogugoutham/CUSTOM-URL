"""URL shortening routes"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..schemas import URLCreate, URLResponse, URLDetailResponse, URLUpdate
from ..services.url_service import create_short_url, resolve_short_url, update_short_url, delete_short_url, check_alias_availability
from ..services.repository import URLRepository
from .auth import get_current_user

router = APIRouter(prefix="/urls", tags=["urls"])


@router.post("/create", response_model=dict)
def create_url(
    url_data: URLCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Create a new short URL"""
    try:
        url, short_url = create_short_url(db, current_user.id, url_data)
        return {
            "id": url.id,
            "short_url": short_url,
            "short_code": url.short_code,
            "created_at": url.created_at
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/check-alias/{alias}")
def check_alias(
    alias: str,
    db: Session = Depends(get_db)
):
    """Check if a custom alias is available"""
    available = check_alias_availability(db, alias)
    return {"available": available, "alias": alias}


@router.get("/list", response_model=List[URLResponse])
def list_urls(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """List all URLs for current user"""
    urls = URLRepository.get_user_urls(db, current_user.id, skip, limit)
    return urls


@router.get("/recent/list", response_model=List[URLResponse])
def get_recent_urls(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get recent URLs"""
    urls = URLRepository.get_user_urls(db, current_user.id, limit=limit)
    return sorted(urls, key=lambda x: x.created_at, reverse=True)[:limit]


@router.get("/top/performing", response_model=List[URLResponse])
def get_top_urls(
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get top performing URLs by clicks"""
    urls = URLRepository.get_user_urls(db, current_user.id)
    return sorted(urls, key=lambda x: x.total_clicks, reverse=True)[:limit]


@router.get("/{url_id}", response_model=URLDetailResponse)
def get_url(
    url_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get a specific URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    return url


@router.put("/{url_id}", response_model=URLResponse)
def update_url(
    url_id: int,
    url_update: URLUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Update a short URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    update_data = url_update.dict(exclude_unset=True)
    updated_url = update_short_url(db, url_id, current_user.id, update_data)
    
    if not updated_url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update URL"
        )
    
    return updated_url


@router.delete("/{url_id}")
def delete_url(
    url_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Delete a short URL"""
    if not delete_short_url(db, url_id, current_user.id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    return {"message": "URL deleted successfully"}


"""URL shortening service"""
import random
import string
from sqlalchemy.orm import Session
from typing import Optional, Tuple
from datetime import datetime
from ..models import URL
from ..schemas import URLCreate
from .repository import URLRepository
import redis
from ..core.config import settings

redis_client = redis.from_url(settings.REDIS_URL) if settings.REDIS_URL else None


def cache_set_url(short_code: str, long_url: str) -> None:
    if not redis_client:
        return
    try:
        redis_client.setex(f"url:{short_code}", 86400 * 7, long_url)
    except redis.RedisError:
        pass


def cache_delete_url(short_code: Optional[str]) -> None:
    if not short_code or not redis_client:
        return
    try:
        redis_client.delete(f"url:{short_code}")
    except redis.RedisError:
        pass


def generate_short_code(length: int = 6) -> str:
    """Generate a unique short code"""
    chars = string.ascii_letters + string.digits
    return ''.join(random.choices(chars, k=length))


def create_short_url(
    db: Session,
    user_id: int,
    url_data: URLCreate
) -> Tuple[URL, str]:
    """Create a new short URL"""
    
    # Check if custom alias is provided and not taken
    is_custom = False
    if url_data.custom_alias:
        existing = URLRepository.get_by_custom_alias(db, url_data.custom_alias)
        existing_code = URLRepository.get_by_short_code(db, url_data.custom_alias)
        if existing or existing_code:
            raise ValueError("Custom alias already exists")
        short_code = url_data.custom_alias
        is_custom = True
    else:
        # Generate unique short code
        while True:
            short_code = generate_short_code(settings.SHORT_URL_LENGTH)
            existing = URLRepository.get_by_short_code(db, short_code)
            if not existing:
                break
    
    new_url = URL(
        user_id=user_id,
        short_code=short_code,
        long_url=url_data.long_url,
        custom_alias=url_data.custom_alias,
        is_custom=is_custom,
        password=url_data.password,
        expiry_date=url_data.expiry_date,
        campaign_id=url_data.campaign_id
    )
    
    url = URLRepository.create(db, new_url)
    short_url = f"{settings.SHORT_URL_BASE}/{short_code}"
    
    cache_set_url(short_code, url_data.long_url)
    
    return url, short_url


def get_redirect_url(short_code: str, password: Optional[str] = None) -> Optional[str]:
    """Get the redirect URL from short code (with caching)"""
    if not redis_client:
        return None
    
    # Try Redis first
    try:
        cached_url = redis_client.get(f"url:{short_code}")
        if cached_url:
            return cached_url.decode()
    except redis.RedisError:
        pass
    
    return None


def resolve_short_url(db: Session, short_code: str, password: Optional[str] = None) -> Optional[str]:
    """Resolve short URL to long URL with validation"""
    
    url = URLRepository.get_by_short_code(db, short_code)
    
    if not url or not url.is_active:
        return None
    
    # Check expiry
    if url.expiry_date and url.expiry_date < datetime.utcnow():
        return None
    
    # Check password protection
    if url.password and url.password != password:
        return None
    
    URLRepository.increment_clicks(db, url.id)
    cache_set_url(short_code, url.long_url)
    
    return url.long_url


def update_short_url(
    db: Session,
    url_id: int,
    user_id: int,
    update_data: dict
) -> Optional[URL]:
    """Update a short URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != user_id:
        return None
    
    for key, value in update_data.items():
        if value is not None:
            setattr(url, key, value)
    
    return URLRepository.update(db, url)


def delete_short_url(db: Session, url_id: int, user_id: int) -> bool:
    """Delete a short URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != user_id:
        return False
    
    cache_delete_url(url.short_code)
    
    return URLRepository.delete(db, url_id)


def check_alias_availability(db: Session, alias: str) -> bool:
    """Check if a custom alias is available"""
    existing_alias = URLRepository.get_by_custom_alias(db, alias)
    existing_code = URLRepository.get_by_short_code(db, alias)
    return existing_alias is None and existing_code is None

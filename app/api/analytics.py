"""Analytics routes"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import AnalyticsSummary
from ..services.analytics_service import get_url_analytics
from ..services.repository import URLRepository
from .auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/{url_id}", response_model=AnalyticsSummary)
def get_analytics(
    url_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get analytics for a specific URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    analytics = get_url_analytics(db, url_id, current_user.id)
    
    if not analytics:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve analytics"
        )
    
    return analytics

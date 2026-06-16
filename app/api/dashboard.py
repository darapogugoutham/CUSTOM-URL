"""Dashboard routes"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import DashboardStats, DashboardResponse, TopPerformingLink, URLResponse
from ..services.analytics_service import get_dashboard_analytics
from ..services.repository import URLRepository, CampaignRepository
from .auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get dashboard statistics"""
    urls = URLRepository.get_user_urls(db, current_user.id)
    campaigns = CampaignRepository.get_user_campaigns(db, current_user.id)
    
    total_links = len(urls)
    total_clicks = sum(url.total_clicks for url in urls)
    active_campaigns = len(campaigns)
    qr_codes = sum(1 for url in urls if url.qr_code_path)
    
    avg_ctr = 0
    if urls:
        avg_ctr = sum((url.total_clicks / 100 * 100) if url.total_clicks > 0 else 0 for url in urls) / len(urls)
    
    return DashboardStats(
        total_links=total_links,
        total_clicks=total_clicks,
        active_campaigns=active_campaigns,
        qr_codes_generated=qr_codes,
        average_ctr=round(avg_ctr, 2)
    )


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get complete dashboard data"""
    urls = URLRepository.get_user_urls(db, current_user.id)
    campaigns = CampaignRepository.get_user_campaigns(db, current_user.id)
    
    # Stats
    total_links = len(urls)
    total_clicks = sum(url.total_clicks for url in urls)
    active_campaigns = len(campaigns)
    qr_codes = sum(1 for url in urls if url.qr_code_path)
    
    avg_ctr = 0
    if urls:
        avg_ctr = sum((url.total_clicks / 100 * 100) if url.total_clicks > 0 else 0 for url in urls) / len(urls)
    
    stats = DashboardStats(
        total_links=total_links,
        total_clicks=total_clicks,
        active_campaigns=active_campaigns,
        qr_codes_generated=qr_codes,
        average_ctr=round(avg_ctr, 2)
    )
    
    # Top links
    top_urls = sorted(urls, key=lambda x: x.total_clicks, reverse=True)[:5]
    top_links = [
        TopPerformingLink(
            id=url.id,
            short_code=url.short_code,
            long_url=url.long_url,
            total_clicks=url.total_clicks,
            ctr=round((url.total_clicks / 100 * 100), 2) if url.total_clicks > 0 else 0
        )
        for url in top_urls
    ]
    
    # Recent links
    recent_urls = sorted(urls, key=lambda x: x.created_at, reverse=True)[:10]
    
    return DashboardResponse(
        stats=stats,
        top_links=top_links,
        recent_links=recent_urls
    )

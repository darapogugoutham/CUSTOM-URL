"""Analytics service"""
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from collections import defaultdict, Counter
from ..models import Analytics, URL
from ..schemas import AnalyticsCreate, AnalyticsSummary
from .repository import AnalyticsRepository, URLRepository


def track_click(
    db: Session,
    short_code: str,
    ip_address: Optional[str] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    browser: Optional[str] = None,
    os: Optional[str] = None,
    device: Optional[str] = None,
    referrer: Optional[str] = None,
    user_agent: Optional[str] = None
) -> Optional[Analytics]:
    """Track a click event"""
    
    url = URLRepository.get_by_short_code(db, short_code)
    if not url:
        return None
    
    analytics = Analytics(
        url_id=url.id,
        user_id=url.user_id,
        ip_address=ip_address,
        country=country,
        city=city,
        browser=browser,
        os=os,
        device=device,
        referrer=referrer,
        user_agent=user_agent
    )
    
    return AnalyticsRepository.create(db, analytics)


def get_url_analytics(db: Session, url_id: int, user_id: int) -> Optional[AnalyticsSummary]:
    """Get comprehensive analytics for a URL"""
    
    url = URLRepository.get_by_id(db, url_id)
    if not url or url.user_id != user_id:
        return None
    
    analytics_list = AnalyticsRepository.get_url_analytics(db, url_id)
    
    if not analytics_list:
        return AnalyticsSummary(
            total_clicks=0,
            unique_clicks=0,
            ctr=0.0,
            top_referrers=[],
            top_countries=[],
            top_browsers=[],
            clicks_by_date=[]
        )
    
    # Calculate metrics
    total_clicks = url.total_clicks
    unique_ips = len(set(a.ip_address for a in analytics_list if a.ip_address))
    
    # CTR calculation (assuming 100 impressions for demo)
    ctr = (total_clicks / 100 * 100) if total_clicks > 0 else 0
    
    # Top referrers
    referrers = Counter(a.referrer for a in analytics_list if a.referrer)
    top_referrers = [
        {"referrer": ref, "count": count}
        for ref, count in referrers.most_common(5)
    ]
    
    # Top countries
    countries = Counter(a.country for a in analytics_list if a.country)
    top_countries = [
        {"country": country, "count": count}
        for country, count in countries.most_common(5)
    ]
    
    # Top browsers
    browsers = Counter(a.browser for a in analytics_list if a.browser)
    top_browsers = [
        {"browser": browser, "count": count}
        for browser, count in browsers.most_common(5)
    ]
    
    # Clicks by date
    clicks_by_date = defaultdict(int)
    for analytics in analytics_list:
        date_key = analytics.created_at.strftime("%Y-%m-%d")
        clicks_by_date[date_key] += 1
    
    clicks_by_date_list = [
        {"date": date, "clicks": count}
        for date, count in sorted(clicks_by_date.items())
    ]
    
    return AnalyticsSummary(
        total_clicks=total_clicks,
        unique_clicks=unique_ips,
        ctr=round(ctr, 2),
        top_referrers=top_referrers,
        top_countries=top_countries,
        top_browsers=top_browsers,
        clicks_by_date=clicks_by_date_list
    )


def get_dashboard_analytics(db: Session, user_id: int) -> Dict:
    """Get analytics for user dashboard"""
    
    urls = URLRepository.get_user_urls(db, user_id)
    
    total_clicks = sum(url.total_clicks for url in urls)
    total_links = len(urls)
    
    # Calculate average CTR
    avg_ctr = 0
    if urls:
        avg_ctr = sum((url.total_clicks / 100 * 100) for url in urls) / len(urls)
    
    # Top performing links
    top_links = sorted(urls, key=lambda x: x.total_clicks, reverse=True)[:5]
    
    return {
        "total_links": total_links,
        "total_clicks": total_clicks,
        "average_ctr": round(avg_ctr, 2),
        "top_links": top_links
    }

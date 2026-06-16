"""Celery configuration and tasks"""
from celery import Celery
import os
from dotenv import load_dotenv

load_dotenv()

celery_app = Celery(
    "smartlink",
    broker=os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/1"),
    backend=os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/2")
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)


@celery_app.task(name="process_analytics")
def process_analytics_batch(analytics_data: list):
    """Process batch of analytics data"""
    try:
        from ..database import SessionLocal
        from ..models import Analytics
        
        db = SessionLocal()
        for data in analytics_data:
            analytics = Analytics(**data)
            db.add(analytics)
        
        db.commit()
        return {"status": "success", "count": len(analytics_data)}
    except Exception as e:
        return {"status": "failed", "error": str(e)}
    finally:
        db.close()


@celery_app.task(name="generate_daily_report")
def generate_daily_report():
    """Generate daily analytics report"""
    try:
        from ..database import SessionLocal
        from ..models import URL, Analytics
        from datetime import datetime, timedelta
        
        db = SessionLocal()
        yesterday = datetime.utcnow() - timedelta(days=1)
        
        daily_analytics = db.query(Analytics).filter(
            Analytics.created_at >= yesterday
        ).all()
        
        return {
            "status": "success",
            "date": yesterday.strftime("%Y-%m-%d"),
            "total_clicks": len(daily_analytics)
        }
    except Exception as e:
        return {"status": "failed", "error": str(e)}
    finally:
        db.close()


@celery_app.task(name="cleanup_expired_urls")
def cleanup_expired_urls():
    """Remove expired URLs"""
    try:
        from ..database import SessionLocal
        from ..models import URL
        from datetime import datetime
        
        db = SessionLocal()
        expired_urls = db.query(URL).filter(
            URL.expiry_date < datetime.utcnow(),
            URL.expiry_date.isnot(None)
        ).all()
        
        count = len(expired_urls)
        for url in expired_urls:
            db.delete(url)
        
        db.commit()
        return {"status": "success", "deleted_count": count}
    except Exception as e:
        return {"status": "failed", "error": str(e)}
    finally:
        db.close()

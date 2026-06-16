"""Repository pattern for database operations"""
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models import User, URL, Analytics, Campaign, QRCode


class UserRepository:
    @staticmethod
    def get_by_id(db: Session, user_id: int) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_by_username(db: Session, username: str) -> Optional[User]:
        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def create(db: Session, user: User) -> User:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update(db: Session, user: User) -> User:
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete(db: Session, user_id: int) -> bool:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            db.delete(user)
            db.commit()
            return True
        return False


class URLRepository:
    @staticmethod
    def get_by_id(db: Session, url_id: int) -> Optional[URL]:
        return db.query(URL).filter(URL.id == url_id).first()

    @staticmethod
    def get_by_short_code(db: Session, short_code: str) -> Optional[URL]:
        return db.query(URL).filter(URL.short_code == short_code).first()

    @staticmethod
    def get_by_custom_alias(db: Session, alias: str) -> Optional[URL]:
        return db.query(URL).filter(URL.custom_alias == alias).first()

    @staticmethod
    def get_user_urls(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[URL]:
        return db.query(URL).filter(URL.user_id == user_id).offset(skip).limit(limit).all()

    @staticmethod
    def get_active_urls(db: Session, user_id: int) -> List[URL]:
        return db.query(URL).filter(URL.user_id == user_id, URL.is_active == True).all()

    @staticmethod
    def create(db: Session, url: URL) -> URL:
        db.add(url)
        db.commit()
        db.refresh(url)
        return url

    @staticmethod
    def update(db: Session, url: URL) -> URL:
        db.commit()
        db.refresh(url)
        return url

    @staticmethod
    def delete(db: Session, url_id: int) -> bool:
        url = db.query(URL).filter(URL.id == url_id).first()
        if url:
            db.delete(url)
            db.commit()
            return True
        return False

    @staticmethod
    def increment_clicks(db: Session, url_id: int) -> None:
        url = db.query(URL).filter(URL.id == url_id).first()
        if url:
            url.total_clicks += 1
            db.commit()


class AnalyticsRepository:
    @staticmethod
    def create(db: Session, analytics: Analytics) -> Analytics:
        db.add(analytics)
        db.commit()
        db.refresh(analytics)
        return analytics

    @staticmethod
    def get_url_analytics(db: Session, url_id: int, skip: int = 0, limit: int = 1000) -> List[Analytics]:
        return db.query(Analytics).filter(Analytics.url_id == url_id).offset(skip).limit(limit).all()

    @staticmethod
    def get_analytics_count(db: Session, url_id: int) -> int:
        return db.query(Analytics).filter(Analytics.url_id == url_id).count()


class CampaignRepository:
    @staticmethod
    def get_by_id(db: Session, campaign_id: int) -> Optional[Campaign]:
        return db.query(Campaign).filter(Campaign.id == campaign_id).first()

    @staticmethod
    def get_user_campaigns(db: Session, user_id: int) -> List[Campaign]:
        return db.query(Campaign).filter(Campaign.user_id == user_id).all()

    @staticmethod
    def create(db: Session, campaign: Campaign) -> Campaign:
        db.add(campaign)
        db.commit()
        db.refresh(campaign)
        return campaign

    @staticmethod
    def update(db: Session, campaign: Campaign) -> Campaign:
        db.commit()
        db.refresh(campaign)
        return campaign

    @staticmethod
    def delete(db: Session, campaign_id: int) -> bool:
        campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
        if campaign:
            db.delete(campaign)
            db.commit()
            return True
        return False


class QRCodeRepository:
    @staticmethod
    def create(db: Session, qr_code: QRCode) -> QRCode:
        db.add(qr_code)
        db.commit()
        db.refresh(qr_code)
        return qr_code

    @staticmethod
    def get_by_url_id(db: Session, url_id: int) -> Optional[QRCode]:
        return db.query(QRCode).filter(QRCode.url_id == url_id).first()

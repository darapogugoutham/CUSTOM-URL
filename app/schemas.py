from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime


# ==================== User Schemas ====================
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str

    @field_validator('password')
    def password_valid(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        return v


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==================== URL Schemas ====================
class URLCreate(BaseModel):
    long_url: str
    custom_alias: Optional[str] = None
    password: Optional[str] = None
    expiry_date: Optional[datetime] = None
    campaign_id: Optional[int] = None
    generate_qr: bool = False

    @field_validator('long_url')
    def url_valid(cls, v):
        if not v.startswith(('http://', 'https://')):
            raise ValueError('URL must start with http:// or https://')
        return v
    
    @field_validator('custom_alias')
    def alias_valid(cls, v):
        if v:
            if len(v) < 3:
                raise ValueError('Alias must be at least 3 characters')
            if not v.replace('-', '').replace('_', '').isalnum():
                raise ValueError('Only letters, numbers, hyphens and underscores allowed')
        return v


class URLUpdate(BaseModel):
    custom_alias: Optional[str] = None
    password: Optional[str] = None
    expiry_date: Optional[datetime] = None
    campaign_id: Optional[int] = None


class URLResponse(BaseModel):
    id: int
    short_code: Optional[str]
    long_url: str
    custom_alias: Optional[str]
    is_custom: bool
    total_clicks: int
    unique_clicks: int
    qr_code_path: Optional[str]
    created_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


class URLDetailResponse(URLResponse):
    user_id: int
    campaign_id: Optional[int]
    expiry_date: Optional[datetime]
    updated_at: datetime
    is_custom: bool


# ==================== Analytics Schemas ====================
class AnalyticsCreate(BaseModel):
    url_id: int
    ip_address: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    device: Optional[str] = None
    referrer: Optional[str] = None
    user_agent: Optional[str] = None


class AnalyticsResponse(BaseModel):
    id: int
    url_id: int
    country: Optional[str]
    city: Optional[str]
    browser: Optional[str]
    os: Optional[str]
    device: Optional[str]
    referrer: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class AnalyticsSummary(BaseModel):
    total_clicks: int
    unique_clicks: int
    ctr: float
    top_referrers: List[dict]
    top_countries: List[dict]
    top_browsers: List[dict]
    clicks_by_date: List[dict]


# ==================== Campaign Schemas ====================
class CampaignCreate(BaseModel):
    name: str
    description: Optional[str] = None
    source: Optional[str] = None
    medium: Optional[str] = None
    utm_campaign: Optional[str] = None


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    source: Optional[str] = None
    medium: Optional[str] = None
    utm_campaign: Optional[str] = None


class CampaignResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    source: Optional[str]
    medium: Optional[str]
    utm_campaign: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CampaignDetailResponse(CampaignResponse):
    urls: List[URLResponse]


# ==================== QR Code Schemas ====================
class QRCodeResponse(BaseModel):
    id: int
    url_id: int
    file_path: str
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== Auth Schemas ====================
class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshTokenRequest(BaseModel):
    token: str


# ==================== Dashboard Schemas ====================
class DashboardStats(BaseModel):
    total_links: int
    total_clicks: int
    active_campaigns: int
    qr_codes_generated: int
    average_ctr: float


class TopPerformingLink(BaseModel):
    id: int
    short_code: str
    long_url: str
    total_clicks: int
    ctr: float


class DashboardResponse(BaseModel):
    stats: DashboardStats
    top_links: List[TopPerformingLink]
    recent_links: List[URLResponse]

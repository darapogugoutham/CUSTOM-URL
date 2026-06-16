"""QR Code generation service"""
import qrcode
import os
from io import BytesIO
from typing import Optional
from sqlalchemy.orm import Session
from ..models import QRCode, URL
from ..core.config import settings
from .repository import QRCodeRepository, URLRepository


def generate_qr_code(db: Session, url_id: int, user_id: int) -> Optional[str]:
    """Generate QR code for a URL"""
    
    url = URLRepository.get_by_id(db, url_id)
    if not url or url.user_id != user_id:
        return None
    
    # Check if QR code already exists
    existing_qr = QRCodeRepository.get_by_url_id(db, url_id)
    if existing_qr:
        return existing_qr.file_path
    
    # Create QR code
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=settings.QR_CODE_SIZE,
        border=settings.QR_CODE_BORDER,
    )
    
    # Generate QR code for the short URL
    short_url = f"{settings.SHORT_URL_BASE}/{url.short_code}"
    qr.add_data(short_url)
    qr.make(fit=True)
    
    # Create image
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Create directory if it doesn't exist
    os.makedirs(settings.QR_CODE_DIR, exist_ok=True)
    
    # Save image
    filename = f"{url.short_code}_qr.png"
    file_path = os.path.join(settings.QR_CODE_DIR, filename)
    img.save(file_path)
    
    # Store in database
    qr_code = QRCode(
        url_id=url_id,
        file_path=file_path
    )
    
    qr_code = QRCodeRepository.create(db, qr_code)
    
    # Update URL with QR code path
    url.qr_code_path = file_path
    URLRepository.update(db, url)
    
    return file_path


def get_qr_code_bytes(db: Session, url_id: int) -> Optional[bytes]:
    """Get QR code as bytes"""
    
    qr_code = QRCodeRepository.get_by_url_id(db, url_id)
    if not qr_code or not os.path.exists(qr_code.file_path):
        return None
    
    with open(qr_code.file_path, 'rb') as f:
        return f.read()

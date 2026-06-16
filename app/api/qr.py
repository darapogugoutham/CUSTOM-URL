"""QR Code routes"""
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..services.qr_code_service import generate_qr_code, get_qr_code_bytes
from ..services.repository import URLRepository
from .auth import get_current_user

router = APIRouter(prefix="/qr", tags=["qr-code"])


@router.post("/{url_id}/generate")
def generate_qr(
    url_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Generate QR code for a URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    file_path = generate_qr_code(db, url_id, current_user.id)
    
    if not file_path:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate QR code"
        )
    
    return {"qr_code_path": file_path}


@router.get("/{url_id}")
def get_qr(
    url_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get QR code image for a URL"""
    url = URLRepository.get_by_id(db, url_id)
    
    if not url or url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )
    
    qr_bytes = get_qr_code_bytes(db, url_id)
    
    if not qr_bytes:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QR code not found"
        )
    
    return Response(content=qr_bytes, media_type="image/png")

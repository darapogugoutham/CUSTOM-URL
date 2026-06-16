"""User service"""
from sqlalchemy.orm import Session
from typing import Optional
from ..models import User
from ..schemas import UserCreate
from ..core.security import hash_password, verify_password
from .repository import UserRepository


def create_user(db: Session, user_data: UserCreate) -> Optional[User]:
    """Create a new user"""
    
    # Check if user already exists
    existing_user = UserRepository.get_by_email(db, user_data.email)
    if existing_user:
        raise ValueError("User with this email already exists")
    
    existing_user = UserRepository.get_by_username(db, user_data.username)
    if existing_user:
        raise ValueError("User with this username already exists")
    
    # Hash password
    hashed_password = hash_password(user_data.password)
    
    # Create user
    user = User(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=hashed_password
    )
    
    return UserRepository.create(db, user)


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """Authenticate user"""
    user = UserRepository.get_by_email(db, email)
    if not user:
        return None
    
    if not verify_password(password, user.hashed_password):
        return None
    
    if not user.is_active:
        return None
    
    return user


def get_user(db: Session, user_id: int) -> Optional[User]:
    """Get user by ID"""
    return UserRepository.get_by_id(db, user_id)


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Get user by email"""
    return UserRepository.get_by_email(db, email)


def update_user(db: Session, user_id: int, update_data: dict) -> Optional[User]:
    """Update user data"""
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        return None
    
    # Update password if provided
    if "password" in update_data and update_data["password"]:
        update_data["hashed_password"] = hash_password(update_data.pop("password"))
    
    for key, value in update_data.items():
        if value is not None and hasattr(user, key):
            setattr(user, key, value)
    
    return UserRepository.update(db, user)


def delete_user(db: Session, user_id: int) -> bool:
    """Delete user"""
    return UserRepository.delete(db, user_id)

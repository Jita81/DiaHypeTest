"""
SQLAlchemy ORM models for the sleep assessment application
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime

from database import Base


class User(Base):
    """User model for authentication and data association"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship to sleep sessions
    sleep_sessions = relationship("SleepSession", back_populates="user", cascade="all, delete-orphan")


class SleepSession(Base):
    """Sleep session model for tracking individual sleep periods"""
    __tablename__ = "sleep_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Sleep timing
    bed_time = Column(DateTime, nullable=False)
    wake_time = Column(DateTime, nullable=False)
    duration_hours = Column(Float, nullable=False)
    
    # Subjective ratings (1-10 scale)
    quality_rating = Column(Integer, nullable=False)  # Sleep quality
    mood_rating = Column(Integer, nullable=True)  # Mood after waking
    energy_level = Column(Integer, nullable=True)  # Energy level during the day
    
    # Additional notes
    notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship to user
    user = relationship("User", back_populates="sleep_sessions")

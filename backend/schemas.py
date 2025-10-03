"""
Pydantic schemas for request/response validation and serialization
"""

from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List, Dict
from datetime import datetime


class UserCreate(BaseModel):
    """Schema for user registration"""
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=8)


class UserResponse(BaseModel):
    """Schema for user response"""
    id: int
    email: str
    username: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Schema for authentication token"""
    access_token: str
    token_type: str
    user: Dict


class SleepSessionCreate(BaseModel):
    """Schema for creating/updating a sleep session"""
    bed_time: datetime
    wake_time: datetime
    quality_rating: int = Field(..., ge=1, le=10, description="Sleep quality rating (1-10)")
    mood_rating: Optional[int] = Field(None, ge=1, le=10, description="Mood rating (1-10)")
    energy_level: Optional[int] = Field(None, ge=1, le=10, description="Energy level (1-10)")
    notes: Optional[str] = Field(None, max_length=1000)
    
    @field_validator('quality_rating', 'mood_rating', 'energy_level')
    @classmethod
    def validate_ratings(cls, v, info):
        """Ensure ratings are within valid range"""
        if v is not None and (v < 1 or v > 10):
            raise ValueError(f'{info.field_name} must be between 1 and 10')
        return v


class SleepSessionResponse(BaseModel):
    """Schema for sleep session response"""
    id: int
    user_id: int
    bed_time: datetime
    wake_time: datetime
    duration_hours: float
    quality_rating: int
    mood_rating: Optional[int]
    energy_level: Optional[int]
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class SleepStatistics(BaseModel):
    """Schema for sleep statistics"""
    average_duration: float
    average_quality: float
    average_mood: Optional[float]
    average_energy: Optional[float]
    total_sessions: int
    consistency_score: float  # 0-100
    sleep_debt_hours: float  # Cumulative difference from recommended 7-9 hours


class SleepTrend(BaseModel):
    """Schema for sleep trend data"""
    date: str
    duration: float
    quality: int
    mood: Optional[int]
    energy: Optional[int]


class SleepAnalysis(BaseModel):
    """Schema for comprehensive sleep analysis"""
    period_days: int
    statistics: SleepStatistics
    trends: List[SleepTrend]
    patterns: Dict[str, any]  # Day of week patterns, etc.


class HealthInsight(BaseModel):
    """Schema for individual health insight"""
    category: str
    severity: str  # "info", "warning", "critical"
    title: str
    description: str
    recommendation: str


class HealthInsights(BaseModel):
    """Schema for health insights collection"""
    overall_score: float  # 0-100
    insights: List[HealthInsight]
    correlations: Dict[str, float]  # Correlation between sleep and health metrics

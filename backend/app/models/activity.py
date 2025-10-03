"""
Data models for physical activity assessment.

This module contains Pydantic models for validating and serializing
physical activity data and diabetes risk assessments.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime
from enum import Enum


class ActivityIntensity(str, Enum):
    """Enum for different types of physical activity intensity levels."""
    SEDENTARY = "sedentary"
    LIGHT = "light"
    MODERATE = "moderate"
    VIGOROUS = "vigorous"


class ActivityLevel(str, Enum):
    """Overall physical activity level classification."""
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"


class DiabetesRiskLevel(str, Enum):
    """Diabetes risk level based on physical activity."""
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    VERY_HIGH = "very_high"


class PhysicalActivityInput(BaseModel):
    """
    Input model for physical activity assessment questionnaire.
    
    Based on International Physical Activity Questionnaire (IPAQ) principles.
    All time values are in minutes per week.
    """
    # Vigorous activities (e.g., running, aerobics, fast cycling)
    vigorous_days: int = Field(
        ge=0, le=7,
        description="Number of days per week engaging in vigorous activities"
    )
    vigorous_minutes_per_day: int = Field(
        ge=0, le=1440,
        description="Average minutes per day of vigorous activity"
    )
    
    # Moderate activities (e.g., brisk walking, leisurely cycling, doubles tennis)
    moderate_days: int = Field(
        ge=0, le=7,
        description="Number of days per week engaging in moderate activities"
    )
    moderate_minutes_per_day: int = Field(
        ge=0, le=1440,
        description="Average minutes per day of moderate activity"
    )
    
    # Walking
    walking_days: int = Field(
        ge=0, le=7,
        description="Number of days per week walking for at least 10 minutes"
    )
    walking_minutes_per_day: int = Field(
        ge=0, le=1440,
        description="Average minutes per day of walking"
    )
    
    # Sitting time (sedentary behavior)
    sitting_hours_per_day: float = Field(
        ge=0, le=24,
        description="Average hours per day spent sitting"
    )
    
    # Additional risk factors for diabetes assessment
    age: int = Field(ge=18, le=120, description="Age in years")
    bmi: Optional[float] = Field(None, ge=10, le=100, description="Body Mass Index")
    family_history_diabetes: bool = Field(
        default=False,
        description="Family history of diabetes (parent or sibling)"
    )

    @validator('vigorous_days', 'moderate_days', 'walking_days')
    def validate_days(cls, v):
        """Ensure days per week is between 0 and 7."""
        if v < 0 or v > 7:
            raise ValueError('Days must be between 0 and 7')
        return v


class ActivityMetrics(BaseModel):
    """
    Calculated metrics from physical activity data.
    
    MET (Metabolic Equivalent of Task) values:
    - Vigorous activity: 8.0 METs
    - Moderate activity: 4.0 METs
    - Walking: 3.3 METs
    """
    total_vigorous_minutes_per_week: int
    total_moderate_minutes_per_week: int
    total_walking_minutes_per_week: int
    total_active_minutes_per_week: int
    
    # MET-minutes per week (standard measure of physical activity)
    vigorous_met_minutes: float
    moderate_met_minutes: float
    walking_met_minutes: float
    total_met_minutes: float
    
    # Sedentary time
    sitting_hours_per_day: float
    
    # Overall classification
    activity_level: ActivityLevel


class DiabetesRiskAssessment(BaseModel):
    """
    Comprehensive diabetes risk assessment based on physical activity.
    
    Risk is calculated using:
    - Physical activity levels (MET-minutes per week)
    - Age
    - BMI
    - Family history
    - Sedentary behavior
    """
    risk_level: DiabetesRiskLevel
    risk_score: float = Field(ge=0, le=100, description="Risk score from 0-100")
    
    # Contributing factors
    activity_level: ActivityLevel
    activity_contribution: str
    age_contribution: str
    bmi_contribution: Optional[str] = None
    sedentary_contribution: str
    family_history_contribution: str
    
    # Protective effect of exercise
    risk_reduction_percentage: float = Field(
        description="Percentage reduction in diabetes risk due to physical activity"
    )
    
    # Recommendations
    recommendations: list[str]
    
    # Additional insights
    meets_who_guidelines: bool = Field(
        description="Whether activity meets WHO physical activity guidelines"
    )
    
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ActivityAssessmentResponse(BaseModel):
    """
    Complete response for physical activity assessment.
    
    Contains both activity metrics and diabetes risk assessment.
    """
    metrics: ActivityMetrics
    risk_assessment: DiabetesRiskAssessment
    
    class Config:
        json_schema_extra = {
            "example": {
                "metrics": {
                    "total_vigorous_minutes_per_week": 90,
                    "total_moderate_minutes_per_week": 150,
                    "total_walking_minutes_per_week": 210,
                    "total_active_minutes_per_week": 450,
                    "vigorous_met_minutes": 720,
                    "moderate_met_minutes": 600,
                    "walking_met_minutes": 693,
                    "total_met_minutes": 2013,
                    "sitting_hours_per_day": 6,
                    "activity_level": "high"
                },
                "risk_assessment": {
                    "risk_level": "low",
                    "risk_score": 25,
                    "activity_level": "high",
                    "activity_contribution": "High activity level significantly reduces risk",
                    "age_contribution": "Age is a moderate risk factor",
                    "bmi_contribution": "BMI is within healthy range",
                    "sedentary_contribution": "Sedentary time is acceptable",
                    "family_history_contribution": "No family history",
                    "risk_reduction_percentage": 42,
                    "recommendations": ["Maintain current activity levels"],
                    "meets_who_guidelines": True,
                    "timestamp": "2025-10-03T12:00:00"
                }
            }
        }

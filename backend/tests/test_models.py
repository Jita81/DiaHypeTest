"""
Unit tests for Pydantic models.

Tests cover:
- Model validation
- Field constraints
- Default values
- Type checking
"""

import pytest
from pydantic import ValidationError
from app.models.activity import (
    PhysicalActivityInput,
    ActivityMetrics,
    DiabetesRiskAssessment,
    ActivityLevel,
    DiabetesRiskLevel,
    ActivityAssessmentResponse,
)
from datetime import datetime


class TestPhysicalActivityInputValidation:
    """Test suite for PhysicalActivityInput model validation."""
    
    def test_valid_input(self):
        """Test that valid input passes validation."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 4,
            "moderate_minutes_per_day": 40,
            "walking_days": 5,
            "walking_minutes_per_day": 30,
            "sitting_hours_per_day": 6.0,
            "age": 35,
            "bmi": 24.5,
            "family_history_diabetes": False
        }
        
        activity = PhysicalActivityInput(**data)
        assert activity.vigorous_days == 3
        assert activity.age == 35
        assert activity.bmi == 24.5
    
    def test_days_upper_bound_validation(self):
        """Test that days cannot exceed 7."""
        with pytest.raises(ValidationError) as exc_info:
            PhysicalActivityInput(
                vigorous_days=8,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=40
            )
        
        errors = exc_info.value.errors()
        assert any("vigorous_days" in str(error) for error in errors)
    
    def test_days_lower_bound_validation(self):
        """Test that days cannot be negative."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=-1,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=40
            )
    
    def test_minutes_validation(self):
        """Test that minutes cannot be negative."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=3,
                vigorous_minutes_per_day=-10,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=40
            )
    
    def test_age_minimum_validation(self):
        """Test that age must be at least 18."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=3,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=15
            )
    
    def test_age_maximum_validation(self):
        """Test that age cannot exceed 120."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=3,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=125
            )
    
    def test_bmi_optional(self):
        """Test that BMI is optional."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "family_history_diabetes": False
        }
        
        activity = PhysicalActivityInput(**data)
        assert activity.bmi is None
    
    def test_bmi_validation(self):
        """Test BMI range validation."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=3,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=40,
                bmi=100.0  # Invalid: too high
            )
    
    def test_sitting_hours_validation(self):
        """Test sitting hours range validation."""
        with pytest.raises(ValidationError):
            PhysicalActivityInput(
                vigorous_days=3,
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=25.0,  # Invalid: > 24
                age=40
            )
    
    def test_family_history_default(self):
        """Test that family_history_diabetes has proper default."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
        }
        
        activity = PhysicalActivityInput(**data)
        assert activity.family_history_diabetes is False


class TestActivityMetrics:
    """Test suite for ActivityMetrics model."""
    
    def test_activity_metrics_creation(self):
        """Test ActivityMetrics model creation."""
        metrics = ActivityMetrics(
            total_vigorous_minutes_per_week=90,
            total_moderate_minutes_per_week=180,
            total_walking_minutes_per_week=150,
            total_active_minutes_per_week=420,
            vigorous_met_minutes=720.0,
            moderate_met_minutes=720.0,
            walking_met_minutes=495.0,
            total_met_minutes=1935.0,
            sitting_hours_per_day=6.0,
            activity_level=ActivityLevel.HIGH
        )
        
        assert metrics.total_met_minutes == 1935.0
        assert metrics.activity_level == ActivityLevel.HIGH
        assert metrics.total_active_minutes_per_week == 420


class TestDiabetesRiskAssessment:
    """Test suite for DiabetesRiskAssessment model."""
    
    def test_risk_assessment_creation(self):
        """Test DiabetesRiskAssessment model creation."""
        risk = DiabetesRiskAssessment(
            risk_level=DiabetesRiskLevel.LOW,
            risk_score=25.0,
            activity_level=ActivityLevel.HIGH,
            activity_contribution="High activity level",
            age_contribution="Age is not a significant risk factor",
            bmi_contribution="BMI is within healthy range",
            sedentary_contribution="Low sedentary time",
            family_history_contribution="No family history",
            risk_reduction_percentage=35.0,
            recommendations=["Continue current activity level"],
            meets_who_guidelines=True,
            timestamp=datetime.utcnow()
        )
        
        assert risk.risk_level == DiabetesRiskLevel.LOW
        assert risk.risk_score == 25.0
        assert risk.meets_who_guidelines is True
        assert len(risk.recommendations) > 0


class TestActivityAssessmentResponse:
    """Test suite for ActivityAssessmentResponse model."""
    
    def test_response_structure(self):
        """Test complete response structure."""
        metrics = ActivityMetrics(
            total_vigorous_minutes_per_week=90,
            total_moderate_minutes_per_week=180,
            total_walking_minutes_per_week=150,
            total_active_minutes_per_week=420,
            vigorous_met_minutes=720.0,
            moderate_met_minutes=720.0,
            walking_met_minutes=495.0,
            total_met_minutes=1935.0,
            sitting_hours_per_day=6.0,
            activity_level=ActivityLevel.HIGH
        )
        
        risk = DiabetesRiskAssessment(
            risk_level=DiabetesRiskLevel.LOW,
            risk_score=25.0,
            activity_level=ActivityLevel.HIGH,
            activity_contribution="High activity",
            age_contribution="Low risk",
            bmi_contribution="Healthy",
            sedentary_contribution="Low",
            family_history_contribution="None",
            risk_reduction_percentage=35.0,
            recommendations=["Maintain"],
            meets_who_guidelines=True,
            timestamp=datetime.utcnow()
        )
        
        response = ActivityAssessmentResponse(
            metrics=metrics,
            risk_assessment=risk
        )
        
        assert response.metrics.total_met_minutes == 1935.0
        assert response.risk_assessment.risk_level == DiabetesRiskLevel.LOW

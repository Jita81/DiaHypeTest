"""
Unit tests for the ActivityCalculator service.

Tests cover:
- MET-minutes calculation
- Activity level classification
- Diabetes risk assessment
- Edge cases and boundary conditions
"""

import pytest
from app.services.activity_calculator import ActivityCalculator
from app.models.activity import (
    PhysicalActivityInput,
    ActivityLevel,
    DiabetesRiskLevel,
)


class TestActivityMetrics:
    """Test suite for activity metrics calculation."""
    
    def test_high_activity_calculation(self, sample_activity_input_high):
        """Test calculation for high activity level."""
        activity_input = PhysicalActivityInput(**sample_activity_input_high)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        
        # Verify total minutes
        assert metrics.total_vigorous_minutes_per_week == 90  # 3 days * 30 min
        assert metrics.total_moderate_minutes_per_week == 180  # 4 days * 45 min
        assert metrics.total_walking_minutes_per_week == 150  # 5 days * 30 min
        assert metrics.total_active_minutes_per_week == 420
        
        # Verify MET-minutes
        assert metrics.vigorous_met_minutes == 720.0  # 90 * 8.0
        assert metrics.moderate_met_minutes == 720.0  # 180 * 4.0
        assert metrics.walking_met_minutes == 495.0  # 150 * 3.3
        assert metrics.total_met_minutes == 1935.0
        
        # Verify classification
        assert metrics.activity_level == ActivityLevel.HIGH
    
    def test_moderate_activity_calculation(self, sample_activity_input_moderate):
        """Test calculation for moderate activity level."""
        activity_input = PhysicalActivityInput(**sample_activity_input_moderate)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        
        assert metrics.total_vigorous_minutes_per_week == 0
        assert metrics.total_moderate_minutes_per_week == 120  # 3 days * 40 min
        assert metrics.total_walking_minutes_per_week == 100  # 4 days * 25 min
        
        # MET-minutes: (120 * 4.0) + (100 * 3.3) = 480 + 330 = 810
        assert metrics.total_met_minutes == 810.0
        assert metrics.activity_level == ActivityLevel.MODERATE
    
    def test_low_activity_calculation(self, sample_activity_input_low):
        """Test calculation for low activity level."""
        activity_input = PhysicalActivityInput(**sample_activity_input_low)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        
        assert metrics.total_moderate_minutes_per_week == 20
        assert metrics.total_walking_minutes_per_week == 30
        
        # MET-minutes: (20 * 4.0) + (30 * 3.3) = 80 + 99 = 179
        assert metrics.total_met_minutes == 179.0
        assert metrics.activity_level == ActivityLevel.LOW
    
    def test_sedentary_calculation(self, sample_activity_input_sedentary):
        """Test calculation for sedentary lifestyle."""
        activity_input = PhysicalActivityInput(**sample_activity_input_sedentary)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        
        assert metrics.total_active_minutes_per_week == 10
        assert metrics.total_met_minutes == 33.0  # 10 * 3.3
        assert metrics.activity_level == ActivityLevel.LOW


class TestActivityLevelClassification:
    """Test suite for activity level classification."""
    
    def test_low_threshold(self):
        """Test classification at low activity threshold."""
        assert ActivityCalculator._classify_activity_level(0) == ActivityLevel.LOW
        assert ActivityCalculator._classify_activity_level(299) == ActivityLevel.LOW
        assert ActivityCalculator._classify_activity_level(599) == ActivityLevel.LOW
    
    def test_moderate_threshold(self):
        """Test classification at moderate activity threshold."""
        assert ActivityCalculator._classify_activity_level(600) == ActivityLevel.MODERATE
        assert ActivityCalculator._classify_activity_level(900) == ActivityLevel.MODERATE
        assert ActivityCalculator._classify_activity_level(1199) == ActivityLevel.MODERATE
    
    def test_high_threshold(self):
        """Test classification at high activity threshold."""
        assert ActivityCalculator._classify_activity_level(1200) == ActivityLevel.HIGH
        assert ActivityCalculator._classify_activity_level(2000) == ActivityLevel.HIGH
        assert ActivityCalculator._classify_activity_level(5000) == ActivityLevel.HIGH


class TestDiabetesRiskAssessment:
    """Test suite for diabetes risk assessment."""
    
    def test_low_risk_young_active(self, sample_activity_input_high):
        """Test low risk assessment for young, active individual."""
        activity_input = PhysicalActivityInput(**sample_activity_input_high)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        assert risk.risk_level == DiabetesRiskLevel.LOW
        assert risk.activity_level == ActivityLevel.HIGH
        assert risk.meets_who_guidelines is True
        assert risk.risk_reduction_percentage > 20
        assert len(risk.recommendations) > 0
    
    def test_moderate_risk(self, sample_activity_input_moderate):
        """Test moderate risk assessment."""
        activity_input = PhysicalActivityInput(**sample_activity_input_moderate)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        # With age 50, BMI 26.5, moderate activity
        assert risk.risk_level in [DiabetesRiskLevel.LOW, DiabetesRiskLevel.MODERATE]
        assert risk.activity_level == ActivityLevel.MODERATE
        assert risk.meets_who_guidelines is True
    
    def test_high_risk_sedentary(self, sample_activity_input_sedentary):
        """Test high risk assessment for sedentary individual."""
        activity_input = PhysicalActivityInput(**sample_activity_input_sedentary)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        # Age 65, BMI 35, family history, very low activity
        assert risk.risk_level in [DiabetesRiskLevel.HIGH, DiabetesRiskLevel.VERY_HIGH]
        assert risk.activity_level == ActivityLevel.LOW
        assert risk.meets_who_guidelines is False
        assert any("healthcare provider" in rec.lower() for rec in risk.recommendations)
    
    def test_family_history_impact(self):
        """Test that family history increases risk."""
        base_data = {
            "vigorous_days": 2,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 5,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 45,
            "bmi": 24.0,
            "family_history_diabetes": False
        }
        
        # Without family history
        input_no_history = PhysicalActivityInput(**base_data)
        metrics_no_history = ActivityCalculator.calculate_metrics(input_no_history)
        risk_no_history = ActivityCalculator.assess_diabetes_risk(input_no_history, metrics_no_history)
        
        # With family history
        base_data["family_history_diabetes"] = True
        input_with_history = PhysicalActivityInput(**base_data)
        metrics_with_history = ActivityCalculator.calculate_metrics(input_with_history)
        risk_with_history = ActivityCalculator.assess_diabetes_risk(input_with_history, metrics_with_history)
        
        # Risk should be higher with family history
        assert risk_with_history.risk_score > risk_no_history.risk_score
    
    def test_age_risk_contribution(self):
        """Test that age increases risk appropriately."""
        base_data = {
            "vigorous_days": 2,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 3,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "bmi": 24.0,
            "family_history_diabetes": False
        }
        
        # Young adult
        base_data["age"] = 30
        input_young = PhysicalActivityInput(**base_data)
        metrics_young = ActivityCalculator.calculate_metrics(input_young)
        risk_young = ActivityCalculator.assess_diabetes_risk(input_young, metrics_young)
        
        # Older adult
        base_data["age"] = 70
        input_old = PhysicalActivityInput(**base_data)
        metrics_old = ActivityCalculator.calculate_metrics(input_old)
        risk_old = ActivityCalculator.assess_diabetes_risk(input_old, metrics_old)
        
        # Risk should increase with age
        assert risk_old.risk_score > risk_young.risk_score


class TestEdgeCases:
    """Test suite for edge cases and boundary conditions."""
    
    def test_zero_activity(self):
        """Test with completely sedentary input."""
        data = {
            "vigorous_days": 0,
            "vigorous_minutes_per_day": 0,
            "moderate_days": 0,
            "moderate_minutes_per_day": 0,
            "walking_days": 0,
            "walking_minutes_per_day": 0,
            "sitting_hours_per_day": 16.0,
            "age": 50,
            "bmi": 30.0,
            "family_history_diabetes": False
        }
        
        activity_input = PhysicalActivityInput(**data)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        assert metrics.total_met_minutes == 0
        assert metrics.activity_level == ActivityLevel.LOW
        assert risk.meets_who_guidelines is False
    
    def test_maximum_activity(self):
        """Test with very high activity levels."""
        data = {
            "vigorous_days": 7,
            "vigorous_minutes_per_day": 90,
            "moderate_days": 7,
            "moderate_minutes_per_day": 60,
            "walking_days": 7,
            "walking_minutes_per_day": 60,
            "sitting_hours_per_day": 2.0,
            "age": 25,
            "bmi": 21.0,
            "family_history_diabetes": False
        }
        
        activity_input = PhysicalActivityInput(**data)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        assert metrics.total_met_minutes > 3000
        assert metrics.activity_level == ActivityLevel.HIGH
        assert risk.risk_level == DiabetesRiskLevel.LOW
    
    def test_bmi_not_provided(self):
        """Test risk assessment without BMI."""
        data = {
            "vigorous_days": 2,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "family_history_diabetes": False
        }
        
        activity_input = PhysicalActivityInput(**data)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        assert risk.bmi_contribution is None
        assert risk.risk_score is not None
    
    def test_invalid_days_validation(self):
        """Test validation of days per week."""
        with pytest.raises(ValueError):
            PhysicalActivityInput(
                vigorous_days=8,  # Invalid: > 7
                vigorous_minutes_per_day=30,
                moderate_days=3,
                moderate_minutes_per_day=30,
                walking_days=4,
                walking_minutes_per_day=20,
                sitting_hours_per_day=6.0,
                age=40
            )
    
    def test_recommendations_include_activity_specific(self, sample_activity_input_low):
        """Test that recommendations are activity-level specific."""
        activity_input = PhysicalActivityInput(**sample_activity_input_low)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        # Low activity should recommend increasing activity
        recommendations_text = " ".join(risk.recommendations).lower()
        assert any(word in recommendations_text for word in ["increase", "aim", "start"])
    
    def test_recommendations_include_sedentary(self):
        """Test that high sedentary time generates relevant recommendations."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 12.0,  # Very high
            "age": 40,
            "bmi": 24.0,
            "family_history_diabetes": False
        }
        
        activity_input = PhysicalActivityInput(**data)
        metrics = ActivityCalculator.calculate_metrics(activity_input)
        risk = ActivityCalculator.assess_diabetes_risk(activity_input, metrics)
        
        recommendations_text = " ".join(risk.recommendations).lower()
        assert "sitting" in recommendations_text or "sedentary" in recommendations_text

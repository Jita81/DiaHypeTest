"""
Integration tests for the Activity Assessment API endpoints.

Tests cover:
- API endpoint responses
- Request validation
- Error handling
- Response structure
"""

import pytest
from fastapi import status


class TestHealthEndpoint:
    """Test suite for health check endpoint."""
    
    def test_health_check(self, test_client):
        """Test that health check endpoint returns 200."""
        response = test_client.get("/api/health")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["status"] == "healthy"
        assert "service" in data


class TestActivityAssessmentEndpoint:
    """Test suite for activity assessment endpoint."""
    
    def test_assess_high_activity_success(self, test_client, sample_activity_input_high):
        """Test successful assessment with high activity data."""
        response = test_client.post(
            "/api/v1/activity/assess",
            json=sample_activity_input_high
        )
        
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        
        # Verify response structure
        assert "metrics" in data
        assert "risk_assessment" in data
        
        # Verify metrics
        metrics = data["metrics"]
        assert "total_met_minutes" in metrics
        assert "activity_level" in metrics
        assert metrics["activity_level"] == "high"
        
        # Verify risk assessment
        risk = data["risk_assessment"]
        assert "risk_level" in risk
        assert "risk_score" in risk
        assert "recommendations" in risk
        assert isinstance(risk["recommendations"], list)
        assert len(risk["recommendations"]) > 0
    
    def test_assess_moderate_activity_success(self, test_client, sample_activity_input_moderate):
        """Test successful assessment with moderate activity data."""
        response = test_client.post(
            "/api/v1/activity/assess",
            json=sample_activity_input_moderate
        )
        
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        
        metrics = data["metrics"]
        assert metrics["activity_level"] == "moderate"
        
        risk = data["risk_assessment"]
        assert "risk_level" in risk
        assert risk["meets_who_guidelines"] is True
    
    def test_assess_low_activity_success(self, test_client, sample_activity_input_low):
        """Test successful assessment with low activity data."""
        response = test_client.post(
            "/api/v1/activity/assess",
            json=sample_activity_input_low
        )
        
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        
        metrics = data["metrics"]
        assert metrics["activity_level"] == "low"
        
        risk = data["risk_assessment"]
        assert risk["meets_who_guidelines"] is False
    
    def test_assess_without_bmi(self, test_client):
        """Test assessment without BMI field (optional)."""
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
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
        result = response.json()
        assert result["risk_assessment"]["bmi_contribution"] is None
    
    def test_assess_invalid_days(self, test_client):
        """Test validation error for invalid days value."""
        data = {
            "vigorous_days": 10,  # Invalid: > 7
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "family_history_diabetes": False
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_assess_invalid_age(self, test_client):
        """Test validation error for invalid age."""
        data = {
            "vigorous_days": 2,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 15,  # Invalid: < 18
            "family_history_diabetes": False
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_assess_missing_required_fields(self, test_client):
        """Test error when required fields are missing."""
        data = {
            "vigorous_days": 2,
            "age": 40
            # Missing many required fields
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_assess_negative_values(self, test_client):
        """Test validation error for negative values."""
        data = {
            "vigorous_days": 2,
            "vigorous_minutes_per_day": -10,  # Invalid: negative
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "family_history_diabetes": False
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestGuidelinesEndpoint:
    """Test suite for guidelines endpoint."""
    
    def test_get_guidelines_success(self, test_client):
        """Test successful retrieval of WHO guidelines."""
        response = test_client.get("/api/v1/activity/guidelines")
        assert response.status_code == status.HTTP_200_OK
        
        data = response.json()
        assert "who_guidelines_2020" in data
        assert "met_values" in data
        assert "sedentary_behavior" in data
        
        # Verify structure
        guidelines = data["who_guidelines_2020"]
        assert "adults_18_64" in guidelines
        assert "diabetes_prevention" in guidelines
        
        # Verify MET values
        met_values = data["met_values"]
        assert met_values["vigorous"] == 8.0
        assert met_values["moderate"] == 4.0
        assert met_values["walking"] == 3.3


class TestRiskInfoEndpoint:
    """Test suite for diabetes risk information endpoint."""
    
    def test_get_risk_info_success(self, test_client):
        """Test successful retrieval of diabetes risk information."""
        response = test_client.get("/api/v1/activity/risk-info")
        assert response.status_code == status.HTTP_200_OK
        
        data = response.json()
        assert "type_2_diabetes_overview" in data
        assert "risk_factors" in data
        assert "exercise_benefits" in data
        assert "getting_started" in data
        
        # Verify risk factors structure
        risk_factors = data["risk_factors"]
        assert "modifiable" in risk_factors
        assert "non_modifiable" in risk_factors
        assert isinstance(risk_factors["modifiable"], list)
        assert len(risk_factors["modifiable"]) > 0
        
        # Verify exercise benefits
        benefits = data["exercise_benefits"]
        assert "immediate" in benefits
        assert "long_term" in benefits
        assert "mechanisms" in benefits

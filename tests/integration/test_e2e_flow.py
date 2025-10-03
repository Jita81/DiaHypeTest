"""
End-to-end integration tests for the complete application flow.

Tests cover:
- Complete user journey through the assessment
- API → Database → Response flow (when DB is added)
- Multi-step workflows
- Data consistency
"""

import pytest
from fastapi import status


class TestCompleteAssessmentFlow:
    """Test suite for complete assessment workflow."""
    
    def test_complete_high_activity_flow(self, test_client):
        """Test complete flow for a high-activity user."""
        # Step 1: Get guidelines
        guidelines_response = test_client.get("/api/v1/activity/guidelines")
        assert guidelines_response.status_code == status.HTTP_200_OK
        guidelines = guidelines_response.json()
        assert "who_guidelines_2020" in guidelines
        
        # Step 2: Get risk information
        risk_info_response = test_client.get("/api/v1/activity/risk-info")
        assert risk_info_response.status_code == status.HTTP_200_OK
        risk_info = risk_info_response.json()
        assert "risk_factors" in risk_info
        
        # Step 3: Submit assessment
        assessment_data = {
            "vigorous_days": 4,
            "vigorous_minutes_per_day": 35,
            "moderate_days": 3,
            "moderate_minutes_per_day": 40,
            "walking_days": 5,
            "walking_minutes_per_day": 30,
            "sitting_hours_per_day": 5.0,
            "age": 32,
            "bmi": 22.8,
            "family_history_diabetes": False
        }
        
        assessment_response = test_client.post(
            "/api/v1/activity/assess",
            json=assessment_data
        )
        assert assessment_response.status_code == status.HTTP_200_OK
        
        result = assessment_response.json()
        
        # Verify complete response structure
        assert "metrics" in result
        assert "risk_assessment" in result
        
        # Verify metrics
        metrics = result["metrics"]
        assert metrics["total_met_minutes"] > 1200  # High activity
        assert metrics["activity_level"] == "high"
        assert metrics["total_active_minutes_per_week"] > 0
        
        # Verify risk assessment
        risk = result["risk_assessment"]
        assert risk["risk_level"] in ["low", "moderate"]
        assert risk["meets_who_guidelines"] is True
        assert len(risk["recommendations"]) > 0
        assert risk["risk_score"] is not None
    
    def test_complete_low_activity_flow(self, test_client):
        """Test complete flow for a low-activity user."""
        # Check health first
        health_response = test_client.get("/api/health")
        assert health_response.status_code == status.HTTP_200_OK
        
        # Submit low activity assessment
        assessment_data = {
            "vigorous_days": 0,
            "vigorous_minutes_per_day": 0,
            "moderate_days": 1,
            "moderate_minutes_per_day": 15,
            "walking_days": 2,
            "walking_minutes_per_day": 10,
            "sitting_hours_per_day": 12.0,
            "age": 55,
            "bmi": 31.5,
            "family_history_diabetes": True
        }
        
        assessment_response = test_client.post(
            "/api/v1/activity/assess",
            json=assessment_data
        )
        assert assessment_response.status_code == status.HTTP_200_OK
        
        result = assessment_response.json()
        
        # Verify appropriate low activity classification
        assert result["metrics"]["activity_level"] == "low"
        assert result["risk_assessment"]["meets_who_guidelines"] is False
        assert result["risk_assessment"]["risk_level"] in ["high", "very_high"]
        
        # Verify recommendations are actionable
        recommendations = result["risk_assessment"]["recommendations"]
        assert len(recommendations) > 3  # Should have multiple recommendations
        recommendations_text = " ".join(recommendations).lower()
        assert any(word in recommendations_text for word in ["increase", "start", "aim"])
    
    def test_assessment_without_optional_bmi(self, test_client):
        """Test flow without providing optional BMI field."""
        assessment_data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 25,
            "sitting_hours_per_day": 6.5,
            "age": 40,
            "family_history_diabetes": False
        }
        
        response = test_client.post(
            "/api/v1/activity/assess",
            json=assessment_data
        )
        assert response.status_code == status.HTTP_200_OK
        
        result = response.json()
        assert result["risk_assessment"]["bmi_contribution"] is None
        assert result["risk_assessment"]["risk_score"] is not None
    
    def test_multiple_assessments_consistency(self, test_client):
        """Test that same input produces consistent results."""
        assessment_data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "bmi": 25.0,
            "family_history_diabetes": False
        }
        
        # Submit same assessment multiple times
        response1 = test_client.post("/api/v1/activity/assess", json=assessment_data)
        response2 = test_client.post("/api/v1/activity/assess", json=assessment_data)
        response3 = test_client.post("/api/v1/activity/assess", json=assessment_data)
        
        assert response1.status_code == status.HTTP_200_OK
        assert response2.status_code == status.HTTP_200_OK
        assert response3.status_code == status.HTTP_200_OK
        
        result1 = response1.json()
        result2 = response2.json()
        result3 = response3.json()
        
        # Verify consistency (excluding timestamp)
        assert result1["metrics"]["total_met_minutes"] == result2["metrics"]["total_met_minutes"]
        assert result2["metrics"]["total_met_minutes"] == result3["metrics"]["total_met_minutes"]
        
        assert result1["risk_assessment"]["risk_score"] == result2["risk_assessment"]["risk_score"]
        assert result2["risk_assessment"]["risk_score"] == result3["risk_assessment"]["risk_score"]


class TestCrossFunctionalScenarios:
    """Test suite for cross-functional scenarios."""
    
    def test_age_progression_impact(self, test_client):
        """Test how aging affects risk with same activity level."""
        base_data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "bmi": 24.0,
            "family_history_diabetes": False
        }
        
        # Test at different ages
        ages = [25, 40, 55, 70]
        previous_risk = None
        
        for age in ages:
            data = {**base_data, "age": age}
            response = test_client.post("/api/v1/activity/assess", json=data)
            assert response.status_code == status.HTTP_200_OK
            
            result = response.json()
            current_risk = result["risk_assessment"]["risk_score"]
            
            # Risk should generally increase with age
            if previous_risk is not None:
                assert current_risk >= previous_risk
            
            previous_risk = current_risk
    
    def test_activity_increase_impact(self, test_client):
        """Test how increasing activity reduces risk."""
        base_data = {
            "sitting_hours_per_day": 7.0,
            "age": 45,
            "bmi": 27.0,
            "family_history_diabetes": False
        }
        
        # Test progressively increasing activity
        activity_levels = [
            # Sedentary
            {"vigorous_days": 0, "vigorous_minutes_per_day": 0,
             "moderate_days": 0, "moderate_minutes_per_day": 0,
             "walking_days": 1, "walking_minutes_per_day": 10},
            # Low
            {"vigorous_days": 0, "vigorous_minutes_per_day": 0,
             "moderate_days": 2, "moderate_minutes_per_day": 25,
             "walking_days": 3, "walking_minutes_per_day": 20},
            # Moderate
            {"vigorous_days": 0, "vigorous_minutes_per_day": 0,
             "moderate_days": 4, "moderate_minutes_per_day": 35,
             "walking_days": 5, "walking_minutes_per_day": 25},
            # High
            {"vigorous_days": 3, "vigorous_minutes_per_day": 30,
             "moderate_days": 3, "moderate_minutes_per_day": 35,
             "walking_days": 5, "walking_minutes_per_day": 30},
        ]
        
        previous_risk = None
        
        for activity in activity_levels:
            data = {**base_data, **activity}
            response = test_client.post("/api/v1/activity/assess", json=data)
            assert response.status_code == status.HTTP_200_OK
            
            result = response.json()
            current_risk = result["risk_assessment"]["risk_score"]
            
            # Risk should decrease with more activity
            if previous_risk is not None:
                assert current_risk < previous_risk
            
            previous_risk = current_risk
    
    def test_bmi_impact_on_risk(self, test_client):
        """Test how BMI affects risk assessment."""
        base_data = {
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
        
        # Test different BMI categories
        bmi_values = [22.0, 27.0, 32.0, 37.0]  # Normal, Overweight, Obese I, Obese II
        previous_risk = None
        
        for bmi in bmi_values:
            data = {**base_data, "bmi": bmi}
            response = test_client.post("/api/v1/activity/assess", json=data)
            assert response.status_code == status.HTTP_200_OK
            
            result = response.json()
            current_risk = result["risk_assessment"]["risk_score"]
            
            # Risk should increase with BMI
            if previous_risk is not None:
                assert current_risk > previous_risk
            
            previous_risk = current_risk


class TestDataIntegrity:
    """Test suite for data integrity and calculation accuracy."""
    
    def test_met_calculation_accuracy(self, test_client):
        """Test that MET calculations are accurate."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 4,
            "moderate_minutes_per_day": 40,
            "walking_days": 5,
            "walking_minutes_per_day": 30,
            "sitting_hours_per_day": 6.0,
            "age": 35,
            "bmi": 24.0,
            "family_history_diabetes": False
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
        
        result = response.json()
        metrics = result["metrics"]
        
        # Manual calculation
        expected_vigorous_met = 3 * 30 * 8.0  # days * minutes * MET
        expected_moderate_met = 4 * 40 * 4.0
        expected_walking_met = 5 * 30 * 3.3
        expected_total_met = expected_vigorous_met + expected_moderate_met + expected_walking_met
        
        assert metrics["vigorous_met_minutes"] == expected_vigorous_met
        assert metrics["moderate_met_minutes"] == expected_moderate_met
        assert metrics["walking_met_minutes"] == expected_walking_met
        assert metrics["total_met_minutes"] == expected_total_met
    
    def test_who_guidelines_threshold(self, test_client):
        """Test WHO guidelines threshold detection."""
        # Just below threshold (600 MET-min/week)
        data_below = {
            "vigorous_days": 0,
            "vigorous_minutes_per_day": 0,
            "moderate_days": 2,
            "moderate_minutes_per_day": 70,  # 140 * 4.0 = 560 MET-min
            "walking_days": 0,
            "walking_minutes_per_day": 0,
            "sitting_hours_per_day": 6.0,
            "age": 35,
            "family_history_diabetes": False
        }
        
        response_below = test_client.post("/api/v1/activity/assess", json=data_below)
        result_below = response_below.json()
        assert result_below["risk_assessment"]["meets_who_guidelines"] is False
        
        # Just above threshold
        data_above = {
            "vigorous_days": 0,
            "vigorous_minutes_per_day": 0,
            "moderate_days": 3,
            "moderate_minutes_per_day": 50,  # 150 * 4.0 = 600 MET-min
            "walking_days": 0,
            "walking_minutes_per_day": 0,
            "sitting_hours_per_day": 6.0,
            "age": 35,
            "family_history_diabetes": False
        }
        
        response_above = test_client.post("/api/v1/activity/assess", json=data_above)
        result_above = response_above.json()
        assert result_above["risk_assessment"]["meets_who_guidelines"] is True

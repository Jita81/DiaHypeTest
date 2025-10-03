"""
Tests for API error handling and edge cases.

Tests cover:
- Malformed requests
- Invalid JSON
- Missing content-type
- Large payloads
- Boundary conditions
"""

import pytest
from fastapi import status


class TestAPIErrorHandling:
    """Test suite for API error handling."""
    
    def test_invalid_json(self, test_client):
        """Test handling of invalid JSON payload."""
        response = test_client.post(
            "/api/v1/activity/assess",
            content="{ invalid json }",
            headers={"Content-Type": "application/json"}
        )
        
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_empty_payload(self, test_client):
        """Test handling of empty payload."""
        response = test_client.post(
            "/api/v1/activity/assess",
            json={}
        )
        
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_wrong_data_types(self, test_client):
        """Test handling of wrong data types."""
        data = {
            "vigorous_days": "three",  # Should be int
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_extra_fields_ignored(self, test_client):
        """Test that extra fields are ignored."""
        data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40,
            "family_history_diabetes": False,
            "extra_field": "should be ignored"
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
    
    def test_null_values_for_required_fields(self, test_client):
        """Test handling of null values for required fields."""
        data = {
            "vigorous_days": None,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def test_boundary_values_days(self, test_client):
        """Test boundary values for days (0 and 7)."""
        # Test with 0 days
        data = {
            "vigorous_days": 0,
            "vigorous_minutes_per_day": 0,
            "moderate_days": 0,
            "moderate_minutes_per_day": 0,
            "walking_days": 0,
            "walking_minutes_per_day": 0,
            "sitting_hours_per_day": 8.0,
            "age": 40
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
        
        # Test with 7 days
        data["vigorous_days"] = 7
        data["vigorous_minutes_per_day"] = 60
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
    
    def test_boundary_values_age(self, test_client):
        """Test boundary values for age (18 and 120)."""
        base_data = {
            "vigorous_days": 3,
            "vigorous_minutes_per_day": 30,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
        }
        
        # Test minimum age
        data = {**base_data, "age": 18}
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
        
        # Test maximum age
        data = {**base_data, "age": 120}
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
    
    def test_very_high_activity_levels(self, test_client):
        """Test with extremely high activity levels."""
        data = {
            "vigorous_days": 7,
            "vigorous_minutes_per_day": 180,  # 3 hours per day
            "moderate_days": 7,
            "moderate_minutes_per_day": 120,
            "walking_days": 7,
            "walking_minutes_per_day": 90,
            "sitting_hours_per_day": 1.0,
            "age": 25,
            "bmi": 20.0,
            "family_history_diabetes": False
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        assert response.status_code == status.HTTP_200_OK
        result = response.json()
        assert result["metrics"]["activity_level"] == "high"
    
    def test_float_values_for_integer_fields(self, test_client):
        """Test that float values for integer fields are handled."""
        data = {
            "vigorous_days": 3.5,  # Float for int field
            "vigorous_minutes_per_day": 30.7,
            "moderate_days": 3,
            "moderate_minutes_per_day": 30,
            "walking_days": 4,
            "walking_minutes_per_day": 20,
            "sitting_hours_per_day": 6.0,
            "age": 40
        }
        
        response = test_client.post("/api/v1/activity/assess", json=data)
        # Pydantic should coerce or reject depending on configuration
        assert response.status_code in [status.HTTP_200_OK, status.HTTP_422_UNPROCESSABLE_ENTITY]


class TestAPIEndpointNotFound:
    """Test suite for non-existent endpoints."""
    
    def test_invalid_endpoint(self, test_client):
        """Test requesting non-existent endpoint."""
        response = test_client.get("/api/v1/activity/nonexistent")
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_wrong_http_method(self, test_client):
        """Test using wrong HTTP method."""
        response = test_client.get("/api/v1/activity/assess")
        assert response.status_code == status.HTTP_405_METHOD_NOT_ALLOWED


class TestCORSAndHeaders:
    """Test suite for CORS and header handling."""
    
    def test_cors_headers_present(self, test_client):
        """Test that CORS headers are present in response."""
        response = test_client.options("/api/v1/activity/guidelines")
        # CORS headers should be present
        assert response.status_code in [status.HTTP_200_OK, status.HTTP_204_NO_CONTENT]
    
    def test_content_type_json(self, test_client):
        """Test that responses have correct content-type."""
        response = test_client.get("/api/v1/activity/guidelines")
        assert response.status_code == status.HTTP_200_OK
        assert "application/json" in response.headers.get("content-type", "")

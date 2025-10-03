"""
API tests for analytics and insights endpoints
Tests sleep analysis and health insights generation
"""

import pytest
from fastapi.testclient import TestClient


@pytest.mark.unit
class TestAnalysisEndpoint:
    """Test sleep analysis endpoint"""
    
    def test_get_analysis_success(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test successful retrieval of sleep analysis"""
        response = client.get("/analysis?days=30", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify structure
        assert "statistics" in data
        assert "trends" in data
        assert "patterns" in data
        assert "period_days" in data
        
        # Verify statistics
        stats = data["statistics"]
        assert "average_duration" in stats
        assert "average_quality" in stats
        assert "consistency_score" in stats
        assert "sleep_debt_hours" in stats
        assert stats["total_sessions"] >= len(multiple_sleep_sessions)
        
        # Verify trends
        assert len(data["trends"]) > 0
        trend = data["trends"][0]
        assert "date" in trend
        assert "duration" in trend
        assert "quality" in trend
        
        # Verify patterns
        patterns = data["patterns"]
        assert "weekday_patterns" in patterns
        assert "average_bedtime" in patterns
    
    def test_get_analysis_no_data(self, client: TestClient, auth_headers):
        """Test analysis endpoint with no sleep data"""
        response = client.get("/analysis?days=30", headers=auth_headers)
        
        assert response.status_code == 404
        assert "no sleep data found" in response.json()["detail"].lower()
    
    def test_get_analysis_different_periods(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test analysis endpoint with different time periods"""
        for days in [7, 14, 30, 90]:
            response = client.get(f"/analysis?days={days}", headers=auth_headers)
            assert response.status_code == 200
    
    def test_get_analysis_without_auth(self, client: TestClient):
        """Test analysis endpoint without authentication"""
        response = client.get("/analysis?days=30")
        
        assert response.status_code == 403
    
    def test_get_analysis_statistics_accuracy(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test that calculated statistics are accurate"""
        response = client.get("/analysis?days=30", headers=auth_headers)
        
        data = response.json()
        stats = data["statistics"]
        
        # Verify statistics are in reasonable ranges
        assert 0 < stats["average_duration"] < 24
        assert 1 <= stats["average_quality"] <= 10
        assert 0 <= stats["consistency_score"] <= 100
        assert stats["sleep_debt_hours"] >= 0


@pytest.mark.unit
class TestInsightsEndpoint:
    """Test health insights endpoint"""
    
    def test_get_insights_success(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test successful retrieval of health insights"""
        response = client.get("/insights?days=30", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify structure
        assert "overall_score" in data
        assert "insights" in data
        assert "correlations" in data
        
        # Verify overall score
        assert 0 <= data["overall_score"] <= 100
        
        # Verify insights structure
        assert len(data["insights"]) > 0
        insight = data["insights"][0]
        assert "category" in insight
        assert "severity" in insight
        assert "title" in insight
        assert "description" in insight
        assert "recommendation" in insight
        
        # Verify severity is valid
        assert insight["severity"] in ["info", "warning", "critical"]
    
    def test_get_insights_no_data(self, client: TestClient, auth_headers):
        """Test insights endpoint with no sleep data"""
        response = client.get("/insights?days=30", headers=auth_headers)
        
        assert response.status_code == 404
        assert "no sleep data found" in response.json()["detail"].lower()
    
    def test_get_insights_poor_sleep(
        self, client: TestClient, auth_headers, poor_sleep_sessions
    ):
        """Test insights with poor sleep data"""
        response = client.get("/insights?days=30", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have warnings for poor sleep
        assert data["overall_score"] < 70
        
        # Should have insights about insufficient sleep
        categories = [insight["category"] for insight in data["insights"]]
        assert "sleep_duration" in categories
        
        # Should have at least one warning or critical insight
        severities = [insight["severity"] for insight in data["insights"]]
        assert "warning" in severities or "critical" in severities
    
    def test_get_insights_correlations(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test that correlations are calculated"""
        response = client.get("/insights?days=30", headers=auth_headers)
        
        data = response.json()
        correlations = data["correlations"]
        
        # Should have correlation data
        assert len(correlations) > 0
        
        # Correlation values should be between -1 and 1
        for key, value in correlations.items():
            assert -1 <= value <= 1
    
    def test_get_insights_without_auth(self, client: TestClient):
        """Test insights endpoint without authentication"""
        response = client.get("/insights?days=30")
        
        assert response.status_code == 403


@pytest.mark.unit
class TestRootEndpoint:
    """Test root/health check endpoint"""
    
    def test_root_endpoint(self, client: TestClient):
        """Test that root endpoint returns health status"""
        response = client.get("/")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "message" in data
        assert "version" in data

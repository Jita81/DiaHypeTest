"""
API tests for sleep session endpoints
Tests CRUD operations on sleep sessions
"""

import pytest
from fastapi.testclient import TestClient
from datetime import datetime, timedelta


@pytest.mark.unit
class TestSleepSessionCreate:
    """Test sleep session creation endpoint"""
    
    def test_create_sleep_session_success(
        self, client: TestClient, auth_headers, valid_sleep_data
    ):
        """Test successful sleep session creation"""
        response = client.post("/sleep", json=valid_sleep_data, headers=auth_headers)
        
        assert response.status_code == 201
        data = response.json()
        assert data["quality_rating"] == valid_sleep_data["quality_rating"]
        assert data["mood_rating"] == valid_sleep_data["mood_rating"]
        assert data["energy_level"] == valid_sleep_data["energy_level"]
        assert "id" in data
        assert "duration_hours" in data
        assert 7.5 < data["duration_hours"] < 8.5  # Should be around 8 hours
    
    def test_create_sleep_session_invalid_times(
        self, client: TestClient, auth_headers, invalid_sleep_data
    ):
        """Test creating sleep session with wake time before bed time"""
        response = client.post("/sleep", json=invalid_sleep_data, headers=auth_headers)
        
        assert response.status_code == 400
        assert "wake time must be after bed time" in response.json()["detail"].lower()
    
    def test_create_sleep_session_invalid_duration(
        self, client: TestClient, auth_headers
    ):
        """Test creating sleep session with invalid duration (too short)"""
        bed_time = datetime.now() - timedelta(minutes=30)
        wake_time = datetime.now()
        
        response = client.post(
            "/sleep",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 5
            },
            headers=auth_headers
        )
        
        assert response.status_code == 400
        assert "between 1 and 16 hours" in response.json()["detail"].lower()
    
    def test_create_sleep_session_invalid_quality_rating(
        self, client: TestClient, auth_headers
    ):
        """Test creating sleep session with invalid quality rating"""
        bed_time = datetime.now() - timedelta(hours=8)
        wake_time = datetime.now()
        
        response = client.post(
            "/sleep",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 11  # Invalid: should be 1-10
            },
            headers=auth_headers
        )
        
        assert response.status_code == 422
    
    def test_create_sleep_session_without_auth(
        self, client: TestClient, valid_sleep_data
    ):
        """Test creating sleep session without authentication"""
        response = client.post("/sleep", json=valid_sleep_data)
        
        assert response.status_code == 403
    
    def test_create_sleep_session_minimal_data(
        self, client: TestClient, auth_headers
    ):
        """Test creating sleep session with only required fields"""
        bed_time = datetime.now() - timedelta(hours=7)
        wake_time = datetime.now()
        
        response = client.post(
            "/sleep",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 7
            },
            headers=auth_headers
        )
        
        assert response.status_code == 201
        data = response.json()
        assert data["mood_rating"] is None
        assert data["energy_level"] is None
        assert data["notes"] is None


@pytest.mark.unit
class TestSleepSessionRead:
    """Test sleep session retrieval endpoints"""
    
    def test_get_sleep_sessions_empty(self, client: TestClient, auth_headers):
        """Test retrieving sleep sessions when none exist"""
        response = client.get("/sleep", headers=auth_headers)
        
        assert response.status_code == 200
        assert response.json() == []
    
    def test_get_sleep_sessions_list(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test retrieving list of sleep sessions"""
        response = client.get("/sleep", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) == len(multiple_sleep_sessions)
        assert all("id" in session for session in data)
    
    def test_get_sleep_sessions_pagination(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test sleep session pagination"""
        response = client.get("/sleep?skip=0&limit=5", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 5
    
    def test_get_sleep_sessions_date_filter(
        self, client: TestClient, auth_headers, multiple_sleep_sessions
    ):
        """Test filtering sleep sessions by date range"""
        start_date = (datetime.now() - timedelta(days=7)).isoformat()
        end_date = datetime.now().isoformat()
        
        response = client.get(
            f"/sleep?start_date={start_date}&end_date={end_date}",
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) <= 7
    
    def test_get_sleep_session_by_id(
        self, client: TestClient, auth_headers, sleep_session
    ):
        """Test retrieving a specific sleep session by ID"""
        response = client.get(f"/sleep/{sleep_session.id}", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == sleep_session.id
        assert data["quality_rating"] == sleep_session.quality_rating
    
    def test_get_nonexistent_sleep_session(self, client: TestClient, auth_headers):
        """Test retrieving a non-existent sleep session"""
        response = client.get("/sleep/99999", headers=auth_headers)
        
        assert response.status_code == 404
    
    def test_get_other_users_sleep_session(
        self, client: TestClient, auth_headers, another_user, db_session
    ):
        """Test that users cannot access other users' sleep sessions"""
        from backend.models import SleepSession
        
        # Create session for another user
        other_session = SleepSession(
            user_id=another_user.id,
            bed_time=datetime.now() - timedelta(hours=8),
            wake_time=datetime.now(),
            duration_hours=8.0,
            quality_rating=7
        )
        db_session.add(other_session)
        db_session.commit()
        db_session.refresh(other_session)
        
        # Try to access with first user's token
        response = client.get(f"/sleep/{other_session.id}", headers=auth_headers)
        
        assert response.status_code == 404


@pytest.mark.unit
class TestSleepSessionUpdate:
    """Test sleep session update endpoint"""
    
    def test_update_sleep_session_success(
        self, client: TestClient, auth_headers, sleep_session
    ):
        """Test successful sleep session update"""
        new_bed_time = datetime.now() - timedelta(hours=9)
        new_wake_time = datetime.now()
        
        response = client.put(
            f"/sleep/{sleep_session.id}",
            json={
                "bed_time": new_bed_time.isoformat(),
                "wake_time": new_wake_time.isoformat(),
                "quality_rating": 9,
                "mood_rating": 9,
                "energy_level": 9,
                "notes": "Updated notes"
            },
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["quality_rating"] == 9
        assert data["notes"] == "Updated notes"
        assert 8.5 < data["duration_hours"] < 9.5
    
    def test_update_nonexistent_sleep_session(
        self, client: TestClient, auth_headers
    ):
        """Test updating a non-existent sleep session"""
        bed_time = datetime.now() - timedelta(hours=8)
        wake_time = datetime.now()
        
        response = client.put(
            "/sleep/99999",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 8
            },
            headers=auth_headers
        )
        
        assert response.status_code == 404
    
    def test_update_sleep_session_invalid_times(
        self, client: TestClient, auth_headers, sleep_session
    ):
        """Test updating with invalid times"""
        wake_time = datetime.now()
        bed_time = wake_time + timedelta(hours=1)
        
        response = client.put(
            f"/sleep/{sleep_session.id}",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 8
            },
            headers=auth_headers
        )
        
        assert response.status_code == 400


@pytest.mark.unit
class TestSleepSessionDelete:
    """Test sleep session deletion endpoint"""
    
    def test_delete_sleep_session_success(
        self, client: TestClient, auth_headers, sleep_session
    ):
        """Test successful sleep session deletion"""
        response = client.delete(f"/sleep/{sleep_session.id}", headers=auth_headers)
        
        assert response.status_code == 204
        
        # Verify it's deleted
        get_response = client.get(f"/sleep/{sleep_session.id}", headers=auth_headers)
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_sleep_session(
        self, client: TestClient, auth_headers
    ):
        """Test deleting a non-existent sleep session"""
        response = client.delete("/sleep/99999", headers=auth_headers)
        
        assert response.status_code == 404
    
    def test_delete_other_users_sleep_session(
        self, client: TestClient, auth_headers, another_user, db_session
    ):
        """Test that users cannot delete other users' sleep sessions"""
        from backend.models import SleepSession
        
        # Create session for another user
        other_session = SleepSession(
            user_id=another_user.id,
            bed_time=datetime.now() - timedelta(hours=8),
            wake_time=datetime.now(),
            duration_hours=8.0,
            quality_rating=7
        )
        db_session.add(other_session)
        db_session.commit()
        db_session.refresh(other_session)
        
        # Try to delete with first user's token
        response = client.delete(f"/sleep/{other_session.id}", headers=auth_headers)
        
        assert response.status_code == 404

"""
Integration tests for the Sleep Assessment API
Tests all endpoints and core functionality
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta

from main import app, get_current_user
from database import Base, get_db
from models import User, SleepSession
from auth import get_password_hash

# Test database setup
SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create test database
Base.metadata.create_all(bind=engine)


def override_get_db():
    """Override database dependency for testing"""
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)


@pytest.fixture
def test_user():
    """Create a test user"""
    db = TestingSessionLocal()
    user = User(
        email="test@example.com",
        username="testuser",
        hashed_password=get_password_hash("testpassword123")
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    yield user
    db.query(User).delete()
    db.commit()
    db.close()


@pytest.fixture
def auth_headers(test_user):
    """Get authentication headers for test user"""
    response = client.post(
        "/auth/login",
        params={"email": "test@example.com", "password": "testpassword123"}
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_root():
    """Test root endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_register_user():
    """Test user registration"""
    response = client.post(
        "/auth/register",
        json={
            "email": "newuser@example.com",
            "username": "newuser",
            "password": "password123"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "newuser@example.com"
    assert data["username"] == "newuser"
    assert "id" in data
    
    # Cleanup
    db = TestingSessionLocal()
    db.query(User).filter(User.email == "newuser@example.com").delete()
    db.commit()
    db.close()


def test_register_duplicate_email(test_user):
    """Test registration with duplicate email"""
    response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "username": "anotheruser",
            "password": "password123"
        }
    )
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]


def test_login_success(test_user):
    """Test successful login"""
    response = client.post(
        "/auth/login",
        params={"email": "test@example.com", "password": "testpassword123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "test@example.com"


def test_login_invalid_credentials(test_user):
    """Test login with invalid credentials"""
    response = client.post(
        "/auth/login",
        params={"email": "test@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401


def test_create_sleep_session(auth_headers):
    """Test creating a sleep session"""
    bed_time = datetime.now() - timedelta(hours=8)
    wake_time = datetime.now()
    
    response = client.post(
        "/sleep",
        json={
            "bed_time": bed_time.isoformat(),
            "wake_time": wake_time.isoformat(),
            "quality_rating": 8,
            "mood_rating": 7,
            "energy_level": 8,
            "notes": "Good sleep"
        },
        headers=auth_headers
    )
    assert response.status_code == 201
    data = response.json()
    assert data["quality_rating"] == 8
    assert data["mood_rating"] == 7
    assert abs(data["duration_hours"] - 8.0) < 0.1


def test_create_sleep_session_invalid_times(auth_headers):
    """Test creating sleep session with invalid times"""
    wake_time = datetime.now()
    bed_time = wake_time + timedelta(hours=1)  # Wake time before bed time
    
    response = client.post(
        "/sleep",
        json={
            "bed_time": bed_time.isoformat(),
            "wake_time": wake_time.isoformat(),
            "quality_rating": 8
        },
        headers=auth_headers
    )
    assert response.status_code == 400


def test_get_sleep_sessions(auth_headers):
    """Test retrieving sleep sessions"""
    # Create some test sessions
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    for i in range(3):
        bed_time = datetime.now() - timedelta(days=i+1, hours=8)
        wake_time = datetime.now() - timedelta(days=i+1)
        session = SleepSession(
            user_id=user.id,
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=8.0,
            quality_rating=7+i
        )
        db.add(session)
    db.commit()
    db.close()
    
    response = client.get("/sleep", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 3


def test_get_sleep_session_by_id(auth_headers):
    """Test retrieving a specific sleep session"""
    # Create a test session
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    bed_time = datetime.now() - timedelta(hours=8)
    wake_time = datetime.now()
    session = SleepSession(
        user_id=user.id,
        bed_time=bed_time,
        wake_time=wake_time,
        duration_hours=8.0,
        quality_rating=8
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    session_id = session.id
    db.close()
    
    response = client.get(f"/sleep/{session_id}", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == session_id
    assert data["quality_rating"] == 8


def test_update_sleep_session(auth_headers):
    """Test updating a sleep session"""
    # Create a test session
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    bed_time = datetime.now() - timedelta(hours=8)
    wake_time = datetime.now()
    session = SleepSession(
        user_id=user.id,
        bed_time=bed_time,
        wake_time=wake_time,
        duration_hours=8.0,
        quality_rating=7
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    session_id = session.id
    db.close()
    
    # Update the session
    new_bed_time = datetime.now() - timedelta(hours=9)
    response = client.put(
        f"/sleep/{session_id}",
        json={
            "bed_time": new_bed_time.isoformat(),
            "wake_time": wake_time.isoformat(),
            "quality_rating": 9,
            "mood_rating": 8,
            "energy_level": 9
        },
        headers=auth_headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["quality_rating"] == 9
    assert abs(data["duration_hours"] - 9.0) < 0.1


def test_delete_sleep_session(auth_headers):
    """Test deleting a sleep session"""
    # Create a test session
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    bed_time = datetime.now() - timedelta(hours=8)
    wake_time = datetime.now()
    session = SleepSession(
        user_id=user.id,
        bed_time=bed_time,
        wake_time=wake_time,
        duration_hours=8.0,
        quality_rating=7
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    session_id = session.id
    db.close()
    
    # Delete the session
    response = client.delete(f"/sleep/{session_id}", headers=auth_headers)
    assert response.status_code == 204
    
    # Verify it's deleted
    response = client.get(f"/sleep/{session_id}", headers=auth_headers)
    assert response.status_code == 404


def test_get_analysis(auth_headers):
    """Test getting sleep analysis"""
    # Create multiple test sessions
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    for i in range(7):
        bed_time = datetime.now() - timedelta(days=i+1, hours=8)
        wake_time = datetime.now() - timedelta(days=i+1)
        session = SleepSession(
            user_id=user.id,
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=7.5 + (i % 2),
            quality_rating=7 + (i % 3),
            mood_rating=6 + (i % 4),
            energy_level=7 + (i % 3)
        )
        db.add(session)
    db.commit()
    db.close()
    
    response = client.get("/analysis?days=30", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "statistics" in data
    assert "trends" in data
    assert "patterns" in data
    assert data["statistics"]["total_sessions"] >= 7


def test_get_health_insights(auth_headers):
    """Test getting health insights"""
    # Create test sessions with varied data
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == "test@example.com").first()
    
    # Add sessions with insufficient sleep
    for i in range(5):
        bed_time = datetime.now() - timedelta(days=i+1, hours=6)
        wake_time = datetime.now() - timedelta(days=i+1)
        session = SleepSession(
            user_id=user.id,
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=6.0,
            quality_rating=5,
            mood_rating=5,
            energy_level=4
        )
        db.add(session)
    db.commit()
    db.close()
    
    response = client.get("/insights?days=30", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "overall_score" in data
    assert "insights" in data
    assert "correlations" in data
    assert len(data["insights"]) > 0
    
    # Check that insufficient sleep is detected
    insight_categories = [insight["category"] for insight in data["insights"]]
    assert "sleep_duration" in insight_categories


def test_unauthorized_access():
    """Test accessing protected endpoints without authentication"""
    response = client.get("/sleep")
    assert response.status_code == 403  # Forbidden (no auth header)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

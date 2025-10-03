"""
Pytest configuration and shared fixtures for backend tests
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime, timedelta
import os

from backend.main import app
from backend.database import Base, get_db
from backend.models import User, SleepSession
from backend.auth import get_password_hash, create_access_token


# Test database setup
TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL", "sqlite:///./test_sleep_app.db")
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in TEST_DATABASE_URL else {})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """Override database dependency for testing"""
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="function")
def db_session():
    """Create a fresh database session for each test"""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    """Create a test client"""
    return TestClient(app)


@pytest.fixture
def test_user(db_session: Session):
    """Create a test user"""
    user = User(
        email="test@example.com",
        username="testuser",
        hashed_password=get_password_hash("TestPassword123!")
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def another_user(db_session: Session):
    """Create another test user for isolation tests"""
    user = User(
        email="another@example.com",
        username="anotheruser",
        hashed_password=get_password_hash("AnotherPassword123!")
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def auth_token(test_user):
    """Generate authentication token for test user"""
    return create_access_token(data={"sub": test_user.id})


@pytest.fixture
def auth_headers(auth_token):
    """Get authentication headers for test user"""
    return {"Authorization": f"Bearer {auth_token}"}


@pytest.fixture
def sleep_session(db_session: Session, test_user):
    """Create a single test sleep session"""
    bed_time = datetime.now() - timedelta(days=1, hours=8)
    wake_time = datetime.now() - timedelta(days=1)
    
    session = SleepSession(
        user_id=test_user.id,
        bed_time=bed_time,
        wake_time=wake_time,
        duration_hours=8.0,
        quality_rating=7,
        mood_rating=8,
        energy_level=7,
        notes="Test sleep session"
    )
    db_session.add(session)
    db_session.commit()
    db_session.refresh(session)
    return session


@pytest.fixture
def multiple_sleep_sessions(db_session: Session, test_user):
    """Create multiple test sleep sessions for analytics"""
    sessions = []
    
    for i in range(14):  # 2 weeks of data
        bed_time = datetime.now() - timedelta(days=i+1, hours=8)
        wake_time = datetime.now() - timedelta(days=i+1)
        
        session = SleepSession(
            user_id=test_user.id,
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=7.5 + (i % 3) * 0.5,  # Vary between 7.5-8.5 hours
            quality_rating=6 + (i % 4),  # Vary between 6-9
            mood_rating=6 + (i % 5),
            energy_level=6 + (i % 4),
            notes=f"Sleep session {i+1}"
        )
        db_session.add(session)
        sessions.append(session)
    
    db_session.commit()
    for session in sessions:
        db_session.refresh(session)
    
    return sessions


@pytest.fixture
def poor_sleep_sessions(db_session: Session, test_user):
    """Create sleep sessions with poor quality for insights testing"""
    sessions = []
    
    for i in range(7):
        bed_time = datetime.now() - timedelta(days=i+1, hours=5)
        wake_time = datetime.now() - timedelta(days=i+1)
        
        session = SleepSession(
            user_id=test_user.id,
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=5.0,  # Insufficient sleep
            quality_rating=4,  # Poor quality
            mood_rating=4,
            energy_level=3,
            notes=f"Poor sleep session {i+1}"
        )
        db_session.add(session)
        sessions.append(session)
    
    db_session.commit()
    return sessions


# Test data fixtures

@pytest.fixture
def valid_user_data():
    """Valid user registration data"""
    return {
        "email": "newuser@example.com",
        "username": "newuser",
        "password": "SecurePass123!"
    }


@pytest.fixture
def valid_sleep_data():
    """Valid sleep session data"""
    bed_time = datetime.now() - timedelta(hours=8)
    wake_time = datetime.now()
    
    return {
        "bed_time": bed_time.isoformat(),
        "wake_time": wake_time.isoformat(),
        "quality_rating": 8,
        "mood_rating": 7,
        "energy_level": 8,
        "notes": "Good sleep"
    }


@pytest.fixture
def invalid_sleep_data():
    """Invalid sleep session data (wake time before bed time)"""
    wake_time = datetime.now()
    bed_time = wake_time + timedelta(hours=1)
    
    return {
        "bed_time": bed_time.isoformat(),
        "wake_time": wake_time.isoformat(),
        "quality_rating": 8
    }

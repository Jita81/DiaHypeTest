"""
Test data fixtures and factories for backend tests
"""

from datetime import datetime, timedelta
from typing import List
import random


class SleepSessionFactory:
    """Factory for creating test sleep session data"""
    
    @staticmethod
    def create_session_data(
        days_ago: int = 0,
        duration_hours: float = 8.0,
        quality_rating: int = 7,
        mood_rating: int = 7,
        energy_level: int = 7,
        notes: str = None
    ) -> dict:
        """Create sleep session data for testing"""
        bed_time = datetime.now() - timedelta(days=days_ago, hours=duration_hours)
        wake_time = datetime.now() - timedelta(days=days_ago)
        
        return {
            "bed_time": bed_time.isoformat(),
            "wake_time": wake_time.isoformat(),
            "quality_rating": quality_rating,
            "mood_rating": mood_rating,
            "energy_level": energy_level,
            "notes": notes or f"Sleep session {days_ago} days ago"
        }
    
    @staticmethod
    def create_multiple_sessions(
        count: int = 7,
        quality_range: tuple = (6, 9),
        duration_range: tuple = (7.0, 9.0)
    ) -> List[dict]:
        """Create multiple varied sleep sessions"""
        sessions = []
        
        for i in range(count):
            duration = random.uniform(*duration_range)
            quality = random.randint(*quality_range)
            
            session = SleepSessionFactory.create_session_data(
                days_ago=i,
                duration_hours=duration,
                quality_rating=quality,
                mood_rating=quality,
                energy_level=quality
            )
            sessions.append(session)
        
        return sessions
    
    @staticmethod
    def create_poor_sleep_sessions(count: int = 5) -> List[dict]:
        """Create sessions with poor sleep quality"""
        sessions = []
        
        for i in range(count):
            session = SleepSessionFactory.create_session_data(
                days_ago=i,
                duration_hours=5.0,
                quality_rating=4,
                mood_rating=4,
                energy_level=3,
                notes="Poor sleep"
            )
            sessions.append(session)
        
        return sessions
    
    @staticmethod
    def create_excellent_sleep_sessions(count: int = 7) -> List[dict]:
        """Create sessions with excellent sleep quality"""
        sessions = []
        
        for i in range(count):
            session = SleepSessionFactory.create_session_data(
                days_ago=i,
                duration_hours=8.0,
                quality_rating=9,
                mood_rating=9,
                energy_level=9,
                notes="Excellent sleep"
            )
            sessions.append(session)
        
        return sessions


class UserFactory:
    """Factory for creating test user data"""
    
    @staticmethod
    def create_user_data(
        email: str = None,
        username: str = None,
        password: str = "TestPassword123!"
    ) -> dict:
        """Create user registration data"""
        timestamp = datetime.now().timestamp()
        
        return {
            "email": email or f"test{timestamp}@example.com",
            "username": username or f"testuser{int(timestamp)}",
            "password": password
        }
    
    @staticmethod
    def create_multiple_users(count: int = 3) -> List[dict]:
        """Create multiple test users"""
        users = []
        
        for i in range(count):
            user = UserFactory.create_user_data(
                email=f"testuser{i}@example.com",
                username=f"testuser{i}"
            )
            users.append(user)
        
        return users


# Pre-defined test data sets

VALID_SLEEP_SESSIONS = [
    {
        "name": "optimal_sleep",
        "duration_hours": 8.0,
        "quality_rating": 8,
        "mood_rating": 8,
        "energy_level": 8
    },
    {
        "name": "short_sleep",
        "duration_hours": 6.0,
        "quality_rating": 6,
        "mood_rating": 5,
        "energy_level": 5
    },
    {
        "name": "long_sleep",
        "duration_hours": 10.0,
        "quality_rating": 7,
        "mood_rating": 7,
        "energy_level": 6
    }
]

INVALID_SLEEP_SESSIONS = [
    {
        "name": "negative_duration",
        "error": "wake time before bed time"
    },
    {
        "name": "too_short",
        "duration_hours": 0.5,
        "error": "duration must be between 1 and 16 hours"
    },
    {
        "name": "too_long",
        "duration_hours": 20.0,
        "error": "duration must be between 1 and 16 hours"
    }
]

EDGE_CASE_RATINGS = [
    {"quality_rating": 1, "description": "minimum rating"},
    {"quality_rating": 10, "description": "maximum rating"},
    {"quality_rating": 0, "description": "below minimum (invalid)"},
    {"quality_rating": 11, "description": "above maximum (invalid)"}
]

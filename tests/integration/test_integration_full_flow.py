"""
Integration tests for full-stack flows
Tests complete user journeys from registration to insights
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta

from backend.main import app
from backend.database import Base, get_db


# Test database
TEST_DATABASE_URL = "sqlite:///./test_integration.db"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="function")
def integration_client():
    """Create a fresh test client and database"""
    Base.metadata.create_all(bind=engine)
    client = TestClient(app)
    yield client
    Base.metadata.drop_all(bind=engine)


@pytest.mark.integration
class TestCompleteUserJourney:
    """Test complete user journey from registration to insights"""
    
    def test_user_registration_to_insights_flow(self, integration_client):
        """Test complete flow: register -> login -> log sleep -> view analysis -> get insights"""
        
        # Step 1: Register a new user
        register_response = integration_client.post(
            "/auth/register",
            json={
                "email": "journey@example.com",
                "username": "journeyuser",
                "password": "Journey123!"
            }
        )
        assert register_response.status_code == 201
        user_data = register_response.json()
        assert user_data["email"] == "journey@example.com"
        
        # Step 2: Login
        login_response = integration_client.post(
            "/auth/login",
            params={
                "email": "journey@example.com",
                "password": "Journey123!"
            }
        )
        assert login_response.status_code == 200
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Step 3: Log multiple sleep sessions
        for i in range(10):
            bed_time = datetime.now() - timedelta(days=i+1, hours=8)
            wake_time = datetime.now() - timedelta(days=i+1)
            
            sleep_response = integration_client.post(
                "/sleep",
                json={
                    "bed_time": bed_time.isoformat(),
                    "wake_time": wake_time.isoformat(),
                    "quality_rating": 7 + (i % 3),
                    "mood_rating": 7 + (i % 3),
                    "energy_level": 7 + (i % 3),
                    "notes": f"Sleep session {i+1}"
                },
                headers=headers
            )
            assert sleep_response.status_code == 201
        
        # Step 4: Retrieve sleep sessions
        sessions_response = integration_client.get("/sleep", headers=headers)
        assert sessions_response.status_code == 200
        sessions = sessions_response.json()
        assert len(sessions) == 10
        
        # Step 5: Get analysis
        analysis_response = integration_client.get("/analysis?days=30", headers=headers)
        assert analysis_response.status_code == 200
        analysis = analysis_response.json()
        assert analysis["statistics"]["total_sessions"] == 10
        assert len(analysis["trends"]) == 10
        
        # Step 6: Get health insights
        insights_response = integration_client.get("/insights?days=30", headers=headers)
        assert insights_response.status_code == 200
        insights = insights_response.json()
        assert "overall_score" in insights
        assert len(insights["insights"]) > 0
    
    def test_user_crud_operations_flow(self, integration_client):
        """Test complete CRUD flow for sleep sessions"""
        
        # Setup: Register and login
        integration_client.post(
            "/auth/register",
            json={
                "email": "crud@example.com",
                "username": "cruduser",
                "password": "Crud123!"
            }
        )
        
        login_response = integration_client.post(
            "/auth/login",
            params={"email": "crud@example.com", "password": "Crud123!"}
        )
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create
        bed_time = datetime.now() - timedelta(hours=8)
        wake_time = datetime.now()
        
        create_response = integration_client.post(
            "/sleep",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 7,
                "mood_rating": 7,
                "energy_level": 7,
                "notes": "Initial session"
            },
            headers=headers
        )
        assert create_response.status_code == 201
        session_id = create_response.json()["id"]
        
        # Read
        read_response = integration_client.get(f"/sleep/{session_id}", headers=headers)
        assert read_response.status_code == 200
        session = read_response.json()
        assert session["notes"] == "Initial session"
        
        # Update
        update_response = integration_client.put(
            f"/sleep/{session_id}",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 9,
                "mood_rating": 9,
                "energy_level": 9,
                "notes": "Updated session"
            },
            headers=headers
        )
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["notes"] == "Updated session"
        assert updated["quality_rating"] == 9
        
        # Delete
        delete_response = integration_client.delete(f"/sleep/{session_id}", headers=headers)
        assert delete_response.status_code == 204
        
        # Verify deletion
        get_deleted_response = integration_client.get(f"/sleep/{session_id}", headers=headers)
        assert get_deleted_response.status_code == 404


@pytest.mark.integration
class TestDataIsolation:
    """Test that user data is properly isolated"""
    
    def test_users_cannot_access_each_others_data(self, integration_client):
        """Test that users can only access their own sleep data"""
        
        # Create first user
        integration_client.post(
            "/auth/register",
            json={
                "email": "user1@example.com",
                "username": "user1",
                "password": "User1Pass123!"
            }
        )
        
        login1 = integration_client.post(
            "/auth/login",
            params={"email": "user1@example.com", "password": "User1Pass123!"}
        )
        token1 = login1.json()["access_token"]
        headers1 = {"Authorization": f"Bearer {token1}"}
        
        # Create second user
        integration_client.post(
            "/auth/register",
            json={
                "email": "user2@example.com",
                "username": "user2",
                "password": "User2Pass123!"
            }
        )
        
        login2 = integration_client.post(
            "/auth/login",
            params={"email": "user2@example.com", "password": "User2Pass123!"}
        )
        token2 = login2.json()["access_token"]
        headers2 = {"Authorization": f"Bearer {token2}"}
        
        # User 1 creates sleep session
        bed_time = datetime.now() - timedelta(hours=8)
        wake_time = datetime.now()
        
        create_response = integration_client.post(
            "/sleep",
            json={
                "bed_time": bed_time.isoformat(),
                "wake_time": wake_time.isoformat(),
                "quality_rating": 8
            },
            headers=headers1
        )
        session_id = create_response.json()["id"]
        
        # User 2 should not be able to access User 1's session
        get_response = integration_client.get(f"/sleep/{session_id}", headers=headers2)
        assert get_response.status_code == 404
        
        # User 2 should not see User 1's sessions in list
        list_response = integration_client.get("/sleep", headers=headers2)
        assert len(list_response.json()) == 0
        
        # User 1 should still be able to access their session
        get_own_response = integration_client.get(f"/sleep/{session_id}", headers=headers1)
        assert get_own_response.status_code == 200


@pytest.mark.integration
class TestErrorHandling:
    """Test error handling across the application"""
    
    def test_graceful_error_handling(self, integration_client):
        """Test that errors are handled gracefully"""
        
        # Setup user
        integration_client.post(
            "/auth/register",
            json={
                "email": "error@example.com",
                "username": "erroruser",
                "password": "Error123!"
            }
        )
        
        login_response = integration_client.post(
            "/auth/login",
            params={"email": "error@example.com", "password": "Error123!"}
        )
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Try to get analysis with no data
        analysis_response = integration_client.get("/analysis?days=30", headers=headers)
        assert analysis_response.status_code == 404
        assert "detail" in analysis_response.json()
        
        # Try to access non-existent session
        get_response = integration_client.get("/sleep/99999", headers=headers)
        assert get_response.status_code == 404
        
        # Try to create session with invalid data
        invalid_response = integration_client.post(
            "/sleep",
            json={
                "bed_time": datetime.now().isoformat(),
                "wake_time": (datetime.now() - timedelta(hours=1)).isoformat(),
                "quality_rating": 8
            },
            headers=headers
        )
        assert invalid_response.status_code == 400


@pytest.mark.integration
class TestDataConsistency:
    """Test data consistency across operations"""
    
    def test_analysis_reflects_recent_changes(self, integration_client):
        """Test that analysis updates reflect recent changes"""
        
        # Setup
        integration_client.post(
            "/auth/register",
            json={
                "email": "consistency@example.com",
                "username": "consistencyuser",
                "password": "Consistency123!"
            }
        )
        
        login_response = integration_client.post(
            "/auth/login",
            params={"email": "consistency@example.com", "password": "Consistency123!"}
        )
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create initial sessions with poor sleep
        session_ids = []
        for i in range(5):
            bed_time = datetime.now() - timedelta(days=i+1, hours=5)
            wake_time = datetime.now() - timedelta(days=i+1)
            
            response = integration_client.post(
                "/sleep",
                json={
                    "bed_time": bed_time.isoformat(),
                    "wake_time": wake_time.isoformat(),
                    "quality_rating": 4
                },
                headers=headers
            )
            session_ids.append(response.json()["id"])
        
        # Get initial analysis
        initial_analysis = integration_client.get("/analysis?days=30", headers=headers)
        initial_stats = initial_analysis.json()["statistics"]
        assert initial_stats["average_duration"] < 6
        assert initial_stats["average_quality"] < 5
        
        # Update sessions to better sleep
        for session_id in session_ids:
            bed_time = datetime.now() - timedelta(hours=8)
            wake_time = datetime.now()
            
            integration_client.put(
                f"/sleep/{session_id}",
                json={
                    "bed_time": bed_time.isoformat(),
                    "wake_time": wake_time.isoformat(),
                    "quality_rating": 8
                },
                headers=headers
            )
        
        # Get updated analysis
        updated_analysis = integration_client.get("/analysis?days=30", headers=headers)
        updated_stats = updated_analysis.json()["statistics"]
        
        # Verify changes are reflected
        assert updated_stats["average_duration"] > 7
        assert updated_stats["average_quality"] > 7

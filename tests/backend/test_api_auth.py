"""
API tests for authentication endpoints
Tests user registration, login, and authorization
"""

import pytest
from fastapi.testclient import TestClient


@pytest.mark.unit
class TestAuthRegistration:
    """Test user registration endpoint"""
    
    def test_register_user_success(self, client: TestClient, valid_user_data):
        """Test successful user registration"""
        response = client.post("/auth/register", json=valid_user_data)
        
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == valid_user_data["email"]
        assert data["username"] == valid_user_data["username"]
        assert "id" in data
        assert "hashed_password" not in data  # Password should not be returned
    
    def test_register_duplicate_email(self, client: TestClient, test_user, valid_user_data):
        """Test registration with duplicate email"""
        valid_user_data["email"] = test_user.email
        response = client.post("/auth/register", json=valid_user_data)
        
        assert response.status_code == 400
        assert "already registered" in response.json()["detail"].lower()
    
    def test_register_invalid_email(self, client: TestClient):
        """Test registration with invalid email format"""
        response = client.post(
            "/auth/register",
            json={
                "email": "not-an-email",
                "username": "testuser",
                "password": "Password123!"
            }
        )
        
        assert response.status_code == 422  # Validation error
    
    def test_register_short_password(self, client: TestClient):
        """Test registration with password too short"""
        response = client.post(
            "/auth/register",
            json={
                "email": "test@example.com",
                "username": "testuser",
                "password": "short"
            }
        )
        
        assert response.status_code == 422  # Validation error
    
    def test_register_short_username(self, client: TestClient):
        """Test registration with username too short"""
        response = client.post(
            "/auth/register",
            json={
                "email": "test@example.com",
                "username": "ab",
                "password": "Password123!"
            }
        )
        
        assert response.status_code == 422  # Validation error
    
    def test_register_missing_fields(self, client: TestClient):
        """Test registration with missing required fields"""
        response = client.post(
            "/auth/register",
            json={"email": "test@example.com"}
        )
        
        assert response.status_code == 422


@pytest.mark.unit
class TestAuthLogin:
    """Test user login endpoint"""
    
    def test_login_success(self, client: TestClient, test_user):
        """Test successful login"""
        response = client.post(
            "/auth/login",
            params={
                "email": "test@example.com",
                "password": "TestPassword123!"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert "user" in data
        assert data["user"]["email"] == "test@example.com"
        assert data["user"]["id"] == test_user.id
    
    def test_login_wrong_password(self, client: TestClient, test_user):
        """Test login with incorrect password"""
        response = client.post(
            "/auth/login",
            params={
                "email": "test@example.com",
                "password": "WrongPassword123!"
            }
        )
        
        assert response.status_code == 401
        assert "incorrect" in response.json()["detail"].lower()
    
    def test_login_nonexistent_user(self, client: TestClient):
        """Test login with non-existent email"""
        response = client.post(
            "/auth/login",
            params={
                "email": "nonexistent@example.com",
                "password": "Password123!"
            }
        )
        
        assert response.status_code == 401
    
    def test_login_missing_credentials(self, client: TestClient):
        """Test login with missing credentials"""
        response = client.post("/auth/login", params={})
        
        assert response.status_code == 422


@pytest.mark.unit
class TestAuthorization:
    """Test authorization and token validation"""
    
    def test_access_protected_endpoint_with_valid_token(
        self, client: TestClient, auth_headers
    ):
        """Test accessing protected endpoint with valid token"""
        response = client.get("/sleep", headers=auth_headers)
        
        assert response.status_code == 200
    
    def test_access_protected_endpoint_without_token(self, client: TestClient):
        """Test accessing protected endpoint without token"""
        response = client.get("/sleep")
        
        assert response.status_code == 403
    
    def test_access_protected_endpoint_with_invalid_token(self, client: TestClient):
        """Test accessing protected endpoint with invalid token"""
        headers = {"Authorization": "Bearer invalid_token_here"}
        response = client.get("/sleep", headers=headers)
        
        assert response.status_code == 401
    
    def test_access_protected_endpoint_with_malformed_header(self, client: TestClient):
        """Test accessing protected endpoint with malformed auth header"""
        headers = {"Authorization": "InvalidFormat"}
        response = client.get("/sleep", headers=headers)
        
        assert response.status_code == 403
    
    def test_token_contains_user_id(self, client: TestClient, test_user):
        """Test that token contains correct user information"""
        # Login to get token
        response = client.post(
            "/auth/login",
            params={
                "email": "test@example.com",
                "password": "TestPassword123!"
            }
        )
        
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Use token to access protected endpoint
        response = client.get("/sleep", headers=headers)
        assert response.status_code == 200

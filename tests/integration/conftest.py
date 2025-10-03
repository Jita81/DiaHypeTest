"""
Pytest configuration for integration tests.

Provides fixtures for integration testing across frontend and backend.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def test_client():
    """
    Create a test client for the FastAPI application.
    
    Yields:
        TestClient: FastAPI test client for integration tests
    """
    with TestClient(app) as client:
        yield client


@pytest.fixture(scope="session")
def backend_url():
    """URL for backend API."""
    return "http://localhost:8000"


@pytest.fixture(scope="session")
def frontend_url():
    """URL for frontend application."""
    return "http://localhost:3000"

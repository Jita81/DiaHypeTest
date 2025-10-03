"""
Pytest configuration and fixtures for testing.

This module provides reusable test fixtures and configuration
for the DiaHypeTest backend test suite.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def test_client():
    """
    Create a test client for the FastAPI application.
    
    Yields:
        TestClient: FastAPI test client for making requests
    """
    with TestClient(app) as client:
        yield client


@pytest.fixture
def sample_activity_input_high():
    """Sample input data representing high activity level."""
    return {
        "vigorous_days": 3,
        "vigorous_minutes_per_day": 30,
        "moderate_days": 4,
        "moderate_minutes_per_day": 45,
        "walking_days": 5,
        "walking_minutes_per_day": 30,
        "sitting_hours_per_day": 5.0,
        "age": 35,
        "bmi": 22.5,
        "family_history_diabetes": False
    }


@pytest.fixture
def sample_activity_input_moderate():
    """Sample input data representing moderate activity level."""
    return {
        "vigorous_days": 0,
        "vigorous_minutes_per_day": 0,
        "moderate_days": 3,
        "moderate_minutes_per_day": 40,
        "walking_days": 4,
        "walking_minutes_per_day": 25,
        "sitting_hours_per_day": 7.0,
        "age": 50,
        "bmi": 26.5,
        "family_history_diabetes": False
    }


@pytest.fixture
def sample_activity_input_low():
    """Sample input data representing low activity level."""
    return {
        "vigorous_days": 0,
        "vigorous_minutes_per_day": 0,
        "moderate_days": 1,
        "moderate_minutes_per_day": 20,
        "walking_days": 2,
        "walking_minutes_per_day": 15,
        "sitting_hours_per_day": 10.0,
        "age": 60,
        "bmi": 32.0,
        "family_history_diabetes": True
    }


@pytest.fixture
def sample_activity_input_sedentary():
    """Sample input data representing sedentary lifestyle."""
    return {
        "vigorous_days": 0,
        "vigorous_minutes_per_day": 0,
        "moderate_days": 0,
        "moderate_minutes_per_day": 0,
        "walking_days": 1,
        "walking_minutes_per_day": 10,
        "sitting_hours_per_day": 12.0,
        "age": 65,
        "bmi": 35.0,
        "family_history_diabetes": True
    }

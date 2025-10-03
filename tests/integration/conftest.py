"""
Pytest configuration for integration tests
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os

from backend.main import app
from backend.database import Base, get_db


# Integration test database
INTEGRATION_TEST_DB = "sqlite:///./test_integration.db"


@pytest.fixture(scope="function")
def integration_db():
    """Create a fresh database for each test"""
    engine = create_engine(INTEGRATION_TEST_DB, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    Base.metadata.create_all(bind=engine)
    
    def override_get_db():
        try:
            db = TestingSessionLocal()
            yield db
        finally:
            db.close()
    
    app.dependency_overrides[get_db] = override_get_db
    
    yield TestingSessionLocal
    
    Base.metadata.drop_all(bind=engine)
    
    # Clean up database file
    if os.path.exists("./test_integration.db"):
        os.remove("./test_integration.db")


@pytest.fixture(scope="function")
def integration_client(integration_db):
    """Create a test client for integration tests"""
    return TestClient(app)

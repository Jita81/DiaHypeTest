# Test Suite Documentation

Comprehensive testing documentation for the Sleep Assessment Application.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Test Structure](#test-structure)
- [Running Tests](#running-tests)
- [Test Types](#test-types)
- [Coverage Reports](#coverage-reports)
- [Writing New Tests](#writing-new-tests)
- [CI/CD Integration](#cicd-integration)
- [Troubleshooting](#troubleshooting)

## Overview

This test suite provides comprehensive coverage for the Sleep Assessment Application, including:

- **Backend Tests (pytest)**: API endpoints, business logic, and database interactions
- **Frontend Tests (Playwright)**: User interface, interactions, and cross-browser compatibility
- **Integration Tests**: Full-stack workflows and data consistency
- **Accessibility Tests**: WCAG 2.1 compliance and keyboard navigation
- **Responsive Tests**: Mobile, tablet, and desktop viewports

### Test Statistics

- **Total Test Files**: 17
- **Estimated Test Count**: 135+
- **Backend Coverage Target**: 80%
- **Frontend Coverage Target**: 70%
- **Browsers Tested**: Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari

## Quick Start

### Prerequisites

- Python 3.8+
- Node.js 18+
- pip and npm

### Installation

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements-test.txt
   ```

2. **Install Node.js dependencies and Playwright:**
   ```bash
   cd tests/frontend
   npm install
   npx playwright install --with-deps
   cd ../..
   ```

### Run All Tests

```bash
# Backend tests only
pytest tests/backend/ tests/integration/ -v --cov=backend

# Frontend tests only
cd tests/frontend && npx playwright test

# All tests
pytest tests/backend/ tests/integration/ -v --cov=backend && cd tests/frontend && npx playwright test
```

## Test Structure

```
tests/
├── backend/                      # Backend pytest tests
│   ├── conftest.py              # Shared fixtures and configuration
│   ├── test_api_auth.py         # Authentication endpoint tests
│   ├── test_api_sleep.py        # Sleep session endpoint tests
│   ├── test_api_analytics.py    # Analytics endpoint tests
│   └── test_logic_analytics.py  # Business logic unit tests
│
├── frontend/                     # Frontend Playwright tests
│   ├── playwright.config.ts     # Playwright configuration
│   ├── package.json             # Node dependencies
│   ├── pages/                   # Page Object Models
│   │   ├── LoginPage.ts
│   │   ├── RegisterPage.ts
│   │   ├── DashboardPage.ts
│   │   ├── SleepLogPage.ts
│   │   ├── AnalysisPage.ts
│   │   └── InsightsPage.ts
│   ├── fixtures/                # Test data
│   │   ├── users.json
│   │   └── sleep-sessions.json
│   ├── auth.spec.ts             # Authentication tests
│   ├── dashboard.spec.ts        # Dashboard tests
│   ├── sleep-logging.spec.ts    # Sleep logging tests
│   ├── analysis.spec.ts         # Analysis page tests
│   └── insights.spec.ts         # Insights page tests
│
└── integration/                  # Integration tests
    └── test_integration_full_flow.py
```

## Running Tests

### Backend Tests

```bash
# All backend tests
pytest tests/backend/ -v

# Unit tests only
pytest tests/backend/ -v -m unit

# Integration tests only
pytest tests/backend/ -v -m integration

# With coverage
pytest tests/backend/ -v --cov=backend --cov-report=html

# Specific test file
pytest tests/backend/test_api_auth.py -v

# Specific test
pytest tests/backend/test_api_auth.py::TestAuthRegistration::test_register_user_success -v

# Parallel execution (faster)
pytest tests/backend/ -v -n auto
```

### Frontend Tests

```bash
cd tests/frontend

# All frontend tests
npx playwright test

# Specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# Mobile tests
npx playwright test --project="Mobile Chrome"
npx playwright test --project="Mobile Safari"

# Specific test file
npx playwright test auth.spec.ts

# Specific test
npx playwright test auth.spec.ts:10

# Headed mode (see browser)
npx playwright test --headed

# Debug mode
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui

# Generate report
npx playwright show-report
```

### Integration Tests

```bash
# All integration tests
pytest tests/integration/ -v

# With detailed output
pytest tests/integration/ -v -s
```

## Test Types

### 1. Unit Tests

Test individual functions and methods in isolation.

**Location**: `tests/backend/test_logic_*.py`

**Example**:
```python
@pytest.mark.unit
def test_calculate_statistics_basic(test_user):
    """Test basic statistics calculation"""
    sessions = create_mock_sessions(test_user, count=7)
    analyzer = SleepAnalyzer(sessions)
    analysis = analyzer.get_comprehensive_analysis()
    
    assert analysis.statistics.average_duration == 8.0
    assert analysis.statistics.total_sessions == 7
```

**Run**:
```bash
pytest tests/backend/ -v -m unit
```

### 2. API Tests

Test API endpoints with request/response validation.

**Location**: `tests/backend/test_api_*.py`

**Example**:
```python
@pytest.mark.unit
def test_create_sleep_session_success(client, auth_headers, valid_sleep_data):
    """Test successful sleep session creation"""
    response = client.post("/sleep", json=valid_sleep_data, headers=auth_headers)
    
    assert response.status_code == 201
    assert response.json()["quality_rating"] == 8
```

**Run**:
```bash
pytest tests/backend/test_api_auth.py -v
```

### 3. Integration Tests

Test complete workflows across the stack.

**Location**: `tests/integration/`

**Example**:
```python
@pytest.mark.integration
def test_user_registration_to_insights_flow(integration_client):
    """Test complete flow: register -> login -> log sleep -> insights"""
    # Register
    register_response = integration_client.post("/auth/register", json=user_data)
    
    # Login
    login_response = integration_client.post("/auth/login", params=credentials)
    
    # Log sleep
    # ... create sessions
    
    # Get insights
    insights_response = integration_client.get("/insights", headers=headers)
    assert insights_response.status_code == 200
```

**Run**:
```bash
pytest tests/integration/ -v
```

### 4. End-to-End (E2E) Tests

Test user interactions in real browsers.

**Location**: `tests/frontend/*.spec.ts`

**Example**:
```typescript
test('should register a new user successfully', async ({ page }) => {
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  await registerPage.register(email, username, password);
  
  await expect(page).toHaveURL(/\/dashboard/);
});
```

**Run**:
```bash
cd tests/frontend && npx playwright test
```

### 5. Accessibility Tests

Test WCAG compliance and keyboard navigation.

**Example**:
```typescript
test('login page should be keyboard navigable', async ({ page }) => {
  await loginPage.goto();
  
  await page.keyboard.press('Tab');
  await expect(loginPage.emailInput).toBeFocused();
});
```

**Run**:
```bash
cd tests/frontend && npx playwright test --grep "Accessibility"
```

### 6. Responsive Tests

Test on various viewports.

**Example**:
```typescript
test('should work on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await dashboardPage.goto();
  
  await expect(dashboardPage.logSleepButton).toBeVisible();
});
```

**Run**:
```bash
cd tests/frontend && npx playwright test --project="Mobile Chrome"
```

## Coverage Reports

### Backend Coverage

```bash
# Generate HTML report
pytest tests/backend/ --cov=backend --cov-report=html

# View report
open htmlcov/index.html  # macOS
xdg-open htmlcov/index.html  # Linux
start htmlcov/index.html  # Windows
```

### Frontend Coverage

Playwright generates HTML reports automatically:

```bash
cd tests/frontend
npx playwright test
npx playwright show-report
```

### Coverage Targets

- **Backend**: 80% code coverage
- **Frontend**: 70% component coverage

## Writing New Tests

### Backend Test Template

```python
"""
Tests for [feature name]
"""

import pytest
from fastapi.testclient import TestClient


@pytest.mark.unit
class TestFeatureName:
    """Test [feature] functionality"""
    
    def test_feature_success(self, client: TestClient, auth_headers):
        """Test successful [operation]"""
        # Arrange
        data = {"key": "value"}
        
        # Act
        response = client.post("/endpoint", json=data, headers=auth_headers)
        
        # Assert
        assert response.status_code == 200
        assert response.json()["key"] == "value"
    
    def test_feature_validation_error(self, client: TestClient, auth_headers):
        """Test [operation] with invalid data"""
        # Arrange
        invalid_data = {"key": ""}
        
        # Act
        response = client.post("/endpoint", json=invalid_data, headers=auth_headers)
        
        # Assert
        assert response.status_code == 422
```

### Frontend Test Template

```typescript
import { test, expect } from '@playwright/test';
import { PageObjectName } from './pages/PageObjectName';

test.describe('Feature Name', () => {
  
  test('should perform action successfully', async ({ page }) => {
    // Arrange
    const pageObject = new PageObjectName(page);
    await pageObject.goto();
    
    // Act
    await pageObject.performAction();
    
    // Assert
    await expect(pageObject.element).toBeVisible();
  });
  
  test('should handle error state', async ({ page }) => {
    // Arrange
    const pageObject = new PageObjectName(page);
    await pageObject.goto();
    
    // Act
    await pageObject.triggerError();
    
    // Assert
    await expect(pageObject.errorMessage).toBeVisible();
  });
});
```

### Best Practices

1. **Follow AAA Pattern**: Arrange, Act, Assert
2. **One assertion concept per test**: Test one thing at a time
3. **Use descriptive test names**: `test_should_return_error_when_password_too_short`
4. **Clean up after tests**: Use fixtures for setup/teardown
5. **Avoid test interdependencies**: Tests should run in any order
6. **Use Page Object Models**: For frontend tests (already implemented)
7. **Mock external dependencies**: Use fixtures and mocks
8. **Test edge cases**: Null values, empty strings, boundary conditions
9. **Add docstrings**: Explain what the test validates

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/tests.yml`:

```yaml
name: Test Suite

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        python-version: [3.8, 3.9, 3.10, 3.11]
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: ${{ matrix.python-version }}
      
      - name: Install dependencies
        run: |
          pip install -r requirements-test.txt
      
      - name: Run backend tests
        run: |
          pytest tests/backend/ tests/integration/ -v --cov=backend --cov-report=json
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage.json

  frontend-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        working-directory: ./tests/frontend
        run: |
          npm install
          npx playwright install --with-deps
      
      - name: Run frontend tests
        working-directory: ./tests/frontend
        run: |
          npx playwright test
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: tests/frontend/playwright-report/
```

## Troubleshooting

### Common Issues

#### 1. Database Lock Errors

**Problem**: `database is locked` error in SQLite tests

**Solution**: Use separate database files for parallel tests
```python
# In conftest.py
TEST_DATABASE_URL = f"sqlite:///./test_{os.getpid()}.db"
```

#### 2. Playwright Browsers Not Installed

**Problem**: `Executable doesn't exist at ...` error

**Solution**: Install Playwright browsers
```bash
cd tests/frontend
npx playwright install --with-deps
```

#### 3. Port Already in Use

**Problem**: `Address already in use` error

**Solution**: Kill process using the port
```bash
# Linux/Mac
lsof -ti:8000 | xargs kill -9
lsof -ti:5173 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

#### 4. Import Errors

**Problem**: `ModuleNotFoundError: No module named 'backend'`

**Solution**: Run tests from project root
```bash
cd /workspace
pytest tests/backend/ -v
```

Or add to PYTHONPATH:
```bash
export PYTHONPATH=/workspace:$PYTHONPATH
pytest tests/backend/ -v
```

#### 5. Authentication Token Expired

**Problem**: Tests fail with 401 errors

**Solution**: Regenerate token in fixture
```python
@pytest.fixture
def auth_token(test_user):
    return create_access_token(data={"sub": test_user.id})
```

#### 6. Flaky Frontend Tests

**Problem**: Tests pass/fail inconsistently

**Solution**: Add appropriate waits
```typescript
// Wait for element
await expect(element).toBeVisible({ timeout: 10000 });

// Wait for network
await page.waitForLoadState('networkidle');

// Wait for specific condition
await page.waitForFunction(() => window.location.href.includes('/dashboard'));
```

#### 7. Slow Test Execution

**Solution**: Run tests in parallel
```bash
# Backend
pytest tests/backend/ -n auto

# Frontend - already parallel by default
npx playwright test --workers=4
```

### Debug Mode

#### Backend
```bash
# Run with print statements
pytest tests/backend/ -v -s

# Drop into debugger on failure
pytest tests/backend/ -v --pdb

# Use ipdb
import ipdb; ipdb.set_trace()
```

#### Frontend
```bash
# Debug mode (step through tests)
cd tests/frontend
npx playwright test --debug

# Headed mode (see browser)
npx playwright test --headed

# UI mode (interactive)
npx playwright test --ui

# Trace viewer (after test)
npx playwright show-trace trace.zip
```

## Environment Variables

```bash
# Backend
export DATABASE_URL=sqlite:///./test.db
export SECRET_KEY=test_secret_key_do_not_use_in_production
export TEST_DATABASE_URL=sqlite:///./test_sleep_app.db

# Frontend
export FRONTEND_URL=http://localhost:5173
export BACKEND_URL=http://localhost:8000
```

## Performance Tips

1. **Use fixtures wisely**: Create expensive resources once
2. **Run in parallel**: Use `-n auto` for pytest
3. **Skip slow tests in development**: Use `@pytest.mark.slow`
4. **Use database transactions**: Rollback instead of recreating
5. **Mock external APIs**: Don't make real API calls
6. **Cache dependencies**: Use pip cache and npm cache

## Test Manifest

See `test_manifest.json` for complete test configuration, commands, and metadata.

## Additional Resources

- [pytest Documentation](https://docs.pytest.org/)
- [Playwright Documentation](https://playwright.dev/)
- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure all tests pass
3. Maintain coverage targets (80% backend, 70% frontend)
4. Add test documentation
5. Update test manifest if needed

## Support

For issues or questions:
- Check troubleshooting section
- Review test manifest
- Check existing test examples
- Open an issue on GitHub

---

**Last Updated**: October 3, 2025

**Test Suite Version**: 1.0

**Maintained By**: Sleep Assessment Development Team

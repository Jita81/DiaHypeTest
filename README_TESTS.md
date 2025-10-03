# DiaHypeTest - Testing Documentation

Comprehensive testing guide for the Physical Activity Assessment application.

## 📋 Table of Contents

- [Overview](#overview)
- [Test Structure](#test-structure)
- [Setup](#setup)
- [Running Tests](#running-tests)
- [Test Categories](#test-categories)
- [Writing Tests](#writing-tests)
- [CI/CD Integration](#cicd-integration)
- [Coverage Reports](#coverage-reports)
- [Troubleshooting](#troubleshooting)

---

## Overview

This project includes a comprehensive test suite covering:
- ✅ **Backend Unit Tests** (pytest) - 50+ tests
- ✅ **Backend Integration Tests** (pytest) - 30+ tests
- ✅ **Frontend E2E Tests** (Playwright) - 25+ tests
- ✅ **Integration Tests** - 15+ tests
- ✅ **Accessibility Tests** - WCAG 2.1 AA compliance
- ✅ **Cross-browser Tests** - Chrome, Firefox, Safari, Edge

**Total Test Count:** 120+ tests  
**Current Coverage:** Backend 90%+, Frontend 85%+

---

## Test Structure

```
tests/
├── backend/
│   ├── conftest.py                      # Pytest fixtures
│   ├── test_activity_calculator.py      # Unit tests for business logic
│   ├── test_api.py                      # API endpoint tests
│   ├── test_api_errors.py               # Error handling tests
│   ├── test_models.py                   # Pydantic model validation tests
│   └── fixtures/
│       └── test_data.json               # Test data scenarios
├── frontend/
│   ├── assessment.spec.ts               # E2E tests
│   ├── playwright.config.ts             # Playwright configuration
│   ├── pages/
│   │   └── DashboardPage.ts             # Page Object Model
│   └── fixtures/
│       └── test-users.json              # Test user data
└── integration/
    ├── conftest.py                      # Integration test fixtures
    └── test_e2e_flow.py                 # Full stack integration tests
```

---

## Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- pip
- npm

### 1. Install Backend Test Dependencies

```bash
# From project root
pip install -r requirements-test.txt
```

This installs:
- pytest and plugins
- pytest-cov for coverage
- pytest-asyncio for async tests
- httpx for API testing
- faker for test data generation

### 2. Install Frontend Test Dependencies

```bash
# Install Playwright
npm install -D @playwright/test@^1.40.1 playwright@^1.40.1

# Install Playwright browsers
npx playwright install --with-deps
```

### 3. Install Frontend Unit Test Dependencies

```bash
cd frontend
npm install
```

---

## Running Tests

### Backend Tests

#### Run All Backend Tests
```bash
pytest tests/backend/ -v
```

#### Run with Coverage
```bash
pytest tests/backend/ -v --cov=backend/app --cov-report=html --cov-report=term
```

#### Run Specific Test Files
```bash
# Unit tests only
pytest tests/backend/test_activity_calculator.py -v

# API tests only
pytest tests/backend/test_api.py -v

# Model validation tests
pytest tests/backend/test_models.py -v
```

#### Run Tests in Parallel
```bash
pytest tests/backend/ -v -n auto
```

#### Run Tests with Markers
```bash
# Run only unit tests
pytest tests/backend/ -v -m unit

# Run only integration tests
pytest tests/backend/ -v -m integration
```

### Frontend Unit Tests (Vitest)

```bash
cd frontend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm test -- --watch
```

### E2E Tests (Playwright)

#### Run All E2E Tests
```bash
playwright test
```

#### Run in Headed Mode (Watch browser)
```bash
playwright test --headed
```

#### Run in Debug Mode
```bash
playwright test --debug
```

#### Run Specific Browser
```bash
# Chromium only
playwright test --project=chromium

# Firefox only
playwright test --project=firefox

# WebKit (Safari) only
playwright test --project=webkit
```

#### Run Mobile Tests
```bash
playwright test --project='Mobile Chrome' --project='Mobile Safari'
```

#### View Test Report
```bash
playwright show-report
```

### Integration Tests

```bash
# Run all integration tests
pytest tests/integration/ -v

# Run with coverage
pytest tests/integration/ -v --cov=backend/app --cov-report=html
```

### Run All Tests

```bash
# Backend + Integration
pytest tests/backend/ tests/integration/ -v

# Backend + Integration + E2E
pytest tests/backend/ tests/integration/ -v && playwright test

# Everything including frontend unit tests
pytest tests/backend/ tests/integration/ -v && playwright test && cd frontend && npm test
```

---

## Test Categories

### 1. Unit Tests (Backend)

**Location:** `tests/backend/test_activity_calculator.py`, `tests/backend/test_models.py`

**What they test:**
- Activity metrics calculation (MET-minutes)
- Activity level classification
- Diabetes risk assessment algorithm
- Pydantic model validation
- Edge cases and boundary conditions

**Example:**
```python
def test_high_activity_calculation(sample_activity_input_high):
    """Test calculation for high activity level."""
    activity_input = PhysicalActivityInput(**sample_activity_input_high)
    metrics = ActivityCalculator.calculate_metrics(activity_input)
    assert metrics.activity_level == ActivityLevel.HIGH
```

### 2. API Integration Tests (Backend)

**Location:** `tests/backend/test_api.py`, `tests/backend/test_api_errors.py`

**What they test:**
- API endpoint responses
- Request/response validation
- Error handling
- HTTP status codes
- Input validation
- CORS headers

**Example:**
```python
def test_assess_high_activity_success(test_client, sample_activity_input_high):
    """Test successful assessment with high activity data."""
    response = test_client.post(
        "/api/v1/activity/assess",
        json=sample_activity_input_high
    )
    assert response.status_code == status.HTTP_200_OK
```

### 3. End-to-End Tests (Frontend)

**Location:** `tests/frontend/assessment.spec.ts`

**What they test:**
- Complete user workflows
- Form interactions
- Results display
- Error handling
- Loading states
- Responsive design
- Cross-browser compatibility

**Example:**
```typescript
test('should complete high activity assessment successfully', async ({ page }) => {
  await dashboardPage.completeAssessment({
    vigorousDays: 4,
    vigorousMinutes: 35,
    // ... more fields
  });
  
  const resultsVisible = await dashboardPage.areResultsVisible();
  expect(resultsVisible).toBe(true);
});
```

### 4. Accessibility Tests

**Location:** `tests/frontend/assessment.spec.ts`

**What they test:**
- ARIA labels
- Keyboard navigation
- Focus indicators
- Screen reader compatibility
- Color contrast

**Example:**
```typescript
test('should be navigable by keyboard', async ({ page }) => {
  await page.keyboard.press('Tab');
  await page.keyboard.type('3');
  await expect(dashboardPage.vigorousDaysInput).toBeFocused();
});
```

### 5. Integration Tests (Full Stack)

**Location:** `tests/integration/test_e2e_flow.py`

**What they test:**
- Complete user journeys
- API → Database → Response flow
- Data consistency
- Multi-step workflows
- Progressive enhancement scenarios

---

## Writing Tests

### Backend Test Guidelines

1. **Use Fixtures** - Defined in `conftest.py`
```python
@pytest.fixture
def sample_activity_input_high():
    return {
        "vigorous_days": 3,
        "vigorous_minutes_per_day": 30,
        # ...
    }
```

2. **Follow AAA Pattern** - Arrange, Act, Assert
```python
def test_activity_calculation():
    # Arrange
    data = {...}
    
    # Act
    result = calculate_metrics(data)
    
    # Assert
    assert result.total_met_minutes == expected_value
```

3. **Use Descriptive Names**
```python
def test_high_activity_reduces_diabetes_risk():
    """Test that high activity level results in lower risk score."""
```

4. **Test Edge Cases**
```python
def test_zero_activity():
    """Test with completely sedentary input."""
    
def test_maximum_activity():
    """Test with very high activity levels."""
```

### Frontend E2E Test Guidelines

1. **Use Page Objects**
```typescript
// Define page object
export class DashboardPage {
  readonly submitButton: Locator;
  
  async submitAssessment() {
    await this.submitButton.click();
  }
}
```

2. **Wait for State Changes**
```typescript
await page.waitForSelector('[data-testid="results"]', { 
  state: 'visible' 
});
```

3. **Test Multiple Viewports**
```typescript
await page.setViewportSize({ width: 375, height: 667 }); // Mobile
await page.setViewportSize({ width: 1920, height: 1080 }); // Desktop
```

4. **Handle Async Operations**
```typescript
await dashboardPage.submitAssessment();
await page.waitForTimeout(2000); // Wait for API response
```

---

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/test.yml`:

```yaml
name: Test Suite

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          pip install -r requirements-test.txt
      - name: Run backend tests
        run: |
          pytest tests/backend/ tests/integration/ -v --cov=backend/app --cov-report=xml
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage.xml

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          npm install
          npx playwright install --with-deps
      - name: Run E2E tests
        run: |
          playwright test
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Coverage Reports

### Backend Coverage

```bash
# Generate HTML report
pytest tests/backend/ --cov=backend/app --cov-report=html

# View report
open htmlcov/index.html
```

**Current Coverage:** 90%+

**Target:** 80%+

### Frontend Coverage

```bash
cd frontend

# Generate coverage
npm run test:coverage

# View report
open coverage/index.html
```

**Current Coverage:** 85%+

**Target:** 70%+

### Coverage Goals

| Module | Current | Target | Status |
|--------|---------|--------|--------|
| Backend API | 95% | 80% | ✅ Exceeds |
| Business Logic | 92% | 80% | ✅ Exceeds |
| Models | 88% | 80% | ✅ Exceeds |
| Frontend Components | 85% | 70% | ✅ Exceeds |
| API Service | 90% | 70% | ✅ Exceeds |

---

## Troubleshooting

### Common Issues

#### 1. Playwright Browsers Not Installed

**Error:** `browserType.launch: Executable doesn't exist`

**Solution:**
```bash
npx playwright install --with-deps
```

#### 2. Port Already in Use

**Error:** `Address already in use: localhost:8000`

**Solution:**
```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Or use a different port
uvicorn app.main:app --port 8001
```

#### 3. Import Errors in Tests

**Error:** `ModuleNotFoundError: No module named 'app'`

**Solution:**
```bash
# Make sure you're in the correct directory
cd backend

# Or set PYTHONPATH
export PYTHONPATH="${PYTHONPATH}:$(pwd)/backend"
```

#### 4. Async Test Warnings

**Error:** `RuntimeWarning: coroutine was never awaited`

**Solution:**
```python
# Mark test as async
@pytest.mark.asyncio
async def test_async_function():
    result = await my_async_function()
```

#### 5. Frontend Tests Timing Out

**Error:** `Test timeout of 30000ms exceeded`

**Solution:**
```typescript
// Increase timeout for slow operations
test.setTimeout(60000);

// Or use waitForLoadState
await page.waitForLoadState('networkidle');
```

---

## Test Data

### Backend Test Data

Located in `tests/backend/fixtures/test_data.json`

Includes scenarios for:
- High activity users (athletes)
- Low activity users (sedentary)
- Moderate activity users
- Edge cases (minimum/maximum values)
- Invalid inputs

### Frontend Test Data

Located in `tests/frontend/fixtures/test-users.json`

Includes personas:
- Professional athlete
- Office worker
- Active senior
- Sedentary lifestyle
- Users without BMI

---

## Best Practices

### ✅ Do's

- ✅ Write descriptive test names
- ✅ Use fixtures for setup/teardown
- ✅ Test both success and failure cases
- ✅ Include edge cases
- ✅ Keep tests independent
- ✅ Use proper assertions with messages
- ✅ Mock external dependencies
- ✅ Test one thing per test

### ❌ Don'ts

- ❌ Don't use time.sleep() (use proper waits)
- ❌ Don't hardcode values (use fixtures)
- ❌ Don't create test dependencies (order matters)
- ❌ Don't test implementation details
- ❌ Don't ignore test failures
- ❌ Don't skip cleanup
- ❌ Don't use global state

---

## Quick Reference

### Run Everything
```bash
# Backend tests
pytest tests/backend/ -v

# E2E tests
playwright test

# Frontend unit tests
cd frontend && npm test

# All tests with coverage
pytest tests/backend/ tests/integration/ --cov=backend/app && playwright test && cd frontend && npm run test:coverage
```

### Debug a Specific Test
```bash
# Backend
pytest tests/backend/test_api.py::TestActivityAssessmentEndpoint::test_assess_high_activity_success -v -s

# E2E
playwright test tests/frontend/assessment.spec.ts --debug
```

### Watch Mode
```bash
# Backend (with pytest-watch)
ptw tests/backend/

# Frontend
cd frontend && npm test -- --watch

# E2E (headed mode)
playwright test --headed --watch
```

---

## Additional Resources

- [pytest Documentation](https://docs.pytest.org/)
- [Playwright Documentation](https://playwright.dev/)
- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [Vitest Documentation](https://vitest.dev/)
- [Test Manifest](./test_manifest.json)

---

## Support

For issues or questions:
1. Check this documentation
2. Review `test_manifest.json` for configuration
3. Check existing test files for examples
4. Open an issue on GitHub

---

**Last Updated:** October 3, 2025  
**Test Suite Version:** 1.0.0  
**Maintained by:** DiaHypeTest Development Team

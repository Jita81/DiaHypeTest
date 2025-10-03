# Test Documentation

## Overview

This document describes the comprehensive test suite for the Lifestyle Assessment Component application. The test suite includes unit tests, integration tests, and end-to-end (E2E) tests covering both backend and frontend functionality.

## Table of Contents

- [Quick Start](#quick-start)
- [Test Structure](#test-structure)
- [Running Tests](#running-tests)
- [Test Categories](#test-categories)
- [Coverage Reports](#coverage-reports)
- [Writing Tests](#writing-tests)
- [Troubleshooting](#troubleshooting)
- [CI/CD Integration](#cicd-integration)

## Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git (for version control)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers (for E2E tests):**
   ```bash
   npm run playwright:install
   ```

### Run All Tests

```bash
# Run all tests (backend + frontend)
npm test

# Run with coverage
npm run test:coverage

# Run all tests including E2E
npm run test:all
```

## Test Structure

```
tests/
├── backend/                          # Backend tests (Node.js/Express)
│   ├── conftest.js                   # Shared fixtures and utilities
│   ├── test_api_routes.test.js       # API endpoint tests
│   ├── test_logic_validation.test.js # Validation logic tests
│   ├── test_logic_scoring.test.js    # Scoring algorithm tests
│   ├── test_logic_recommendations.test.js # Recommendation logic tests
│   ├── test_integration_fullstack.test.js # Integration tests
│   └── test_middleware.test.js       # Middleware tests
├── frontend/                         # Frontend tests (React)
│   ├── test_utils.js                 # Shared utilities and mocks
│   ├── LifestyleAssessment.comprehensive.test.jsx
│   └── Components.comprehensive.test.jsx
└── e2e/                              # End-to-end tests (Playwright)
    ├── lifestyle-assessment.e2e.spec.ts
    └── playwright.config.ts
```

## Running Tests

### Backend Tests

```bash
# Run all backend tests
npm run test:backend

# Run backend unit tests only
npm run test:backend:unit

# Run backend integration tests only
npm run test:backend:integration

# Watch mode
npm run test:watch
```

### Frontend Tests

```bash
# Run all frontend tests
npm run test:frontend

# Watch mode for frontend
npm run test:watch
```

### E2E Tests

**Important:** E2E tests require both backend and frontend servers to be running.

```bash
# Terminal 1: Start the application
npm run dev

# Terminal 2: Run E2E tests
npm run test:e2e

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug mode
npm run test:e2e:debug

# Run specific browser
npm run test:e2e:chromium
npm run test:e2e:firefox
npm run test:e2e:webkit
```

### Unit Tests Only

```bash
# Run all unit tests (excludes integration)
npm run test:unit
```

### Integration Tests Only

```bash
# Run all integration tests
npm run test:integration
```

## Test Categories

### Backend Tests (~150 tests)

#### 1. API Routes Tests (`test_api_routes.test.js`)
- **POST /api/lifestyle/assessment**: 20+ tests
  - Success cases with various data
  - Validation errors
  - Edge cases (zero values, max values)
  - Error handling
- **GET /api/lifestyle/assessment/:id**: 5+ tests
- **GET /api/lifestyle/assessments**: 10+ tests
- **GET /api/lifestyle/trends**: 8+ tests
- **DELETE /api/lifestyle/assessment/:id**: 5+ tests
- **GET /health**: 2+ tests

#### 2. Validation Logic Tests (`test_logic_validation.test.js`)
- Schema validation for diet, activity, sleep
- Boundary value testing
- Data type validation
- Error message verification
- UUID format validation
- Time format validation

#### 3. Scoring Algorithm Tests (`test_logic_scoring.test.js`)
- Overall score calculation
- Individual category scores (diet, activity, sleep)
- Weighted average verification
- Score range validation (0-100)
- Edge cases and boundary conditions

#### 4. Recommendation Logic Tests (`test_logic_recommendations.test.js`)
- Diet recommendations based on intake
- Activity recommendations based on metrics
- Sleep recommendations based on quality/duration
- Threshold testing
- Empty recommendations for excellent habits

#### 5. Middleware Tests (`test_middleware.test.js`)
- Error handling
- CORS configuration
- Body parsing
- Rate limiting
- Security headers

#### 6. Integration Tests (`test_integration_fullstack.test.js`)
- Complete CRUD flows
- Multi-user scenarios
- Concurrent operations
- Data persistence
- Error recovery

### Frontend Tests (~70 tests)

#### 1. LifestyleAssessment Component
- Multi-step form navigation
- Form validation
- Data submission
- Loading states
- Error handling
- Accessibility (keyboard navigation, ARIA labels)

#### 2. Individual Components
- **ScoreCard**: Score display, color coding
- **RecommendationsList**: Grouping, empty states
- **FormField**: Input handling, validation, disabled states
- **AssessmentResults**: Score display, recommendations

#### 3. Component Integration
- Component composition
- Props passing
- Event handling

#### 4. Responsive Design
- Mobile viewport (375px)
- Tablet viewport (768px)
- Desktop viewport (1920px)

### E2E Tests (~50 tests)

#### 1. Complete User Journeys
- Full assessment completion
- Navigation between steps
- Data persistence across navigation
- Results display

#### 2. Form Validation
- Required field validation
- Numeric range validation
- Error message display

#### 3. Browser Compatibility
- Chrome/Chromium
- Firefox
- Safari/WebKit
- Mobile browsers

#### 4. Accessibility
- Keyboard navigation
- Screen reader support
- ARIA labels

#### 5. Error Scenarios
- Network errors
- Server errors
- Retry functionality

#### 6. Performance
- Load time < 3 seconds
- Interaction response < 1 second

## Coverage Reports

### Viewing Coverage

After running tests with coverage:

```bash
npm run test:coverage
```

Coverage reports are generated in:
- `coverage/lcov-report/index.html` (HTML report - open in browser)
- `coverage/lcov.info` (LCOV format)
- `coverage/coverage-final.json` (JSON format)

### Coverage Targets

| Category | Statements | Branches | Functions | Lines |
|----------|-----------|----------|-----------|-------|
| Backend  | 80%       | 75%      | 80%       | 80%   |
| Frontend | 70%       | 65%      | 70%       | 70%   |

### Opening HTML Coverage Report

```bash
# macOS
open coverage/lcov-report/index.html

# Linux
xdg-open coverage/lcov-report/index.html

# Windows
start coverage/lcov-report/index.html
```

## Writing Tests

### Backend Test Template

```javascript
/**
 * @jest-environment node
 * @group unit
 */

import request from 'supertest';
import { testApp } from './conftest.js';

describe('Feature Name', () => {
  describe('Success Cases', () => {
    it('should handle valid input', async () => {
      const response = await request(testApp)
        .post('/api/endpoint')
        .send({ data: 'value' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Error Cases', () => {
    it('should reject invalid input', async () => {
      const response = await request(testApp)
        .post('/api/endpoint')
        .send({ invalid: 'data' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });
});
```

### Frontend Test Template

```javascript
/**
 * @jest-environment jsdom
 * @group unit
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    render(<MyComponent />);
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(screen.getByText('Result')).toBeInTheDocument();
  });
});
```

### E2E Test Template

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature', () => {
  test('should complete user flow', async ({ page }) => {
    await page.goto('http://localhost:5173');
    
    await page.fill('input[name="field"]', 'value');
    await page.click('button:has-text("Submit")');
    
    await expect(page.locator('text=Success')).toBeVisible();
  });
});
```

## Troubleshooting

### Common Issues

#### 1. Port Conflicts

**Problem:** Tests fail because ports 5000 or 5173 are already in use.

**Solution:**
```bash
# Check what's using the port
lsof -i :5000
lsof -i :5173

# Kill the process or change the port in the application
```

#### 2. Playwright Browsers Not Installed

**Problem:** E2E tests fail with "Browser not found" error.

**Solution:**
```bash
npx playwright install --with-deps
```

#### 3. Test Timeouts

**Problem:** Tests fail due to timeout errors.

**Solution:**
- Increase timeout in `jest.config.js` or `playwright.config.ts`
- Check if services (backend/frontend) are running for E2E tests
- Ensure good network connection

#### 4. Coverage Not Generated

**Problem:** Coverage reports are not created.

**Solution:**
```bash
# Ensure Jest is configured correctly
npm run test:coverage

# Check jest.config.js has:
# collectCoverage: true
# coverageDirectory: "coverage"
```

#### 5. Module Import Errors

**Problem:** Jest fails with ES module import errors.

**Solution:**
- Check `package.json` has `"type": "module"`
- Use `.js` extensions in imports
- Configure `jest.config.js` with proper transformers

#### 6. E2E Tests Can't Connect

**Problem:** E2E tests fail to connect to application.

**Solution:**
```bash
# Ensure dev server is running
npm run dev

# Check the URL in playwright.config.ts matches
# Default: http://localhost:5173
```

### Getting Help

- Check existing tests for examples
- Review error messages carefully
- Check test logs and stack traces
- Consult documentation:
  - Jest: https://jestjs.io/
  - React Testing Library: https://testing-library.com/react
  - Playwright: https://playwright.dev/

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run backend tests
        run: npm run test:backend
      
      - name: Run frontend tests
        run: npm run test:frontend
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

### Pre-commit Hooks

Install husky for pre-commit hooks:

```bash
npm install --save-dev husky

# Add pre-commit hook
npx husky add .husky/pre-commit "npm run test:unit"
```

## Test Manifest

For complete test execution details, see `test_manifest.json` in the repository root.

## Best Practices

1. **Write Descriptive Test Names**: Use clear, action-oriented descriptions
2. **Follow AAA Pattern**: Arrange, Act, Assert
3. **Test One Thing**: Each test should verify one specific behavior
4. **Use Fixtures**: Reuse test data from `conftest.js` and `test_utils.js`
5. **Mock External Dependencies**: Use Jest mocks for API calls
6. **Clean Up**: Ensure tests don't leave side effects
7. **Test Edge Cases**: Include boundary values and error conditions
8. **Maintain Independence**: Tests should not depend on each other

## Additional Resources

- **Test Manifest**: `test_manifest.json`
- **API Documentation**: `docs/API.md`
- **Contributing Guide**: `CONTRIBUTING.md`
- **Project Summary**: `PROJECT_SUMMARY.md`

---

**Last Updated**: 2025-10-03
**Test Suite Version**: 1.0
**Total Tests**: ~250

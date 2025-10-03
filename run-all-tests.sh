#!/bin/bash
# Script to run all tests (backend, integration, frontend, E2E)
# Usage: ./run-all-tests.sh

set -e

echo "========================================="
echo "DiaHypeTest - Complete Test Suite"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BACKEND_PASSED=0
INTEGRATION_PASSED=0
FRONTEND_PASSED=0
E2E_PASSED=0

# Function to print section header
print_section() {
    echo ""
    echo -e "${BLUE}=========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}=========================================${NC}"
    echo ""
}

# 1. Backend Tests
print_section "Running Backend Unit Tests"
if ./run-backend-tests.sh all; then
    BACKEND_PASSED=1
    echo -e "${GREEN}✓ Backend tests passed${NC}"
else
    echo -e "${RED}✗ Backend tests failed${NC}"
fi

# 2. Integration Tests
print_section "Running Integration Tests"
if ./run-backend-tests.sh integration; then
    INTEGRATION_PASSED=1
    echo -e "${GREEN}✓ Integration tests passed${NC}"
else
    echo -e "${RED}✗ Integration tests failed${NC}"
fi

# 3. Frontend Unit Tests
print_section "Running Frontend Unit Tests"
cd frontend
if npm test -- --run; then
    FRONTEND_PASSED=1
    echo -e "${GREEN}✓ Frontend unit tests passed${NC}"
else
    echo -e "${RED}✗ Frontend unit tests failed${NC}"
fi
cd ..

# 4. E2E Tests
print_section "Running E2E Tests"
if ./run-e2e-tests.sh all; then
    E2E_PASSED=1
    echo -e "${GREEN}✓ E2E tests passed${NC}"
else
    echo -e "${RED}✗ E2E tests failed${NC}"
fi

# Summary
print_section "Test Summary"

echo "Backend Tests:     $([ $BACKEND_PASSED -eq 1 ] && echo -e "${GREEN}✓ PASSED${NC}" || echo -e "${RED}✗ FAILED${NC}")"
echo "Integration Tests: $([ $INTEGRATION_PASSED -eq 1 ] && echo -e "${GREEN}✓ PASSED${NC}" || echo -e "${RED}✗ FAILED${NC}")"
echo "Frontend Tests:    $([ $FRONTEND_PASSED -eq 1 ] && echo -e "${GREEN}✓ PASSED${NC}" || echo -e "${RED}✗ FAILED${NC}")"
echo "E2E Tests:         $([ $E2E_PASSED -eq 1 ] && echo -e "${GREEN}✓ PASSED${NC}" || echo -e "${RED}✗ FAILED${NC}")"

echo ""

TOTAL_PASSED=$((BACKEND_PASSED + INTEGRATION_PASSED + FRONTEND_PASSED + E2E_PASSED))

if [ $TOTAL_PASSED -eq 4 ]; then
    echo -e "${GREEN}=========================================${NC}"
    echo -e "${GREEN}🎉 All test suites passed! (4/4) 🎉${NC}"
    echo -e "${GREEN}=========================================${NC}"
    exit 0
else
    echo -e "${YELLOW}=========================================${NC}"
    echo -e "${YELLOW}⚠ Some test suites failed ($TOTAL_PASSED/4 passed) ⚠${NC}"
    echo -e "${YELLOW}=========================================${NC}"
    exit 1
fi

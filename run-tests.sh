#!/bin/bash

# DiaHypeTest Test Runner Script
# Runs all tests for both backend and frontend

set -e

echo "🧪 Running DiaHypeTest Test Suite..."
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BACKEND_PASS=false
FRONTEND_PASS=false

# Backend tests
echo "======================================"
echo "📦 Backend Tests (Python/pytest)"
echo "======================================"
echo ""

cd backend

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Run backend tests
if pytest --cov=app --cov-report=term-missing --cov-report=html; then
    echo ""
    echo -e "${GREEN}✓ Backend tests passed${NC}"
    BACKEND_PASS=true
else
    echo ""
    echo -e "${RED}✗ Backend tests failed${NC}"
fi

echo ""
echo "Backend coverage report generated in: backend/htmlcov/index.html"
echo ""

# Frontend tests
echo "======================================"
echo "🎨 Frontend Tests (Vitest)"
echo "======================================"
echo ""

cd ../frontend

# Run frontend tests
if npm test -- --run; then
    echo ""
    echo -e "${GREEN}✓ Frontend tests passed${NC}"
    FRONTEND_PASS=true
else
    echo ""
    echo -e "${RED}✗ Frontend tests failed${NC}"
fi

echo ""

# Summary
echo "======================================"
echo "📊 Test Summary"
echo "======================================"
echo ""

if [ "$BACKEND_PASS" = true ]; then
    echo -e "${GREEN}✓ Backend: PASSED${NC}"
else
    echo -e "${RED}✗ Backend: FAILED${NC}"
fi

if [ "$FRONTEND_PASS" = true ]; then
    echo -e "${GREEN}✓ Frontend: PASSED${NC}"
else
    echo -e "${RED}✗ Frontend: FAILED${NC}"
fi

echo ""

# Exit with appropriate code
if [ "$BACKEND_PASS" = true ] && [ "$FRONTEND_PASS" = true ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed${NC}"
    exit 1
fi

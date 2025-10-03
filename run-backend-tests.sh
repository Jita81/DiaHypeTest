#!/bin/bash
# Script to run backend tests
# Usage: ./run-backend-tests.sh [options]

set -e

echo "========================================="
echo "DiaHypeTest - Backend Test Runner"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if virtual environment exists
if [ ! -d "backend/venv" ]; then
    echo -e "${YELLOW}Virtual environment not found. Creating...${NC}"
    cd backend
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    pip install -r ../requirements-test.txt
    cd ..
else
    cd backend
    source venv/bin/activate
    cd ..
fi

# Parse arguments
TEST_TYPE=${1:-"all"}
COVERAGE=${2:-"no"}

echo "Test Type: $TEST_TYPE"
echo "Coverage: $COVERAGE"
echo ""

# Navigate to backend directory
cd backend

case $TEST_TYPE in
    "all")
        echo -e "${GREEN}Running all backend tests...${NC}"
        if [ "$COVERAGE" = "coverage" ]; then
            python3 -m pytest tests/ -v --cov=app --cov-report=html --cov-report=term
        else
            python3 -m pytest tests/ -v
        fi
        ;;
    "unit")
        echo -e "${GREEN}Running unit tests...${NC}"
        python3 -m pytest tests/test_activity_calculator.py tests/test_models.py -v
        ;;
    "api")
        echo -e "${GREEN}Running API tests...${NC}"
        python3 -m pytest tests/test_api.py tests/test_api_errors.py -v
        ;;
    "integration")
        echo -e "${GREEN}Running integration tests...${NC}"
        python3 -m pytest ../tests/integration/ -v
        ;;
    "quick")
        echo -e "${GREEN}Running quick test suite...${NC}"
        python3 -m pytest tests/ -v --maxfail=1 -x
        ;;
    "parallel")
        echo -e "${GREEN}Running tests in parallel...${NC}"
        python3 -m pytest tests/ -v -n auto
        ;;
    *)
        echo -e "${RED}Unknown test type: $TEST_TYPE${NC}"
        echo "Usage: $0 [all|unit|api|integration|quick|parallel] [coverage]"
        exit 1
        ;;
esac

TEST_EXIT_CODE=$?

echo ""
if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}=========================================${NC}"
    echo -e "${GREEN}All tests passed! ✓${NC}"
    echo -e "${GREEN}=========================================${NC}"
else
    echo -e "${RED}=========================================${NC}"
    echo -e "${RED}Some tests failed! ✗${NC}"
    echo -e "${RED}=========================================${NC}"
fi

if [ "$COVERAGE" = "coverage" ]; then
    echo ""
    echo "Coverage report generated at: backend/htmlcov/index.html"
    echo "Open with: open backend/htmlcov/index.html"
fi

cd ..
exit $TEST_EXIT_CODE

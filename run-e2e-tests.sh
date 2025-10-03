#!/bin/bash
# Script to run E2E tests with Playwright
# Usage: ./run-e2e-tests.sh [options]

set -e

echo "========================================="
echo "DiaHypeTest - E2E Test Runner"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Playwright is installed
if ! command -v playwright &> /dev/null; then
    echo -e "${YELLOW}Playwright not found. Installing...${NC}"
    npm install -D @playwright/test@^1.40.1 playwright@^1.40.1
    npx playwright install --with-deps
fi

# Parse arguments
TEST_MODE=${1:-"all"}

echo "Test Mode: $TEST_MODE"
echo ""

case $TEST_MODE in
    "all")
        echo -e "${GREEN}Running all E2E tests...${NC}"
        playwright test
        ;;
    "headed")
        echo -e "${GREEN}Running E2E tests in headed mode...${NC}"
        playwright test --headed
        ;;
    "debug")
        echo -e "${GREEN}Running E2E tests in debug mode...${NC}"
        playwright test --debug
        ;;
    "chromium")
        echo -e "${GREEN}Running E2E tests in Chromium...${NC}"
        playwright test --project=chromium
        ;;
    "firefox")
        echo -e "${GREEN}Running E2E tests in Firefox...${NC}"
        playwright test --project=firefox
        ;;
    "webkit")
        echo -e "${GREEN}Running E2E tests in WebKit...${NC}"
        playwright test --project=webkit
        ;;
    "mobile")
        echo -e "${GREEN}Running E2E tests on mobile...${NC}"
        playwright test --project='Mobile Chrome' --project='Mobile Safari'
        ;;
    "report")
        echo -e "${GREEN}Opening test report...${NC}"
        playwright show-report
        exit 0
        ;;
    *)
        echo -e "${RED}Unknown test mode: $TEST_MODE${NC}"
        echo "Usage: $0 [all|headed|debug|chromium|firefox|webkit|mobile|report]"
        exit 1
        ;;
esac

TEST_EXIT_CODE=$?

echo ""
if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}=========================================${NC}"
    echo -e "${GREEN}All E2E tests passed! ✓${NC}"
    echo -e "${GREEN}=========================================${NC}"
    echo ""
    echo "View detailed report: playwright show-report"
else
    echo -e "${RED}=========================================${NC}"
    echo -e "${RED}Some E2E tests failed! ✗${NC}"
    echo -e "${RED}=========================================${NC}"
fi

exit $TEST_EXIT_CODE

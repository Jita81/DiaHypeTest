#!/bin/bash

# Test runner script for Sleep Assessment Application
# Provides easy commands to run different test suites

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[i]${NC} $1"
}

# Help message
show_help() {
    cat << EOF
Sleep Assessment Test Runner

Usage: ./run_tests.sh [command]

Commands:
    setup                   Install all test dependencies
    backend                 Run all backend tests
    backend-unit            Run backend unit tests only
    backend-integration     Run backend integration tests only
    backend-coverage        Run backend tests with coverage report
    frontend                Run all frontend E2E tests
    frontend-chromium       Run frontend tests in Chromium only
    frontend-headed         Run frontend tests in headed mode
    frontend-ui             Run frontend tests in UI mode
    integration             Run integration tests
    all                     Run all tests (backend + frontend + integration)
    quick                   Run quick test suite (unit tests only)
    coverage                Generate and display coverage report
    clean                   Clean test artifacts and cache
    help                    Show this help message

Examples:
    ./run_tests.sh setup            # First time setup
    ./run_tests.sh backend          # Run backend tests
    ./run_tests.sh frontend-headed  # See tests running in browser
    ./run_tests.sh all              # Run everything

EOF
}

# Setup function
setup() {
    print_info "Setting up test environment..."
    
    print_status "Installing Python dependencies..."
    pip install -r requirements-test.txt
    
    print_status "Installing Node.js dependencies..."
    cd tests/frontend
    npm install
    
    print_status "Installing Playwright browsers..."
    npx playwright install --with-deps
    cd ../..
    
    print_status "Test environment setup complete!"
}

# Backend tests
run_backend_tests() {
    print_info "Running backend tests..."
    pytest tests/backend/ -v
}

run_backend_unit_tests() {
    print_info "Running backend unit tests..."
    pytest tests/backend/ -v -m unit
}

run_backend_integration_tests() {
    print_info "Running backend integration tests..."
    pytest tests/backend/ -v -m integration
}

run_backend_coverage() {
    print_info "Running backend tests with coverage..."
    pytest tests/backend/ -v --cov=backend --cov-report=html --cov-report=term
    print_status "Coverage report generated in htmlcov/"
    
    # Try to open coverage report
    if command -v xdg-open > /dev/null; then
        xdg-open htmlcov/index.html
    elif command -v open > /dev/null; then
        open htmlcov/index.html
    fi
}

# Frontend tests
run_frontend_tests() {
    print_info "Running frontend E2E tests..."
    cd tests/frontend
    npx playwright test
    cd ../..
}

run_frontend_chromium() {
    print_info "Running frontend tests in Chromium..."
    cd tests/frontend
    npx playwright test --project=chromium
    cd ../..
}

run_frontend_headed() {
    print_info "Running frontend tests in headed mode..."
    cd tests/frontend
    npx playwright test --headed
    cd ../..
}

run_frontend_ui() {
    print_info "Running frontend tests in UI mode..."
    cd tests/frontend
    npx playwright test --ui
    cd ../..
}

# Integration tests
run_integration_tests() {
    print_info "Running integration tests..."
    pytest tests/integration/ -v
}

# Run all tests
run_all_tests() {
    print_info "Running all tests..."
    
    print_info "Step 1/3: Backend tests..."
    pytest tests/backend/ -v --cov=backend
    
    print_info "Step 2/3: Integration tests..."
    pytest tests/integration/ -v
    
    print_info "Step 3/3: Frontend E2E tests..."
    cd tests/frontend
    npx playwright test
    cd ../..
    
    print_status "All tests completed!"
}

# Quick test suite (unit tests only)
run_quick_tests() {
    print_info "Running quick test suite (unit tests only)..."
    pytest tests/backend/ -v -m unit
}

# Coverage report
generate_coverage() {
    print_info "Generating coverage report..."
    pytest tests/backend/ tests/integration/ -v --cov=backend --cov-report=html --cov-report=term
    print_status "Coverage report generated in htmlcov/"
}

# Clean test artifacts
clean_artifacts() {
    print_info "Cleaning test artifacts..."
    
    # Remove Python cache
    find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
    find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
    find . -type f -name "*.pyc" -delete 2>/dev/null || true
    
    # Remove test databases
    rm -f test*.db 2>/dev/null || true
    
    # Remove coverage files
    rm -rf htmlcov/ .coverage coverage.xml 2>/dev/null || true
    
    # Remove pytest cache
    rm -rf .pytest_cache/ 2>/dev/null || true
    
    # Remove Playwright artifacts
    rm -rf tests/frontend/test-results/ 2>/dev/null || true
    rm -rf tests/frontend/playwright-report/ 2>/dev/null || true
    
    print_status "Test artifacts cleaned!"
}

# Main script logic
case "${1:-}" in
    setup)
        setup
        ;;
    backend)
        run_backend_tests
        ;;
    backend-unit)
        run_backend_unit_tests
        ;;
    backend-integration)
        run_backend_integration_tests
        ;;
    backend-coverage)
        run_backend_coverage
        ;;
    frontend)
        run_frontend_tests
        ;;
    frontend-chromium)
        run_frontend_chromium
        ;;
    frontend-headed)
        run_frontend_headed
        ;;
    frontend-ui)
        run_frontend_ui
        ;;
    integration)
        run_integration_tests
        ;;
    all)
        run_all_tests
        ;;
    quick)
        run_quick_tests
        ;;
    coverage)
        generate_coverage
        ;;
    clean)
        clean_artifacts
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        if [ -z "${1:-}" ]; then
            print_error "No command specified"
        else
            print_error "Unknown command: $1"
        fi
        echo ""
        show_help
        exit 1
        ;;
esac

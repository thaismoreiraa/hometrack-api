#!/bin/bash

# k6 Performance Test Runner
# This script helps run performance tests with proper setup and cleanup

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="${BASE_URL:-http://localhost:3000}"
RESULTS_DIR="test/performance/results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create results directory if it doesn't exist
mkdir -p "$RESULTS_DIR"

# Function to print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if k6 is installed
check_k6() {
    if ! command -v k6 &> /dev/null; then
        print_error "k6 is not installed!"
        echo ""
        echo "Install k6:"
        echo "  macOS:   brew install k6"
        echo "  Linux:   See https://k6.io/docs/getting-started/installation/"
        echo "  Windows: choco install k6"
        exit 1
    fi
    print_success "k6 is installed ($(k6 version))"
}

# Function to check if API is running
check_api() {
    print_info "Checking API at $BASE_URL..."
    
    if curl -s -f -o /dev/null "$BASE_URL" || curl -s -f -o /dev/null "$BASE_URL/api-docs"; then
        print_success "API is accessible"
        return 0
    else
        print_warning "API does not seem to be running at $BASE_URL"
        print_info "Make sure to start the API with: npm start"
        
        read -p "Continue anyway? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

# Function to run a test
run_test() {
    local test_name=$1
    local test_file="test/performance/${test_name}.js"
    local output_file="$RESULTS_DIR/${test_name}_${TIMESTAMP}.json"
    
    if [ ! -f "$test_file" ]; then
        print_error "Test file not found: $test_file"
        return 1
    fi
    
    print_info "Running $test_name..."
    echo ""
    
    # Run k6 test with JSON output
    if k6 run --out json="$output_file" "$test_file"; then
        print_success "$test_name completed successfully!"
        print_info "Results saved to: $output_file"
        return 0
    else
        print_error "$test_name failed!"
        return 1
    fi
}

# Function to display usage
usage() {
    echo "k6 Performance Test Runner"
    echo ""
    echo "Usage: $0 [test-name] [options]"
    echo ""
    echo "Test Names:"
    echo "  smoke        - Quick smoke test (2 min)"
    echo "  api          - API endpoint test (5 min)"
    echo "  load         - Load test (16 min)"
    echo "  stress       - Stress test (23 min)"
    echo "  spike        - Spike test (8 min)"
    echo "  soak         - Soak test (34 min)"
    echo "  breakpoint   - Breakpoint test (52 min)"
    echo "  quick        - Run smoke + API tests"
    echo "  all          - Run all tests (except soak and breakpoint)"
    echo ""
    echo "Options:"
    echo "  --url URL    - Set base URL (default: http://localhost:3000)"
    echo "  --help       - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 smoke"
    echo "  $0 load --url http://localhost:4000"
    echo "  $0 quick"
    echo ""
}

# Parse arguments
TEST_NAME=""
while [[ $# -gt 0 ]]; do
    case $1 in
        --url)
            BASE_URL="$2"
            shift 2
            ;;
        --help)
            usage
            exit 0
            ;;
        *)
            TEST_NAME="$1"
            shift
            ;;
    esac
done

# Main script
echo ""
echo "=========================================="
echo "   k6 Performance Test Runner"
echo "=========================================="
echo ""

# Check prerequisites
check_k6
check_api

echo ""
print_info "Configuration:"
echo "  Base URL: $BASE_URL"
echo "  Results Directory: $RESULTS_DIR"
echo "  Timestamp: $TIMESTAMP"
echo ""

# Run tests based on argument
case $TEST_NAME in
    smoke)
        run_test "smoke-test"
        ;;
    api)
        run_test "api-endpoints-test"
        ;;
    load)
        run_test "load-test"
        ;;
    stress)
        run_test "stress-test"
        ;;
    spike)
        run_test "spike-test"
        ;;
    soak)
        print_warning "Soak test will run for ~34 minutes"
        read -p "Continue? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            run_test "soak-test"
        fi
        ;;
    breakpoint)
        print_warning "Breakpoint test will run for ~52 minutes and may break your system!"
        read -p "Are you sure you want to continue? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            run_test "breakpoint-test"
        fi
        ;;
    quick)
        print_info "Running quick test suite..."
        run_test "smoke-test"
        echo ""
        run_test "api-endpoints-test"
        ;;
    all)
        print_info "Running all tests (except soak and breakpoint)..."
        run_test "smoke-test"
        echo ""
        run_test "api-endpoints-test"
        echo ""
        run_test "load-test"
        echo ""
        run_test "stress-test"
        echo ""
        run_test "spike-test"
        ;;
    "")
        print_error "No test specified!"
        echo ""
        usage
        exit 1
        ;;
    *)
        print_error "Unknown test: $TEST_NAME"
        echo ""
        usage
        exit 1
        ;;
esac

echo ""
echo "=========================================="
print_success "Test run completed!"
echo "=========================================="
echo ""
print_info "Results are saved in: $RESULTS_DIR"
echo ""

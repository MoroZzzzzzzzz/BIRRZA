#!/bin/bash
# Test Runner Script for Arcadia DEX
# Author: CONTINUOUS_INTEGRATION_MANAGER
# Version: 1.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TEST_TYPE=${1:-"all"}
VERBOSE=${2:-"false"}
COVERAGE=${3:-"true"}

echo -e "${BLUE}🚀 Starting Arcadia DEX Test Suite${NC}"
echo -e "${BLUE}================================${NC}"
echo -e "Test Type: ${YELLOW}$TEST_TYPE${NC}"
echo -e "Verbose: ${YELLOW}$VERBOSE${NC}"
echo -e "Coverage: ${YELLOW}$COVERAGE${NC}"
echo ""

# Function to run tests
run_tests() {
    local component=$1
    local test_command=$2
    local test_dir=$3
    
    echo -e "${BLUE}📋 Running $component tests...${NC}"
    cd $test_dir
    
    if [ "$VERBOSE" = "true" ]; then
        eval $test_command
    else
        eval $test_command > /dev/null 2>&1
    fi
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $component tests passed${NC}"
    else
        echo -e "${RED}❌ $component tests failed${NC}"
        exit 1
    fi
    
    cd - > /dev/null
    echo ""
}

# Function to check dependencies
check_dependencies() {
    echo -e "${BLUE}🔍 Checking dependencies...${NC}"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js is not installed${NC}"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm is not installed${NC}"
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker is not installed${NC}"
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ Docker Compose is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ All dependencies are available${NC}"
    echo ""
}

# Function to setup test environment
setup_test_env() {
    echo -e "${BLUE}🔧 Setting up test environment...${NC}"
    
    # Install dependencies
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    cd backend && npm ci && cd ..
    cd frontend && npm ci && cd ..
    cd telegram-bot && npm ci && cd ..
    cd contracts && npm ci && cd ..
    
    # Start test services
    echo -e "${YELLOW}🐳 Starting test services...${NC}"
    docker-compose -f docker-compose.test.yml up -d postgres-test redis-test
    
    # Wait for services to be ready
    echo -e "${YELLOW}⏳ Waiting for services to be ready...${NC}"
    sleep 10
    
    # Run database migrations
    echo -e "${YELLOW}🗄️ Running database migrations...${NC}"
    cd backend
    npm run migrate:test
    cd ..
    
    echo -e "${GREEN}✅ Test environment ready${NC}"
    echo ""
}

# Function to cleanup test environment
cleanup_test_env() {
    echo -e "${BLUE}🧹 Cleaning up test environment...${NC}"
    
    # Stop test services
    docker-compose -f docker-compose.test.yml down
    
    # Remove test volumes
    docker volume prune -f
    
    echo -e "${GREEN}✅ Test environment cleaned up${NC}"
    echo ""
}

# Function to run unit tests
run_unit_tests() {
    echo -e "${BLUE}🧪 Running Unit Tests${NC}"
    echo -e "${BLUE}===================${NC}"
    
    # Backend unit tests
    run_tests "Backend" "npm test" "backend"
    
    # Frontend unit tests
    run_tests "Frontend" "npm test -- --coverage --watchAll=false" "frontend"
    
    # Telegram Bot unit tests
    run_tests "Telegram Bot" "npm test" "telegram-bot"
    
    # Contract unit tests
    run_tests "Smart Contracts" "npm test" "contracts"
}

# Function to run integration tests
run_integration_tests() {
    echo -e "${BLUE}🔗 Running Integration Tests${NC}"
    echo -e "${BLUE}============================${NC}"
    
    # Backend integration tests
    run_tests "Backend Integration" "npm run test:integration" "backend"
    
    # End-to-end tests
    run_tests "End-to-End" "npm run test:e2e" "frontend"
}

# Function to run performance tests
run_performance_tests() {
    echo -e "${BLUE}⚡ Running Performance Tests${NC}"
    echo -e "${BLUE}============================${NC}"
    
    # Load tests
    echo -e "${YELLOW}📊 Running load tests...${NC}"
    docker-compose -f docker-compose.test.yml run --rm load-test
    
    # Performance tests
    run_tests "Performance" "npm run test:performance" "backend"
}

# Function to run security tests
run_security_tests() {
    echo -e "${BLUE}🔒 Running Security Tests${NC}"
    echo -e "${BLUE}=========================${NC}"
    
    # Security audit
    echo -e "${YELLOW}🔍 Running security audit...${NC}"
    cd backend && npm audit --audit-level moderate && cd ..
    cd frontend && npm audit --audit-level moderate && cd ..
    cd telegram-bot && npm audit --audit-level moderate && cd ..
    
    # Security tests
    run_tests "Security" "npm run test:security" "backend"
}

# Function to generate coverage report
generate_coverage_report() {
    if [ "$COVERAGE" = "true" ]; then
        echo -e "${BLUE}📊 Generating Coverage Report${NC}"
        echo -e "${BLUE}=============================${NC}"
        
        # Backend coverage
        cd backend
        npm run test:coverage
        cd ..
        
        # Frontend coverage
        cd frontend
        npm run test:coverage
        cd ..
        
        echo -e "${GREEN}✅ Coverage report generated${NC}"
        echo ""
    fi
}

# Function to run all tests
run_all_tests() {
    echo -e "${BLUE}🎯 Running All Tests${NC}"
    echo -e "${BLUE}===================${NC}"
    
    run_unit_tests
    run_integration_tests
    run_performance_tests
    run_security_tests
    generate_coverage_report
}

# Main execution
main() {
    # Check dependencies
    check_dependencies
    
    # Setup test environment
    setup_test_env
    
    # Run tests based on type
    case $TEST_TYPE in
        "unit")
            run_unit_tests
            ;;
        "integration")
            run_integration_tests
            ;;
        "performance")
            run_performance_tests
            ;;
        "security")
            run_security_tests
            ;;
        "all")
            run_all_tests
            ;;
        *)
            echo -e "${RED}❌ Invalid test type: $TEST_TYPE${NC}"
            echo -e "Available types: unit, integration, performance, security, all"
            exit 1
            ;;
    esac
    
    # Cleanup
    cleanup_test_env
    
    echo -e "${GREEN}🎉 All tests completed successfully!${NC}"
}

# Trap to ensure cleanup on exit
trap cleanup_test_env EXIT

# Run main function
main "$@"

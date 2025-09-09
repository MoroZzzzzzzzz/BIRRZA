#!/bin/bash
# Complete System Startup Script for Arcadia DEX
# Author: DEPLOYMENT_SPECIALIST
# Version: 1.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-"development"}
VERBOSE=${2:-"false"}

echo -e "${BLUE}🚀 Starting Arcadia DEX System${NC}"
echo -e "${BLUE}==============================${NC}"
echo -e "Environment: ${YELLOW}$ENVIRONMENT${NC}"
echo -e "Verbose: ${YELLOW}$VERBOSE${NC}"
echo ""

# Function to check prerequisites
check_prerequisites() {
    echo -e "${BLUE}🔍 Checking prerequisites...${NC}"
    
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
    
    # Check if .env file exists
    if [ ! -f .env ]; then
        echo -e "${YELLOW}⚠️  .env file not found, creating from template...${NC}"
        cp .env.example .env
        echo -e "${YELLOW}📝 Please edit .env file with your configuration${NC}"
    fi
    
    echo -e "${GREEN}✅ Prerequisites check passed${NC}"
    echo ""
}

# Function to create necessary directories
create_directories() {
    echo -e "${BLUE}📁 Creating necessary directories...${NC}"
    
    mkdir -p logs/{backend,frontend,telegram-bot,nginx}
    mkdir -p monitoring/{grafana/dashboards,grafana/datasources,logstash/pipeline}
    mkdir -p nginx/ssl
    mkdir -p data/{postgres,redis,prometheus,grafana,elasticsearch}
    
    echo -e "${GREEN}✅ Directories created${NC}"
    echo ""
}

# Function to setup environment
setup_environment() {
    echo -e "${BLUE}⚙️ Setting up environment...${NC}"
    
    # Load environment variables
    if [ -f .env ]; then
        export $(cat .env | grep -v '^#' | xargs)
    fi
    
    # Set default values
    export POSTGRES_DB=${POSTGRES_DB:-arcadia_dex}
    export POSTGRES_USER=${POSTGRES_USER:-postgres}
    export POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-postgres}
    export JWT_SECRET=${JWT_SECRET:-your-secret-key}
    export TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN:-your-bot-token}
    export ARCADIA_TESTNET_RPC=${ARCADIA_TESTNET_RPC:-https://testnet.arcadia.su:8080}
    export ARCADIA_MAINNET_RPC=${ARCADIA_MAINNET_RPC:-https://api.arcadia.su:8080}
    
    echo -e "${GREEN}✅ Environment configured${NC}"
    echo ""
}

# Function to start services
start_services() {
    echo -e "${BLUE}🚀 Starting services...${NC}"
    
    if [ "$ENVIRONMENT" = "development" ]; then
        echo -e "${YELLOW}Starting development environment...${NC}"
        docker-compose -f docker-compose.test.yml up -d
    else
        echo -e "${YELLOW}Starting production environment...${NC}"
        docker-compose up -d
    fi
    
    echo -e "${GREEN}✅ Services started${NC}"
    echo ""
}

# Function to wait for services
wait_for_services() {
    echo -e "${BLUE}⏳ Waiting for services to be ready...${NC}"
    
    # Wait for PostgreSQL
    echo -e "${YELLOW}Waiting for PostgreSQL...${NC}"
    timeout 60 bash -c 'until docker-compose exec -T postgres pg_isready -U postgres; do sleep 2; done'
    
    # Wait for Redis
    echo -e "${YELLOW}Waiting for Redis...${NC}"
    timeout 60 bash -c 'until docker-compose exec -T redis redis-cli ping; do sleep 2; done'
    
    # Wait for Backend
    echo -e "${YELLOW}Waiting for Backend API...${NC}"
    timeout 60 bash -c 'until curl -f http://localhost:3001/health; do sleep 2; done'
    
    # Wait for Frontend
    echo -e "${YELLOW}Waiting for Frontend...${NC}"
    timeout 60 bash -c 'until curl -f http://localhost:3000; do sleep 2; done'
    
    echo -e "${GREEN}✅ All services are ready${NC}"
    echo ""
}

# Function to run health checks
run_health_checks() {
    echo -e "${BLUE}🏥 Running health checks...${NC}"
    
    # Backend health check
    echo -e "${YELLOW}Checking Backend API...${NC}"
    if curl -f http://localhost:3001/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend API is healthy${NC}"
    else
        echo -e "${RED}❌ Backend API health check failed${NC}"
        return 1
    fi
    
    # Frontend health check
    echo -e "${YELLOW}Checking Frontend...${NC}"
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend is healthy${NC}"
    else
        echo -e "${RED}❌ Frontend health check failed${NC}"
        return 1
    fi
    
    # Telegram Bot health check
    echo -e "${YELLOW}Checking Telegram Bot...${NC}"
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Telegram Bot is healthy${NC}"
    else
        echo -e "${RED}❌ Telegram Bot health check failed${NC}"
        return 1
    fi
    
    echo -e "${GREEN}✅ All health checks passed${NC}"
    echo ""
}

# Function to display system status
display_status() {
    echo -e "${BLUE}📊 System Status${NC}"
    echo -e "${BLUE}===============${NC}"
    
    # Service status
    echo -e "${YELLOW}Services:${NC}"
    docker-compose ps
    
    echo ""
    
    # URLs
    echo -e "${YELLOW}Access URLs:${NC}"
    echo -e "Frontend: ${GREEN}http://localhost:3000${NC}"
    echo -e "Backend API: ${GREEN}http://localhost:3001${NC}"
    echo -e "API Health: ${GREEN}http://localhost:3001/health${NC}"
    echo -e "API Docs: ${GREEN}http://localhost:3001/api/v1/docs${NC}"
    echo -e "Grafana: ${GREEN}http://localhost:3003${NC}"
    echo -e "Prometheus: ${GREEN}http://localhost:9090${NC}"
    echo -e "Kibana: ${GREEN}http://localhost:5601${NC}"
    
    echo ""
    
    # Logs
    echo -e "${YELLOW}View logs:${NC}"
    echo -e "All services: ${GREEN}docker-compose logs -f${NC}"
    echo -e "Backend: ${GREEN}docker-compose logs -f backend${NC}"
    echo -e "Frontend: ${GREEN}docker-compose logs -f frontend${NC}"
    echo -e "Telegram Bot: ${GREEN}docker-compose logs -f telegram-bot${NC}"
    
    echo ""
    
    # Management
    echo -e "${YELLOW}Management:${NC}"
    echo -e "Stop system: ${GREEN}docker-compose down${NC}"
    echo -e "Restart system: ${GREEN}docker-compose restart${NC}"
    echo -e "Update system: ${GREEN}docker-compose pull && docker-compose up -d${NC}"
    
    echo ""
    echo -e "${GREEN}🎉 Arcadia DEX System is running successfully!${NC}"
}

# Function to cleanup on exit
cleanup() {
    echo -e "${YELLOW}🧹 Cleaning up...${NC}"
    # Add cleanup logic here if needed
}

# Trap to ensure cleanup on exit
trap cleanup EXIT

# Main execution
main() {
    check_prerequisites
    create_directories
    setup_environment
    start_services
    wait_for_services
    run_health_checks
    display_status
}

# Run main function
main "$@"

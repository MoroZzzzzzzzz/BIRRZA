#!/bin/bash
# Testnet Deployment Script for Arcadia DEX
# Author: TESTNET_MANAGER
# Version: 1.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ARCADIA_TESTNET_RPC=${ARCADIA_TESTNET_RPC:-"https://testnet.arcadia.su:8080"}
PRIVATE_KEY=${PRIVATE_KEY:-""}
GAS_PRICE=${GAS_PRICE:-"20000000000"} # 20 Gwei
GAS_LIMIT=${GAS_LIMIT:-"5000000"}

echo -e "${BLUE}🚀 Deploying Arcadia DEX to Testnet${NC}"
echo -e "${BLUE}===================================${NC}"
echo -e "RPC URL: ${YELLOW}$ARCADIA_TESTNET_RPC${NC}"
echo -e "Gas Price: ${YELLOW}$GAS_PRICE wei${NC}"
echo -e "Gas Limit: ${YELLOW}$GAS_LIMIT${NC}"
echo ""

# Function to check prerequisites
check_prerequisites() {
    echo -e "${BLUE}🔍 Checking prerequisites...${NC}"
    
    # Check if private key is provided
    if [ -z "$PRIVATE_KEY" ]; then
        echo -e "${RED}❌ PRIVATE_KEY environment variable is required${NC}"
        echo -e "Please set your testnet private key:"
        echo -e "export PRIVATE_KEY=your_private_key_here"
        exit 1
    fi
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js is not installed${NC}"
        exit 1
    fi
    
    # Check if npm is installed
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Prerequisites check passed${NC}"
    echo ""
}

# Function to install dependencies
install_dependencies() {
    echo -e "${BLUE}📦 Installing dependencies...${NC}"
    
    cd contracts
    npm ci
    cd ..
    
    cd backend
    npm ci
    cd ..
    
    echo -e "${GREEN}✅ Dependencies installed${NC}"
    echo ""
}

# Function to compile contracts
compile_contracts() {
    echo -e "${BLUE}🔨 Compiling smart contracts...${NC}"
    
    cd contracts
    
    # Compile AMM contract
    echo -e "${YELLOW}Compiling AMM contract...${NC}"
    npm run compile:amm
    
    # Compile veACD contract
    echo -e "${YELLOW}Compiling veACD contract...${NC}"
    npm run compile:veacd
    
    cd ..
    
    echo -e "${GREEN}✅ Contracts compiled${NC}"
    echo ""
}

# Function to deploy contracts
deploy_contracts() {
    echo -e "${BLUE}🚀 Deploying contracts to testnet...${NC}"
    
    cd contracts
    
    # Deploy AMM contract
    echo -e "${YELLOW}Deploying AMM contract...${NC}"
    npm run deploy:amm
    
    # Deploy veACD contract
    echo -e "${YELLOW}Deploying veACD contract...${NC}"
    npm run deploy:veacd
    
    cd ..
    
    echo -e "${GREEN}✅ Contracts deployed${NC}"
    echo ""
}

# Function to verify contracts
verify_contracts() {
    echo -e "${BLUE}🔍 Verifying contracts...${NC}"
    
    cd contracts
    
    # Verify AMM contract
    echo -e "${YELLOW}Verifying AMM contract...${NC}"
    npm run verify:amm
    
    # Verify veACD contract
    echo -e "${YELLOW}Verifying veACD contract...${NC}"
    npm run verify:veacd
    
    cd ..
    
    echo -e "${GREEN}✅ Contracts verified${NC}"
    echo ""
}

# Function to run tests
run_tests() {
    echo -e "${BLUE}🧪 Running tests...${NC}"
    
    cd contracts
    
    # Run contract tests
    echo -e "${YELLOW}Running contract tests...${NC}"
    npm test
    
    # Run integration tests
    echo -e "${YELLOW}Running integration tests...${NC}"
    npm run test:integration
    
    cd ..
    
    echo -e "${GREEN}✅ Tests passed${NC}"
    echo ""
}

# Function to update configuration
update_config() {
    echo -e "${BLUE}⚙️ Updating configuration...${NC}"
    
    # Update backend configuration
    echo -e "${YELLOW}Updating backend configuration...${NC}"
    cat > backend/.env.testnet << EOF
NODE_ENV=testnet
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/arcadia_testnet
REDIS_URL=redis://localhost:6379
JWT_SECRET=testnet-secret-key
ARCADIA_TESTNET_RPC=$ARCADIA_TESTNET_RPC
ARCADIA_MAINNET_RPC=https://api.arcadia.su:8080
AMM_CONTRACT_ADDRESS=$(cat contracts/.deployed/AMM.address)
VEACD_CONTRACT_ADDRESS=$(cat contracts/.deployed/veACD.address)
EOF
    
    # Update frontend configuration
    echo -e "${YELLOW}Updating frontend configuration...${NC}"
    cat > frontend/.env.testnet << EOF
REACT_APP_API_URL=http://localhost:3001
REACT_APP_WS_URL=ws://localhost:3001
REACT_APP_ARCADIA_RPC=$ARCADIA_TESTNET_RPC
REACT_APP_AMM_CONTRACT_ADDRESS=$(cat contracts/.deployed/AMM.address)
REACT_APP_VEACD_CONTRACT_ADDRESS=$(cat contracts/.deployed/veACD.address)
EOF
    
    # Update telegram bot configuration
    echo -e "${YELLOW}Updating telegram bot configuration...${NC}"
    cat > telegram-bot/.env.testnet << EOF
NODE_ENV=testnet
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/arcadia_testnet
REDIS_URL=redis://localhost:6379
TELEGRAM_BOT_TOKEN=testnet-bot-token
API_URL=http://localhost:3001
ARCADIA_TESTNET_RPC=$ARCADIA_TESTNET_RPC
AMM_CONTRACT_ADDRESS=$(cat contracts/.deployed/AMM.address)
VEACD_CONTRACT_ADDRESS=$(cat contracts/.deployed/veACD.address)
EOF
    
    echo -e "${GREEN}✅ Configuration updated${NC}"
    echo ""
}

# Function to start services
start_services() {
    echo -e "${BLUE}🚀 Starting services...${NC}"
    
    # Start backend
    echo -e "${YELLOW}Starting backend service...${NC}"
    cd backend
    npm run start:testnet &
    BACKEND_PID=$!
    cd ..
    
    # Start frontend
    echo -e "${YELLOW}Starting frontend service...${NC}"
    cd frontend
    npm run start:testnet &
    FRONTEND_PID=$!
    cd ..
    
    # Start telegram bot
    echo -e "${YELLOW}Starting telegram bot...${NC}"
    cd telegram-bot
    npm run start:testnet &
    BOT_PID=$!
    cd ..
    
    echo -e "${GREEN}✅ Services started${NC}"
    echo -e "Backend PID: ${YELLOW}$BACKEND_PID${NC}"
    echo -e "Frontend PID: ${YELLOW}$FRONTEND_PID${NC}"
    echo -e "Bot PID: ${YELLOW}$BOT_PID${NC}"
    echo ""
}

# Function to run health checks
run_health_checks() {
    echo -e "${BLUE}🏥 Running health checks...${NC}"
    
    # Wait for services to start
    echo -e "${YELLOW}Waiting for services to start...${NC}"
    sleep 30
    
    # Check backend health
    echo -e "${YELLOW}Checking backend health...${NC}"
    if curl -f http://localhost:3001/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is healthy${NC}"
    else
        echo -e "${RED}❌ Backend health check failed${NC}"
        exit 1
    fi
    
    # Check frontend health
    echo -e "${YELLOW}Checking frontend health...${NC}"
    if curl -f http://localhost:3002 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend is healthy${NC}"
    else
        echo -e "${RED}❌ Frontend health check failed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ All health checks passed${NC}"
    echo ""
}

# Function to display deployment summary
display_summary() {
    echo -e "${BLUE}📊 Deployment Summary${NC}"
    echo -e "${BLUE}===================${NC}"
    echo -e "Testnet RPC: ${YELLOW}$ARCADIA_TESTNET_RPC${NC}"
    echo -e "AMM Contract: ${YELLOW}$(cat contracts/.deployed/AMM.address)${NC}"
    echo -e "veACD Contract: ${YELLOW}$(cat contracts/.deployed/veACD.address)${NC}"
    echo -e "Backend URL: ${YELLOW}http://localhost:3001${NC}"
    echo -e "Frontend URL: ${YELLOW}http://localhost:3002${NC}"
    echo -e "API Documentation: ${YELLOW}http://localhost:3001/docs${NC}"
    echo ""
    echo -e "${GREEN}🎉 Arcadia DEX deployed successfully to testnet!${NC}"
    echo ""
    echo -e "${BLUE}Next steps:${NC}"
    echo -e "1. Test the deployed contracts"
    echo -e "2. Verify all functionality"
    echo -e "3. Run integration tests"
    echo -e "4. Deploy to mainnet when ready"
}

# Function to cleanup on exit
cleanup() {
    echo -e "${YELLOW}🧹 Cleaning up...${NC}"
    
    # Kill background processes
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$BOT_PID" ]; then
        kill $BOT_PID 2>/dev/null || true
    fi
    
    echo -e "${GREEN}✅ Cleanup completed${NC}"
}

# Trap to ensure cleanup on exit
trap cleanup EXIT

# Main execution
main() {
    check_prerequisites
    install_dependencies
    compile_contracts
    deploy_contracts
    verify_contracts
    run_tests
    update_config
    start_services
    run_health_checks
    display_summary
}

# Run main function
main "$@"

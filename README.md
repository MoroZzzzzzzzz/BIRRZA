# Arcadia DEX - Decentralized Exchange

A fully functional decentralized exchange built on the Arcadia blockchain with web interface and Telegram bot.

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for development)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/arcadia-dex.git
   cd arcadia-dex
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start the system**
   ```bash
   ./scripts/start-system.sh development
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Health: http://localhost:3001/health
   - Grafana: http://localhost:3003
   - Prometheus: http://localhost:9090

## 📁 Project Structure

```
arcadia-dex/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── controllers/     # API controllers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Data models
│   │   ├── middleware/      # Express middleware
│   │   └── routes/          # API routes
│   ├── tests/               # Backend tests
│   └── Dockerfile
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   └── services/        # API services
│   ├── public/              # Static assets
│   └── Dockerfile
├── telegram-bot/            # Telegram bot
│   ├── src/
│   │   ├── commands/        # Bot commands
│   │   ├── handlers/        # Message handlers
│   │   └── services/        # Bot services
│   └── Dockerfile
├── contracts/               # Smart contracts
│   ├── dsl/                 # DSL contracts
│   ├── tests/               # Contract tests
│   └── compiled/            # Compiled contracts
├── config/                  # Configuration files
│   ├── database-schema.sql  # Database schema
│   └── blockchain.json      # Blockchain config
├── scripts/                 # Utility scripts
│   ├── start-system.sh      # System startup
│   ├── run-tests.sh         # Test runner
│   └── deploy-testnet.sh    # Testnet deployment
├── monitoring/              # Monitoring config
│   ├── prometheus.yml       # Prometheus config
│   └── grafana/             # Grafana dashboards
└── docker-compose.yml       # Production compose
```

## 🛠️ Development

### Backend Development

```bash
cd backend
npm install
npm run dev
```

### Frontend Development

```bash
cd frontend
npm install
npm start
```

### Telegram Bot Development

```bash
cd telegram-bot
npm install
npm run dev
```

### Smart Contracts

```bash
cd contracts
npm install
npm run compile
npm test
```

## 🧪 Testing

### Run All Tests

```bash
./scripts/run-tests.sh all
```

### Run Specific Tests

```bash
# Unit tests
./scripts/run-tests.sh unit

# Integration tests
./scripts/run-tests.sh integration

# Performance tests
./scripts/run-tests.sh performance

# Security tests
./scripts/run-tests.sh security
```

## 🚀 Deployment

### Testnet Deployment

```bash
./scripts/deploy-testnet.sh
```

### Production Deployment

```bash
# Set production environment
export NODE_ENV=production

# Start production system
./scripts/start-system.sh production
```

## 📊 Monitoring

### Grafana Dashboards

- **System Overview**: http://localhost:3003/d/system-overview
- **Trading Metrics**: http://localhost:3003/d/trading-metrics
- **API Performance**: http://localhost:3003/d/api-performance
- **Database Metrics**: http://localhost:3003/d/database-metrics

### Prometheus Metrics

- **Backend API**: http://localhost:9090/targets
- **Custom Metrics**: http://localhost:3001/metrics

### Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f telegram-bot
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection | `postgresql://postgres:postgres@localhost:5432/arcadia_dex` |
| `REDIS_URL` | Redis connection | `redis://localhost:6379` |
| `JWT_SECRET` | JWT secret key | `your-secret-key` |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | `your-bot-token` |
| `ARCADIA_TESTNET_RPC` | Testnet RPC URL | `https://testnet.arcadia.su:8080` |
| `ARCADIA_MAINNET_RPC` | Mainnet RPC URL | `https://api.arcadia.su:8080` |
| `AMM_CONTRACT_ADDRESS` | AMM contract address | - |
| `VEACD_CONTRACT_ADDRESS` | veACD contract address | - |

### Database Configuration

The system uses PostgreSQL with the following databases:
- `arcadia_dex` - Main application database
- `arcadia_test` - Test database
- `arcadia_integration_test` - Integration test database

### Redis Configuration

Redis is used for:
- Caching API responses
- Session storage
- Real-time data
- Rate limiting

## 🔒 Security

### Security Features

- **Helmet.js** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API rate limiting
- **JWT Authentication** - Secure authentication
- **Input Validation** - Request validation
- **SQL Injection Protection** - Parameterized queries

### Security Best Practices

1. **Environment Variables**: Never commit sensitive data
2. **HTTPS**: Use HTTPS in production
3. **Database**: Use strong passwords and encryption
4. **API Keys**: Rotate API keys regularly
5. **Monitoring**: Monitor for suspicious activity

## 📈 Performance

### Performance Optimizations

- **Database Indexing** - Optimized database queries
- **Redis Caching** - Response caching
- **CDN** - Static asset delivery
- **Compression** - Gzip compression
- **Connection Pooling** - Database connection pooling

### Performance Monitoring

- **Response Times** - API response time monitoring
- **Throughput** - Requests per second
- **Error Rates** - Error rate monitoring
- **Resource Usage** - CPU, memory, disk usage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Style

- **ESLint** - JavaScript linting
- **Prettier** - Code formatting
- **TypeScript** - Type checking
- **Jest** - Testing framework

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.arcadia.su](https://docs.arcadia.su)
- **Discord**: [discord.gg/arcadia](https://discord.gg/arcadia)
- **Telegram**: [t.me/arcadia_dex](https://t.me/arcadia_dex)
- **Email**: support@arcadia.su

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic DEX functionality
- ✅ Web interface
- ✅ Telegram bot
- ✅ Smart contracts

### Phase 2 (Q2 2024)
- 🔄 Advanced trading features
- 🔄 Mobile application
- 🔄 Cross-chain support
- 🔄 Governance system

### Phase 3 (Q3 2024)
- 📋 Derivatives trading
- 📋 Margin trading
- 📋 NFT marketplace
- 📋 DeFi integrations

## 📊 Statistics

- **Lines of Code**: 50,000+
- **Test Coverage**: 90%+
- **API Endpoints**: 50+
- **Smart Contracts**: 10+
- **Components**: 100+

---

**Built with ❤️ by the Arcadia Team**
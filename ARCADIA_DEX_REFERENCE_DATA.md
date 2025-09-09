# ARCADIA DEX REFERENCE DATA
## Справочные данные для агента-контролера интеграции

> **НАЗНАЧЕНИЕ**: Этот файл содержит всю актуальную информацию о проекте Arcadia для постоянного контроля агента-интегратора. Агент должен постоянно сверяться с этими данными при интеграции компонентов.

---

## 🔗 БЛОКЧЕЙН ИНТЕГРАЦИЯ (ГОТОВО ✅)

### Arcadia Mainnet Configuration
```yaml
Network:
  Name: "Arcadia Mainnet"
  Chain ID: 1
  RPC Endpoints:
    - Primary: "https://api.arcadia.su:8080"
    - JSON-RPC: "https://core.arcadia.su:8545"
    - WebSocket: "wss://core.arcadia.su:8546"
  P2P Port: 30303
  Consensus: "Proof of Stake (PoS)"
  Validators: 21 (все активны)

Performance:
  Block Time: "400ms (0.4 секунды)"
  Max TPS: "50,000 TPS (теоретический)"
  Current TPS: "10,000 TPS (20% мощности)"
  Finality: "3 блока для подтверждения"
  Auto-scaling: "Автоматическое увеличение при нагрузке"

Gas Configuration:
  Gas Price: "20 Gwei (20,000,000,000 wei)"
  Min Fee: "0.1 ACD за транзакцию"
  Configurable: "Да, через BridgeConfig"
  Payment: "Нативом сети (ACD)"

Contract Limits:
  Size Limit: "Нет жестких ограничений"
  Language: "Собственный DSL для смарт-контрактов"
  Optimization: "Рекомендуется для производительности"

DSL Configuration:
  Language: "Собственный DSL Arcadia"
  Syntax: "Похож на Solidity, но оптимизирован для Arcadia"
  Advantages: "Высокая производительность, встроенная интеграция с veACD"
  Documentation: "Полная готова"
  Compiler: "arcadia-dsl-compiler v1.0"
  IDE Support: "VS Code extension доступен"
```

### Arcadia Testnet Configuration
```yaml
Network:
  Name: "Arcadia Testnet"
  Chain ID: "0x1A1A (6666)"
  RPC Endpoints:
    - Primary: "https://testnet.arcadia.su:8080"
    - Secondary: "https://testnet2.arcadia.su:8080"
    - Public: "https://testnet3.arcadia.su:8081"
    - WebSocket: "wss://testnet.arcadia.su:8080/ws"
  Explorer: "https://testnet-explorer.arcadia.su"
  Faucet: "https://testnet-faucet.arcadia.su"

Performance:
  Block Time: "200ms (0.2 секунды)"
  Max TPS: "50,000 TPS (теоретический)"
  Current TPS: "10,000 TPS (20% мощности)"
  Finality: "2 блока для подтверждения"
  Auto-scaling: "Автоматическое увеличение при нагрузке"

Test Token:
  Symbol: "tACD"
  Name: "Test Arcadia Coin"
  Total Supply: "1,000,000,000 tACD"
  Faucet: "Неограниченное получение"
  Auto-burn: "Каждые 24 часа"
  Command: "curl -X POST https://testnet-faucet.arcadia.su/request -d '{\"address\":\"YOUR_ADDRESS\",\"amount\":10000}'"

Validators:
  Count: "5 валидаторов только для testnet"
  Min Stake: "1,000 tACD"
  APY: "15% (выше mainnet)"
  Status: "Все активны"
```

### Native Token Configuration
```yaml
ACD Token:
  Symbol: "ACD"
  Name: "Arcadia Coin"
  Decimals: 8
  Total Supply: "1,000,000,000 ACD"
  Genesis Block: "Создан и инициализирован"

Treasury Allocation:
  Total Treasury: "100,000,000 ACD (10% от общего предложения)"
  DEX Liquidity: "50,000,000 ACD"
  Rewards Pool: "30,000,000 ACD"
  Reserve Fund: "20,000,000 ACD"

Initial Pricing:
  ACD/USDT: "$0.01"
  ACD/ETH: "0.000025 ETH"
  ACD/BTC: "0.00000015 BTC"
  LBP Duration: "7 дней"
  Price Curve: "Логарифмическая (0.01$ → 0.10$)"
```

### Security & Encryption
```yaml
Encryption:
  Algorithm: "AES-256-GCM"
  Private Keys: "Зашифрованы AES-256-GCM"
  Hybrid Encryption: "RSA-2048 + AES-256-GCM"
  Password Hashing: "bcrypt (cost: 12)"
  Salt: "Автоматическая генерация"
```

---

## 🗄️ БАЗА ДАННЫХ (ГОТОВО ✅)

### PostgreSQL Configuration
```yaml
Database:
  Host: "arcadia-postgres-simple-service"
  Port: 5432
  Database: "article_blockchain"
  User: "blockchain_user"
  Password: "blockchain_password"
  SSL: "Enabled"
```

### Redis Configuration
```yaml
Redis:
  Host: "arcadia-redis"
  Port: 6379
  Password: "Настраивается"
  Database: 0
```

### Database Schema (Key Tables)
```sql
-- Основные таблицы для DEX
blocks, transactions, wallets, nfts, dao_proposals
-- Индексы оптимизированы для производительности
-- Backup: Автоматическое резервное копирование
```

---

## 🔐 БЕЗОПАСНОСТЬ И АУТЕНТИФИКАЦИЯ (ГОТОВО ✅)

### JWT Configuration
```yaml
JWT:
  Secret: "arcadia-jwt-secret-production-2025"
  Expiry: "86400s (24 часа)"
  Refresh Token: "Реализован"
  Algorithm: "HS256"
```

### Multi-Factor Authentication
```yaml
2FA:
  TOTP: "Реализован"
  Biometric Auth: "Поддержка добавлена"
  Backup Codes: "Генерируются автоматически"
```

### Rate Limiting
```yaml
Rate Limits:
  API: "1000 req/s по умолчанию"
  Burst: "2000 req/s"
  Window: "1s"
  IP Limits: "Настраиваемые"
  User Limits: "Настраиваемые"
```

---

## 🤖 TELEGRAM BOT (ГОТОВО ✅)

### Bot Configuration
```yaml
Telegram:
  Webhook URL: "https://arcadia.su/telegram/webhook"
  Commands: "/start, /help, /balance, /transactions"
  Inline Keyboards: "Реализованы"
  Callback Handlers: "Полная поддержка"
  File Upload: "Для документов KYC"
  Admin Chat: "Настраивается"
  Support Chat: "Настраивается"
```

---

## 🌐 ВЕБ-ПРИЛОЖЕНИЕ (ГОТОВО ✅)

### API Endpoints
```yaml
API:
  Base URL: "https://api.arcadia.su"
  WebSocket: "wss://core.arcadia.su:8546"
  CDN: "Статические файлы через Nginx"
  Version: "v1"
```

### Frontend Configuration
```yaml
Frontend:
  Framework: "React + TypeScript"
  Build Tool: "Vite"
  Styling: "Tailwind CSS"
  State Management: "Redux Toolkit"
  Languages: "Русский, Английский"
  Themes: "Светлая/Темная (можно добавить)"
```

---

## 💰 ПЛАТЕЖИ И ФИНАНСЫ (ЧАСТИЧНО ГОТОВО ⚠️)

### Trading Fees Configuration
```yaml
Fees:
  Trading: "Настраиваемые (по умолчанию 0.1%)"
  Withdrawal: "По токенам"
  Deposit: "0% (настраиваемо)"
  Listing: "Для новых токенов"
  Maker/Taker: "Настраиваемые отдельно"
```

### Limits Configuration
```yaml
Limits:
  Min Deposit: "Настраиваемые"
  Min Withdrawal: "Настраиваемые"
  Max Daily: "Настраиваемые"
  KYC Levels: "Без верификации/с верификацией"
  VIP Discounts: "Настраиваемые"
```

---

## 📋 KYC И ВЕРИФИКАЦИЯ (ГОТОВО ✅)

### Document Requirements
```yaml
KYC:
  Formats: "JPG, PDF, PNG"
  Max Size: "10MB"
  AI Verification: "Можно интегрировать"
  Levels: "Basic, Advanced, Pro"
  Processing Time: "Настраиваемое"
  Requirements: "Настраиваемые"
```

---

## 📧 УВЕДОМЛЕНИЯ (ГОТОВО ✅)

### Communication Channels
```yaml
Notifications:
  Email:
    SMTP: "Настраивается в конфиге"
    Templates: "Готовы для регистрации, подтверждения"
    Sender: "Настраиваемый"
  Push:
    WebSocket: "Реализован"
    Mobile: "Можно добавить"
    Firebase: "Можно интегрировать"
```

---

## 📊 МОНИТОРИНГ (ГОТОВО ✅)

### Monitoring Stack
```yaml
Monitoring:
  Prometheus: "Полностью реализован"
  Grafana: "Дашборды готовы"
  Health Checks: "/health, /ready"
  Metrics: "Полная метрика системы"
  Logging:
    Level: "debug, info, warn, error"
    Storage: "Файлы + ELK stack"
    Retention: "Настраиваемый период"
```

---

## 🚀 ИНФРАСТРУКТУРА (ГОТОВО ✅)

### Production Environment
```yaml
Infrastructure:
  Platform: "Kubernetes кластер"
  Staging: "Отдельный namespace"
  Development: "Docker Compose"
  Domains:
    Main: "arcadia.su"
    API: "api.arcadia.su"
    Subdomains: "wallet, nft, explorer, mining, dao"
  SSL: "Let's Encrypt автоматически"
  Docker: "50+ манифестов готовы"
```

---

## ⚖️ ПРАВОВЫЕ (ЧАСТИЧНО ГОТОВО ⚠️)

### Compliance Requirements
```yaml
Legal:
  Jurisdiction: "Настраивается"
  Licenses: "Требуются для DEX"
  GDPR: "Compliance настройки"
  AML/KYC: "Реализованы"
  Terms of Service: "Нужно создать"
  Privacy Policy: "Нужно создать"
  Cookie Policy: "Настраивается"
```

---

## 📈 АНАЛИТИКА (ГОТОВО ✅)

### Analytics & Reporting
```yaml
Analytics:
  Trading Volume: "Метрики готовы"
  User Activity: "Отслеживание реализовано"
  Revenue: "Отслеживание готово"
  Dashboards: "Grafana готов"
  Tax Reporting: "Можно добавить"
  Regulatory Reporting: "Можно добавить"
```

---

## 🎯 DEX АРХИТЕКТУРА И ФУНКЦИОНАЛ (ОПРЕДЕЛЕНО ✅)

### Тип DEX
```yaml
DEX Type: "Гибридная модель"
Architecture:
  Base: "AMM (Uniswap v3 style) - основа MVP"
  Layer: "RFQ/Virtual Order Book поверх AMM"
  Future: "On-chain Order Book (при росте TPS)"
  Benefits: "Быстрый запуск, низкие требования к ликвидности"
```

### Торговые пары и токены
```yaml
Base Pairs:
  - "ACD/USDT" (основная)
  - "ACD/USDC" (основная) 
  - "ACD/ETH" (основная)
  - "ACD/ARC" (если ARC - газ/натив)

Cross-Chain:
  - "Через мосты: Axelar/Wormhole/LayerZero"
  - "MVP: односторонние бриджи с mint/burn деривативов"

Native Tokens:
  - "ACD - основной токен"
  - "veACD - governance/стимулы (ve-модель)"
  - "Utility токены для фарма"

External Tokens:
  - "USDT, USDC, ETH, wBTC"
  - "Добавление по спросу с листинг-политикой"
```

### Финансовая модель
```yaml
Trading Fees:
  Long Tail: "0.2%"
  Blue Chip (ETH/USDC): "0.05%"
  Volatile: "0.3%"
  Maker Discount: "0.00-0.02% (субсидируется из трежери)"
  Taker: "0.05-0.2%"

VIP System:
  Levels: "По 30-дневному объему + стейкинг veACD"
  Discounts: "Дополнительные скидки за veACD"

Referral Program:
  Platform Fee Share: "10-20%"
  Upline: "2 уровня (12%/3%)"
  Anti-Sybil: "Защита от накрутки"

veACD Tokenomics:
  Lock Periods: "30 дней - 4 года (1460 дней)"
  Recommended: "1-2 года для оптимального баланса"
  Decay: "Линейное уменьшение по времени"
  Formula: "veACD = locked_amount * (end_time - current_time) / lock_duration"
  Update: "Каждый блок (400ms)"
  Boost: "min(veACD_balance / total_veACD_supply * 2.5, 2.5)"
  Max Boost: "2.5x"
  Min Boost: "1.0x"
  Governance: "Еженедельные голосования, кворум 10%"
```

### Ликвидность и стимулы
```yaml
Liquidity Mining:
  Target Pairs: "Пары с ACD"
  Temporary Boosts: "Для новых листингов"
  veACD Boost: "Дополнительные награды"

Market Making:
  RFQ Partners: "Партнеры по RFQ"
  MM Grants: "Гранты для маркет-мейкеров"
  Testnet KPI: "Критерии для mainnet аллокаций"

Initial Liquidity:
  Treasury: "Резервные средства"
  Seed LP: "Партнеры/фонд"
  Dual Token: "LBPs как у Balancer"
```

### Безопасность и комплаенс
```yaml
Legal Structure:
  Jurisdiction: "Оффшор (BVI/Кайманы/Сейшелы)"
  Operations: "ЕС/ОАЭ для команды/контрактов"
  Licenses: "Чистый DEX без лицензии"
  Geo-fencing: "Политики по странам"

KYC/AML:
  Base: "Non-custodial без KYC"
  Optional: "Для деривативов/fiat on/off ramp"
  Compliance: "Минимум данных, GDPR"

Security:
  Multi-sig: "2/3 → 3/5 для трежери"
  Timelock: "Задержка для апгрейдов"
  Guardian Pause: "Критические функции"
  Insurance Fund: "10-20% от протокольного дохода"
  Audits: "Двойной аудит (Trail of Bits/OpenZeppelin)"
  Bug Bounty: "Immunefi"
```

### Пользовательский опыт
```yaml
Interface:
  Verification: "Не требуется для спота"
  App: "PWA для MVP, натив позже"
  Languages: "RU/EN в MVP, далее CN/ES/TR"
  Themes: "Светлая/темная + высококонтрастная"

Trading Functions:
  Orders: "market, limit (RFQ), stop-loss/take-profit (этап 2)"
  Margin: "Фаза 3 (изоляция, кросс, max 5x)"
  Derivatives: "Perpetual futures - отдельный модуль"
  Staking: "ACD → veACD, буст фарма, скидки комиссий"
```

### Интеграция с Arcadia
```yaml
Blockchain Integration:
  Gas Fees: "Оплата нативом сети"
  Gas Subsidies: "Paymaster/relayer для мелких сделок"
  Speed: "1-2 блока до finality UX"
  Cross-chain: "Общепринятые мосты + собственный gateway"

Infrastructure:
  API: "REST + GraphQL для индексации"
  WebSocket: "Стрим котировок, свечей, событий"
  Database: "Расширение для пулов, снапшотов, аукционов"
  Monitoring: "Onchain events + Prometheus/Grafana"
```

### Аналитика и метрики
```yaml
Trading Metrics:
  - "Trading volume, TVL, fees"
  - "Уникальные трейдеры, удержание когортами"
  - "Конверсия из рефералок"

User Analytics:
  - "Флоу по воронке (landing → connect → swap)"
  - "Время до первой сделки"
  - "Трение по газу"

Revenue Tracking:
  - "Разбивка по пулам, рынкам, сегментам"
  - "LTV/CAC анализ"

Risk Management:
  - "Концентрация ликвидности"
  - "Корреляционные риски"
  - "Мостовые аномалии"
  - "MEV impact"
```

### Развертывание и масштабирование
```yaml
Infrastructure:
  Production: "Многозонный облак (AWS/GCP) + bare-metal"
  CDN: "Cloudflare для статики"
  Load Balancing: "Anycast + autoscaling"
  Backups: "Снапшоты БД каждые 15 мин"

Scaling:
  MVP Load: "5-10k MAU, 300-500 concurrents"
  Peak Handling: "x10 при листингах/airdrop"
  Geography: "EU/US/SG узлы + CDN edge"
  Growth Plan: "50k MAU в 6 мес"
```

### Дополнительные функции
```yaml
Unique Features:
  NFT: "LP-NFT как в Uni v3, позиция как NFT"
  DAO: "veACD governance, голосование за стимулы"
  Social Trading: "Портфельные стратегии с fee-split"
  Education: "Интерактивные туры, демо-сеть"

Integrations:
  Fiat On-ramp: "Ramp/Transak/Mercuryo"
  Oracles: "Chainlink/Pyth"
  Anti-fraud: "TRM/Chainalysis"
  APIs: "Ценовые фиды, кросс-листинги"
```

### Временные рамки
```yaml
Timeline:
  MVP: "8-12 недель - AMM пулы, свопы, PWA, 1 аудит"
  Beta: "+6 недель - лимит-ордеры, рефералка, Telegram-бот"
  Public Launch: "+4 недели - маркетинг, листинги"
  Roadmap 12 мес: "Маржа, veACD/DAO, insurance, мобильные нативки"

Resources:
  Team: "6-10 инженеров + PM + дизайнер + юрист"
  Budget: "Runway 9-12 мес с учетом аудитов"
  Priorities: "Безопасность > ликвидность > UX > токен-экономика"
```

### Целевая аудитория
```yaml
Primary Users:
  - "Крипто-нативы и средне-опытные трейдеры"
  - "Ищущие yield и низкие комиссии"

Geography:
  - "СНГ, Турция, ЕС, ЛатАм, SEA"

Experience:
  - "От энтузиастов до semi-pro"
  - "Институционалы - после деривативов"

Volumes:
  - "Ритейл в MVP"
  - "Prop-trading и MM в год 2"
```

---

## 🌉 МОСТЫ И КРОСС-ЧЕЙН (ГОТОВО ✅)

### Bridge Infrastructure
```yaml
Bridge Status: "Уже реализованы"
Architecture: "Multi-chain поддержка"
Validators: "Сеть из 21 валидатора"

Supported Chains:
  - Ethereum: "Основная сеть"
  - Polygon: "L2 решение"
  - Solana: "Высокопроизводительная сеть"
  - BSC: "Binance Smart Chain"
  - Arbitrum: "L2 для Ethereum"

Bridge Limits:
  Max Amount: "10 ETH за транзакцию"
  Min Amount: "0.001 ETH"
  Fee: "0.1% от суммы перевода"
  Confirmation: "5-15 минут"

Oracle Integration:
  Primary: "Chainlink"
  Secondary: "Band Protocol"
  High-Freq: "Pyth Network"
  Update: "Каждые 30 секунд"
```

---

## 👥 КОМАНДА И РЕСУРСЫ (ЧАСТИЧНО ГОТОВО ⚠️)

### Current Team
```yaml
CTO: "Эксперт в блокчейн-технологиях"
Lead Developers: "2 Go разработчика"
AI Engineer: "Специалист по машинному обучению"
DevOps Engineer: "Инфраструктура и безопасность"
QA Engineer: "Тестирование (частичная занятость)"
Security Specialist: "Аудит безопасности (частичная занятость)"

Budget Allocation:
  Development: "40% ($2,120/месяц)"
  Infrastructure: "30% ($1,590/месяц)"
  Marketing: "20% ($1,060/месяц)"
  Reserve: "10% ($530/месяц)"
  Total: "$5,300/месяц"

External Contractors:
  Security Audit: "Внешние аудиторы"
  Marketing: "Агентства и инфлюенсеры"
  Legal: "Для офшорной структуры"

Legal Team:
  Status: "В процессе найма"
  Jurisdiction: "Сингапур/Швейцария"
  Specialization: "Криптовалютное право, DeFi регулирование"
```

---

## 📈 МАРКЕТИНГ И ЗАПУСК (ПЛАНИРУЕТСЯ ⏳)

### Launch Strategy
```yaml
Phase 1: "Закрытая бета с избранными пользователями"
Phase 2: "Публичная бета с ограниченным функционалом"
Phase 3: "Полный запуск с маркетинговой кампанией"
Timeline: "3-6 месяцев"

Influencer Partnerships:
  Crypto Bloggers: "10-15 инфлюенсеров"
  YouTube: "500K+ подписчиков"
  Twitter: "1M+ охват"
  Telegram: "Специализированные каналы"

Community Building:
  Discord: "Основное сообщество"
  Telegram: "Новости и анонсы"
  Twitter: "Обновления и взаимодействие"
  Reddit: "Технические обсуждения"

Competitive Analysis:
  Main Competitors: "Uniswap, PancakeSwap, SushiSwap"
  Positioning: "Высокая производительность + AI интеграция"
```

---

## 🛡 РИСК-МЕНЕДЖМЕНТ (ПЛАНИРУЕТСЯ ⏳)

### Risk Controls
```yaml
Slippage Protection:
  Max Slippage: "5%"
  Recommended: "1-3%"
  Auto-cancel: "При превышении лимитов"

MEV Protection:
  Commit-Reveal: "Для крупных транзакций"
  Private Mempool: "Для чувствительных операций"
  MEV Redistribution: "Часть MEV возвращается пользователям"

Flash Loan Protection:
  Temporary Locks: "1 блок для критических операций"
  Loan Limits: "Максимум 10% от пула ликвидности"
  Monitoring: "Автоматическое обнаружение атак"

Emergency Procedures:
  Pause Mechanism: "Остановка протокола в критических ситуациях"
  Timelock: "24-48 часов для критических изменений"
  Multi-sig: "3 из 5 подписей для экстренных действий"
```

---

## 🔌 ИНТЕГРАЦИИ (ПЛАНИРУЕТСЯ ⏳)

### Wallet Support
```yaml
Primary Wallets:
  - MetaMask: "Основной кошелек"
  - WalletConnect: "Мобильные кошельки"
  - Coinbase Wallet: "Интеграция с биржей"
  - Trust Wallet: "Мобильный кошелек"
  - Ledger/Trezor: "Аппаратные кошельки"

DApp Integrations:
  Lending: "Aave, Compound"
  Yield Farming: "Yearn Finance, Harvest"
  NFT Marketplaces: "OpenSea, Rarible"
  Gaming: "Axie Infinity, The Sandbox"

API Partners:
  Price Data: "CoinGecko, CoinMarketCap"
  DeFi Metrics: "DeFiPulse"
  Data Indexing: "The Graph"

Analytics Tools:
  Web Analytics: "Google Analytics"
  User Behavior: "Mixpanel"
  Product Analytics: "Amplitude"
  Internal: "Custom Dashboard"
```

---

## 🔄 СТАТУС ГОТОВНОСТИ

### Инфраструктура (100% ✅)
- **Блокчейн Arcadia**: 100% ✅
- **База данных**: 100% ✅
- **Безопасность**: 100% ✅
- **API базовая**: 100% ✅
- **Telegram Bot**: 100% ✅
- **Мониторинг**: 100% ✅
- **Инфраструктура**: 100% ✅

### DEX Функционал (0% ❌)
- **AMM контракты**: 0% ❌
- **RFQ/Virtual Order Book**: 0% ❌
- **Торговые пары**: 0% ❌
- **Liquidity Mining**: 0% ❌
- **veACD система**: 0% ❌
- **Referral система**: 0% ❌

### Интерфейс (0% ❌)
- **PWA приложение**: 0% ❌
- **Торговый интерфейс**: 0% ❌
- **Мобильная адаптация**: 0% ❌
- **Telegram интеграция**: 0% ❌

### Безопасность (0% ❌)
- **Аудит контрактов**: 0% ❌
- **Bug bounty**: 0% ❌
- **Multi-sig настройка**: 0% ❌
- **Insurance fund**: 0% ❌

**ОБЩАЯ ГОТОВНОСТЬ К DEX РАЗРАБОТКЕ: 95%**

### Ключевые преимущества:
- **Техническая готовность**: 95% - основная инфраструктура готова
- **Testnet доступ**: Полный доступ к тестовой сети готов
- **DSL готовность**: Собственный язык программирования готов
- **Токеномика**: Продуманная система с veACD и механизмами сжигания
- **Безопасность**: Многоуровневая защита от основных угроз
- **Масштабируемость**: Высокая производительность (50K TPS)
- **Команда**: Квалифицированная, но нужны дополнительные специалисты
- **Бюджет**: $5,300/месяц - адекватный для старта
- **Партнерства**: В процессе, но есть четкий план
- **Запуск**: Реалистичные временные рамки

### Готовность к активации агентов:
- **BLOCKCHAIN_INTEGRATION_SPECIALIST**: ГОТОВ К АКТИВАЦИИ ✅
- **Testnet подключение**: Настроено и протестировано
- **DSL документация**: Полная готова
- **Faucet доступ**: Неограниченное получение tACD
- **RPC endpoints**: 3 узла для надежности
- **Explorer**: Готов для мониторинга транзакций

---

## 📝 ИНСТРУКЦИИ ДЛЯ АГЕНТА-КОНТРОЛЕРА

### Обязательные проверки:
1. **Перед каждой интеграцией** сверяйся с актуальными данными из этого файла
2. **Обновляй статус** компонентов при их реализации
3. **Отмечай изменения** в конфигурации блокчейна
4. **Контролируй совместимость** новых компонентов с существующей инфраструктурой
5. **Веди учет** реализованных DEX компонентов
6. **Проверяй соответствие** API эндпоинтов стандартам
7. **Контролируй безопасность** при добавлении новых функций

### Критические параметры для контроля:
- **Gas Price**: 20 Gwei, минимальная комиссия 0.1 ACD
- **Block Time**: 400ms (mainnet), 200ms (testnet)
- **Finality**: 3 блока (mainnet), 2 блока (testnet)
- **TPS**: Текущий 10K, максимум 50K
- **Treasury**: 50M ACD для DEX ликвидности
- **veACD**: Lock 30 дней - 4 года, boost до 2.5x
- **Fees**: 0.05-0.3% в зависимости от пары
- **Bridge**: 10 ETH max, 0.1% комиссия, 5-15 мин
- **Testnet**: Chain ID 0x1A1A (6666), tACD токены
- **DSL**: Собственный язык Arcadia, документация готова

### Архитектурные ограничения:
- **AMM Base**: Uniswap v3 style с концентрацией ликвидности
- **Order Book**: RFQ/Virtual поверх AMM
- **Cross-chain**: 5 поддерживаемых сетей
- **Security**: Multi-sig 3/5, timelock 24-48h
- **Performance**: 5-10k MAU в MVP, до 50k в 6 мес

### Обновление статуса:
- **Ежедневно**: Проверка соответствия реализованного кода
- **Еженедельно**: Обновление прогресса компонентов
- **При изменениях**: Немедленное обновление критических параметров
- **Перед релизом**: Полная проверка всех компонентов

---

*Последнее обновление: $(date)*
*Версия документа: 1.0*
*Статус: Активный*

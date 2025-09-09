-- Arcadia Exchange Database Schema

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    kyc_status VARCHAR(20) DEFAULT 'pending', -- pending, verified, rejected
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User wallets
CREATE TABLE user_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    address VARCHAR(42) UNIQUE NOT NULL,
    private_key_encrypted TEXT NOT NULL,
    network VARCHAR(20) NOT NULL, -- ethereum, bsc, polygon
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Supported tokens
CREATE TABLE tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    decimals INTEGER NOT NULL,
    contract_address VARCHAR(42),
    network VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User balances
CREATE TABLE user_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    balance DECIMAL(36, 18) DEFAULT 0,
    locked_balance DECIMAL(36, 18) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, token_id)
);

-- Trading pairs
CREATE TABLE trading_pairs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    quote_token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    symbol VARCHAR(20) UNIQUE NOT NULL, -- e.g., "ETH/USDT"
    min_trade_amount DECIMAL(36, 18) DEFAULT 0.001,
    max_trade_amount DECIMAL(36, 18) DEFAULT 1000000,
    price_precision INTEGER DEFAULT 8,
    quantity_precision INTEGER DEFAULT 8,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    side VARCHAR(4) NOT NULL, -- buy, sell
    type VARCHAR(10) NOT NULL, -- market, limit, stop
    quantity DECIMAL(36, 18) NOT NULL,
    price DECIMAL(36, 18),
    stop_price DECIMAL(36, 18),
    filled_quantity DECIMAL(36, 18) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending', -- pending, filled, cancelled, rejected
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trades
CREATE TABLE trades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    buyer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    seller_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quantity DECIMAL(36, 18) NOT NULL,
    price DECIMAL(36, 18) NOT NULL,
    fee DECIMAL(36, 18) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Deposits
CREATE TABLE deposits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    amount DECIMAL(36, 18) NOT NULL,
    tx_hash VARCHAR(66) UNIQUE,
    block_number BIGINT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, confirmed, failed
    network VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP
);

-- Withdrawals
CREATE TABLE withdrawals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    amount DECIMAL(36, 18) NOT NULL,
    fee DECIMAL(36, 18) NOT NULL,
    to_address VARCHAR(42) NOT NULL,
    tx_hash VARCHAR(66),
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed
    network VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- System settings
CREATE TABLE system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default tokens
INSERT INTO tokens (symbol, name, decimals, network, is_active) VALUES
('ETH', 'Ethereum', 18, 'ethereum', true),
('BNB', 'Binance Coin', 18, 'bsc', true),
('MATIC', 'Polygon', 18, 'polygon', true),
('USDT', 'Tether USD', 6, 'ethereum', true),
('USDC', 'USD Coin', 6, 'ethereum', true);

-- Insert default trading pairs
INSERT INTO trading_pairs (base_token_id, quote_token_id, symbol, min_trade_amount, max_trade_amount, price_precision, quantity_precision)
SELECT 
    (SELECT id FROM tokens WHERE symbol = 'ETH' AND network = 'ethereum'),
    (SELECT id FROM tokens WHERE symbol = 'USDT' AND network = 'ethereum'),
    'ETH/USDT',
    0.001,
    1000,
    2,
    6;

-- Insert system settings
INSERT INTO system_settings (key, value, description) VALUES
('trading_fee_percentage', '0.1', 'Trading fee as percentage'),
('withdrawal_fee_percentage', '0.05', 'Withdrawal fee as percentage'),
('min_deposit_amount', '0.001', 'Minimum deposit amount'),
('min_withdrawal_amount', '0.01', 'Minimum withdrawal amount'),
('max_daily_withdrawal', '1000', 'Maximum daily withdrawal per user');

-- Create indexes for better performance
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_trading_pair_id ON orders(trading_pair_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_trades_trading_pair_id ON trades(trading_pair_id);
CREATE INDEX idx_trades_created_at ON trades(created_at);
CREATE INDEX idx_deposits_user_id ON deposits(user_id);
CREATE INDEX idx_deposits_tx_hash ON deposits(tx_hash);
CREATE INDEX idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX idx_user_balances_user_id ON user_balances(user_id);


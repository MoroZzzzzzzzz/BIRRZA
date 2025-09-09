-- DEX Database Schema Extension for Arcadia
-- Author: DATABASE_SPECIALIST
-- Version: 1.0.0

-- Trading pairs table
CREATE TABLE trading_pairs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(20) UNIQUE NOT NULL,
    base_token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    quote_token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
    fee_percentage DECIMAL(5,4) NOT NULL DEFAULT 0.003, -- 0.3%
    maker_fee DECIMAL(5,4) NOT NULL DEFAULT 0.0005, -- 0.05%
    taker_fee DECIMAL(5,4) NOT NULL DEFAULT 0.003, -- 0.3%
    min_trade_amount DECIMAL(36, 18) DEFAULT 0.001,
    max_trade_amount DECIMAL(36, 18) DEFAULT 1000000,
    price_precision INTEGER DEFAULT 8,
    quantity_precision INTEGER DEFAULT 8,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Liquidity pools table
CREATE TABLE liquidity_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    contract_address VARCHAR(42) UNIQUE NOT NULL,
    reserve0 DECIMAL(36, 18) DEFAULT 0,
    reserve1 DECIMAL(36, 18) DEFAULT 0,
    total_supply DECIMAL(36, 18) DEFAULT 0,
    fee DECIMAL(5,4) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pool reserves history (for analytics)
CREATE TABLE pool_reserves_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES liquidity_pools(id) ON DELETE CASCADE,
    reserve0 DECIMAL(36, 18) NOT NULL,
    reserve1 DECIMAL(36, 18) NOT NULL,
    total_supply DECIMAL(36, 18) NOT NULL,
    price DECIMAL(36, 18) NOT NULL,
    volume_24h DECIMAL(36, 18) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table (for RFQ/Virtual Order Book)
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    side VARCHAR(4) NOT NULL CHECK (side IN ('buy', 'sell')),
    type VARCHAR(10) NOT NULL CHECK (type IN ('market', 'limit', 'stop')),
    quantity DECIMAL(36, 18) NOT NULL,
    price DECIMAL(36, 18),
    stop_price DECIMAL(36, 18),
    filled_quantity DECIMAL(36, 18) DEFAULT 0,
    remaining_quantity DECIMAL(36, 18) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'filled', 'cancelled', 'rejected', 'expired')),
    fee DECIMAL(36, 18) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

-- Order fills table (partial fills)
CREATE TABLE order_fills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    fill_quantity DECIMAL(36, 18) NOT NULL,
    fill_price DECIMAL(36, 18) NOT NULL,
    fill_fee DECIMAL(36, 18) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trades table (executed trades)
CREATE TABLE trades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    buyer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    seller_id UUID REFERENCES users(id) ON DELETE CASCADE,
    buy_order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    sell_order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    quantity DECIMAL(36, 18) NOT NULL,
    price DECIMAL(36, 18) NOT NULL,
    total_value DECIMAL(36, 18) NOT NULL,
    buyer_fee DECIMAL(36, 18) NOT NULL,
    seller_fee DECIMAL(36, 18) NOT NULL,
    tx_hash VARCHAR(66),
    block_number BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Liquidity providers table
CREATE TABLE liquidity_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    pool_id UUID REFERENCES liquidity_pools(id) ON DELETE CASCADE,
    lp_token_amount DECIMAL(36, 18) NOT NULL,
    share_percentage DECIMAL(5,4) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Liquidity positions table
CREATE TABLE liquidity_positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    pool_id UUID REFERENCES liquidity_pools(id) ON DELETE CASCADE,
    token0_amount DECIMAL(36, 18) NOT NULL,
    token1_amount DECIMAL(36, 18) NOT NULL,
    lp_tokens DECIMAL(36, 18) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- veACD locks table
CREATE TABLE veacd_locks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(36, 18) NOT NULL,
    unlock_time TIMESTAMP NOT NULL,
    veacd_balance DECIMAL(36, 18) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Liquidity mining rewards table
CREATE TABLE liquidity_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    pool_id UUID REFERENCES liquidity_pools(id) ON DELETE CASCADE,
    reward_amount DECIMAL(36, 18) NOT NULL,
    veacd_boost DECIMAL(5,4) DEFAULT 1.0,
    total_reward DECIMAL(36, 18) NOT NULL,
    period_start TIMESTAMP NOT NULL,
    period_end TIMESTAMP NOT NULL,
    claimed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Referral program table
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    referred_id UUID REFERENCES users(id) ON DELETE CASCADE,
    referral_code VARCHAR(20) UNIQUE NOT NULL,
    total_volume DECIMAL(36, 18) DEFAULT 0,
    total_fees DECIMAL(36, 18) DEFAULT 0,
    total_rewards DECIMAL(36, 18) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Market data table (for analytics)
CREATE TABLE market_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    price DECIMAL(36, 18) NOT NULL,
    volume_24h DECIMAL(36, 18) DEFAULT 0,
    volume_7d DECIMAL(36, 18) DEFAULT 0,
    volume_30d DECIMAL(36, 18) DEFAULT 0,
    high_24h DECIMAL(36, 18) DEFAULT 0,
    low_24h DECIMAL(36, 18) DEFAULT 0,
    change_24h DECIMAL(5,4) DEFAULT 0,
    market_cap DECIMAL(36, 18) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User trading statistics
CREATE TABLE user_trading_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    trading_pair_id UUID REFERENCES trading_pairs(id) ON DELETE CASCADE,
    total_volume DECIMAL(36, 18) DEFAULT 0,
    total_trades INTEGER DEFAULT 0,
    total_fees DECIMAL(36, 18) DEFAULT 0,
    avg_trade_size DECIMAL(36, 18) DEFAULT 0,
    last_trade_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, trading_pair_id)
);

-- Create indexes for better performance
CREATE INDEX idx_trading_pairs_symbol ON trading_pairs(symbol);
CREATE INDEX idx_trading_pairs_active ON trading_pairs(is_active);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_trading_pair_id ON orders(trading_pair_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_trades_trading_pair_id ON trades(trading_pair_id);
CREATE INDEX idx_trades_created_at ON trades(created_at);
CREATE INDEX idx_trades_buyer_id ON trades(buyer_id);
CREATE INDEX idx_trades_seller_id ON trades(seller_id);
CREATE INDEX idx_liquidity_providers_user_id ON liquidity_providers(user_id);
CREATE INDEX idx_liquidity_providers_pool_id ON liquidity_providers(pool_id);
CREATE INDEX idx_liquidity_positions_user_id ON liquidity_positions(user_id);
CREATE INDEX idx_veacd_locks_user_id ON veacd_locks(user_id);
CREATE INDEX idx_veacd_locks_active ON veacd_locks(is_active);
CREATE INDEX idx_liquidity_rewards_user_id ON liquidity_rewards(user_id);
CREATE INDEX idx_liquidity_rewards_pool_id ON liquidity_rewards(pool_id);
CREATE INDEX idx_referrals_referrer_id ON referrals(referrer_id);
CREATE INDEX idx_referrals_referred_id ON referrals(referred_id);
CREATE INDEX idx_market_data_trading_pair_id ON market_data(trading_pair_id);
CREATE INDEX idx_market_data_created_at ON market_data(created_at);
CREATE INDEX idx_user_trading_stats_user_id ON user_trading_stats(user_id);
CREATE INDEX idx_user_trading_stats_trading_pair_id ON user_trading_stats(trading_pair_id);

-- Insert default trading pairs
INSERT INTO trading_pairs (symbol, base_token_id, quote_token_id, fee_percentage, maker_fee, taker_fee, min_trade_amount, max_trade_amount, price_precision, quantity_precision)
SELECT 
    'ACD/USDT',
    (SELECT id FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum'),
    (SELECT id FROM tokens WHERE symbol = 'USDT' AND network = 'ethereum'),
    0.003, -- 0.3%
    0.0005, -- 0.05%
    0.003, -- 0.3%
    0.001,
    1000000,
    8,
    8
WHERE EXISTS (SELECT 1 FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum')
AND EXISTS (SELECT 1 FROM tokens WHERE symbol = 'USDT' AND network = 'ethereum');

INSERT INTO trading_pairs (symbol, base_token_id, quote_token_id, fee_percentage, maker_fee, taker_fee, min_trade_amount, max_trade_amount, price_precision, quantity_precision)
SELECT 
    'ACD/USDC',
    (SELECT id FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum'),
    (SELECT id FROM tokens WHERE symbol = 'USDC' AND network = 'ethereum'),
    0.003, -- 0.3%
    0.0005, -- 0.05%
    0.003, -- 0.3%
    0.001,
    1000000,
    8,
    8
WHERE EXISTS (SELECT 1 FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum')
AND EXISTS (SELECT 1 FROM tokens WHERE symbol = 'USDC' AND network = 'ethereum');

INSERT INTO trading_pairs (symbol, base_token_id, quote_token_id, fee_percentage, maker_fee, taker_fee, min_trade_amount, max_trade_amount, price_precision, quantity_precision)
SELECT 
    'ACD/ETH',
    (SELECT id FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum'),
    (SELECT id FROM tokens WHERE symbol = 'ETH' AND network = 'ethereum'),
    0.003, -- 0.3%
    0.0005, -- 0.05%
    0.003, -- 0.3%
    0.001,
    1000000,
    8,
    8
WHERE EXISTS (SELECT 1 FROM tokens WHERE symbol = 'ACD' AND network = 'ethereum')
AND EXISTS (SELECT 1 FROM tokens WHERE symbol = 'ETH' AND network = 'ethereum');

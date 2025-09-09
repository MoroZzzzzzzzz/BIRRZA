// DEX Service for Arcadia Exchange
// Author: API_DEVELOPER
// Version: 1.0.0

const db = require('../config/database');
const redis = require('../config/redis');
const Web3 = require('web3');

class DEXService {
    constructor() {
        this.web3 = new Web3(process.env.ARCADIA_RPC_URL);
        this.redis = redis;
    }

    // Get all trading pairs
    async getAllTradingPairs() {
        try {
            const query = `
                SELECT 
                    tp.*,
                    bt.symbol as base_symbol,
                    bt.name as base_name,
                    qt.symbol as quote_symbol,
                    qt.name as quote_name,
                    lp.contract_address,
                    lp.reserve0,
                    lp.reserve1,
                    lp.total_supply
                FROM trading_pairs tp
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                LEFT JOIN liquidity_pools lp ON tp.id = lp.trading_pair_id
                WHERE tp.is_active = true
                ORDER BY tp.created_at DESC
            `;
            
            const result = await db.query(query);
            return result.rows;
        } catch (error) {
            console.error('Error getting trading pairs:', error);
            throw error;
        }
    }

    // Get specific trading pair
    async getTradingPair(symbol) {
        try {
            const query = `
                SELECT 
                    tp.*,
                    bt.symbol as base_symbol,
                    bt.name as base_name,
                    qt.symbol as quote_symbol,
                    qt.name as quote_name,
                    lp.contract_address,
                    lp.reserve0,
                    lp.reserve1,
                    lp.total_supply
                FROM trading_pairs tp
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                LEFT JOIN liquidity_pools lp ON tp.id = lp.trading_pair_id
                WHERE tp.symbol = $1 AND tp.is_active = true
            `;
            
            const result = await db.query(query, [symbol]);
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error getting trading pair:', error);
            throw error;
        }
    }

    // Get order book for trading pair
    async getOrderBook(symbol, limit = 50) {
        try {
            // Get trading pair
            const pair = await this.getTradingPair(symbol);
            if (!pair) {
                throw new Error('Trading pair not found');
            }

            // Try to get from cache first
            const cacheKey = `orderbook:${symbol}`;
            const cached = await this.redis.get(cacheKey);
            if (cached) {
                return JSON.parse(cached);
            }

            // Get orders from database
            const query = `
                SELECT 
                    side,
                    price,
                    SUM(remaining_quantity) as total_quantity,
                    COUNT(*) as order_count
                FROM orders
                WHERE trading_pair_id = $1 
                AND status = 'pending'
                AND remaining_quantity > 0
                GROUP BY side, price
                ORDER BY 
                    CASE WHEN side = 'buy' THEN price END DESC,
                    CASE WHEN side = 'sell' THEN price END ASC
                LIMIT $2
            `;
            
            const result = await db.query(query, [pair.id, limit]);
            
            const orderBook = {
                bids: [],
                asks: []
            };
            
            result.rows.forEach(row => {
                const order = {
                    price: parseFloat(row.price),
                    quantity: parseFloat(row.total_quantity),
                    order_count: parseInt(row.order_count)
                };
                
                if (row.side === 'buy') {
                    orderBook.bids.push(order);
                } else {
                    orderBook.asks.push(order);
                }
            });
            
            // Cache for 1 second
            await this.redis.setex(cacheKey, 1, JSON.stringify(orderBook));
            
            return orderBook;
        } catch (error) {
            console.error('Error getting order book:', error);
            throw error;
        }
    }

    // Get recent trades
    async getRecentTrades(symbol, limit = 100) {
        try {
            const pair = await this.getTradingPair(symbol);
            if (!pair) {
                throw new Error('Trading pair not found');
            }

            const query = `
                SELECT 
                    t.*,
                    u1.username as buyer_username,
                    u2.username as seller_username
                FROM trades t
                LEFT JOIN users u1 ON t.buyer_id = u1.id
                LEFT JOIN users u2 ON t.seller_id = u2.id
                WHERE t.trading_pair_id = $1
                ORDER BY t.created_at DESC
                LIMIT $2
            `;
            
            const result = await db.query(query, [pair.id, limit]);
            return result.rows;
        } catch (error) {
            console.error('Error getting recent trades:', error);
            throw error;
        }
    }

    // Get ticker for trading pair
    async getTicker(symbol) {
        try {
            const pair = await this.getTradingPair(symbol);
            if (!pair) {
                return null;
            }

            // Get 24h statistics
            const query = `
                SELECT 
                    COALESCE(SUM(t.quantity), 0) as volume_24h,
                    COALESCE(AVG(t.price), 0) as avg_price_24h,
                    COALESCE(MIN(t.price), 0) as low_24h,
                    COALESCE(MAX(t.price), 0) as high_24h,
                    COALESCE(
                        (SELECT price FROM trades 
                         WHERE trading_pair_id = $1 
                         ORDER BY created_at DESC LIMIT 1), 0
                    ) as last_price
                FROM trades t
                WHERE t.trading_pair_id = $1
                AND t.created_at >= NOW() - INTERVAL '24 hours'
            `;
            
            const result = await db.query(query, [pair.id]);
            const stats = result.rows[0];
            
            // Calculate price change
            const priceChange = stats.last_price > 0 ? 
                ((stats.last_price - stats.avg_price_24h) / stats.avg_price_24h) * 100 : 0;
            
            return {
                symbol: pair.symbol,
                last_price: parseFloat(stats.last_price),
                volume_24h: parseFloat(stats.volume_24h),
                high_24h: parseFloat(stats.high_24h),
                low_24h: parseFloat(stats.low_24h),
                change_24h: parseFloat(priceChange),
                base_symbol: pair.base_symbol,
                quote_symbol: pair.quote_symbol
            };
        } catch (error) {
            console.error('Error getting ticker:', error);
            throw error;
        }
    }

    // Validate order data
    validateOrderData(orderData) {
        const { symbol, side, type, quantity, price } = orderData;
        
        if (!symbol || !side || !type || !quantity) {
            return {
                valid: false,
                message: 'Missing required fields: symbol, side, type, quantity'
            };
        }
        
        if (!['buy', 'sell'].includes(side)) {
            return {
                valid: false,
                message: 'Invalid side. Must be "buy" or "sell"'
            };
        }
        
        if (!['market', 'limit', 'stop'].includes(type)) {
            return {
                valid: false,
                message: 'Invalid type. Must be "market", "limit", or "stop"'
            };
        }
        
        if (parseFloat(quantity) <= 0) {
            return {
                valid: false,
                message: 'Quantity must be greater than 0'
            };
        }
        
        if (type === 'limit' && (!price || parseFloat(price) <= 0)) {
            return {
                valid: false,
                message: 'Price is required for limit orders and must be greater than 0'
            };
        }
        
        return { valid: true };
    }

    // Create new order
    async createOrder(orderData) {
        try {
            const { symbol, side, type, quantity, price, stopPrice, userId } = orderData;
            
            // Get trading pair
            const pair = await this.getTradingPair(symbol);
            if (!pair) {
                throw new Error('Trading pair not found');
            }
            
            // Calculate fees
            const feeRate = side === 'buy' ? pair.taker_fee : pair.taker_fee;
            const fee = parseFloat(quantity) * parseFloat(price || 0) * parseFloat(feeRate);
            
            // Insert order
            const query = `
                INSERT INTO orders (
                    user_id, trading_pair_id, side, type, quantity, 
                    price, stop_price, remaining_quantity, fee
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING *
            `;
            
            const result = await db.query(query, [
                userId, pair.id, side, type, quantity,
                price, stopPrice, quantity, fee
            ]);
            
            const order = result.rows[0];
            
            // Try to match order immediately
            await this.matchOrder(order.id);
            
            return order;
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    }

    // Get user orders
    async getUserOrders(userId, filters = {}) {
        try {
            let query = `
                SELECT 
                    o.*,
                    tp.symbol,
                    bt.symbol as base_symbol,
                    qt.symbol as quote_symbol
                FROM orders o
                LEFT JOIN trading_pairs tp ON o.trading_pair_id = tp.id
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                WHERE o.user_id = $1
            `;
            
            const params = [userId];
            let paramCount = 1;
            
            if (filters.status) {
                paramCount++;
                query += ` AND o.status = $${paramCount}`;
                params.push(filters.status);
            }
            
            if (filters.symbol) {
                paramCount++;
                query += ` AND tp.symbol = $${paramCount}`;
                params.push(filters.symbol);
            }
            
            query += ` ORDER BY o.created_at DESC`;
            
            if (filters.limit) {
                paramCount++;
                query += ` LIMIT $${paramCount}`;
                params.push(filters.limit);
            }
            
            if (filters.offset) {
                paramCount++;
                query += ` OFFSET $${paramCount}`;
                params.push(filters.offset);
            }
            
            const result = await db.query(query, params);
            return result.rows;
        } catch (error) {
            console.error('Error getting user orders:', error);
            throw error;
        }
    }

    // Get specific order
    async getOrder(orderId, userId) {
        try {
            const query = `
                SELECT 
                    o.*,
                    tp.symbol,
                    bt.symbol as base_symbol,
                    qt.symbol as quote_symbol
                FROM orders o
                LEFT JOIN trading_pairs tp ON o.trading_pair_id = tp.id
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                WHERE o.id = $1 AND o.user_id = $2
            `;
            
            const result = await db.query(query, [orderId, userId]);
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error getting order:', error);
            throw error;
        }
    }

    // Cancel order
    async cancelOrder(orderId, userId) {
        try {
            const order = await this.getOrder(orderId, userId);
            if (!order) {
                return {
                    success: false,
                    message: 'Order not found'
                };
            }
            
            if (order.status !== 'pending') {
                return {
                    success: false,
                    message: 'Order cannot be cancelled'
                };
            }
            
            const query = `
                UPDATE orders 
                SET status = 'cancelled', updated_at = NOW()
                WHERE id = $1 AND user_id = $2
                RETURNING *
            `;
            
            const result = await db.query(query, [orderId, userId]);
            
            return {
                success: true,
                order: result.rows[0]
            };
        } catch (error) {
            console.error('Error cancelling order:', error);
            throw error;
        }
    }

    // Match orders (simplified implementation)
    async matchOrder(orderId) {
        try {
            // This is a simplified implementation
            // In production, this would be more complex
            console.log(`Matching order ${orderId}`);
            // Implementation would go here
        } catch (error) {
            console.error('Error matching order:', error);
            throw error;
        }
    }

    // Get all liquidity pools
    async getAllLiquidityPools() {
        try {
            const query = `
                SELECT 
                    lp.*,
                    tp.symbol,
                    bt.symbol as base_symbol,
                    qt.symbol as quote_symbol
                FROM liquidity_pools lp
                LEFT JOIN trading_pairs tp ON lp.trading_pair_id = tp.id
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                WHERE lp.is_active = true
                ORDER BY lp.total_supply DESC
            `;
            
            const result = await db.query(query);
            return result.rows;
        } catch (error) {
            console.error('Error getting liquidity pools:', error);
            throw error;
        }
    }

    // Get user liquidity positions
    async getUserLiquidityPositions(userId) {
        try {
            const query = `
                SELECT 
                    lp.*,
                    tp.symbol,
                    bt.symbol as base_symbol,
                    qt.symbol as quote_symbol
                FROM liquidity_positions lp
                LEFT JOIN liquidity_pools lpool ON lp.pool_id = lpool.id
                LEFT JOIN trading_pairs tp ON lpool.trading_pair_id = tp.id
                LEFT JOIN tokens bt ON tp.base_token_id = bt.id
                LEFT JOIN tokens qt ON tp.quote_token_id = qt.id
                WHERE lp.user_id = $1
                ORDER BY lp.created_at DESC
            `;
            
            const result = await db.query(query, [userId]);
            return result.rows;
        } catch (error) {
            console.error('Error getting liquidity positions:', error);
            throw error;
        }
    }

    // Validate liquidity data
    validateLiquidityData(liquidityData) {
        const { poolId, token0Amount, token1Amount } = liquidityData;
        
        if (!poolId || !token0Amount || !token1Amount) {
            return {
                valid: false,
                message: 'Missing required fields: poolId, token0Amount, token1Amount'
            };
        }
        
        if (parseFloat(token0Amount) <= 0 || parseFloat(token1Amount) <= 0) {
            return {
                valid: false,
                message: 'Token amounts must be greater than 0'
            };
        }
        
        return { valid: true };
    }

    // Add liquidity
    async addLiquidity(liquidityData) {
        try {
            const { poolId, token0Amount, token1Amount, userId } = liquidityData;
            
            // This is a simplified implementation
            // In production, this would interact with smart contracts
            
            const query = `
                INSERT INTO liquidity_positions (
                    user_id, pool_id, token0_amount, token1_amount, lp_tokens
                ) VALUES ($1, $2, $3, $4, $5)
                RETURNING *
            `;
            
            const lpTokens = Math.sqrt(parseFloat(token0Amount) * parseFloat(token1Amount));
            
            const result = await db.query(query, [
                userId, poolId, token0Amount, token1Amount, lpTokens
            ]);
            
            return result.rows[0];
        } catch (error) {
            console.error('Error adding liquidity:', error);
            throw error;
        }
    }

    // Remove liquidity
    async removeLiquidity(liquidityData) {
        try {
            const { positionId, lpTokens, userId } = liquidityData;
            
            // This is a simplified implementation
            // In production, this would interact with smart contracts
            
            const query = `
                UPDATE liquidity_positions 
                SET lp_tokens = lp_tokens - $1, updated_at = NOW()
                WHERE id = $2 AND user_id = $3
                RETURNING *
            `;
            
            const result = await db.query(query, [lpTokens, positionId, userId]);
            
            if (result.rows.length === 0) {
                throw new Error('Liquidity position not found');
            }
            
            return result.rows[0];
        } catch (error) {
            console.error('Error removing liquidity:', error);
            throw error;
        }
    }

    // Get market data
    async getMarketData(symbol, period = '24h') {
        try {
            const pair = await this.getTradingPair(symbol);
            if (!pair) {
                throw new Error('Trading pair not found');
            }
            
            let interval;
            switch (period) {
                case '1h':
                    interval = '1 hour';
                    break;
                case '24h':
                    interval = '24 hours';
                    break;
                case '7d':
                    interval = '7 days';
                    break;
                case '30d':
                    interval = '30 days';
                    break;
                default:
                    interval = '24 hours';
            }
            
            const query = `
                SELECT 
                    COALESCE(SUM(quantity), 0) as volume,
                    COALESCE(AVG(price), 0) as avg_price,
                    COALESCE(MIN(price), 0) as min_price,
                    COALESCE(MAX(price), 0) as max_price,
                    COUNT(*) as trade_count
                FROM trades
                WHERE trading_pair_id = $1
                AND created_at >= NOW() - INTERVAL '${interval}'
            `;
            
            const result = await db.query(query, [pair.id]);
            const stats = result.rows[0];
            
            return {
                symbol: pair.symbol,
                period,
                volume: parseFloat(stats.volume),
                avg_price: parseFloat(stats.avg_price),
                min_price: parseFloat(stats.min_price),
                max_price: parseFloat(stats.max_price),
                trade_count: parseInt(stats.trade_count)
            };
        } catch (error) {
            console.error('Error getting market data:', error);
            throw error;
        }
    }
}

module.exports = new DEXService();

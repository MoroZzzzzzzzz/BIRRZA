// DEX Integration Tests
// Author: TESTING_SPECIALIST
// Version: 1.0.0

const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/config/database');
const redis = require('../../src/config/redis');

describe('DEX Integration Tests', () => {
    let testUser;
    let authToken;
    let testTradingPair;

    beforeAll(async () => {
        // Setup test database
        await db.query('BEGIN');
        
        // Create test user
        const userResult = await db.query(
            'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
            ['testuser', 'test@example.com', 'hashedpassword']
        );
        testUser = userResult.rows[0];
        
        // Create test trading pair
        const pairResult = await db.query(`
            INSERT INTO trading_pairs (symbol, base_token_id, quote_token_id, fee_percentage, is_active)
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `, ['TEST/USDT', 1, 2, 0.003, true]);
        testTradingPair = pairResult.rows[0];
        
        // Generate auth token
        const jwt = require('jsonwebtoken');
        authToken = jwt.sign({ userId: testUser.id }, process.env.JWT_SECRET || 'test-secret');
    });

    afterAll(async () => {
        // Cleanup test database
        await db.query('ROLLBACK');
        await redis.quit();
    });

    describe('Trading Pairs API', () => {
        test('GET /api/v1/dex/pairs - should return all trading pairs', async () => {
            const response = await request(app)
                .get('/api/v1/dex/pairs')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
            expect(response.body.data.length).toBeGreaterThan(0);
        });

        test('GET /api/v1/dex/pairs/:symbol - should return specific trading pair', async () => {
            const response = await request(app)
                .get(`/api/v1/dex/pairs/${testTradingPair.symbol}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.symbol).toBe(testTradingPair.symbol);
        });

        test('GET /api/v1/dex/pairs/:symbol - should return 404 for non-existent pair', async () => {
            const response = await request(app)
                .get('/api/v1/dex/pairs/NONEXISTENT')
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Trading pair not found');
        });
    });

    describe('Order Book API', () => {
        test('GET /api/v1/dex/orderbook/:symbol - should return order book', async () => {
            const response = await request(app)
                .get(`/api/v1/dex/orderbook/${testTradingPair.symbol}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('bids');
            expect(response.body.data).toHaveProperty('asks');
            expect(response.body.data).toHaveProperty('symbol');
        });

        test('GET /api/v1/dex/orderbook/:symbol/trades - should return recent trades', async () => {
            const response = await request(app)
                .get(`/api/v1/dex/orderbook/${testTradingPair.symbol}/trades`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('GET /api/v1/dex/orderbook/:symbol/ticker - should return ticker data', async () => {
            const response = await request(app)
                .get(`/api/v1/dex/orderbook/${testTradingPair.symbol}/ticker`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('symbol');
            expect(response.body.data).toHaveProperty('last_price');
        });
    });

    describe('Orders API', () => {
        test('POST /api/v1/dex/orders - should create new order', async () => {
            const orderData = {
                symbol: testTradingPair.symbol,
                side: 'buy',
                type: 'market',
                quantity: 100
            };

            const response = await request(app)
                .post('/api/v1/dex/orders')
                .set('Authorization', `Bearer ${authToken}`)
                .send(orderData)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('id');
            expect(response.body.data.symbol).toBe(orderData.symbol);
            expect(response.body.data.side).toBe(orderData.side);
        });

        test('POST /api/v1/dex/orders - should reject invalid order data', async () => {
            const invalidOrderData = {
                symbol: testTradingPair.symbol,
                side: 'invalid',
                type: 'market',
                quantity: 100
            };

            const response = await request(app)
                .post('/api/v1/dex/orders')
                .set('Authorization', `Bearer ${authToken}`)
                .send(invalidOrderData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Invalid order data');
        });

        test('GET /api/v1/dex/orders - should return user orders', async () => {
            const response = await request(app)
                .get('/api/v1/dex/orders')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('GET /api/v1/dex/orders/:id - should return specific order', async () => {
            // First create an order
            const orderData = {
                symbol: testTradingPair.symbol,
                side: 'buy',
                type: 'market',
                quantity: 50
            };

            const createResponse = await request(app)
                .post('/api/v1/dex/orders')
                .set('Authorization', `Bearer ${authToken}`)
                .send(orderData);

            const orderId = createResponse.body.data.id;

            const response = await request(app)
                .get(`/api/v1/dex/orders/${orderId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBe(orderId);
        });

        test('DELETE /api/v1/dex/orders/:id - should cancel order', async () => {
            // First create an order
            const orderData = {
                symbol: testTradingPair.symbol,
                side: 'buy',
                type: 'limit',
                quantity: 25,
                price: 1.5
            };

            const createResponse = await request(app)
                .post('/api/v1/dex/orders')
                .set('Authorization', `Bearer ${authToken}`)
                .send(orderData);

            const orderId = createResponse.body.data.id;

            const response = await request(app)
                .delete(`/api/v1/dex/orders/${orderId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.status).toBe('cancelled');
        });
    });

    describe('Liquidity API', () => {
        test('GET /api/v1/dex/liquidity/pools - should return liquidity pools', async () => {
            const response = await request(app)
                .get('/api/v1/dex/liquidity/pools')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('GET /api/v1/dex/liquidity/positions - should return user positions', async () => {
            const response = await request(app)
                .get('/api/v1/dex/liquidity/positions')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('POST /api/v1/dex/liquidity/add - should add liquidity', async () => {
            const liquidityData = {
                poolId: 1,
                token0Amount: 1000,
                token1Amount: 1000
            };

            const response = await request(app)
                .post('/api/v1/dex/liquidity/add')
                .set('Authorization', `Bearer ${authToken}`)
                .send(liquidityData)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('id');
        });

        test('POST /api/v1/dex/liquidity/remove - should remove liquidity', async () => {
            const liquidityData = {
                positionId: 1,
                lpTokens: 100
            };

            const response = await request(app)
                .post('/api/v1/dex/liquidity/remove')
                .set('Authorization', `Bearer ${authToken}`)
                .send(liquidityData)
                .expect(200);

            expect(response.body.success).toBe(true);
        });
    });

    describe('Market Data API', () => {
        test('GET /api/v1/dex/market-data - should return market data', async () => {
            const response = await request(app)
                .get('/api/v1/dex/market-data')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('GET /api/v1/dex/market-data?symbol=TEST/USDT - should return specific pair data', async () => {
            const response = await request(app)
                .get('/api/v1/dex/market-data?symbol=TEST/USDT')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('symbol');
        });
    });

    describe('Error Handling', () => {
        test('should handle database connection errors', async () => {
            // Simulate database error
            const originalQuery = db.query;
            db.query = jest.fn().mockRejectedValue(new Error('Database connection failed'));

            const response = await request(app)
                .get('/api/v1/dex/pairs')
                .expect(500);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Internal server error');

            // Restore original function
            db.query = originalQuery;
        });

        test('should handle Redis connection errors', async () => {
            // Simulate Redis error
            const originalGet = redis.get;
            redis.get = jest.fn().mockRejectedValue(new Error('Redis connection failed'));

            const response = await request(app)
                .get(`/api/v1/dex/orderbook/${testTradingPair.symbol}`)
                .expect(500);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Internal server error');

            // Restore original function
            redis.get = originalGet;
        });
    });

    describe('Performance Tests', () => {
        test('should handle concurrent requests', async () => {
            const requests = Array(10).fill().map(() => 
                request(app).get('/api/v1/dex/pairs')
            );

            const responses = await Promise.all(requests);
            
            responses.forEach(response => {
                expect(response.status).toBe(200);
                expect(response.body.success).toBe(true);
            });
        });

        test('should respond within acceptable time', async () => {
            const startTime = Date.now();
            
            await request(app)
                .get('/api/v1/dex/pairs')
                .expect(200);
            
            const responseTime = Date.now() - startTime;
            expect(responseTime).toBeLessThan(1000); // Should respond within 1 second
        });
    });
});

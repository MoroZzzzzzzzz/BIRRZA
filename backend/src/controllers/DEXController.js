// DEX Controller for Arcadia Exchange
// Author: API_DEVELOPER
// Version: 1.0.0

const express = require('express');
const router = express.Router();
const DEXService = require('../services/DEXService');
const authMiddleware = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

// Get all trading pairs
router.get('/pairs', async (req, res) => {
    try {
        const pairs = await DEXService.getAllTradingPairs();
        res.json({
            success: true,
            data: pairs,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting trading pairs:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get specific trading pair
router.get('/pairs/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const pair = await DEXService.getTradingPair(symbol);
        
        if (!pair) {
            return res.status(404).json({
                success: false,
                error: 'Trading pair not found',
                message: `Trading pair ${symbol} does not exist`
            });
        }
        
        res.json({
            success: true,
            data: pair,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting trading pair:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get order book for trading pair
router.get('/orderbook/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { limit = 50 } = req.query;
        
        const orderBook = await DEXService.getOrderBook(symbol, parseInt(limit));
        
        res.json({
            success: true,
            data: {
                symbol,
                bids: orderBook.bids,
                asks: orderBook.asks,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error getting order book:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get recent trades for trading pair
router.get('/trades/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { limit = 100 } = req.query;
        
        const trades = await DEXService.getRecentTrades(symbol, parseInt(limit));
        
        res.json({
            success: true,
            data: trades,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting recent trades:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get ticker for trading pair
router.get('/ticker/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const ticker = await DEXService.getTicker(symbol);
        
        if (!ticker) {
            return res.status(404).json({
                success: false,
                error: 'Ticker not found',
                message: `Ticker for ${symbol} not available`
            });
        }
        
        res.json({
            success: true,
            data: ticker,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting ticker:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Create new order (requires authentication)
router.post('/orders', authMiddleware, rateLimit, async (req, res) => {
    try {
        const userId = req.user.id;
        const orderData = {
            ...req.body,
            userId
        };
        
        // Validate order data
        const validation = DEXService.validateOrderData(orderData);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: 'Invalid order data',
                message: validation.message
            });
        }
        
        const order = await DEXService.createOrder(orderData);
        
        res.status(201).json({
            success: true,
            data: order,
            message: 'Order created successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get user orders (requires authentication)
router.get('/orders', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { status, symbol, limit = 50, offset = 0 } = req.query;
        
        const orders = await DEXService.getUserOrders(userId, {
            status,
            symbol,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
        
        res.json({
            success: true,
            data: orders,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting user orders:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get specific order (requires authentication)
router.get('/orders/:orderId', authMiddleware, async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id;
        
        const order = await DEXService.getOrder(orderId, userId);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found',
                message: 'Order does not exist or you do not have permission to view it'
            });
        }
        
        res.json({
            success: true,
            data: order,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting order:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Cancel order (requires authentication)
router.delete('/orders/:orderId', authMiddleware, async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id;
        
        const result = await DEXService.cancelOrder(orderId, userId);
        
        if (!result.success) {
            return res.status(400).json({
                success: false,
                error: 'Cannot cancel order',
                message: result.message
            });
        }
        
        res.json({
            success: true,
            data: result.order,
            message: 'Order cancelled successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get liquidity pools
router.get('/liquidity/pools', async (req, res) => {
    try {
        const pools = await DEXService.getAllLiquidityPools();
        
        res.json({
            success: true,
            data: pools,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting liquidity pools:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get user liquidity positions (requires authentication)
router.get('/liquidity/positions', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const positions = await DEXService.getUserLiquidityPositions(userId);
        
        res.json({
            success: true,
            data: positions,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting liquidity positions:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Add liquidity (requires authentication)
router.post('/liquidity/add', authMiddleware, rateLimit, async (req, res) => {
    try {
        const userId = req.user.id;
        const liquidityData = {
            ...req.body,
            userId
        };
        
        const validation = DEXService.validateLiquidityData(liquidityData);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: 'Invalid liquidity data',
                message: validation.message
            });
        }
        
        const result = await DEXService.addLiquidity(liquidityData);
        
        res.status(201).json({
            success: true,
            data: result,
            message: 'Liquidity added successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error adding liquidity:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Remove liquidity (requires authentication)
router.post('/liquidity/remove', authMiddleware, rateLimit, async (req, res) => {
    try {
        const userId = req.user.id;
        const liquidityData = {
            ...req.body,
            userId
        };
        
        const validation = DEXService.validateLiquidityData(liquidityData);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: 'Invalid liquidity data',
                message: validation.message
            });
        }
        
        const result = await DEXService.removeLiquidity(liquidityData);
        
        res.json({
            success: true,
            data: result,
            message: 'Liquidity removed successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error removing liquidity:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get market data
router.get('/market-data', async (req, res) => {
    try {
        const { symbol, period = '24h' } = req.query;
        const marketData = await DEXService.getMarketData(symbol, period);
        
        res.json({
            success: true,
            data: marketData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting market data:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

module.exports = router;

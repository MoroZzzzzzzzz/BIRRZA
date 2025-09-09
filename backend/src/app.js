// Main Application Entry Point for Arcadia DEX
// Author: API_DEVELOPER
// Version: 1.0.0

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const dexRoutes = require('./controllers/DEXController');
const healthRoutes = require('./routes/health');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "wss:", "https:"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
}));

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Compression
app.use(compression());

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // limit each IP to 1000 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/', limiter);

// Health check endpoint
app.use('/health', healthRoutes);

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', authMiddleware, userRoutes);
app.use('/api/v1/dex', dexRoutes);

// WebSocket setup
const http = require('http');
const WebSocket = require('ws');
const server = http.createServer(app);

// WebSocket server for real-time data
const wss = new WebSocket.Server({ 
    server,
    path: '/ws',
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true
    }
});

// WebSocket connection handling
wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection established');
    
    // Send welcome message
    ws.send(JSON.stringify({
        type: 'connection',
        message: 'Connected to Arcadia DEX WebSocket',
        timestamp: new Date().toISOString()
    }));
    
    // Handle incoming messages
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            handleWebSocketMessage(ws, data);
        } catch (error) {
            console.error('WebSocket message error:', error);
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Invalid message format',
                timestamp: new Date().toISOString()
            }));
        }
    });
    
    // Handle connection close
    ws.on('close', () => {
        console.log('WebSocket connection closed');
    });
    
    // Handle errors
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

// WebSocket message handler
function handleWebSocketMessage(ws, data) {
    switch (data.type) {
        case 'subscribe':
            handleSubscription(ws, data);
            break;
        case 'unsubscribe':
            handleUnsubscription(ws, data);
            break;
        case 'ping':
            ws.send(JSON.stringify({
                type: 'pong',
                timestamp: new Date().toISOString()
            }));
            break;
        default:
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Unknown message type',
                timestamp: new Date().toISOString()
            }));
    }
}

// Subscription handling
const subscriptions = new Map();

function handleSubscription(ws, data) {
    const { channel, symbol } = data;
    
    if (!subscriptions.has(ws)) {
        subscriptions.set(ws, new Set());
    }
    
    const subscriptionKey = `${channel}:${symbol || 'all'}`;
    subscriptions.get(ws).add(subscriptionKey);
    
    ws.send(JSON.stringify({
        type: 'subscribed',
        channel,
        symbol: symbol || 'all',
        timestamp: new Date().toISOString()
    }));
    
    console.log(`Client subscribed to ${subscriptionKey}`);
}

function handleUnsubscription(ws, data) {
    const { channel, symbol } = data;
    
    if (subscriptions.has(ws)) {
        const subscriptionKey = `${channel}:${symbol || 'all'}`;
        subscriptions.get(ws).delete(subscriptionKey);
        
        ws.send(JSON.stringify({
            type: 'unsubscribed',
            channel,
            symbol: symbol || 'all',
            timestamp: new Date().toISOString()
        }));
        
        console.log(`Client unsubscribed from ${subscriptionKey}`);
    }
}

// Broadcast data to subscribers
function broadcastToSubscribers(channel, symbol, data) {
    wss.clients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN && subscriptions.has(ws)) {
            const subscriptionKey = `${channel}:${symbol}`;
            const allKey = `${channel}:all`;
            
            if (subscriptions.get(ws).has(subscriptionKey) || subscriptions.get(ws).has(allKey)) {
                ws.send(JSON.stringify({
                    type: 'data',
                    channel,
                    symbol,
                    data,
                    timestamp: new Date().toISOString()
                }));
            }
        }
    });
}

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `Route ${req.originalUrl} not found`,
        timestamp: new Date().toISOString()
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('Process terminated');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    server.close(() => {
        console.log('Process terminated');
        process.exit(0);
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Arcadia DEX API Server running on port ${PORT}`);
    console.log(`📊 WebSocket server available at ws://localhost:${PORT}/ws`);
    console.log(`🏥 Health check available at http://localhost:${PORT}/health`);
    console.log(`📚 API documentation available at http://localhost:${PORT}/api/v1/docs`);
});

// Export for testing
module.exports = { app, server, broadcastToSubscribers };

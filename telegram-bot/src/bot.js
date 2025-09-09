// Main Telegram Bot for Arcadia DEX
// Author: TELEGRAM_BOT_DEVELOPER
// Version: 1.0.0

const { Telegraf } = require('telegraf');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Import commands
const TradingCommands = require('./commands/trading');
const UserCommands = require('./commands/user');
const AdminCommands = require('./commands/admin');

// Import services
const DEXService = require('./services/DEXService');
const NotificationService = require('./services/NotificationService');

// Import middleware
const authMiddleware = require('./middleware/auth');
const rateLimitMiddleware = require('./middleware/rateLimit');

class ArcadiaDEXBot {
    constructor() {
        this.bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
        this.app = express();
        this.port = process.env.PORT || 3000;
        this.dexService = DEXService;
        this.notificationService = NotificationService;
        
        this.setupMiddleware();
        this.setupCommands();
        this.setupWebhook();
        this.setupScheduledTasks();
    }

    // Setup middleware
    setupMiddleware() {
        // Security middleware
        this.app.use(helmet());
        this.app.use(cors());
        this.app.use(morgan('combined'));
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        
        // Rate limiting
        this.app.use(rateLimitMiddleware);
        
        // Auth middleware for protected routes
        this.app.use('/api/protected', authMiddleware);
    }

    // Setup bot commands
    setupCommands() {
        // Initialize command handlers
        const tradingCommands = new TradingCommands();
        const userCommands = new UserCommands();
        const adminCommands = new AdminCommands();
        
        // Register commands
        tradingCommands.registerCommands(this.bot);
        userCommands.registerCommands(this.bot);
        adminCommands.registerCommands(this.bot);
        
        // Start command
        this.bot.start((ctx) => {
            const welcomeMessage = `
🚀 *Welcome to Arcadia DEX Bot!*

I'm your personal trading assistant for the Arcadia DEX platform. I can help you with:

📊 *Trading*
• /trade - Start trading
• /pairs - View trading pairs
• /price <symbol> - Get price
• /orders - View your orders
• /balance - Check balance

💎 *Liquidity*
• /liquidity - Manage liquidity
• /positions - View positions
• /rewards - Check rewards

📈 *Market Data*
• /market - Market overview
• /chart <symbol> - Price chart
• /volume - Trading volume

⚙️ *Settings*
• /settings - Bot settings
• /notifications - Notification settings
• /help - Get help

*Quick Start:*
1. Connect your wallet
2. Start trading with /trade
3. Monitor your positions

Need help? Use /help or contact support.
            `;
            
            ctx.reply(welcomeMessage, { parse_mode: 'Markdown' });
        });
        
        // Help command
        this.bot.help((ctx) => {
            const helpMessage = `
📚 *Arcadia DEX Bot Help*

*Trading Commands:*
• /trade - Start trading interface
• /pairs - List all trading pairs
• /price <symbol> - Get current price
• /orders - View your orders
• /balance - Check wallet balance
• /quick <symbol> <side> <amount> - Quick trade

*Liquidity Commands:*
• /liquidity - Manage liquidity positions
• /positions - View your positions
• /rewards - Check liquidity rewards
• /add-liquidity - Add liquidity to pool
• /remove-liquidity - Remove liquidity

*Market Data:*
• /market - Market overview
• /chart <symbol> - Price chart
• /volume - Trading volume stats
• /ticker <symbol> - Detailed ticker

*Account Commands:*
• /profile - View profile
• /settings - Bot settings
• /notifications - Notification settings
• /referral - Referral program

*Admin Commands:*
• /admin - Admin panel
• /stats - Bot statistics
• /users - User management

*Support:*
• /support - Contact support
• /feedback - Send feedback
• /bug - Report bug

*Examples:*
• /price ACD/USDT
• /quick ACD/USDT buy 100
• /chart ACD/USDT
• /orders

For more information, visit our website or contact support.
            `;
            
            ctx.reply(helpMessage, { parse_mode: 'Markdown' });
        });
        
        // Error handling
        this.bot.catch((err, ctx) => {
            console.error('Bot error:', err);
            ctx.reply('❌ An error occurred. Please try again or contact support.');
        });
    }

    // Setup webhook
    setupWebhook() {
        // Webhook endpoint
        this.app.post(`/webhook/${process.env.TELEGRAM_BOT_TOKEN}`, (req, res) => {
            this.bot.handleUpdate(req.body);
            res.sendStatus(200);
        });
        
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                version: process.env.npm_package_version || '1.0.0'
            });
        });
        
        // API endpoints
        this.app.get('/api/status', (req, res) => {
            res.json({
                bot: 'Arcadia DEX Bot',
                status: 'running',
                version: '1.0.0',
                timestamp: new Date().toISOString()
            });
        });
        
        // Protected API endpoints
        this.app.get('/api/protected/user/:userId', async (req, res) => {
            try {
                const { userId } = req.params;
                const user = await this.dexService.getUser(userId);
                res.json({ success: true, data: user });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        });
        
        // Start Express server
        this.app.listen(this.port, () => {
            console.log(`🤖 Arcadia DEX Bot server running on port ${this.port}`);
            console.log(`🏥 Health check: http://localhost:${this.port}/health`);
            console.log(`📊 API status: http://localhost:${this.port}/api/status`);
        });
    }

    // Setup scheduled tasks
    setupScheduledTasks() {
        // Price updates every 30 seconds
        setInterval(async () => {
            try {
                await this.notificationService.sendPriceUpdates();
            } catch (error) {
                console.error('Price update error:', error);
            }
        }, 30000);
        
        // Market data updates every minute
        setInterval(async () => {
            try {
                await this.notificationService.sendMarketUpdates();
            } catch (error) {
                console.error('Market update error:', error);
            }
        }, 60000);
        
        // Order status updates every 10 seconds
        setInterval(async () => {
            try {
                await this.notificationService.sendOrderUpdates();
            } catch (error) {
                console.error('Order update error:', error);
            }
        }, 10000);
        
        // Daily statistics
        setInterval(async () => {
            try {
                await this.notificationService.sendDailyStats();
            } catch (error) {
                console.error('Daily stats error:', error);
            }
        }, 24 * 60 * 60 * 1000); // 24 hours
    }

    // Start bot
    async start() {
        try {
            // Set webhook if in production
            if (process.env.NODE_ENV === 'production') {
                const webhookUrl = `${process.env.WEBHOOK_URL}/webhook/${process.env.TELEGRAM_BOT_TOKEN}`;
                await this.bot.telegram.setWebhook(webhookUrl);
                console.log(`🔗 Webhook set to: ${webhookUrl}`);
            } else {
                // Use polling in development
                this.bot.launch();
                console.log('🔄 Bot started with polling');
            }
            
            console.log('✅ Arcadia DEX Bot started successfully');
            console.log(`📱 Bot username: @${this.bot.botInfo.username}`);
            console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
            
        } catch (error) {
            console.error('❌ Failed to start bot:', error);
            process.exit(1);
        }
    }

    // Stop bot
    async stop() {
        try {
            if (process.env.NODE_ENV === 'production') {
                await this.bot.telegram.deleteWebhook();
                console.log('🔗 Webhook deleted');
            } else {
                this.bot.stop('SIGTERM');
                console.log('🔄 Polling stopped');
            }
            
            console.log('✅ Bot stopped gracefully');
        } catch (error) {
            console.error('❌ Error stopping bot:', error);
        }
    }
}

// Create bot instance
const bot = new ArcadiaDEXBot();

// Start bot
bot.start();

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    bot.stop().then(() => process.exit(0));
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    bot.stop().then(() => process.exit(0));
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    bot.stop().then(() => process.exit(1));
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    bot.stop().then(() => process.exit(1));
});

module.exports = bot;

// Trading Commands for Arcadia DEX Telegram Bot
// Author: TELEGRAM_BOT_DEVELOPER
// Version: 1.0.0

const { Markup } = require('telegraf');
const DEXService = require('../services/DEXService');

class TradingCommands {
    constructor() {
        this.dexService = DEXService;
    }

    // Start trading command
    async startTrading(ctx) {
        try {
            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('📊 View Pairs', 'view_pairs')],
                [Markup.button.callback('💰 My Orders', 'my_orders')],
                [Markup.button.callback('💎 My Positions', 'my_positions')],
                [Markup.button.callback('📈 Market Data', 'market_data')],
                [Markup.button.callback('🔄 Refresh', 'refresh_trading')]
            ]);

            await ctx.reply(
                '🚀 *Arcadia DEX Trading*\n\n' +
                'Welcome to the Arcadia DEX trading interface!\n\n' +
                'Available commands:\n' +
                '• /trade - Start trading\n' +
                '• /pairs - View trading pairs\n' +
                '• /price <symbol> - Get price\n' +
                '• /orders - View your orders\n' +
                '• /balance - Check balance\n\n' +
                'Select an option below:',
                {
                    parse_mode: 'Markdown',
                    ...keyboard
                }
            );
        } catch (error) {
            console.error('Error in startTrading:', error);
            await ctx.reply('❌ Error loading trading interface. Please try again.');
        }
    }

    // View trading pairs
    async viewPairs(ctx) {
        try {
            const pairs = await this.dexService.getAllTradingPairs();
            
            if (!pairs || pairs.length === 0) {
                await ctx.reply('❌ No trading pairs available at the moment.');
                return;
            }

            let message = '📊 *Available Trading Pairs*\n\n';
            
            pairs.forEach((pair, index) => {
                const status = pair.is_active ? '✅' : '❌';
                const volume = pair.volume_24h ? `Vol: $${parseFloat(pair.volume_24h).toFixed(2)}` : 'Vol: N/A';
                
                message += `${index + 1}. ${status} *${pair.symbol}*\n`;
                message += `   ${pair.base_name} / ${pair.quote_name}\n`;
                message += `   Fee: ${(pair.fee_percentage * 100).toFixed(2)}%\n`;
                message += `   ${volume}\n\n`;
            });

            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Refresh', 'view_pairs')],
                [Markup.button.callback('⬅️ Back to Trading', 'start_trading')]
            ]);

            await ctx.reply(message, {
                parse_mode: 'Markdown',
                ...keyboard
            });
        } catch (error) {
            console.error('Error in viewPairs:', error);
            await ctx.reply('❌ Error loading trading pairs. Please try again.');
        }
    }

    // Get price for specific pair
    async getPrice(ctx) {
        try {
            const symbol = ctx.message.text.split(' ')[1];
            
            if (!symbol) {
                await ctx.reply('❌ Please specify a trading pair.\nExample: /price ACD/USDT');
                return;
            }

            const ticker = await this.dexService.getTicker(symbol.toUpperCase());
            
            if (!ticker) {
                await ctx.reply(`❌ Trading pair ${symbol} not found.`);
                return;
            }

            const changeIcon = ticker.change_24h >= 0 ? '📈' : '📉';
            const changeColor = ticker.change_24h >= 0 ? '🟢' : '🔴';
            
            const message = `💰 *${ticker.symbol} Price*\n\n` +
                `Last Price: *$${ticker.last_price.toFixed(8)}*\n` +
                `24h Change: ${changeIcon} *${ticker.change_24h.toFixed(2)}%*\n` +
                `24h Volume: *$${ticker.volume_24h.toFixed(2)}*\n` +
                `24h High: *$${ticker.high_24h.toFixed(8)}*\n` +
                `24h Low: *$${ticker.low_24h.toFixed(8)}*\n\n` +
                `${changeColor} ${ticker.change_24h >= 0 ? 'Up' : 'Down'} ${Math.abs(ticker.change_24h).toFixed(2)}% in 24h`;

            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Refresh Price', `refresh_price_${symbol}`)],
                [Markup.button.callback('📊 View Chart', `chart_${symbol}`)],
                [Markup.button.callback('💱 Trade Now', `trade_${symbol}`)]
            ]);

            await ctx.reply(message, {
                parse_mode: 'Markdown',
                ...keyboard
            });
        } catch (error) {
            console.error('Error in getPrice:', error);
            await ctx.reply('❌ Error getting price. Please try again.');
        }
    }

    // View user orders
    async viewOrders(ctx) {
        try {
            const userId = ctx.from.id;
            const orders = await this.dexService.getUserOrders(userId);
            
            if (!orders || orders.length === 0) {
                await ctx.reply('📋 You have no active orders.');
                return;
            }

            let message = '📋 *Your Orders*\n\n';
            
            orders.slice(0, 10).forEach((order, index) => {
                const statusIcon = this.getStatusIcon(order.status);
                const sideIcon = order.side === 'buy' ? '🟢' : '🔴';
                const typeIcon = order.type === 'market' ? '⚡' : '⏰';
                
                message += `${index + 1}. ${statusIcon} ${sideIcon} *${order.side.toUpperCase()}*\n`;
                message += `   ${order.symbol} - ${typeIcon} ${order.type}\n`;
                message += `   Amount: ${parseFloat(order.quantity).toFixed(8)}\n`;
                if (order.price) {
                    message += `   Price: $${parseFloat(order.price).toFixed(8)}\n`;
                }
                message += `   Status: *${order.status}*\n`;
                message += `   Created: ${new Date(order.created_at).toLocaleString()}\n\n`;
            });

            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Refresh', 'my_orders')],
                [Markup.button.callback('❌ Cancel All', 'cancel_all_orders')],
                [Markup.button.callback('⬅️ Back to Trading', 'start_trading')]
            ]);

            await ctx.reply(message, {
                parse_mode: 'Markdown',
                ...keyboard
            });
        } catch (error) {
            console.error('Error in viewOrders:', error);
            await ctx.reply('❌ Error loading orders. Please try again.');
        }
    }

    // View user positions
    async viewPositions(ctx) {
        try {
            const userId = ctx.from.id;
            const positions = await this.dexService.getUserLiquidityPositions(userId);
            
            if (!positions || positions.length === 0) {
                await ctx.reply('💎 You have no liquidity positions.');
                return;
            }

            let message = '💎 *Your Liquidity Positions*\n\n';
            
            positions.forEach((position, index) => {
                const baseAmount = parseFloat(position.token0_amount).toFixed(8);
                const quoteAmount = parseFloat(position.token1_amount).toFixed(8);
                const lpTokens = parseFloat(position.lp_tokens).toFixed(8);
                
                message += `${index + 1}. *${position.symbol}*\n`;
                message += `   ${position.base_symbol}: ${baseAmount}\n`;
                message += `   ${position.quote_symbol}: ${quoteAmount}\n`;
                message += `   LP Tokens: ${lpTokens}\n`;
                message += `   Added: ${new Date(position.created_at).toLocaleDateString()}\n\n`;
            });

            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Refresh', 'my_positions')],
                [Markup.button.callback('➕ Add Liquidity', 'add_liquidity')],
                [Markup.button.callback('➖ Remove Liquidity', 'remove_liquidity')],
                [Markup.button.callback('⬅️ Back to Trading', 'start_trading')]
            ]);

            await ctx.reply(message, {
                parse_mode: 'Markdown',
                ...keyboard
            });
        } catch (error) {
            console.error('Error in viewPositions:', error);
            await ctx.reply('❌ Error loading positions. Please try again.');
        }
    }

    // View market data
    async viewMarketData(ctx) {
        try {
            const pairs = await this.dexService.getAllTradingPairs();
            
            if (!pairs || pairs.length === 0) {
                await ctx.reply('❌ No market data available.');
                return;
            }

            let message = '📈 *Market Overview*\n\n';
            
            for (const pair of pairs.slice(0, 5)) {
                const ticker = await this.dexService.getTicker(pair.symbol);
                if (ticker) {
                    const changeIcon = ticker.change_24h >= 0 ? '📈' : '📉';
                    const changeColor = ticker.change_24h >= 0 ? '🟢' : '🔴';
                    
                    message += `*${ticker.symbol}*\n`;
                    message += `Price: $${ticker.last_price.toFixed(8)}\n`;
                    message += `24h: ${changeIcon} ${ticker.change_24h.toFixed(2)}%\n`;
                    message += `Volume: $${ticker.volume_24h.toFixed(2)}\n\n`;
                }
            }

            const keyboard = Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Refresh', 'market_data')],
                [Markup.button.callback('📊 All Pairs', 'view_pairs')],
                [Markup.button.callback('⬅️ Back to Trading', 'start_trading')]
            ]);

            await ctx.reply(message, {
                parse_mode: 'Markdown',
                ...keyboard
            });
        } catch (error) {
            console.error('Error in viewMarketData:', error);
            await ctx.reply('❌ Error loading market data. Please try again.');
        }
    }

    // Quick trade command
    async quickTrade(ctx) {
        try {
            const args = ctx.message.text.split(' ');
            const symbol = args[1];
            const side = args[2];
            const amount = args[3];
            
            if (!symbol || !side || !amount) {
                await ctx.reply(
                    '❌ Invalid command format.\n\n' +
                    'Usage: /trade <symbol> <buy/sell> <amount>\n' +
                    'Example: /trade ACD/USDT buy 100'
                );
                return;
            }

            if (!['buy', 'sell'].includes(side.toLowerCase())) {
                await ctx.reply('❌ Side must be "buy" or "sell".');
                return;
            }

            const orderData = {
                symbol: symbol.toUpperCase(),
                side: side.toLowerCase(),
                type: 'market',
                quantity: parseFloat(amount),
                userId: ctx.from.id
            };

            const result = await this.dexService.createOrder(orderData);
            
            if (result.success) {
                const sideIcon = side === 'buy' ? '🟢' : '🔴';
                await ctx.reply(
                    `✅ *Order Created Successfully!*\n\n` +
                    `${sideIcon} ${side.toUpperCase()} ${amount} ${symbol}\n` +
                    `Order ID: ${result.data.id}\n` +
                    `Status: ${result.data.status}\n` +
                    `Created: ${new Date().toLocaleString()}`,
                    { parse_mode: 'Markdown' }
                );
            } else {
                await ctx.reply(`❌ Failed to create order: ${result.message}`);
            }
        } catch (error) {
            console.error('Error in quickTrade:', error);
            await ctx.reply('❌ Error creating order. Please try again.');
        }
    }

    // Get status icon
    getStatusIcon(status) {
        const icons = {
            'pending': '⏳',
            'filled': '✅',
            'cancelled': '❌',
            'rejected': '🚫',
            'expired': '⏰'
        };
        return icons[status] || '❓';
    }

    // Register all commands
    registerCommands(bot) {
        bot.command('trade', this.startTrading.bind(this));
        bot.command('pairs', this.viewPairs.bind(this));
        bot.command('price', this.getPrice.bind(this));
        bot.command('orders', this.viewOrders.bind(this));
        bot.command('positions', this.viewPositions.bind(this));
        bot.command('market', this.viewMarketData.bind(this));
        bot.command('quick', this.quickTrade.bind(this));
        
        // Callback handlers
        bot.action('start_trading', this.startTrading.bind(this));
        bot.action('view_pairs', this.viewPairs.bind(this));
        bot.action('my_orders', this.viewOrders.bind(this));
        bot.action('my_positions', this.viewPositions.bind(this));
        bot.action('market_data', this.viewMarketData.bind(this));
        bot.action('refresh_trading', this.startTrading.bind(this));
    }
}

module.exports = TradingCommands;

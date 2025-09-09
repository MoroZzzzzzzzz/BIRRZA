// Trading Interface Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { useWeb3React } from '@web3-react/core';
import { ethers } from 'ethers';
import './TradingInterface.css';

const TradingInterface = () => {
    const { account, library } = useWeb3React();
    const [selectedPair, setSelectedPair] = useState('ACD/USDT');
    const [orderType, setOrderType] = useState('market');
    const [side, setSide] = useState('buy');
    const [quantity, setQuantity] = useState('');
    const [price, setPrice] = useState('');
    const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
    const [recentTrades, setRecentTrades] = useState([]);
    const [ticker, setTicker] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Trading pairs
    const tradingPairs = [
        { symbol: 'ACD/USDT', base: 'ACD', quote: 'USDT' },
        { symbol: 'ACD/USDC', base: 'ACD', quote: 'USDC' },
        { symbol: 'ACD/ETH', base: 'ACD', quote: 'ETH' },
        { symbol: 'ACD/ARC', base: 'ACD', quote: 'ARC' }
    ];

    // Fetch order book data
    const fetchOrderBook = async (symbol) => {
        try {
            const response = await fetch(`/api/v1/dex/orderbook/${symbol}`);
            const data = await response.json();
            if (data.success) {
                setOrderBook(data.data);
            }
        } catch (err) {
            console.error('Error fetching order book:', err);
        }
    };

    // Fetch recent trades
    const fetchRecentTrades = async (symbol) => {
        try {
            const response = await fetch(`/api/v1/dex/trades/${symbol}`);
            const data = await response.json();
            if (data.success) {
                setRecentTrades(data.data);
            }
        } catch (err) {
            console.error('Error fetching recent trades:', err);
        }
    };

    // Fetch ticker data
    const fetchTicker = async (symbol) => {
        try {
            const response = await fetch(`/api/v1/dex/ticker/${symbol}`);
            const data = await response.json();
            if (data.success) {
                setTicker(data.data);
            }
        } catch (err) {
            console.error('Error fetching ticker:', err);
        }
    };

    // Load data when pair changes
    useEffect(() => {
        if (selectedPair) {
            fetchOrderBook(selectedPair);
            fetchRecentTrades(selectedPair);
            fetchTicker(selectedPair);
        }
    }, [selectedPair]);

    // Auto-refresh data every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (selectedPair) {
                fetchOrderBook(selectedPair);
                fetchRecentTrades(selectedPair);
                fetchTicker(selectedPair);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [selectedPair]);

    // Handle order submission
    const handleSubmitOrder = async (e) => {
        e.preventDefault();
        if (!account) {
            setError('Please connect your wallet');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const orderData = {
                symbol: selectedPair,
                side,
                type: orderType,
                quantity: parseFloat(quantity),
                price: orderType === 'limit' ? parseFloat(price) : null
            };

            const response = await fetch('/api/v1/dex/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(orderData)
            });

            const data = await response.json();
            if (data.success) {
                // Reset form
                setQuantity('');
                setPrice('');
                // Refresh data
                fetchOrderBook(selectedPair);
                fetchRecentTrades(selectedPair);
            } else {
                setError(data.message || 'Failed to create order');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Calculate total value
    const totalValue = quantity && price ? (parseFloat(quantity) * parseFloat(price)).toFixed(8) : '0';

    return (
        <div className="trading-interface">
            <div className="trading-header">
                <h2>Arcadia DEX Trading</h2>
                <div className="pair-selector">
                    <select 
                        value={selectedPair} 
                        onChange={(e) => setSelectedPair(e.target.value)}
                        className="pair-select"
                    >
                        {tradingPairs.map(pair => (
                            <option key={pair.symbol} value={pair.symbol}>
                                {pair.symbol}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="trading-content">
                {/* Order Book */}
                <div className="order-book">
                    <h3>Order Book</h3>
                    <div className="order-book-content">
                        <div className="asks">
                            <div className="order-book-header">
                                <span>Price</span>
                                <span>Amount</span>
                                <span>Total</span>
                            </div>
                            {orderBook.asks.slice(0, 10).map((ask, index) => (
                                <div key={index} className="order-book-row ask">
                                    <span className="price">{ask.price.toFixed(8)}</span>
                                    <span className="amount">{ask.quantity.toFixed(8)}</span>
                                    <span className="total">{(ask.price * ask.quantity).toFixed(8)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="bids">
                            {orderBook.bids.slice(0, 10).map((bid, index) => (
                                <div key={index} className="order-book-row bid">
                                    <span className="price">{bid.price.toFixed(8)}</span>
                                    <span className="amount">{bid.quantity.toFixed(8)}</span>
                                    <span className="total">{(bid.price * bid.quantity).toFixed(8)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Trading Form */}
                <div className="trading-form">
                    <h3>Place Order</h3>
                    <form onSubmit={handleSubmitOrder}>
                        <div className="form-group">
                            <label>Order Type</label>
                            <select 
                                value={orderType} 
                                onChange={(e) => setOrderType(e.target.value)}
                                className="form-control"
                            >
                                <option value="market">Market</option>
                                <option value="limit">Limit</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Side</label>
                            <div className="side-buttons">
                                <button 
                                    type="button"
                                    className={`side-btn ${side === 'buy' ? 'active' : ''}`}
                                    onClick={() => setSide('buy')}
                                >
                                    Buy
                                </button>
                                <button 
                                    type="button"
                                    className={`side-btn ${side === 'sell' ? 'active' : ''}`}
                                    onClick={() => setSide('sell')}
                                >
                                    Sell
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Quantity</label>
                            <input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder="0.00"
                                step="0.00000001"
                                className="form-control"
                                required
                            />
                        </div>

                        {orderType === 'limit' && (
                            <div className="form-group">
                                <label>Price</label>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="0.00"
                                    step="0.00000001"
                                    className="form-control"
                                    required
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label>Total Value</label>
                            <input
                                type="text"
                                value={totalValue}
                                readOnly
                                className="form-control readonly"
                            />
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className={`submit-btn ${side}`}
                            disabled={loading || !account}
                        >
                            {loading ? 'Processing...' : `${side.toUpperCase()} ${selectedPair.split('/')[0]}`}
                        </button>
                    </form>
                </div>

                {/* Recent Trades */}
                <div className="recent-trades">
                    <h3>Recent Trades</h3>
                    <div className="trades-content">
                        <div className="trades-header">
                            <span>Price</span>
                            <span>Amount</span>
                            <span>Time</span>
                        </div>
                        {recentTrades.slice(0, 20).map((trade, index) => (
                            <div key={index} className="trade-row">
                                <span className={`price ${trade.side}`}>
                                    {trade.price.toFixed(8)}
                                </span>
                                <span className="amount">
                                    {trade.quantity.toFixed(8)}
                                </span>
                                <span className="time">
                                    {new Date(trade.created_at).toLocaleTimeString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Ticker Info */}
            {ticker && (
                <div className="ticker-info">
                    <div className="ticker-item">
                        <span className="label">Last Price:</span>
                        <span className="value">${ticker.last_price.toFixed(8)}</span>
                    </div>
                    <div className="ticker-item">
                        <span className="label">24h Volume:</span>
                        <span className="value">{ticker.volume_24h.toFixed(2)}</span>
                    </div>
                    <div className="ticker-item">
                        <span className="label">24h Change:</span>
                        <span className={`value ${ticker.change_24h >= 0 ? 'positive' : 'negative'}`}>
                            {ticker.change_24h >= 0 ? '+' : ''}{ticker.change_24h.toFixed(2)}%
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TradingInterface;

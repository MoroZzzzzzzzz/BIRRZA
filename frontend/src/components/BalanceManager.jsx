// Balance Manager Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ethers } from 'ethers';
import { toast } from 'react-hot-toast';

// Icons
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  Eye, 
  EyeOff,
  Copy,
  ExternalLink,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

// Services
import { getTokenBalances, getTokenHistory } from '../services/tokenService';
import { formatNumber, formatCurrency, formatPercentage } from '../utils/formatters';

const BalanceManager = () => {
  const dispatch = useDispatch();
  const { account, chainId } = useSelector(state => state.web3);
  const { tokens, balances, loading } = useSelector(state => state.tokens);
  
  const [showBalances, setShowBalances] = useState(true);
  const [selectedToken, setSelectedToken] = useState(null);
  const [balanceHistory, setBalanceHistory] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load token balances
  useEffect(() => {
    if (account) {
      loadBalances();
    }
  }, [account, chainId]);

  const loadBalances = async () => {
    try {
      setIsRefreshing(true);
      await dispatch(getTokenBalances(account));
    } catch (error) {
      console.error('Error loading balances:', error);
      toast.error('Failed to load balances');
    } finally {
      setIsRefreshing(false);
    }
  };

  const loadTokenHistory = async (tokenAddress) => {
    try {
      const history = await getTokenHistory(account, tokenAddress);
      setBalanceHistory(history);
    } catch (error) {
      console.error('Error loading token history:', error);
      toast.error('Failed to load token history');
    }
  };

  const handleTokenSelect = (token) => {
    setSelectedToken(token);
    loadTokenHistory(token.address);
  };

  const handleDeposit = (token) => {
    // Open deposit modal or redirect to deposit page
    toast.info(`Deposit ${token.symbol} functionality coming soon`);
  };

  const handleWithdraw = (token) => {
    // Open withdraw modal or redirect to withdraw page
    toast.info(`Withdraw ${token.symbol} functionality coming soon`);
  };

  const copyAddress = (address) => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied to clipboard');
  };

  const getBalanceChange = (token) => {
    if (!token.balanceHistory || token.balanceHistory.length < 2) return 0;
    const current = parseFloat(token.balance);
    const previous = parseFloat(token.balanceHistory[1].balance);
    return ((current - previous) / previous) * 100;
  };

  const getTotalPortfolioValue = () => {
    return tokens.reduce((total, token) => {
      const balance = parseFloat(token.balance || 0);
      const price = parseFloat(token.price || 0);
      return total + (balance * price);
    }, 0);
  };

  const getPortfolioChange = () => {
    if (!balances.portfolioHistory || balances.portfolioHistory.length < 2) return 0;
    const current = getTotalPortfolioValue();
    const previous = parseFloat(balances.portfolioHistory[1].value);
    return ((current - previous) / previous) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading balances...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Wallet className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900">Portfolio</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowBalances(!showBalances)}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
          >
            {showBalances ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
          <button
            onClick={loadBalances}
            disabled={isRefreshing}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Portfolio Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Total Portfolio Value</p>
            <p className="text-2xl font-bold text-gray-900">
              {showBalances ? formatCurrency(getTotalPortfolioValue()) : '••••••'}
            </p>
            <div className="flex items-center mt-1">
              {getPortfolioChange() >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm ${getPortfolioChange() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {formatPercentage(Math.abs(getPortfolioChange()))}
              </span>
            </div>
          </div>
          
          <div>
            <p className="text-sm text-gray-600 mb-1">Available Balance</p>
            <p className="text-xl font-semibold text-gray-900">
              {showBalances ? formatCurrency(balances.available || 0) : '••••••'}
            </p>
            <p className="text-sm text-gray-500">Ready to trade</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600 mb-1">Locked Balance</p>
            <p className="text-xl font-semibold text-gray-900">
              {showBalances ? formatCurrency(balances.locked || 0) : '••••••'}
            </p>
            <p className="text-sm text-gray-500">In orders & liquidity</p>
          </div>
        </div>
      </div>

      {/* Token Balances */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Token Balances</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {tokens.map((token) => (
            <div key={token.address} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-gray-700">
                      {token.symbol.charAt(0)}
                    </span>
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-900">{token.symbol}</h4>
                      <span className="text-sm text-gray-500">{token.name}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-sm text-gray-500">
                        {formatCurrency(token.price || 0)}
                      </span>
                      {getBalanceChange(token) !== 0 && (
                        <div className="flex items-center">
                          {getBalanceChange(token) >= 0 ? (
                            <TrendingUp className="w-3 h-3 text-green-500 mr-1" />
                          ) : (
                            <TrendingDown className="w-3 h-3 text-red-500 mr-1" />
                          )}
                          <span className={`text-xs ${getBalanceChange(token) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {formatPercentage(Math.abs(getBalanceChange(token)))}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {showBalances ? formatNumber(token.balance || 0) : '••••••'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {showBalances ? formatCurrency((token.balance || 0) * (token.price || 0)) : '••••••'}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleDeposit(token)}
                    className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                    title="Deposit"
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleWithdraw(token)}
                    className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Withdraw"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => copyAddress(token.address)}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    title="Copy Address"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleTokenSelect(token)}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Token History Modal */}
      {selectedToken && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedToken.symbol} History
                </h3>
                <button
                  onClick={() => setSelectedToken(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                {balanceHistory.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        {entry.type} - {entry.amount} {selectedToken.symbol}
                      </p>
                      <p className="text-sm text-gray-500">{entry.timestamp}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {formatNumber(entry.balance)} {selectedToken.symbol}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatCurrency(entry.balance * selectedToken.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BalanceManager;

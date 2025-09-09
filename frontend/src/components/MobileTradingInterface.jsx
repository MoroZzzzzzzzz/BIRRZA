// Mobile Trading Interface Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';

// Icons
import { 
  Menu, 
  X, 
  Search, 
  Filter, 
  TrendingUp, 
  TrendingDown,
  Plus,
  Minus,
  RefreshCw,
  Bell,
  Settings,
  Wallet,
  BarChart3,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

// Components
import TradingInterface from './TradingInterface';
import BalanceManager from './BalanceManager';
import OrderManager from './OrderManager';
import LiquidityManager from './LiquidityManager';

const MobileTradingInterface = () => {
  const dispatch = useDispatch();
  const { account, chainId } = useSelector(state => state.web3);
  const { selectedPair, pairs } = useSelector(state => state.trading);
  
  const [activeTab, setActiveTab] = useState('trading');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedPair, setSelectedPair] = useState(null);
  const [showPairSelector, setShowPairSelector] = useState(false);

  // Handle pair selection
  useEffect(() => {
    if (pairs.length > 0 && !selectedPair) {
      setSelectedPair(pairs[0]);
    }
  }, [pairs, selectedPair]);

  const handlePairSelect = (pair) => {
    setSelectedPair(pair);
    setShowPairSelector(false);
    dispatch(setSelectedPair(pair));
  };

  const getPairChange = (pair) => {
    if (!pair.priceChange24h) return 0;
    return parseFloat(pair.priceChange24h);
  };

  const getPairChangeColor = (change) => {
    if (change > 0) return 'text-green-500';
    if (change < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  const getPairChangeIcon = (change) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  const tabs = [
    { key: 'trading', label: 'Trading', icon: BarChart3 },
    { key: 'balance', label: 'Balance', icon: Wallet },
    { key: 'orders', label: 'Orders', icon: Activity },
    { key: 'liquidity', label: 'Liquidity', icon: Droplets }
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-semibold text-gray-900">Arcadia DEX</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Pair Selector */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <button
          onClick={() => setShowPairSelector(true)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-semibold text-sm">
                {selectedPair ? selectedPair.symbol.split('/')[0] : 'ACD'}
              </span>
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-900">
                {selectedPair ? selectedPair.symbol : 'ACD/USDT'}
              </p>
              <p className="text-sm text-gray-500">
                {selectedPair ? formatCurrency(selectedPair.price) : '$0.00'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {selectedPair && (
              <div className={`flex items-center space-x-1 ${getPairChangeColor(getPairChange(selectedPair))}`}>
                {getPairChangeIcon(getPairChange(selectedPair))}
                <span className="text-sm font-medium">
                  {formatPercentage(Math.abs(getPairChange(selectedPair)))}
                </span>
              </div>
            )}
            <ChevronDown className="w-5 h-5 text-gray-400" />
          </div>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'trading' && <TradingInterface />}
        {activeTab === 'balance' && <BalanceManager />}
        {activeTab === 'orders' && <OrderManager />}
        {activeTab === 'liquidity' && <LiquidityManager />}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex items-center justify-around">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-lg transition-colors ${
                  activeTab === tab.key
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex flex-col w-80 max-w-xs bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              <nav className="space-y-2">
                {[
                  { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                  { key: 'trading', label: 'Trading', icon: TrendingUp },
                  { key: 'balance', label: 'Balance', icon: Wallet },
                  { key: 'orders', label: 'Orders', icon: Activity },
                  { key: 'liquidity', label: 'Liquidity', icon: Droplets },
                  { key: 'history', label: 'History', icon: Clock },
                  { key: 'settings', label: 'Settings', icon: Settings }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setActiveTab(item.key);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                        activeTab === item.key
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 font-semibold text-sm">
                    {account ? account.slice(0, 2).toUpperCase() : 'U'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not Connected'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {chainId === 6666 ? 'Arcadia Network' : 'Unknown Network'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pair Selector Modal */}
      {showPairSelector && (
        <div className="fixed inset-0 z-50 flex items-end">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowPairSelector(false)} />
          <div className="relative bg-white rounded-t-lg w-full max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Select Trading Pair</h3>
                <button
                  onClick={() => setShowPairSelector(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              <div className="space-y-2">
                {pairs.map(pair => (
                  <button
                    key={pair.symbol}
                    onClick={() => handlePairSelect(pair)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                      selectedPair?.symbol === pair.symbol
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-sm">
                          {pair.symbol.split('/')[0]}
                        </span>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">{pair.symbol}</p>
                        <p className="text-sm text-gray-500">{pair.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(pair.price)}
                      </p>
                      <div className={`flex items-center space-x-1 ${getPairChangeColor(getPairChange(pair))}`}>
                        {getPairChangeIcon(getPairChange(pair))}
                        <span className="text-sm font-medium">
                          {formatPercentage(Math.abs(getPairChange(pair)))}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSearchOpen(false)} />
          <div className="relative bg-white w-full max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search trading pairs..."
                  className="flex-1 text-lg font-medium text-gray-900 placeholder-gray-500 focus:outline-none"
                  autoFocus
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              <div className="space-y-2">
                {pairs.map(pair => (
                  <button
                    key={pair.symbol}
                    onClick={() => {
                      handlePairSelect(pair);
                      setSearchOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-sm">
                          {pair.symbol.split('/')[0]}
                        </span>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">{pair.symbol}</p>
                        <p className="text-sm text-gray-500">{pair.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(pair.price)}
                      </p>
                      <div className={`flex items-center space-x-1 ${getPairChangeColor(getPairChange(pair))}`}>
                        {getPairChangeIcon(getPairChange(pair))}
                        <span className="text-sm font-medium">
                          {formatPercentage(Math.abs(getPairChange(pair)))}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileTradingInterface;

// Liquidity Manager Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';

// Icons
import { 
  Droplets, 
  Plus, 
  Minus, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown,
  Calculator,
  Info,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Copy
} from 'lucide-react';

// Services
import { getLiquidityPositions, addLiquidity, removeLiquidity } from '../services/liquidityService';
import { formatNumber, formatCurrency, formatPercentage } from '../utils/formatters';

const LiquidityManager = () => {
  const dispatch = useDispatch();
  const { account } = useSelector(state => state.web3);
  const { positions, pools, loading } = useSelector(state => state.liquidity);
  
  const [activeTab, setActiveTab] = useState('positions');
  const [selectedPool, setSelectedPool] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Form states for adding liquidity
  const [addForm, setAddForm] = useState({
    pool: '',
    token0Amount: '',
    token1Amount: '',
    priceRange: { min: '', max: '' },
    slippage: 0.5
  });

  // Form states for removing liquidity
  const [removeForm, setRemoveForm] = useState({
    position: '',
    percentage: 100
  });

  // Load liquidity data
  useEffect(() => {
    if (account) {
      loadLiquidityData();
    }
  }, [account]);

  const loadLiquidityData = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([
        dispatch(getLiquidityPositions(account)),
        dispatch(getLiquidityPools())
      ]);
    } catch (error) {
      console.error('Error loading liquidity data:', error);
      toast.error('Failed to load liquidity data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAddLiquidity = async () => {
    try {
      await dispatch(addLiquidity({
        pool: addForm.pool,
        token0Amount: addForm.token0Amount,
        token1Amount: addForm.token1Amount,
        priceRange: addForm.priceRange,
        slippage: addForm.slippage
      }));
      toast.success('Liquidity added successfully');
      setShowAddModal(false);
      loadLiquidityData();
    } catch (error) {
      console.error('Error adding liquidity:', error);
      toast.error('Failed to add liquidity');
    }
  };

  const handleRemoveLiquidity = async () => {
    try {
      await dispatch(removeLiquidity({
        position: removeForm.position,
        percentage: removeForm.percentage
      }));
      toast.success('Liquidity removed successfully');
      setShowRemoveModal(false);
      loadLiquidityData();
    } catch (error) {
      console.error('Error removing liquidity:', error);
      toast.error('Failed to remove liquidity');
    }
  };

  const calculateAPR = (pool) => {
    if (!pool.volume24h || !pool.tvl) return 0;
    const dailyFees = pool.volume24h * pool.feeRate;
    const annualFees = dailyFees * 365;
    return (annualFees / pool.tvl) * 100;
  };

  const calculatePositionValue = (position) => {
    const token0Value = parseFloat(position.token0Amount) * parseFloat(position.token0Price);
    const token1Value = parseFloat(position.token1Amount) * parseFloat(position.token1Price);
    return token0Value + token1Value;
  };

  const calculatePositionAPR = (position) => {
    if (!position.feesEarned || !position.daysActive) return 0;
    const dailyFees = parseFloat(position.feesEarned) / position.daysActive;
    const annualFees = dailyFees * 365;
    const positionValue = calculatePositionValue(position);
    return (annualFees / positionValue) * 100;
  };

  const getPoolTier = (pool) => {
    if (pool.feeRate >= 0.01) return { label: 'High', color: 'text-red-600 bg-red-100' };
    if (pool.feeRate >= 0.005) return { label: 'Medium', color: 'text-yellow-600 bg-yellow-100' };
    return { label: 'Low', color: 'text-green-600 bg-green-100' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading liquidity data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Droplets className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900">Liquidity Management</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadLiquidityData}
            disabled={isRefreshing}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'positions', label: 'My Positions', count: positions.length },
          { key: 'pools', label: 'Available Pools', count: pools.length },
          { key: 'rewards', label: 'Rewards', count: 0 }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* My Positions Tab */}
      {activeTab === 'positions' && (
        <div className="space-y-4">
          {positions.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <Droplets className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No liquidity positions</h3>
              <p className="text-gray-500 mb-4">Start providing liquidity to earn fees and rewards</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Liquidity
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {positions.map((position) => (
                <div key={position.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Droplets className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{position.pair}</h3>
                        <p className="text-sm text-gray-500">
                          {formatNumber(position.token0Amount)} {position.token0Symbol} / {formatNumber(position.token1Amount)} {position.token1Symbol}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        {formatCurrency(calculatePositionValue(position))}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatPercentage(calculatePositionAPR(position))} APR
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Price Range</p>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(position.priceRange.min)} - {formatCurrency(position.priceRange.max)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Fees Earned</p>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(position.feesEarned || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Days Active</p>
                      <p className="font-medium text-gray-900">
                        {position.daysActive || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Status</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        position.isActive 
                          ? 'text-green-600 bg-green-100' 
                          : 'text-gray-600 bg-gray-100'
                      }`}>
                        {position.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setRemoveForm({ position: position.id, percentage: 100 });
                          setShowRemoveModal(true);
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Remove Liquidity
                      </button>
                      <button
                        onClick={() => setSelectedPool(position.pool)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        View Pool
                      </button>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>Created: {new Date(position.createdAt).toLocaleDateString()}</span>
                      <button
                        onClick={() => navigator.clipboard.writeText(position.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Copy Position ID"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Available Pools Tab */}
      {activeTab === 'pools' && (
        <div className="space-y-4">
          {pools.map((pool) => (
            <div key={pool.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{pool.pair}</h3>
                    <p className="text-sm text-gray-500">
                      {pool.token0Symbol} / {pool.token1Symbol}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">
                    {formatCurrency(calculateAPR(pool))} APR
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatCurrency(pool.tvl)} TVL
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Fee Rate</p>
                  <p className="font-medium text-gray-900">
                    {formatPercentage(pool.feeRate * 100)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Volume 24h</p>
                  <p className="font-medium text-gray-900">
                    {formatCurrency(pool.volume24h)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Tier</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPoolTier(pool).color}`}>
                    {getPoolTier(pool).label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Liquidity</p>
                  <p className="font-medium text-gray-900">
                    {formatCurrency(pool.liquidity)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setAddForm({ ...addForm, pool: pool.id });
                    setShowAddModal(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Liquidity
                </button>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>Pool ID: {pool.id}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(pool.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy Pool ID"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Liquidity Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Add Liquidity</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Trading Pair</label>
                  <select
                    value={addForm.pool}
                    onChange={(e) => setAddForm({ ...addForm, pool: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a pool</option>
                    {pools.map(pool => (
                      <option key={pool.id} value={pool.id}>{pool.pair}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Token 0 Amount</label>
                    <input
                      type="number"
                      placeholder="0.0"
                      value={addForm.token0Amount}
                      onChange={(e) => setAddForm({ ...addForm, token0Amount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Token 1 Amount</label>
                    <input
                      type="number"
                      placeholder="0.0"
                      value={addForm.token1Amount}
                      onChange={(e) => setAddForm({ ...addForm, token1Amount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Price</label>
                    <input
                      type="number"
                      placeholder="0.0"
                      value={addForm.priceRange.min}
                      onChange={(e) => setAddForm({ ...addForm, priceRange: { ...addForm.priceRange, min: e.target.value } })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Price</label>
                    <input
                      type="number"
                      placeholder="0.0"
                      value={addForm.priceRange.max}
                      onChange={(e) => setAddForm({ ...addForm, priceRange: { ...addForm.priceRange, max: e.target.value } })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Slippage Tolerance (%)</label>
                  <input
                    type="number"
                    placeholder="0.5"
                    value={addForm.slippage}
                    onChange={(e) => setAddForm({ ...addForm, slippage: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddLiquidity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Liquidity
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Remove Liquidity Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Remove Liquidity</h3>
                <button
                  onClick={() => setShowRemoveModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
                  <select
                    value={removeForm.position}
                    onChange={(e) => setRemoveForm({ ...removeForm, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a position</option>
                    {positions.map(position => (
                      <option key={position.id} value={position.id}>{position.pair}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Percentage to Remove</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="100"
                    value={removeForm.percentage}
                    onChange={(e) => setRemoveForm({ ...removeForm, percentage: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowRemoveModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveLiquidity}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Remove Liquidity
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiquidityManager;

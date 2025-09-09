// Order Manager Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';

// Icons
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Filter, 
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

// Services
import { getOrders, cancelOrder, modifyOrder } from '../services/orderService';
import { formatNumber, formatCurrency, formatDate } from '../utils/formatters';

const OrderManager = () => {
  const dispatch = useDispatch();
  const { account } = useSelector(state => state.web3);
  const { orders, loading } = useSelector(state => state.orders);
  
  const [activeTab, setActiveTab] = useState('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPair, setFilterPair] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load orders
  useEffect(() => {
    if (account) {
      loadOrders();
    }
  }, [account, activeTab]);

  const loadOrders = async () => {
    try {
      setIsRefreshing(true);
      await dispatch(getOrders(account, { status: activeTab }));
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await dispatch(cancelOrder(orderId));
      toast.success('Order cancelled successfully');
      loadOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Failed to cancel order');
    }
  };

  const handleModifyOrder = async (orderId, newPrice, newAmount) => {
    try {
      await dispatch(modifyOrder(orderId, { price: newPrice, amount: newAmount }));
      toast.success('Order modified successfully');
      loadOrders();
    } catch (error) {
      console.error('Error modifying order:', error);
      toast.error('Failed to modify order');
    }
  };

  const handleCancelAllOrders = async () => {
    try {
      const activeOrders = orders.filter(order => order.status === 'active');
      for (const order of activeOrders) {
        await dispatch(cancelOrder(order.id));
      }
      toast.success('All orders cancelled successfully');
      loadOrders();
    } catch (error) {
      console.error('Error cancelling all orders:', error);
      toast.error('Failed to cancel all orders');
    }
  };

  const getOrderStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'filled':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getOrderStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-yellow-600 bg-yellow-100';
      case 'filled':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.pair.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesPair = filterPair === 'all' || order.pair === filterPair;
    
    return matchesSearch && matchesStatus && matchesPair;
  });

  const getTotalValue = (order) => {
    return parseFloat(order.price) * parseFloat(order.amount);
  };

  const getFilledPercentage = (order) => {
    if (order.filledAmount === 0) return 0;
    return (parseFloat(order.filledAmount) / parseFloat(order.amount)) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading orders...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Clock className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900">Order Management</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadOrders}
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
          { key: 'active', label: 'Active Orders', count: orders.filter(o => o.status === 'active').length },
          { key: 'filled', label: 'Filled Orders', count: orders.filter(o => o.status === 'filled').length },
          { key: 'cancelled', label: 'Cancelled Orders', count: orders.filter(o => o.status === 'cancelled').length },
          { key: 'all', label: 'All Orders', count: orders.length }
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

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by pair or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="filled">Filled</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Trading Pair</label>
            <select
              value={filterPair}
              onChange={(e) => setFilterPair(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Pairs</option>
              <option value="ACD/USDT">ACD/USDT</option>
              <option value="ACD/USDC">ACD/USDC</option>
              <option value="ACD/ETH">ACD/ETH</option>
              <option value="ACD/ARC">ACD/ARC</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actions */}
      {activeTab === 'active' && (
        <div className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800 font-medium">
              {orders.filter(o => o.status === 'active').length} active orders
            </span>
          </div>
          <button
            onClick={handleCancelAllOrders}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Cancel All Orders
          </button>
        </div>
      )}

      {/* Orders List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {activeTab === 'all' ? 'All Orders' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Orders`}
          </h3>
        </div>
        
        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No orders found</p>
            <p className="text-sm">Your orders will appear here once you start trading</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getOrderStatusIcon(order.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{order.pair}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          order.side === 'buy' 
                            ? 'text-green-600 bg-green-100' 
                            : 'text-red-600 bg-red-100'
                        }`}>
                          {order.side.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">Order ID: {order.id}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {formatNumber(order.amount)} {order.pair.split('/')[0]}
                        </p>
                        <p className="text-sm text-gray-500">
                          @ {formatCurrency(order.price)} {order.pair.split('/')[1]}
                        </p>
                      </div>
                      
                      <div>
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(getTotalValue(order))}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.type.toUpperCase()}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {order.status === 'active' && (
                          <>
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              title="Cancel Order"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Modify Order"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {order.status === 'active' && order.filledAmount > 0 && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                          <span>Filled: {formatNumber(order.filledAmount)} / {formatNumber(order.amount)}</span>
                          <span>{getFilledPercentage(order).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${getFilledPercentage(order)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <span>Created: {formatDate(order.createdAt)}</span>
                    {order.updatedAt && (
                      <span>Updated: {formatDate(order.updatedAt)}</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span>Fee: {formatCurrency(order.fee || 0)}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(order.id)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Copy Order ID"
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Order Details - {selectedOrder.id}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Trading Pair</p>
                  <p className="font-medium text-gray-900">{selectedOrder.pair}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Side</p>
                  <p className="font-medium text-gray-900">{selectedOrder.side.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Type</p>
                  <p className="font-medium text-gray-900">{selectedOrder.type.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Status</p>
                  <p className="font-medium text-gray-900">{selectedOrder.status.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Amount</p>
                  <p className="font-medium text-gray-900">{formatNumber(selectedOrder.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Price</p>
                  <p className="font-medium text-gray-900">{formatCurrency(selectedOrder.price)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Value</p>
                  <p className="font-medium text-gray-900">{formatCurrency(getTotalValue(selectedOrder))}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Fee</p>
                  <p className="font-medium text-gray-900">{formatCurrency(selectedOrder.fee || 0)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManager;

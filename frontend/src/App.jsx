// Main App Component for Arcadia DEX
// Author: FRONTEND_DEVELOPER
// Version: 1.0.0

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Web3ReactProvider } from '@web3-react/core';
import { ethers } from 'ethers';
import { store } from './store/store';
import { useWeb3React } from '@web3-react/core';
import { InjectedConnector } from '@web3-react/injected-connector';
import { WalletConnectConnector } from '@web3-react/walletconnect-connector';
import { toast, Toaster } from 'react-hot-toast';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Dashboard from './pages/Dashboard';
import Trading from './pages/Trading';
import Pairs from './pages/Pairs';
import History from './pages/History';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

// Components
import BalanceManager from './components/BalanceManager';
import OrderManager from './components/OrderManager';
import LiquidityManager from './components/LiquidityManager';
import MobileTradingInterface from './components/MobileTradingInterface';

// Styles
import './App.css';

// Web3 connectors
const injected = new InjectedConnector({
  supportedChainIds: [1, 6666], // Ethereum mainnet and Arcadia
});

const walletconnect = new WalletConnectConnector({
  rpc: {
    1: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
    6666: 'https://api.arcadia.su:8080',
  },
  bridge: 'https://bridge.walletconnect.org',
  qrcode: true,
});

const connectors = {
  injected,
  walletconnect,
};

// Web3 provider
function getLibrary(provider) {
  return new ethers.providers.Web3Provider(provider);
}

// Main App component
function AppContent() {
  const { account, activate, deactivate, active, chainId } = useWeb3React();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initialize app
  useEffect(() => {
    const initApp = async () => {
      try {
        // Check if user is already connected
        const savedAccount = localStorage.getItem('walletAccount');
        const savedChainId = localStorage.getItem('chainId');
        
        if (savedAccount && savedChainId) {
          setIsAuthenticated(true);
        }
        
        // Check if we're on the correct network
        if (chainId && chainId !== 6666 && chainId !== 1) {
          toast.error('Please switch to Arcadia or Ethereum network');
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('App initialization error:', error);
        toast.error('Failed to initialize app');
        setIsLoading(false);
      }
    };

    initApp();
  }, [chainId]);

  // Handle wallet connection
  const connectWallet = async (connectorName) => {
    try {
      await activate(connectors[connectorName]);
      setIsAuthenticated(true);
      toast.success('Wallet connected successfully');
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast.error('Failed to connect wallet');
    }
  };

  // Handle wallet disconnection
  const disconnectWallet = () => {
    deactivate();
    setIsAuthenticated(false);
    localStorage.removeItem('walletAccount');
    localStorage.removeItem('chainId');
    toast.success('Wallet disconnected');
  };

  // Save account info when connected
  useEffect(() => {
    if (account && chainId) {
      localStorage.setItem('walletAccount', account);
      localStorage.setItem('chainId', chainId.toString());
    }
  }, [account, chainId]);

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="app">
      <ErrorBoundary>
        <Header 
          account={account}
          chainId={chainId}
          isAuthenticated={isAuthenticated}
          onConnectWallet={connectWallet}
          onDisconnectWallet={disconnectWallet}
          onToggleSidebar={toggleSidebar}
        />
        
        <div className="app-content">
          <Sidebar 
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            isAuthenticated={isAuthenticated}
          />
          
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/trading" element={<Trading />} />
              <Route path="/pairs" element={<Pairs />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/balance" element={<BalanceManager />} />
              <Route path="/orders" element={<OrderManager />} />
              <Route path="/liquidity" element={<LiquidityManager />} />
              <Route path="/mobile" element={<MobileTradingInterface />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        
        <Footer />
        
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a1a',
              color: '#ffffff',
              border: '1px solid #333',
            },
            success: {
              iconTheme: {
                primary: '#51cf66',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ff6b6b',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </ErrorBoundary>
    </div>
  );
}

// Main App component with providers
function App() {
  return (
    <Provider store={store}>
      <Web3ReactProvider getLibrary={getLibrary}>
        <Router>
          <AppContent />
        </Router>
      </Web3ReactProvider>
    </Provider>
  );
}

export default App;

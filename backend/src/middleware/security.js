// Security Middleware for Arcadia DEX API
// Author: SECURITY_AUDITOR
// Version: 1.0.0

const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const validator = require('validator');
const { body, validationResult } = require('express-validator');
const Redis = require('redis');

// Redis client for security tracking
const redis = Redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD
});

// Security configuration
const SECURITY_CONFIG = {
  // Rate limiting
  RATE_LIMITS: {
    GENERAL: { windowMs: 15 * 60 * 1000, max: 1000 }, // 15 minutes, 1000 requests
    AUTH: { windowMs: 15 * 60 * 1000, max: 5 }, // 15 minutes, 5 login attempts
    TRADING: { windowMs: 1 * 60 * 1000, max: 10 }, // 1 minute, 10 trading requests
    API_KEY: { windowMs: 15 * 60 * 1000, max: 5000 } // 15 minutes, 5000 requests
  },
  
  // Input validation
  VALIDATION_RULES: {
    EMAIL: { min: 5, max: 254 },
    PASSWORD: { min: 8, max: 128 },
    SYMBOL: { min: 3, max: 10 },
    AMOUNT: { min: 0, max: 1e18 },
    PRICE: { min: 0, max: 1e18 }
  },
  
  // Security headers
  HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
  }
};

// Rate limiting configurations
const createRateLimit = (config, keyGenerator = null) => {
  return rateLimit({
    ...config,
    keyGenerator: keyGenerator || ((req) => req.ip),
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil(config.windowMs / 1000),
        timestamp: new Date().toISOString()
      });
    },
    standardHeaders: true,
    legacyHeaders: false
  });
};

// General rate limiter
const generalRateLimit = createRateLimit(SECURITY_CONFIG.RATE_LIMITS.GENERAL);

// Authentication rate limiter
const authRateLimit = createRateLimit(
  SECURITY_CONFIG.RATE_LIMITS.AUTH,
  (req) => `${req.ip}:${req.body.email || req.body.username || 'unknown'}`
);

// Trading rate limiter
const tradingRateLimit = createRateLimit(
  SECURITY_CONFIG.RATE_LIMITS.TRADING,
  (req) => `${req.ip}:${req.user?.id || 'anonymous'}`
);

// API key rate limiter
const apiKeyRateLimit = createRateLimit(
  SECURITY_CONFIG.RATE_LIMITS.API_KEY,
  (req) => req.headers['x-api-key'] || req.ip
);

// Security headers middleware
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "https:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'https://arcadia.su',
      'https://dex.arcadia.su'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-API-Key'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset']
};

// Input validation middleware
const validateInput = (rules) => {
  return [
    ...rules,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid input data',
          details: errors.array(),
          timestamp: new Date().toISOString()
        });
      }
      next();
    }
  ];
};

// Common validation rules
const validationRules = {
  // Email validation
  email: body('email')
    .isEmail()
    .normalizeEmail()
    .isLength({ min: SECURITY_CONFIG.VALIDATION_RULES.EMAIL.min, max: SECURITY_CONFIG.VALIDATION_RULES.EMAIL.max })
    .withMessage('Invalid email format'),

  // Password validation
  password: body('password')
    .isLength({ min: SECURITY_CONFIG.VALIDATION_RULES.PASSWORD.min, max: SECURITY_CONFIG.VALIDATION_RULES.PASSWORD.max })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

  // Trading pair validation
  symbol: body('symbol')
    .isLength({ min: SECURITY_CONFIG.VALIDATION_RULES.SYMBOL.min, max: SECURITY_CONFIG.VALIDATION_RULES.SYMBOL.max })
    .matches(/^[A-Z]{3,10}\/[A-Z]{3,10}$/)
    .withMessage('Invalid trading pair format'),

  // Amount validation
  amount: body('amount')
    .isFloat({ min: 0, max: SECURITY_CONFIG.VALIDATION_RULES.AMOUNT.max })
    .withMessage('Invalid amount'),

  // Price validation
  price: body('price')
    .isFloat({ min: 0, max: SECURITY_CONFIG.VALIDATION_RULES.PRICE.max })
    .withMessage('Invalid price'),

  // Address validation
  address: body('address')
    .isEthereumAddress()
    .withMessage('Invalid Ethereum address'),

  // Order type validation
  orderType: body('orderType')
    .isIn(['market', 'limit', 'stop', 'stop_limit'])
    .withMessage('Invalid order type'),

  // Side validation
  side: body('side')
    .isIn(['buy', 'sell'])
    .withMessage('Invalid order side')
};

// SQL injection protection
const sqlInjectionProtection = (req, res, next) => {
  const sqlKeywords = [
    'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER',
    'UNION', 'EXEC', 'EXECUTE', 'SCRIPT', 'DECLARE', 'CAST', 'CONVERT'
  ];
  
  const checkForSQLInjection = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        const upperValue = obj[key].toUpperCase();
        for (const keyword of sqlKeywords) {
          if (upperValue.includes(keyword)) {
            return res.status(400).json({
              success: false,
              error: 'Security Violation',
              message: 'Potential SQL injection detected',
              timestamp: new Date().toISOString()
            });
          }
        }
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        checkForSQLInjection(obj[key]);
      }
    }
  };
  
  checkForSQLInjection(req.body);
  checkForSQLInjection(req.query);
  checkForSQLInjection(req.params);
  next();
};

// XSS protection
const xssProtection = (req, res, next) => {
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /<object[^>]*>.*?<\/object>/gi,
    /<embed[^>]*>.*?<\/embed>/gi,
    /<link[^>]*>.*?<\/link>/gi,
    /<meta[^>]*>.*?<\/meta>/gi,
    /<style[^>]*>.*?<\/style>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload/gi,
    /onerror/gi,
    /onclick/gi,
    /onmouseover/gi
  ];
  
  const checkForXSS = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        for (const pattern of xssPatterns) {
          if (pattern.test(obj[key])) {
            return res.status(400).json({
              success: false,
              error: 'Security Violation',
              message: 'Potential XSS attack detected',
              timestamp: new Date().toISOString()
            });
          }
        }
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        checkForXSS(obj[key]);
      }
    }
  };
  
  checkForXSS(req.body);
  checkForXSS(req.query);
  checkForXSS(req.params);
  next();
};

// CSRF protection
const csrfProtection = (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  
  const token = req.headers['x-csrf-token'];
  const sessionToken = req.session?.csrfToken;
  
  if (!token || !sessionToken || token !== sessionToken) {
    return res.status(403).json({
      success: false,
      error: 'CSRF Token Mismatch',
      message: 'Invalid CSRF token',
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// IP whitelist/blacklist
const ipFilter = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  const blacklistedIPs = process.env.BLACKLISTED_IPS ? process.env.BLACKLISTED_IPS.split(',') : [];
  const whitelistedIPs = process.env.WHITELISTED_IPS ? process.env.WHITELISTED_IPS.split(',') : [];
  
  if (blacklistedIPs.includes(clientIP)) {
    return res.status(403).json({
      success: false,
      error: 'Access Denied',
      message: 'Your IP address is blacklisted',
      timestamp: new Date().toISOString()
    });
  }
  
  if (whitelistedIPs.length > 0 && !whitelistedIPs.includes(clientIP)) {
    return res.status(403).json({
      success: false,
      error: 'Access Denied',
      message: 'Your IP address is not whitelisted',
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// Suspicious activity detection
const suspiciousActivityDetection = async (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');
  const endpoint = req.path;
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /admin/i,
    /login/i,
    /password/i,
    /sql/i,
    /script/i,
    /union/i,
    /select/i,
    /drop/i,
    /delete/i,
    /insert/i,
    /update/i
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(endpoint) || pattern.test(userAgent) || pattern.test(JSON.stringify(req.body))
  );
  
  if (isSuspicious) {
    // Log suspicious activity
    await redis.lpush('suspicious_activity', JSON.stringify({
      ip: clientIP,
      userAgent,
      endpoint,
      timestamp: new Date().toISOString(),
      body: req.body
    }));
    
    // Set temporary rate limit for suspicious IP
    await redis.setex(`suspicious:${clientIP}`, 3600, '1'); // 1 hour
  }
  
  next();
};

// API key validation
const validateApiKey = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'API key required',
      timestamp: new Date().toISOString()
    });
  }
  
  try {
    const keyData = await redis.get(`api_key:${apiKey}`);
    
    if (!keyData) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid API key',
        timestamp: new Date().toISOString()
      });
    }
    
    const { userId, permissions, rateLimit, expiresAt } = JSON.parse(keyData);
    
    if (expiresAt && new Date(expiresAt) < new Date()) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'API key expired',
        timestamp: new Date().toISOString()
      });
    }
    
    req.apiKey = { userId, permissions, rateLimit };
    next();
  } catch (error) {
    console.error('API key validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'API key validation failed',
      timestamp: new Date().toISOString()
    });
  }
};

// Security monitoring
const securityMonitoring = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', async () => {
    const duration = Date.now() - startTime;
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      statusCode: res.statusCode,
      duration,
      userId: req.user?.id || 'anonymous',
      apiKey: req.headers['x-api-key'] ? 'present' : 'none'
    };
    
    // Log to Redis for analysis
    await redis.lpush('security_logs', JSON.stringify(logData));
    
    // Alert on suspicious activity
    if (res.statusCode >= 400 || duration > 5000) {
      await redis.lpush('security_alerts', JSON.stringify({
        ...logData,
        alert: res.statusCode >= 400 ? 'error_response' : 'slow_response'
      }));
    }
  });
  
  next();
};

// Export security middleware
module.exports = {
  // Rate limiting
  generalRateLimit,
  authRateLimit,
  tradingRateLimit,
  apiKeyRateLimit,
  
  // Security headers
  securityHeaders,
  cors: cors(corsOptions),
  
  // Input validation
  validateInput,
  validationRules,
  
  // Attack protection
  sqlInjectionProtection,
  xssProtection,
  csrfProtection,
  ipFilter,
  suspiciousActivityDetection,
  
  // API security
  validateApiKey,
  
  // Monitoring
  securityMonitoring,
  
  // Configuration
  SECURITY_CONFIG
};

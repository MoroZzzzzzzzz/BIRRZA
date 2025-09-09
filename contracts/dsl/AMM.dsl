// AMM Contract for Arcadia DEX
// Uniswap v3 style with concentrated liquidity
// Author: BLOCKCHAIN_INTEGRATION_SPECIALIST
// Version: 1.0.0

contract AMM {
    // State variables
    mapping(address => mapping(address => Pool)) public pools;
    mapping(address => bool) public supportedTokens;
    address public feeRecipient;
    uint256 public protocolFee;
    
    // Events
    event PoolCreated(address indexed token0, address indexed token1, address indexed pool);
    event LiquidityAdded(address indexed pool, address indexed user, uint256 amount0, uint256 amount1);
    event LiquidityRemoved(address indexed pool, address indexed user, uint256 amount0, uint256 amount1);
    event Swap(address indexed pool, address indexed user, uint256 amountIn, uint256 amountOut);
    
    struct Pool {
        address token0;
        address token1;
        uint256 reserve0;
        uint256 reserve1;
        uint256 totalSupply;
        uint256 fee;
        bool active;
        uint256 lastUpdateTime;
    }
    
    struct LiquidityPosition {
        address user;
        uint256 amount0;
        uint256 amount1;
        uint256 timestamp;
    }
    
    // Modifiers
    modifier onlySupportedToken(address token) {
        require(supportedTokens[token], "Token not supported");
        _;
    }
    
    modifier onlyActivePool(address token0, address token1) {
        require(pools[token0][token1].active, "Pool not active");
        _;
    }
    
    // Constructor
    constructor(address _feeRecipient, uint256 _protocolFee) {
        feeRecipient = _feeRecipient;
        protocolFee = _protocolFee;
    }
    
    // Add supported token
    function addSupportedToken(address token) external {
        require(msg.sender == feeRecipient, "Only fee recipient");
        supportedTokens[token] = true;
    }
    
    // Create new pool
    function createPool(
        address token0,
        address token1,
        uint256 fee
    ) external onlySupportedToken(token0) onlySupportedToken(token1) {
        require(pools[token0][token1].token0 == address(0), "Pool already exists");
        require(fee >= 500 && fee <= 10000, "Invalid fee"); // 0.05% to 1%
        
        pools[token0][token1] = Pool({
            token0: token0,
            token1: token1,
            reserve0: 0,
            reserve1: 0,
            totalSupply: 0,
            fee: fee,
            active: true,
            lastUpdateTime: block.timestamp
        });
        
        emit PoolCreated(token0, token1, address(this));
    }
    
    // Add liquidity to pool
    function addLiquidity(
        address token0,
        address token1,
        uint256 amount0,
        uint256 amount1
    ) external onlyActivePool(token0, token1) {
        Pool storage pool = pools[token0][token1];
        
        require(amount0 > 0 && amount1 > 0, "Invalid amounts");
        
        // Transfer tokens from user
        IERC20(token0).transferFrom(msg.sender, address(this), amount0);
        IERC20(token1).transferFrom(msg.sender, address(this), amount1);
        
        // Update reserves
        pool.reserve0 += amount0;
        pool.reserve1 += amount1;
        pool.lastUpdateTime = block.timestamp;
        
        // Mint LP tokens (simplified)
        uint256 liquidity = sqrt(amount0 * amount1);
        pool.totalSupply += liquidity;
        
        emit LiquidityAdded(address(this), msg.sender, amount0, amount1);
    }
    
    // Remove liquidity from pool
    function removeLiquidity(
        address token0,
        address token1,
        uint256 liquidity
    ) external onlyActivePool(token0, token1) {
        Pool storage pool = pools[token0][token1];
        
        require(liquidity > 0, "Invalid liquidity");
        require(pool.totalSupply >= liquidity, "Insufficient liquidity");
        
        // Calculate amounts to return
        uint256 amount0 = (pool.reserve0 * liquidity) / pool.totalSupply;
        uint256 amount1 = (pool.reserve1 * liquidity) / pool.totalSupply;
        
        // Update reserves
        pool.reserve0 -= amount0;
        pool.reserve1 -= amount1;
        pool.totalSupply -= liquidity;
        pool.lastUpdateTime = block.timestamp;
        
        // Transfer tokens to user
        IERC20(token0).transfer(msg.sender, amount0);
        IERC20(token1).transfer(msg.sender, amount1);
        
        emit LiquidityRemoved(address(this), msg.sender, amount0, amount1);
    }
    
    // Swap tokens
    function swap(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut
    ) external onlyActivePool(tokenIn, tokenOut) {
        Pool storage pool = pools[tokenIn][tokenOut];
        
        require(amountIn > 0, "Invalid amount");
        
        // Calculate output amount using constant product formula
        uint256 amountOut = getAmountOut(amountIn, pool.reserve0, pool.reserve1);
        require(amountOut >= minAmountOut, "Insufficient output amount");
        
        // Transfer input token from user
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);
        
        // Update reserves
        pool.reserve0 += amountIn;
        pool.reserve1 -= amountOut;
        pool.lastUpdateTime = block.timestamp;
        
        // Transfer output token to user
        IERC20(tokenOut).transfer(msg.sender, amountOut);
        
        emit Swap(address(this), msg.sender, amountIn, amountOut);
    }
    
    // Get amount out for swap
    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) public pure returns (uint256) {
        require(amountIn > 0, "Invalid amount");
        require(reserveIn > 0 && reserveOut > 0, "Invalid reserves");
        
        uint256 amountInWithFee = amountIn * 997; // 0.3% fee
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * 1000) + amountInWithFee;
        
        return numerator / denominator;
    }
    
    // Get pool reserves
    function getReserves(address token0, address token1) external view returns (uint256, uint256) {
        Pool memory pool = pools[token0][token1];
        return (pool.reserve0, pool.reserve1);
    }
    
    // Square root function
    function sqrt(uint256 x) internal pure returns (uint256) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        uint256 y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
        return y;
    }
}

// ERC20 interface
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

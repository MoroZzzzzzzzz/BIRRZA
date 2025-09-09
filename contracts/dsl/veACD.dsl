// veACD Contract for Arcadia DEX
// Vote-escrowed ACD token with time-based decay
// Author: BLOCKCHAIN_INTEGRATION_SPECIALIST
// Version: 1.0.0

contract veACD {
    // State variables
    mapping(address => LockedBalance) public lockedBalances;
    mapping(address => uint256) public veACDBalance;
    mapping(address => uint256) public lastUpdateTime;
    
    uint256 public totalSupply;
    uint256 public constant MAX_LOCK_TIME = 4 * 365 * 24 * 60 * 60; // 4 years
    uint256 public constant MIN_LOCK_TIME = 30 * 24 * 60 * 60; // 30 days
    
    address public ACDToken;
    address public feeRecipient;
    
    // Events
    event Locked(address indexed user, uint256 amount, uint256 unlockTime);
    event Unlocked(address indexed user, uint256 amount);
    event veACDUpdated(address indexed user, uint256 newBalance);
    
    struct LockedBalance {
        uint256 amount;
        uint256 unlockTime;
        bool locked;
    }
    
    // Modifiers
    modifier onlyACDToken() {
        require(msg.sender == ACDToken, "Only ACD token");
        _;
    }
    
    // Constructor
    constructor(address _ACDToken, address _feeRecipient) {
        ACDToken = _ACDToken;
        feeRecipient = _feeRecipient;
    }
    
    // Lock ACD tokens for veACD
    function lock(uint256 amount, uint256 lockTime) external {
        require(amount > 0, "Invalid amount");
        require(lockTime >= MIN_LOCK_TIME && lockTime <= MAX_LOCK_TIME, "Invalid lock time");
        
        uint256 unlockTime = block.timestamp + lockTime;
        
        // Transfer ACD tokens from user
        IERC20(ACDToken).transferFrom(msg.sender, address(this), amount);
        
        // Update locked balance
        lockedBalances[msg.sender] = LockedBalance({
            amount: amount,
            unlockTime: unlockTime,
            locked: true
        });
        
        // Calculate veACD balance
        updateveACDBalance(msg.sender);
        
        emit Locked(msg.sender, amount, unlockTime);
    }
    
    // Unlock ACD tokens
    function unlock() external {
        LockedBalance storage locked = lockedBalances[msg.sender];
        require(locked.locked, "No locked balance");
        require(block.timestamp >= locked.unlockTime, "Still locked");
        
        uint256 amount = locked.amount;
        
        // Update locked balance
        locked.amount = 0;
        locked.unlockTime = 0;
        locked.locked = false;
        
        // Update veACD balance
        updateveACDBalance(msg.sender);
        
        // Transfer ACD tokens back to user
        IERC20(ACDToken).transfer(msg.sender, amount);
        
        emit Unlocked(msg.sender, amount);
    }
    
    // Update veACD balance based on time decay
    function updateveACDBalance(address user) internal {
        LockedBalance memory locked = lockedBalances[user];
        
        if (!locked.locked) {
            veACDBalance[user] = 0;
            return;
        }
        
        uint256 currentTime = block.timestamp;
        uint256 lastUpdate = lastUpdateTime[user];
        
        if (currentTime <= lastUpdate) {
            return;
        }
        
        // Calculate time decay
        uint256 timeElapsed = currentTime - lastUpdate;
        uint256 lockDuration = locked.unlockTime - locked.amount; // Simplified calculation
        
        if (timeElapsed >= lockDuration) {
            veACDBalance[user] = 0;
        } else {
            // Linear decay: veACD = amount * (remaining_time / total_lock_time)
            uint256 remainingTime = locked.unlockTime - currentTime;
            veACDBalance[user] = (locked.amount * remainingTime) / lockDuration;
        }
        
        lastUpdateTime[user] = currentTime;
        emit veACDUpdated(user, veACDBalance[user]);
    }
    
    // Get current veACD balance
    function getveACDBalance(address user) external returns (uint256) {
        updateveACDBalance(user);
        return veACDBalance[user];
    }
    
    // Calculate boost multiplier for liquidity mining
    function getBoostMultiplier(address user) external returns (uint256) {
        updateveACDBalance(user);
        uint256 userVeACD = veACDBalance[user];
        
        if (userVeACD == 0) {
            return 1e18; // 1x multiplier
        }
        
        // Calculate boost: min(veACD_balance / total_veACD_supply * 2.5, 2.5)
        uint256 totalVeACD = totalSupply;
        if (totalVeACD == 0) {
            return 1e18; // 1x multiplier
        }
        
        uint256 boost = (userVeACD * 25e17) / (totalVeACD * 10); // 2.5x max
        if (boost > 25e17) {
            boost = 25e17; // Cap at 2.5x
        }
        
        return boost;
    }
    
    // Governance voting power
    function getVotingPower(address user) external returns (uint256) {
        updateveACDBalance(user);
        return veACDBalance[user];
    }
    
    // Total voting power
    function getTotalVotingPower() external view returns (uint256) {
        return totalSupply;
    }
    
    // Check if user can vote
    function canVote(address user) external returns (bool) {
        updateveACDBalance(user);
        return veACDBalance[user] > 0;
    }
    
    // Emergency unlock (only in critical situations)
    function emergencyUnlock(address user) external {
        require(msg.sender == feeRecipient, "Only fee recipient");
        
        LockedBalance storage locked = lockedBalances[user];
        require(locked.locked, "No locked balance");
        
        uint256 amount = locked.amount;
        
        // Update locked balance
        locked.amount = 0;
        locked.unlockTime = 0;
        locked.locked = false;
        
        // Update veACD balance
        updateveACDBalance(user);
        
        // Transfer ACD tokens back to user
        IERC20(ACDToken).transfer(user, amount);
        
        emit Unlocked(user, amount);
    }
}

// ERC20 interface
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

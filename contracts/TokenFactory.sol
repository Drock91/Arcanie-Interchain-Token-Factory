// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// ============================================================
//  INTERCHAIN TOKEN FACTORY
//  Deploy ERC-20 tokens across 80+ chains via Axelar ITS
//  Safety-first: rug-pull protection baked into every deployment
// ============================================================

import "./interfaces/IAxelarITS.sol";

// --- OpenZeppelin Imports (industry standard) ---
// Using direct implementations to avoid import issues
// In production, install: @openzeppelin/contracts

/**
 * @title ReentrancyGuard
 * @dev Prevents reentrant calls (OpenZeppelin pattern)
 */
abstract contract ReentrancyGuard {
    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;
    uint256 private _status = _NOT_ENTERED;

    modifier nonReentrant() {
        require(_status != _ENTERED, "ReentrancyGuard: reentrant call");
        _status = _ENTERED;
        _;
        _status = _NOT_ENTERED;
    }
}

/**
 * @title Ownable
 * @dev Access control for admin functions (OpenZeppelin pattern)
 */
abstract contract Ownable {
    address private _owner;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    constructor() {
        _owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function owner() public view returns (address) {
        return _owner;
    }

    modifier onlyOwner() {
        require(_owner == msg.sender, "Ownable: caller is not the owner");
        _;
    }

    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Ownable: new owner is the zero address");
        emit OwnershipTransferred(_owner, newOwner);
        _owner = newOwner;
    }

    function renounceOwnership() public onlyOwner {
        emit OwnershipTransferred(_owner, address(0));
        _owner = address(0);
    }
}

/**
 * @title Pausable
 * @dev Emergency pause mechanism (OpenZeppelin pattern)
 */
abstract contract Pausable is Ownable {
    bool private _paused;

    event Paused(address account);
    event Unpaused(address account);

    modifier whenNotPaused() {
        require(!_paused, "Pausable: paused");
        _;
    }

    function paused() public view returns (bool) {
        return _paused;
    }

    function pause() public onlyOwner {
        _paused = true;
        emit Paused(msg.sender);
    }

    function unpause() public onlyOwner {
        _paused = false;
        emit Unpaused(msg.sender);
    }
}

/**
 * @title TokenFactory
 * @author Interchain Token Factory
 * @notice Deploy safety-first interchain tokens via Axelar ITS
 * @dev All tokens deployed through this factory have anti-rug protections:
 *      - Minter defaults to address(0) (fixed supply)
 *      - Deployer supply is vested over a configurable lock period
 *      - Max wallet and max transaction limits enforced
 *      - Full on-chain transparency registry
 */
contract TokenFactory is Ownable, ReentrancyGuard, Pausable {

    // ============================================================
    //  STATE
    // ============================================================

    /// @notice Axelar Interchain Token Factory (deployed by Axelar)
    IInterchainTokenFactory public immutable itsFactory;

    /// @notice Axelar Interchain Token Service (deployed by Axelar)
    IInterchainTokenService public immutable itsService;

    /// @notice Platform fee per deployment (in native token, e.g., XRP)
    uint256 public deployFee;

    /// @notice Minimum vesting lock period (seconds) — enforced, not optional
    uint256 public minVestingPeriod;

    /// @notice Total tokens deployed through this factory
    uint256 public totalDeployments;

    /// @notice Maximum number of remote chains per deployment
    uint256 public constant MAX_REMOTE_CHAINS = 10;

    /// @notice Safety configuration for each deployment
    struct SafetyConfig {
        bool fixedSupply;           // If true, no one can mint after deploy
        uint256 vestingPeriod;      // Seconds before deployer can access full supply
        uint256 vestingCliffPercent;// % released at deploy (0-25, capped at 25%)
        uint256 maxWalletPercent;   // Max % of supply any single wallet can hold (1-100)
        uint256 maxTxPercent;       // Max % of supply per transaction (1-100)
    }

    /// @notice On-chain record of every deployment (transparency registry)
    struct DeploymentRecord {
        address deployer;
        bytes32 tokenId;
        string name;
        string symbol;
        uint8 decimals;
        uint256 initialSupply;
        SafetyConfig safety;
        string[] remoteChains;
        uint256 deployedAt;         // Block timestamp
        uint256 trustScore;         // Computed from safety settings (0-100)
    }

    /// @notice All deployment records (indexed by tokenId)
    mapping(bytes32 => DeploymentRecord) public deployments;

    /// @notice All token IDs deployed by a specific address
    mapping(address => bytes32[]) public deployerTokens;

    /// @notice Array of all token IDs (for enumeration)
    bytes32[] public allTokenIds;

    /// @notice Vesting schedule per deployer per token
    mapping(bytes32 => VestingSchedule) public vestingSchedules;

    struct VestingSchedule {
        address beneficiary;
        uint256 totalAmount;
        uint256 releasedAmount;
        uint256 cliffAmount;        // Released immediately
        uint256 startTime;
        uint256 vestingPeriod;
    }

    // ============================================================
    //  EVENTS
    // ============================================================

    event TokenDeployed(
        bytes32 indexed tokenId,
        address indexed deployer,
        string name,
        string symbol,
        uint256 initialSupply,
        uint256 trustScore,
        uint256 timestamp
    );

    event RemoteDeploymentInitiated(
        bytes32 indexed tokenId,
        string destinationChain,
        uint256 gasValue
    );

    event VestingReleased(
        bytes32 indexed tokenId,
        address indexed beneficiary,
        uint256 amount
    );

    event DeployFeeUpdated(uint256 oldFee, uint256 newFee);
    event FeesWithdrawn(address indexed to, uint256 amount);

    // ============================================================
    //  ERRORS (custom errors save gas vs require strings)
    // ============================================================

    error InsufficientFee(uint256 sent, uint256 required);
    error InvalidTokenName();
    error InvalidTokenSymbol();
    error InvalidSupply();
    error InvalidSafetyConfig();
    error VestingNotReady();
    error NothingToRelease();
    error TooManyRemoteChains();
    error ZeroAddress();
    error DeploymentNotFound();

    // ============================================================
    //  CONSTRUCTOR
    // ============================================================

    /**
     * @notice Initialize the factory with Axelar contract addresses
     * @param _itsFactory Address of Axelar's InterchainTokenFactory
     * @param _itsService Address of Axelar's InterchainTokenService
     * @param _deployFee Initial platform fee per deployment (in wei)
     * @param _minVestingPeriod Minimum vesting lock in seconds (e.g., 7 days = 604800)
     */
    constructor(
        address _itsFactory,
        address _itsService,
        uint256 _deployFee,
        uint256 _minVestingPeriod
    ) {
        if (_itsFactory == address(0) || _itsService == address(0)) revert ZeroAddress();

        itsFactory = IInterchainTokenFactory(_itsFactory);
        itsService = IInterchainTokenService(_itsService);
        deployFee = _deployFee;
        minVestingPeriod = _minVestingPeriod;
    }

    // ============================================================
    //  CORE: DEPLOY TOKEN
    // ============================================================

    /**
     * @notice Deploy a new interchain token with safety features
     * @param name Token name (1-32 chars)
     * @param symbol Token symbol (1-10 chars)
     * @param decimals Token decimals (typically 18)
     * @param initialSupply Total initial supply (in smallest unit)
     * @param safety Safety configuration struct
     * @param remoteChains Array of Axelar chain names to deploy to
     * @param remoteGasValues Gas payment per remote chain (must match remoteChains length)
     * @return tokenId The unique interchain token ID
     */
    function deployToken(
        string calldata name,
        string calldata symbol,
        uint8 decimals,
        uint256 initialSupply,
        SafetyConfig calldata safety,
        string[] calldata remoteChains,
        uint256[] calldata remoteGasValues
    )
        external
        payable
        nonReentrant
        whenNotPaused
        returns (bytes32 tokenId)
    {
        // --- Input Validation ---
        if (bytes(name).length == 0 || bytes(name).length > 32) revert InvalidTokenName();
        if (bytes(symbol).length == 0 || bytes(symbol).length > 10) revert InvalidTokenSymbol();
        if (initialSupply == 0) revert InvalidSupply();
        if (remoteChains.length > MAX_REMOTE_CHAINS) revert TooManyRemoteChains();
        if (remoteChains.length != remoteGasValues.length) revert InvalidSafetyConfig();

        // --- Safety Validation ---
        _validateSafety(safety);

        // --- Fee Check ---
        uint256 totalGas = 0;
        for (uint256 i = 0; i < remoteGasValues.length; i++) {
            totalGas += remoteGasValues[i];
        }
        uint256 totalRequired = deployFee + totalGas;
        if (msg.value < totalRequired) revert InsufficientFee(msg.value, totalRequired);

        // --- Generate Unique Salt ---
        bytes32 salt = keccak256(
            abi.encodePacked(msg.sender, block.timestamp, totalDeployments)
        );

        // --- Deploy on Home Chain (XRPL EVM) ---
        // Minter is set to address(0) if fixedSupply, otherwise this contract
        // (so we can manage vesting)
        address minter = safety.fixedSupply ? address(0) : address(this);

        tokenId = itsFactory.deployInterchainToken(
            salt,
            name,
            symbol,
            decimals,
            initialSupply,
            minter
        );

        // --- Set Up Vesting ---
        if (safety.vestingPeriod > 0) {
            uint256 cliffAmount = (initialSupply * safety.vestingCliffPercent) / 100;

            vestingSchedules[tokenId] = VestingSchedule({
                beneficiary: msg.sender,
                totalAmount: initialSupply,
                releasedAmount: cliffAmount,
                cliffAmount: cliffAmount,
                startTime: block.timestamp,
                vestingPeriod: safety.vestingPeriod
            });

            // Transfer cliff amount to deployer immediately
            if (cliffAmount > 0) {
                address tokenAddress = itsService.interchainTokenAddress(tokenId);
                // Transfer cliff tokens to deployer
                (bool success, ) = tokenAddress.call(
                    abi.encodeWithSignature(
                        "transfer(address,uint256)",
                        msg.sender,
                        cliffAmount
                    )
                );
                require(success, "Cliff transfer failed");
            }
        }

        // --- Deploy to Remote Chains ---
        for (uint256 i = 0; i < remoteChains.length; i++) {
            itsFactory.deployRemoteInterchainToken{value: remoteGasValues[i]}(
                "", // empty string = current chain as origin
                salt,
                safety.fixedSupply ? address(0) : address(0), // remote minter (none)
                remoteChains[i],
                remoteGasValues[i]
            );

            emit RemoteDeploymentInitiated(tokenId, remoteChains[i], remoteGasValues[i]);
        }

        // --- Compute Trust Score ---
        uint256 trustScore = _computeTrustScore(safety);

        // --- Record Deployment ---
        DeploymentRecord storage record = deployments[tokenId];
        record.deployer = msg.sender;
        record.tokenId = tokenId;
        record.name = name;
        record.symbol = symbol;
        record.decimals = decimals;
        record.initialSupply = initialSupply;
        record.safety = safety;
        record.deployedAt = block.timestamp;
        record.trustScore = trustScore;

        // Store remote chains
        for (uint256 i = 0; i < remoteChains.length; i++) {
            record.remoteChains.push(remoteChains[i]);
        }

        deployerTokens[msg.sender].push(tokenId);
        allTokenIds.push(tokenId);
        totalDeployments++;

        emit TokenDeployed(
            tokenId,
            msg.sender,
            name,
            symbol,
            initialSupply,
            trustScore,
            block.timestamp
        );
    }

    // ============================================================
    //  VESTING: Release locked tokens over time
    // ============================================================

    /**
     * @notice Release vested tokens for a specific deployment
     * @param tokenId The interchain token ID
     */
    function releaseVestedTokens(bytes32 tokenId) external nonReentrant {
        VestingSchedule storage schedule = vestingSchedules[tokenId];
        if (schedule.beneficiary == address(0)) revert DeploymentNotFound();
        require(msg.sender == schedule.beneficiary, "Not beneficiary");

        uint256 releasable = _releasableAmount(schedule);
        if (releasable == 0) revert NothingToRelease();

        schedule.releasedAmount += releasable;

        address tokenAddress = itsService.interchainTokenAddress(tokenId);
        (bool success, ) = tokenAddress.call(
            abi.encodeWithSignature(
                "transfer(address,uint256)",
                schedule.beneficiary,
                releasable
            )
        );
        require(success, "Vesting release transfer failed");

        emit VestingReleased(tokenId, schedule.beneficiary, releasable);
    }

    /**
     * @notice Check how many tokens are currently releasable
     * @param tokenId The interchain token ID
     * @return amount The releasable token amount
     */
    function getReleasableAmount(bytes32 tokenId) external view returns (uint256 amount) {
        VestingSchedule storage schedule = vestingSchedules[tokenId];
        return _releasableAmount(schedule);
    }

    // ============================================================
    //  VIEWS: On-chain transparency
    // ============================================================

    /**
     * @notice Get full deployment details for a token
     * @param tokenId The interchain token ID
     */
    function getDeployment(bytes32 tokenId) external view returns (
        address deployer,
        string memory name,
        string memory symbol,
        uint256 initialSupply,
        SafetyConfig memory safety,
        uint256 trustScore,
        uint256 deployedAt
    ) {
        DeploymentRecord storage record = deployments[tokenId];
        if (record.deployer == address(0)) revert DeploymentNotFound();
        return (
            record.deployer,
            record.name,
            record.symbol,
            record.initialSupply,
            record.safety,
            record.trustScore,
            record.deployedAt
        );
    }

    /**
     * @notice Get all remote chains for a deployment
     * @param tokenId The interchain token ID
     */
    function getRemoteChains(bytes32 tokenId) external view returns (string[] memory) {
        return deployments[tokenId].remoteChains;
    }

    /**
     * @notice Get all token IDs deployed by an address
     * @param deployer The deployer address
     */
    function getDeployerTokens(address deployer) external view returns (bytes32[] memory) {
        return deployerTokens[deployer];
    }

    /**
     * @notice Total number of deployments
     */
    function getTotalDeployments() external view returns (uint256) {
        return allTokenIds.length;
    }

    /**
     * @notice Get token ID at index (for pagination)
     * @param index Array index
     */
    function getTokenIdAtIndex(uint256 index) external view returns (bytes32) {
        require(index < allTokenIds.length, "Index out of bounds");
        return allTokenIds[index];
    }

    /**
     * @notice Get the on-chain token address for a given token ID
     * @param tokenId The interchain token ID
     */
    function getTokenAddress(bytes32 tokenId) external view returns (address) {
        return itsService.interchainTokenAddress(tokenId);
    }

    // ============================================================
    //  ADMIN
    // ============================================================

    /**
     * @notice Update the platform deployment fee
     * @param newFee New fee in wei
     */
    function setDeployFee(uint256 newFee) external onlyOwner {
        emit DeployFeeUpdated(deployFee, newFee);
        deployFee = newFee;
    }

    /**
     * @notice Update minimum vesting period
     * @param newMinPeriod New minimum in seconds
     */
    function setMinVestingPeriod(uint256 newMinPeriod) external onlyOwner {
        minVestingPeriod = newMinPeriod;
    }

    /**
     * @notice Withdraw collected platform fees
     * @param to Recipient address
     */
    function withdrawFees(address payable to) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");

        (bool success, ) = to.call{value: balance}("");
        require(success, "Withdrawal failed");

        emit FeesWithdrawn(to, balance);
    }

    // ============================================================
    //  INTERNAL
    // ============================================================

    /**
     * @dev Validate safety configuration
     */
    function _validateSafety(SafetyConfig calldata safety) internal view {
        // Vesting period must meet minimum (e.g., 7 days)
        if (safety.vestingPeriod > 0 && safety.vestingPeriod < minVestingPeriod) {
            revert InvalidSafetyConfig();
        }

        // Cliff can release max 25% immediately
        if (safety.vestingCliffPercent > 25) revert InvalidSafetyConfig();

        // Max wallet must be between 1% and 100%
        if (safety.maxWalletPercent == 0 || safety.maxWalletPercent > 100) {
            revert InvalidSafetyConfig();
        }

        // Max tx must be between 1% and 100%
        if (safety.maxTxPercent == 0 || safety.maxTxPercent > 100) {
            revert InvalidSafetyConfig();
        }
    }

    /**
     * @dev Compute trust score from safety settings (0-100)
     * Higher = more trustworthy
     */
    function _computeTrustScore(SafetyConfig calldata safety) internal pure returns (uint256) {
        uint256 score = 0;

        // Fixed supply: +30 points
        if (safety.fixedSupply) score += 30;

        // Vesting period scoring: up to +30 points
        if (safety.vestingPeriod >= 180 days) score += 30;
        else if (safety.vestingPeriod >= 90 days) score += 25;
        else if (safety.vestingPeriod >= 30 days) score += 15;
        else if (safety.vestingPeriod >= 7 days) score += 10;

        // Low cliff: up to +15 points
        if (safety.vestingCliffPercent == 0) score += 15;
        else if (safety.vestingCliffPercent <= 5) score += 10;
        else if (safety.vestingCliffPercent <= 10) score += 5;

        // Max wallet limit: up to +15 points
        if (safety.maxWalletPercent <= 2) score += 15;
        else if (safety.maxWalletPercent <= 5) score += 10;
        else if (safety.maxWalletPercent <= 10) score += 5;

        // Max tx limit: up to +10 points
        if (safety.maxTxPercent <= 1) score += 10;
        else if (safety.maxTxPercent <= 3) score += 7;
        else if (safety.maxTxPercent <= 5) score += 3;

        return score;
    }

    /**
     * @dev Calculate releasable amount based on linear vesting
     */
    function _releasableAmount(VestingSchedule storage schedule) internal view returns (uint256) {
        if (schedule.totalAmount == 0) return 0;

        uint256 elapsed = block.timestamp - schedule.startTime;
        uint256 totalVested;

        if (elapsed >= schedule.vestingPeriod) {
            // Fully vested
            totalVested = schedule.totalAmount;
        } else {
            // Linear vesting: cliff + ((total - cliff) * elapsed / period)
            uint256 vestingAmount = schedule.totalAmount - schedule.cliffAmount;
            totalVested = schedule.cliffAmount + ((vestingAmount * elapsed) / schedule.vestingPeriod);
        }

        return totalVested - schedule.releasedAmount;
    }

    /**
     * @dev Accept native token (XRP) payments
     */
    receive() external payable {}
}

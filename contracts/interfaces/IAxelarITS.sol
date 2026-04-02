// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IInterchainTokenFactory
 * @notice Interface for Axelar's InterchainTokenFactory contract
 * @dev Deployed by Axelar on all supported EVM chains
 */
interface IInterchainTokenFactory {
    /**
     * @notice Deploys a new interchain token on the current chain
     * @param salt Unique salt for deterministic token ID generation
     * @param name Token name
     * @param symbol Token symbol
     * @param decimals Token decimals
     * @param initialSupply Amount to mint to msg.sender (0 for no initial mint)
     * @param minter Address that can mint new tokens (address(0) for fixed supply)
     * @return tokenId The unique interchain token ID
     */
    function deployInterchainToken(
        bytes32 salt,
        string calldata name,
        string calldata symbol,
        uint8 decimals,
        uint256 initialSupply,
        address minter
    ) external payable returns (bytes32 tokenId);

    /**
     * @notice Deploys an existing interchain token to a remote chain via Axelar
     * @param originalChainName Name of the chain where token was first deployed
     * @param salt Same salt used in deployInterchainToken
     * @param minter Minter address on the remote chain (bytes for cross-VM compat)
     * @param destinationChain Axelar chain name (e.g., "ethereum-sepolia")
     * @param gasValue Amount of native token to pay for cross-chain gas
     * @return tokenId The interchain token ID
     */
    function deployRemoteInterchainToken(
        string calldata originalChainName,
        bytes32 salt,
        address minter,
        string calldata destinationChain,
        uint256 gasValue
    ) external payable returns (bytes32 tokenId);

    /**
     * @notice Computes the token ID for a given deployer and salt
     * @param sender The deployer address
     * @param salt The deployment salt
     * @return tokenId The computed token ID
     */
    function interchainTokenId(
        address sender,
        bytes32 salt
    ) external view returns (bytes32 tokenId);
}

/**
 * @title IInterchainTokenService
 * @notice Interface for Axelar's InterchainTokenService
 */
interface IInterchainTokenService {
    /**
     * @notice Returns the address of an interchain token given its token ID
     * @param tokenId The interchain token ID
     * @return tokenAddress The token contract address on this chain
     */
    function interchainTokenAddress(
        bytes32 tokenId
    ) external view returns (address tokenAddress);

    /**
     * @notice Transfers tokens cross-chain
     * @param tokenId Token ID
     * @param destinationChain Axelar destination chain name
     * @param destinationAddress Recipient address (bytes for cross-VM)
     * @param amount Amount to transfer
     * @param metadata Additional metadata
     * @param gasValue Gas payment for cross-chain execution
     */
    function interchainTransfer(
        bytes32 tokenId,
        string calldata destinationChain,
        bytes calldata destinationAddress,
        uint256 amount,
        bytes calldata metadata,
        uint256 gasValue
    ) external payable;
}

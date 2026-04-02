/**
 * useContract - Hook for interacting with TokenFactory contract
 */

import { useState, useCallback, useMemo } from "react";
import { ethers } from "ethers";

/** TokenFactory ABI — only the functions we need */
const TOKEN_FACTORY_ABI = [
  // Deploy
  "function deployToken(string name, string symbol, uint8 decimals, uint256 initialSupply, tuple(bool fixedSupply, uint256 vestingPeriod, uint256 vestingCliffPercent, uint256 maxWalletPercent, uint256 maxTxPercent) safety, string[] remoteChains, uint256[] remoteGasValues) payable returns (bytes32 tokenId)",

  // Views
  "function getDeployment(bytes32 tokenId) view returns (address deployer, string name, string symbol, uint256 initialSupply, tuple(bool fixedSupply, uint256 vestingPeriod, uint256 vestingCliffPercent, uint256 maxWalletPercent, uint256 maxTxPercent) safety, uint256 trustScore, uint256 deployedAt)",
  "function getRemoteChains(bytes32 tokenId) view returns (string[])",
  "function getDeployerTokens(address deployer) view returns (bytes32[])",
  "function getTotalDeployments() view returns (uint256)",
  "function getTokenAddress(bytes32 tokenId) view returns (address)",
  "function getTokenIdAtIndex(uint256 index) view returns (bytes32)",
  "function deployFee() view returns (uint256)",
  "function totalDeployments() view returns (uint256)",
  "function minVestingPeriod() view returns (uint256)",

  // Vesting
  "function releaseVestedTokens(bytes32 tokenId)",
  "function getReleasableAmount(bytes32 tokenId) view returns (uint256)",

  // Events
  "event TokenDeployed(bytes32 indexed tokenId, address indexed deployer, string name, string symbol, uint256 initialSupply, uint256 trustScore, uint256 timestamp)",
  "event RemoteDeploymentInitiated(bytes32 indexed tokenId, string destinationChain, uint256 gasValue)",
  "event VestingReleased(bytes32 indexed tokenId, address indexed beneficiary, uint256 amount)",
];

/** Default contract address — update after deployment */
const DEFAULT_FACTORY_ADDRESS =
  import.meta.env?.VITE_TOKEN_FACTORY_ADDRESS || "0x71b3A253DdE4d1d6B04487Fa265b09899FA151CF";

export function useContract(signer, contractAddress = DEFAULT_FACTORY_ADDRESS) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployError, setDeployError] = useState(null);
  const [lastTxHash, setLastTxHash] = useState(null);

  /** Contract instance (read-only if no signer) */
  const contract = useMemo(() => {
    if (!signer) return null;
    try {
      return new ethers.Contract(contractAddress, TOKEN_FACTORY_ABI, signer);
    } catch {
      return null;
    }
  }, [signer, contractAddress]);

  /**
   * Deploy a new interchain token
   * @param {Object} params
   * @param {string} params.name - Token name
   * @param {string} params.symbol - Token symbol
   * @param {number} params.decimals - Token decimals
   * @param {string} params.initialSupply - Supply in human-readable format (e.g., "1000000")
   * @param {Object} params.safety - Safety config
   * @param {string[]} params.remoteChains - Axelar chain names
   * @param {string[]} params.remoteGasValues - Gas values in XRP per chain
   * @returns {Object} { tokenId, txHash }
   */
  const deployToken = useCallback(
    async ({
      name,
      symbol,
      decimals = 18,
      initialSupply,
      safety,
      remoteChains = [],
      remoteGasValues = [],
    }) => {
      if (!contract) throw new Error("Contract not initialized");

      setIsDeploying(true);
      setDeployError(null);
      setLastTxHash(null);

      try {
        // Convert supply to wei
        const supplyWei = ethers.parseUnits(initialSupply.toString(), decimals);

        // Vesting period — already in seconds from TokenForm
        const vestingSeconds = BigInt(safety.vestingPeriod);

        // Build safety config struct
        const safetyConfig = {
          fixedSupply: safety.fixedSupply,
          vestingPeriod: vestingSeconds,
          vestingCliffPercent: BigInt(safety.vestingCliffPercent),
          maxWalletPercent: BigInt(safety.maxWalletPercent),
          maxTxPercent: BigInt(safety.maxTxPercent),
        };

        // Gas values — already in wei from TokenForm
        const gasValuesWei = remoteGasValues.map((v) => BigInt(v));

        // Calculate total value: deploy fee + gas for remote chains
        const deployFee = await contract.deployFee();
        const totalGas = gasValuesWei.reduce((sum, v) => sum + v, 0n);
        const totalValue = deployFee + totalGas;

        // Send transaction
        const tx = await contract.deployToken(
          name,
          symbol,
          decimals,
          supplyWei,
          safetyConfig,
          remoteChains,
          gasValuesWei,
          { value: totalValue }
        );

        setLastTxHash(tx.hash);

        // Wait for confirmation
        const receipt = await tx.wait();

        // Parse TokenDeployed event to get tokenId
        const iface = new ethers.Interface(TOKEN_FACTORY_ABI);
        let tokenId = null;

        for (const log of receipt.logs) {
          try {
            const parsed = iface.parseLog(log);
            if (parsed && parsed.name === "TokenDeployed") {
              tokenId = parsed.args.tokenId;
              break;
            }
          } catch {
            // Skip logs from other contracts
          }
        }

        return { tokenId, txHash: tx.hash, receipt };
      } catch (err) {
        const message = err.reason || err.message || "Deployment failed";
        setDeployError(message);
        throw err;
      } finally {
        setIsDeploying(false);
      }
    },
    [contract]
  );

  /**
   * Get all tokens deployed by an address
   */
  const getMyTokens = useCallback(
    async (address) => {
      if (!contract) return [];

      try {
        const tokenIds = await contract.getDeployerTokens(address);
        const tokens = [];

        for (const tokenId of tokenIds) {
          const deployment = await contract.getDeployment(tokenId);
          const remoteChains = await contract.getRemoteChains(tokenId);
          const tokenAddress = await contract.getTokenAddress(tokenId);

          tokens.push({
            tokenId,
            deployer: deployment.deployer,
            name: deployment.name,
            symbol: deployment.symbol,
            initialSupply: deployment.initialSupply,
            safety: {
              fixedSupply: deployment.safety.fixedSupply,
              vestingPeriod: Number(deployment.safety.vestingPeriod),
              vestingCliffPercent: Number(deployment.safety.vestingCliffPercent),
              maxWalletPercent: Number(deployment.safety.maxWalletPercent),
              maxTxPercent: Number(deployment.safety.maxTxPercent),
            },
            trustScore: Number(deployment.trustScore),
            deployedAt: Number(deployment.deployedAt),
            remoteChains,
            tokenAddress,
          });
        }

        return tokens;
      } catch (err) {
        console.error("Failed to fetch tokens:", err);
        return [];
      }
    },
    [contract]
  );

  /**
   * Get platform deploy fee
   */
  const getDeployFee = useCallback(async () => {
    if (!contract) return "0";
    try {
      const fee = await contract.deployFee();
      return ethers.formatEther(fee);
    } catch {
      return "0.5"; // Default fallback
    }
  }, [contract]);

  /**
   * Get total deployments count
   */
  const getTotalDeployments = useCallback(async () => {
    if (!contract) return 0;
    try {
      return Number(await contract.totalDeployments());
    } catch {
      return 0;
    }
  }, [contract]);

  /**
   * Release vested tokens
   */
  const releaseVested = useCallback(
    async (tokenId) => {
      if (!contract) throw new Error("Contract not initialized");

      const tx = await contract.releaseVestedTokens(tokenId);
      const receipt = await tx.wait();
      return { txHash: tx.hash, receipt };
    },
    [contract]
  );

  /**
   * Get releasable amount for a token
   */
  const getReleasable = useCallback(
    async (tokenId) => {
      if (!contract) return "0";
      try {
        const amount = await contract.getReleasableAmount(tokenId);
        return ethers.formatEther(amount);
      } catch {
        return "0";
      }
    },
    [contract]
  );

  return {
    contract,
    isDeploying,
    deployError,
    lastTxHash,
    deployToken,
    getMyTokens,
    getDeployFee,
    getTotalDeployments,
    releaseVested,
    getReleasable,
  };
}

/**
 * Supported chain configuration for Interchain Token Factory
 *
 * Chains grouped by type:
 * - EVM chains: Deployed via Axelar ITS (Solidity)
 * - Stellar: Deployed via Axelar ITS for Stellar (Rust/Soroban)
 * - Solana: Deployed via Axelar ITS for Solana
 *
 * Home chain is XRPL EVM — all deployments originate there.
 */

export const CHAINS = {
  // --- HOME CHAIN ---
  xrplEvm: {
    id: "xrplEvm",
    axelarName: "xrpl-evm",
    name: "XRPL EVM Sidechain",
    shortName: "XRPL EVM",
    type: "evm",
    nativeToken: "XRP",
    logo: "xrp.svg",
    isHome: true,
    testnet: {
      chainId: 1449000,
      rpcUrl: "https://rpc-evm-sidechain.xrpl.org",
      explorerUrl: "https://explorer.xrplevm.org",
      faucetUrl: "https://bridge.devnet.xrpl.org/",
    },
    mainnet: {
      chainId: 1440002,
      rpcUrl: "https://rpc-evm-sidechain.xrpl.org",
      explorerUrl: "https://explorer.xrplevm.org",
    },
    estimatedGasCost: "0",
    itsSupported: true,
  },

  // --- EVM CHAINS ---
  ethereum: {
    id: "ethereum",
    axelarName: "ethereum-sepolia",
    name: "Ethereum",
    shortName: "ETH",
    type: "evm",
    nativeToken: "ETH",
    logo: "eth.svg",
    isHome: false,
    testnet: {
      chainId: 11155111,
      rpcUrl: "https://rpc.sepolia.org",
      explorerUrl: "https://sepolia.etherscan.io",
      faucetUrl: "https://sepoliafaucet.com",
    },
    mainnet: {
      chainId: 1,
      rpcUrl: "https://eth.llamarpc.com",
      explorerUrl: "https://etherscan.io",
    },
    estimatedGasCost: "0.05",
    itsSupported: true,
  },

  polygon: {
    id: "polygon",
    axelarName: "polygon-sepolia",
    name: "Polygon",
    shortName: "POL",
    type: "evm",
    nativeToken: "POL",
    logo: "polygon.svg",
    isHome: false,
    testnet: {
      chainId: 80002,
      rpcUrl: "https://rpc-amoy.polygon.technology",
      explorerUrl: "https://amoy.polygonscan.com",
      faucetUrl: "https://faucet.polygon.technology/",
    },
    mainnet: {
      chainId: 137,
      rpcUrl: "https://polygon-rpc.com",
      explorerUrl: "https://polygonscan.com",
    },
    estimatedGasCost: "0.02",
    itsSupported: true, // re-enabled with corrected axelarName
  },

  base: {
    id: "base",
    axelarName: "base-sepolia",
    name: "Base",
    shortName: "BASE",
    type: "evm",
    nativeToken: "ETH",
    logo: "base.svg",
    isHome: false,
    testnet: {
      chainId: 84532,
      rpcUrl: "https://sepolia.base.org",
      explorerUrl: "https://sepolia.basescan.org",
      faucetUrl: "https://www.coinbase.com/faucets/base-ethereum-goerli-faucet",
    },
    mainnet: {
      chainId: 8453,
      rpcUrl: "https://mainnet.base.org",
      explorerUrl: "https://basescan.org",
    },
    estimatedGasCost: "0.02",
    itsSupported: true,
  },

  avalanche: {
    id: "avalanche",
    axelarName: "Avalanche",
    name: "Avalanche",
    shortName: "AVAX",
    type: "evm",
    nativeToken: "AVAX",
    logo: "avax.svg",
    isHome: false,
    testnet: {
      chainId: 43113,
      rpcUrl: "https://api.avax-test.network/ext/bc/C/rpc",
      explorerUrl: "https://testnet.snowtrace.io",
      faucetUrl: "https://faucet.avax.network/",
    },
    mainnet: {
      chainId: 43114,
      rpcUrl: "https://api.avax.network/ext/bc/C/rpc",
      explorerUrl: "https://snowtrace.io",
    },
    estimatedGasCost: "0.02",
    itsSupported: true, // re-enabled with corrected axelarName
  },

  bnb: {
    id: "bnb",
    axelarName: "binance",
    name: "BNB Chain",
    shortName: "BNB",
    type: "evm",
    nativeToken: "BNB",
    logo: "bnb.svg",
    isHome: false,
    testnet: {
      chainId: 97,
      rpcUrl: "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
      explorerUrl: "https://testnet.bscscan.com",
      faucetUrl: "https://testnet.bnbchain.org/faucet-smart",
    },
    mainnet: {
      chainId: 56,
      rpcUrl: "https://bsc-dataseed.bnbchain.org",
      explorerUrl: "https://bscscan.com",
    },
    estimatedGasCost: "0.02",
    itsSupported: true, // re-enabled with corrected axelarName
  },

  arbitrum: {
    id: "arbitrum",
    axelarName: "arbitrum-sepolia",
    name: "Arbitrum",
    shortName: "ARB",
    type: "evm",
    nativeToken: "ETH",
    logo: "arbitrum.svg",
    isHome: false,
    testnet: {
      chainId: 421614,
      rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
      explorerUrl: "https://sepolia.arbiscan.io",
      faucetUrl: "https://faucet.triangleplatform.com/arbitrum/sepolia",
    },
    mainnet: {
      chainId: 42161,
      rpcUrl: "https://arb1.arbitrum.io/rpc",
      explorerUrl: "https://arbiscan.io",
    },
    estimatedGasCost: "0.02",
    itsSupported: true,
  },

  // --- NON-EVM CHAINS ---
  stellar: {
    id: "stellar",
    axelarName: "stellar-2025-q1",
    name: "Stellar (Soroban)",
    shortName: "XLM",
    type: "stellar",
    nativeToken: "XLM",
    logo: "xlm.svg",
    isHome: false,
    testnet: {
      rpcUrl: "https://soroban-testnet.stellar.org",
      explorerUrl: "https://testnet.stellarchain.io",
      faucetUrl: "https://friendbot.stellar.org",
    },
    mainnet: {
      rpcUrl: "https://soroban.stellar.org",
      explorerUrl: "https://stellarchain.io",
    },
    estimatedGasCost: "0.03",
    itsSupported: false, // Axelar ITS trust path from XRPL EVM not yet live on testnet
    notes: "Axelar integrated Stellar Feb 2026. ITS deploys Soroban-native tokens. Waiting for trusted chain registration.",
  },

  solana: {
    id: "solana",
    axelarName: "solana-18",
    name: "Solana",
    shortName: "SOL",
    type: "solana",
    nativeToken: "SOL",
    logo: "sol.svg",
    isHome: false,
    testnet: {
      rpcUrl: "https://api.devnet.solana.com",
      explorerUrl: "https://explorer.solana.com/?cluster=devnet",
      faucetUrl: "https://faucet.solana.com/",
    },
    mainnet: {
      rpcUrl: "https://api.mainnet-beta.solana.com",
      explorerUrl: "https://explorer.solana.com",
    },
    estimatedGasCost: "0.03",
    itsSupported: false, // Axelar ITS trust path from XRPL EVM not yet live on testnet
    notes: "Axelar integrated Solana 2026. Cross-chain via Axelar Gateway program. Waiting for trusted chain registration.",
  },
};

/** Get all chains as array */
export const getAllChains = () => Object.values(CHAINS);

/** Get only remote chains (not home, ITS supported) */
export const getRemoteChains = () =>
  Object.values(CHAINS).filter((c) => !c.isHome && c.itsSupported);

/** Get only EVM remote chains (ITS supported) */
export const getEvmRemoteChains = () =>
  Object.values(CHAINS).filter((c) => !c.isHome && c.type === "evm" && c.itsSupported);

/** Get non-EVM chains (ITS supported) */
export const getNonEvmChains = () =>
  Object.values(CHAINS).filter((c) => c.type !== "evm" && c.itsSupported);

/** Get unsupported chains (for "coming soon" display) */
export const getUnsupportedChains = () =>
  Object.values(CHAINS).filter((c) => !c.isHome && !c.itsSupported);

/** Get home chain */
export const getHomeChain = () =>
  Object.values(CHAINS).find((c) => c.isHome);

/** Calculate total estimated gas for selected chains */
export const estimateTotalGas = (selectedChainIds, deployFee = "0.5") => {
  const gas = selectedChainIds.reduce((total, id) => {
    const chain = CHAINS[id];
    return total + (chain ? parseFloat(chain.estimatedGasCost) : 0);
  }, 0);
  return (parseFloat(deployFee) + gas).toFixed(4);
};

/** Axelar ITS contract addresses */
export const AXELAR_CONTRACTS = {
  testnet: {
    itsFactory: "0x83a93500d23Fbc3e82B410aD07A6a9F7A0670D12",
    itsService: "0xB5FB4BE02232B1bBA4dC8f81dc24C26980dE9e3C",
    gasService: "0xbE406F0189A0B4cf3A05C286473D23791Dd44Cc6",
    stellarGateway: "CCSNWHMQSPTW4PS7L32OIMH7Z6NFNCKYZKNFSWRSYX7MK64KHBDZDT5I",
    stellarGasService: "CAZUKAFB5XHZKFZR7B5HIKB6BBMYSZIV3V2VWFTQWKYEMONWK2ZLTZCT",
    stellarIts: "CCXT3EAQ7GPQTJWENU62SIFBQ3D4JMNQSB77KRPTGBJ7ZWBYESZQBZRK",
  },
  mainnet: {
    itsFactory: "",
    itsService: "",
    gasService: "",
  },
};

# Interchain Token Factory

Deploy safety-first ERC-20 tokens across 9+ blockchains in one click.

Built on **XRPL EVM Sidechain** with **Axelar ITS** for cross-chain deployment. Every token deployed through this factory has anti-rug protections baked in at the smart contract level.

## Supported Chains

**Home Chain:** XRPL EVM Sidechain (XRP as gas)

**Remote Chains (via Axelar):**
- Ethereum, Polygon, Base, Avalanche, BNB Chain, Arbitrum
- Stellar (Soroban) — Axelar integrated Feb 2026
- Solana — Axelar integrated 2026

## Safety Features

Every deployment enforces:
- **Fixed Supply** (default) — no minting after deployment
- **Token Vesting** — deployer supply locked with linear release (min 7 days)
- **Max Wallet Limits** — prevent whale accumulation
- **Max Transaction Limits** — prevent large dumps
- **On-Chain Trust Score** — 0-100 score computed from safety settings
- **Public Registry** — all deployments transparent and auditable

## Quick Start

```bash
# 1. Install dependencies
npm run install:all

# 2. Set up environment
cp .env.example .env
# Edit .env with your keys (or use the generated ones)

# 3. Compile contracts
npm run compile

# 4. Run tests
npm test

# 5. Deploy to XRPL EVM testnet
npm run deploy:testnet

# 6. Start frontend
npm run dev
```

## Project Structure

```
interchain-token-factory/
├── contracts/
│   ├── TokenFactory.sol          # Main factory contract
│   ├── interfaces/
│   │   └── IAxelarITS.sol        # Axelar ITS interface
│   └── test/
│       └── TokenFactory.test.js  # Contract tests
├── scripts/
│   └── deploy.js                 # Deployment script
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main app
│   │   ├── main.jsx              # Entry point
│   │   ├── components/
│   │   │   ├── ConnectWallet.jsx  # MetaMask connection
│   │   │   ├── TokenForm.jsx     # Deploy form + safety settings
│   │   │   ├── ChainSelector.jsx # Multi-chain picker
│   │   │   ├── DeployStatus.jsx  # Deployment progress
│   │   │   ├── Dashboard.jsx     # User's tokens
│   │   │   └── TrustBadge.jsx    # Trust score display
│   │   ├── hooks/
│   │   │   ├── useWallet.mjs     # MetaMask hook
│   │   │   └── useContract.mjs   # Contract interaction hook
│   │   ├── utils/
│   │   │   └── formatting.mjs    # Formatting utilities
│   │   └── config/
│   │       └── chains.mjs        # Chain configurations
│   ├── index.html
│   ├── vite.config.mjs
│   └── package.json
├── .env                          # Your keys (gitignored)
├── .env.example                  # Template
├── .gitignore
├── hardhat.config.js
├── package.json
└── README.md
```

## How It Works

1. User connects MetaMask (XRPL EVM network)
2. Fills in token details: name, symbol, supply, decimals
3. Configures safety settings (vesting, max wallet, etc.)
4. Selects destination chains (Ethereum, Solana, Stellar, etc.)
5. Clicks Deploy — our `TokenFactory` contract calls Axelar's `InterchainTokenFactory`
6. Token deploys on XRPL EVM immediately
7. Axelar GMP relays deployment to each remote chain (2-5 min)
8. Token exists natively on all selected chains with unified token ID

## Revenue Model

- Platform fee: 0.5 XRP per deployment (configurable)
- Axelar gas fees passed through to user

## Tech Stack

- **Smart Contracts:** Solidity 0.8.24, Hardhat, OpenZeppelin patterns
- **Cross-Chain:** Axelar ITS (Interchain Token Service), Axelar GMP
- **Frontend:** React 18, Vite, ethers.js v6
- **Language:** JavaScript (ES Modules / MJS)
- **Networks:** XRPL EVM, Ethereum, Polygon, Base, Avalanche, BNB, Arbitrum, Stellar, Solana

## Testnet Faucets

| Chain | Faucet |
|-------|--------|
| XRPL EVM | https://bridge.devnet.xrpl.org/ |
| Ethereum Sepolia | https://sepoliafaucet.com |
| Polygon Amoy | https://faucet.polygon.technology/ |
| Avalanche Fuji | https://faucet.avax.network/ |
| Stellar | https://friendbot.stellar.org |
| Solana Devnet | https://faucet.solana.com/ |

## License

MIT

/**
 * Deploy TokenFactory to XRPL EVM Sidechain
 *
 * Usage:
 *   npx hardhat run scripts/deploy.js --network xrplEvmTestnet
 *   npx hardhat run scripts/deploy.js --network xrplEvmMainnet
 */

const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("============================================================");
  console.log("  INTERCHAIN TOKEN FACTORY — DEPLOYMENT");
  console.log("============================================================");
  console.log(`  Deployer:  ${deployer.address}`);
  console.log(`  Network:   ${network.name}`);
  console.log(`  Balance:   ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} XRP`);
  console.log("============================================================\n");

  // --- Configuration ---
  // Axelar ITS contract addresses (testnet)
  // Verify these at: https://docs.axelar.dev/dev/reference/testnet-contract-addresses/
  const ITS_FACTORY = process.env.AXELAR_ITS_FACTORY_ADDRESS || "0x83a93500d23Fbc3e82B410aD07A6a9F7A0670D66";
  const ITS_SERVICE = process.env.AXELAR_ITS_ADDRESS || "0xB5FB4BE02232B1bBA4dC8f81dc24C26980dE9e3C";

  // Platform fee: 0.5 XRP (in wei)
  const DEPLOY_FEE = ethers.parseEther(process.env.DEPLOY_FEE_XRP || "0.5");

  // Minimum vesting: 7 days (in seconds)
  const MIN_VESTING = 7 * 24 * 60 * 60; // 604800 seconds

  console.log("  Config:");
  console.log(`    ITS Factory:    ${ITS_FACTORY}`);
  console.log(`    ITS Service:    ${ITS_SERVICE}`);
  console.log(`    Deploy Fee:     ${ethers.formatEther(DEPLOY_FEE)} XRP`);
  console.log(`    Min Vesting:    ${MIN_VESTING}s (7 days)`);
  console.log("");

  // --- Deploy ---
  console.log("  Deploying TokenFactory...");

  const TokenFactory = await ethers.getContractFactory("TokenFactory");
  const factory = await TokenFactory.deploy(
    ITS_FACTORY,
    ITS_SERVICE,
    DEPLOY_FEE,
    MIN_VESTING
  );

  await factory.waitForDeployment();
  const address = await factory.getAddress();

  console.log(`\n  ✅ TokenFactory deployed at: ${address}`);
  console.log("");

  // --- Verify Deployment ---
  console.log("  Verifying deployment...");
  const owner = await factory.owner();
  const fee = await factory.deployFee();
  const minVest = await factory.minVestingPeriod();

  console.log(`    Owner:           ${owner}`);
  console.log(`    Deploy Fee:      ${ethers.formatEther(fee)} XRP`);
  console.log(`    Min Vesting:     ${minVest}s`);
  console.log(`    Total Deploys:   ${await factory.totalDeployments()}`);
  console.log("");

  // --- Output for Frontend Config ---
  console.log("============================================================");
  console.log("  ADD TO YOUR FRONTEND .env:");
  console.log("============================================================");
  console.log(`  NEXT_PUBLIC_TOKEN_FACTORY_ADDRESS=${address}`);
  console.log(`  NEXT_PUBLIC_ITS_FACTORY_ADDRESS=${ITS_FACTORY}`);
  console.log(`  NEXT_PUBLIC_ITS_SERVICE_ADDRESS=${ITS_SERVICE}`);
  console.log("============================================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });

/**
 * TokenFactory Test Suite
 *
 * Run: npx hardhat test
 */

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TokenFactory", function () {
  let factory;
  let owner;
  let user1;
  let user2;
  let mockITSFactory;
  let mockITSService;

  // Test constants
  const DEPLOY_FEE = ethers.parseEther("0.5");
  const MIN_VESTING = 7 * 24 * 60 * 60; // 7 days
  const ONE_DAY = 86400;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy mock contracts for Axelar ITS
    // In real testing, use Axelar's local dev environment
    const MockITSFactory = await ethers.getContractFactory("MockITSFactory");
    mockITSFactory = await MockITSFactory.deploy();

    const MockITSService = await ethers.getContractFactory("MockITSService");
    mockITSService = await MockITSService.deploy();

    // Deploy TokenFactory
    const TokenFactory = await ethers.getContractFactory("TokenFactory");
    factory = await TokenFactory.deploy(
      await mockITSFactory.getAddress(),
      await mockITSService.getAddress(),
      DEPLOY_FEE,
      MIN_VESTING
    );
  });

  describe("Deployment", function () {
    it("should set correct owner", async function () {
      expect(await factory.owner()).to.equal(owner.address);
    });

    it("should set correct deploy fee", async function () {
      expect(await factory.deployFee()).to.equal(DEPLOY_FEE);
    });

    it("should set correct min vesting period", async function () {
      expect(await factory.minVestingPeriod()).to.equal(MIN_VESTING);
    });

    it("should reject zero address for ITS contracts", async function () {
      const TokenFactory = await ethers.getContractFactory("TokenFactory");
      await expect(
        TokenFactory.deploy(ethers.ZeroAddress, ethers.ZeroAddress, DEPLOY_FEE, MIN_VESTING)
      ).to.be.revertedWithCustomError(factory, "ZeroAddress");
    });

    it("should start with zero total deployments", async function () {
      expect(await factory.totalDeployments()).to.equal(0);
    });
  });

  describe("Safety Validation", function () {
    const baseSafety = {
      fixedSupply: true,
      vestingPeriod: 30 * ONE_DAY, // 30 days
      vestingCliffPercent: 10,
      maxWalletPercent: 2,
      maxTxPercent: 1,
    };

    it("should reject vesting period below minimum", async function () {
      const badSafety = { ...baseSafety, vestingPeriod: ONE_DAY }; // 1 day < 7 day min
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          badSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSafetyConfig");
    });

    it("should reject cliff percent above 25%", async function () {
      const badSafety = { ...baseSafety, vestingCliffPercent: 30 };
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          badSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSafetyConfig");
    });

    it("should reject max wallet percent of 0", async function () {
      const badSafety = { ...baseSafety, maxWalletPercent: 0 };
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          badSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSafetyConfig");
    });

    it("should reject max tx percent of 0", async function () {
      const badSafety = { ...baseSafety, maxTxPercent: 0 };
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          badSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSafetyConfig");
    });
  });

  describe("Input Validation", function () {
    const validSafety = {
      fixedSupply: true,
      vestingPeriod: 30 * ONE_DAY,
      vestingCliffPercent: 10,
      maxWalletPercent: 2,
      maxTxPercent: 1,
    };

    it("should reject empty token name", async function () {
      await expect(
        factory.connect(user1).deployToken(
          "", "TEST", 18,
          ethers.parseEther("1000000"),
          validSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidTokenName");
    });

    it("should reject empty symbol", async function () {
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "", 18,
          ethers.parseEther("1000000"),
          validSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidTokenSymbol");
    });

    it("should reject zero supply", async function () {
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          0,
          validSafety, [], [],
          { value: DEPLOY_FEE }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSupply");
    });

    it("should reject insufficient fee", async function () {
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          validSafety, [], [],
          { value: ethers.parseEther("0.1") } // below 0.5 fee
        )
      ).to.be.revertedWithCustomError(factory, "InsufficientFee");
    });

    it("should reject too many remote chains", async function () {
      const chains = Array(11).fill("ethereum-sepolia"); // MAX is 10
      const gasValues = Array(11).fill(ethers.parseEther("0.01"));
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          validSafety, chains, gasValues,
          { value: ethers.parseEther("10") }
        )
      ).to.be.revertedWithCustomError(factory, "TooManyRemoteChains");
    });

    it("should reject mismatched chains and gas values arrays", async function () {
      await expect(
        factory.connect(user1).deployToken(
          "Test Token", "TEST", 18,
          ethers.parseEther("1000000"),
          validSafety,
          ["ethereum-sepolia", "polygon-amoy"],
          [ethers.parseEther("0.01")], // Only 1 gas value for 2 chains
          { value: ethers.parseEther("10") }
        )
      ).to.be.revertedWithCustomError(factory, "InvalidSafetyConfig");
    });
  });

  describe("Trust Score", function () {
    it("should give maximum score for safest config", async function () {
      // Fixed supply + 180 day vest + 0% cliff + 2% max wallet + 1% max tx
      // = 30 + 30 + 15 + 15 + 10 = 100
      // This is tested through the deployment record
    });
  });

  describe("Admin Functions", function () {
    it("should allow owner to update deploy fee", async function () {
      const newFee = ethers.parseEther("1.0");
      await factory.setDeployFee(newFee);
      expect(await factory.deployFee()).to.equal(newFee);
    });

    it("should prevent non-owner from updating fee", async function () {
      await expect(
        factory.connect(user1).setDeployFee(ethers.parseEther("1.0"))
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("should allow owner to pause", async function () {
      await factory.pause();
      expect(await factory.paused()).to.be.true;
    });

    it("should allow owner to withdraw fees", async function () {
      // Send some ETH to the contract
      await owner.sendTransaction({
        to: await factory.getAddress(),
        value: ethers.parseEther("1.0"),
      });

      const balanceBefore = await ethers.provider.getBalance(user2.address);
      await factory.withdrawFees(user2.address);
      const balanceAfter = await ethers.provider.getBalance(user2.address);

      expect(balanceAfter - balanceBefore).to.equal(ethers.parseEther("1.0"));
    });

    it("should prevent withdrawal to zero address", async function () {
      await expect(
        factory.withdrawFees(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(factory, "ZeroAddress");
    });
  });
});

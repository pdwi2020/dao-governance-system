const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🚀 Starting DAO Governance System Deployment...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Deployment configuration
  const config = {
    initialTokenSupply: ethers.parseEther("10000000"), // 10 million tokens
    timelockDelay: 2 * 24 * 60 * 60, // 2 days in seconds
    treasurySigners: [
      deployer.address,
      // Add more signer addresses here for production
    ],
    treasuryThreshold: 1, // Number of approvals required (adjust for production)
  };

  // Add more signers if available (for production, use real addresses)
  const signers = await ethers.getSigners();
  if (signers.length >= 5) {
    config.treasurySigners = [
      signers[0].address,
      signers[1].address,
      signers[2].address,
      signers[3].address,
      signers[4].address,
    ];
    config.treasuryThreshold = 3; // 3 of 5
  }

  const deployedAddresses = {};

  try {
    // 1. Deploy Governance Token
    console.log("1️⃣  Deploying Governance Token...");
    const GovernanceToken = await ethers.getContractFactory("GovernanceToken");
    const token = await GovernanceToken.deploy(config.initialTokenSupply);
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    deployedAddresses.GovernanceToken = tokenAddress;
    console.log("   ✅ Governance Token deployed to:", tokenAddress);
    console.log("   📊 Initial Supply:", ethers.formatEther(config.initialTokenSupply), "DGOV\n");

    // 2. Deploy Timelock
    console.log("2️⃣  Deploying Timelock Controller...");
    const proposers = []; // Will be set to Governor after deployment
    const executors = [ethers.ZeroAddress]; // Anyone can execute
    const admin = deployer.address; // Initial admin (should transfer to Governor)

    const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
    const timelock = await DAOTimelock.deploy(
      config.timelockDelay,
      proposers,
      executors,
      admin
    );
    await timelock.waitForDeployment();
    const timelockAddress = await timelock.getAddress();
    deployedAddresses.DAOTimelock = timelockAddress;
    console.log("   ✅ Timelock deployed to:", timelockAddress);
    console.log("   ⏰ Delay:", config.timelockDelay / 86400, "days\n");

    // 3. Deploy Governor
    console.log("3️⃣  Deploying DAO Governor...");
    const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
    const governor = await DAOGovernor.deploy(tokenAddress, timelockAddress);
    await governor.waitForDeployment();
    const governorAddress = await governor.getAddress();
    deployedAddresses.DAOGovernor = governorAddress;
    console.log("   ✅ Governor deployed to:", governorAddress);

    // Get governor parameters
    const votingDelay = await governor.votingDelay();
    const votingPeriod = await governor.votingPeriod();
    const proposalThreshold = await governor.proposalThreshold();
    const quorum = await governor.quorum(await ethers.provider.getBlockNumber());

    console.log("   📋 Governance Parameters:");
    console.log("      - Voting Delay:", Number(votingDelay) / 86400, "days");
    console.log("      - Voting Period:", Number(votingPeriod) / 86400, "days");
    console.log("      - Proposal Threshold:", ethers.formatEther(proposalThreshold), "DGOV");
    console.log("      - Quorum:", ethers.formatEther(quorum), "DGOV (4%)\n");

    // 4. Configure Timelock Roles
    console.log("4️⃣  Configuring Timelock Roles...");
    const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
    const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();
    const CANCELLER_ROLE = await timelock.CANCELLER_ROLE();
    const ADMIN_ROLE = await timelock.DEFAULT_ADMIN_ROLE();

    // Grant proposer role to Governor
    await timelock.grantRole(PROPOSER_ROLE, governorAddress);
    console.log("   ✅ Granted PROPOSER_ROLE to Governor");

    // Grant executor role to everyone (ZeroAddress)
    await timelock.grantRole(EXECUTOR_ROLE, ethers.ZeroAddress);
    console.log("   ✅ Granted EXECUTOR_ROLE to everyone");

    // Optionally: Transfer admin to Governor (for full decentralization)
    // await timelock.grantRole(ADMIN_ROLE, governorAddress);
    // await timelock.renounceRole(ADMIN_ROLE, deployer.address);
    console.log("   ⚠️  Admin role retained by deployer for now\n");

    // 5. Deploy Treasury
    console.log("5️⃣  Deploying Multi-sig Treasury...");
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = await Treasury.deploy(
      config.treasurySigners,
      config.treasuryThreshold
    );
    await treasury.waitForDeployment();
    const treasuryAddress = await treasury.getAddress();
    deployedAddresses.Treasury = treasuryAddress;
    console.log("   ✅ Treasury deployed to:", treasuryAddress);
    console.log("   👥 Signers:", config.treasurySigners.length);
    console.log("   ✍️  Required Approvals:", config.treasuryThreshold, "\n");

    // 6. Deploy Quadratic Voting
    console.log("6️⃣  Deploying Quadratic Voting...");
    const QuadraticVoting = await ethers.getContractFactory("QuadraticVoting");
    const quadraticVoting = await QuadraticVoting.deploy(tokenAddress);
    await quadraticVoting.waitForDeployment();
    const quadraticVotingAddress = await quadraticVoting.getAddress();
    deployedAddresses.QuadraticVoting = quadraticVotingAddress;
    console.log("   ✅ Quadratic Voting deployed to:", quadraticVotingAddress, "\n");

    // Save deployment addresses
    console.log("💾 Saving deployment information...");
    const deploymentInfo = {
      network: network.name,
      deployer: deployer.address,
      timestamp: new Date().toISOString(),
      contracts: deployedAddresses,
      configuration: {
        initialTokenSupply: ethers.formatEther(config.initialTokenSupply),
        timelockDelay: `${config.timelockDelay / 86400} days`,
        votingDelay: `${Number(votingDelay) / 86400} days`,
        votingPeriod: `${Number(votingPeriod) / 86400} days`,
        proposalThreshold: ethers.formatEther(proposalThreshold),
        quorum: "4%",
        treasurySigners: config.treasurySigners.length,
        treasuryThreshold: config.treasuryThreshold,
      },
    };

    const filename = `deployment-${network.name}-${Date.now()}.json`;
    fs.writeFileSync(filename, JSON.stringify(deploymentInfo, null, 2));
    console.log("   ✅ Saved to:", filename, "\n");

    // Print summary
    console.log("=" .repeat(60));
    console.log("✅ DEPLOYMENT COMPLETE!");
    console.log("=" .repeat(60));
    console.log("\n📋 Deployed Contracts:\n");
    console.log("   Governance Token:", deployedAddresses.GovernanceToken);
    console.log("   Timelock:        ", deployedAddresses.DAOTimelock);
    console.log("   Governor:        ", deployedAddresses.DAOGovernor);
    console.log("   Treasury:        ", deployedAddresses.Treasury);
    console.log("   Quadratic Voting:", deployedAddresses.QuadraticVoting);

    console.log("\n🔍 Next Steps:\n");
    console.log("   1. Verify contracts on Etherscan:");
    console.log(`      npx hardhat verify --network ${network.name} ${tokenAddress} ${config.initialTokenSupply}`);
    console.log(`      npx hardhat verify --network ${network.name} ${timelockAddress} ${config.timelockDelay} "[]" "[\\"${ethers.ZeroAddress}\\"]" ${deployer.address}`);
    console.log(`      npx hardhat verify --network ${network.name} ${governorAddress} ${tokenAddress} ${timelockAddress}`);

    console.log("\n   2. Distribute governance tokens to initial holders");
    console.log("   3. Holders should delegate voting power to themselves");
    console.log("   4. Fund treasury if needed");
    console.log("   5. Update frontend config with deployed addresses");
    console.log("\n   6. Consider transferring Timelock admin to Governor for full decentralization");

    console.log("\n⚠️  IMPORTANT: Save the deployment info file securely!");
    console.log("=" .repeat(60) + "\n");

  } catch (error) {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

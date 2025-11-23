const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("DAO Governance System", function () {
  // Deployment fixture
  async function deployDAOFixture() {
    const [owner, addr1, addr2, addr3, addr4, addr5] = await ethers.getSigners();

    // 1. Deploy Governance Token
    const initialSupply = ethers.parseEther("10000000"); // 10 million tokens
    const GovernanceToken = await ethers.getContractFactory("GovernanceToken");
    const token = await GovernanceToken.deploy(initialSupply);
    await token.waitForDeployment();

    // 2. Deploy Timelock
    const minDelay = 2 * 24 * 60 * 60; // 2 days in seconds
    const proposers = []; // Will be set to Governor later
    const executors = [ethers.ZeroAddress]; // Anyone can execute
    const admin = owner.address;

    const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
    const timelock = await DAOTimelock.deploy(minDelay, proposers, executors, admin);
    await timelock.waitForDeployment();

    // 3. Deploy Governor
    const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
    const governor = await DAOGovernor.deploy(await token.getAddress(), await timelock.getAddress());
    await governor.waitForDeployment();

    // 4. Deploy Treasury
    const signers = [owner.address, addr1.address, addr2.address, addr3.address, addr4.address];
    const requiredApprovals = 3; // 3 of 5
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = await Treasury.deploy(signers, requiredApprovals);
    await treasury.waitForDeployment();

    // 5. Deploy Quadratic Voting
    const QuadraticVoting = await ethers.getContractFactory("QuadraticVoting");
    const quadraticVoting = await QuadraticVoting.deploy(await token.getAddress());
    await quadraticVoting.waitForDeployment();

    // Setup roles for Timelock
    const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
    const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();
    const TIMELOCK_ADMIN_ROLE = await timelock.DEFAULT_ADMIN_ROLE();

    await timelock.grantRole(PROPOSER_ROLE, await governor.getAddress());
    await timelock.grantRole(EXECUTOR_ROLE, ethers.ZeroAddress);

    // Distribute tokens for testing
    await token.transfer(addr1.address, ethers.parseEther("100000"));
    await token.transfer(addr2.address, ethers.parseEther("100000"));
    await token.transfer(addr3.address, ethers.parseEther("50000"));

    // Delegate voting power (required for governance)
    await token.connect(owner).delegate(owner.address);
    await token.connect(addr1).delegate(addr1.address);
    await token.connect(addr2).delegate(addr2.address);
    await token.connect(addr3).delegate(addr3.address);

    return { token, timelock, governor, treasury, quadraticVoting, owner, addr1, addr2, addr3, addr4, addr5 };
  }

  describe("Governance Token", function () {
    it("Should deploy with correct initial supply", async function () {
      const { token, owner } = await loadFixture(deployDAOFixture);
      const balance = await token.balanceOf(owner.address);
      expect(balance).to.be.gt(0);
    });

    it("Should allow token holder to delegate voting power", async function () {
      const { token, addr1 } = await loadFixture(deployDAOFixture);
      await token.connect(addr1).delegate(addr1.address);
      const votes = await token.getVotes(addr1.address);
      expect(votes).to.equal(await token.balanceOf(addr1.address));
    });

    it("Should track voting power with checkpoints", async function () {
      const { token, addr1 } = await loadFixture(deployDAOFixture);
      const balance = await token.balanceOf(addr1.address);
      const votes = await token.getVotes(addr1.address);
      expect(votes).to.equal(balance);
    });

    it("Should allow minting by owner", async function () {
      const { token, owner, addr5 } = await loadFixture(deployDAOFixture);
      const mintAmount = ethers.parseEther("1000");
      await token.connect(owner).mint(addr5.address, mintAmount);
      expect(await token.balanceOf(addr5.address)).to.equal(mintAmount);
    });

    it("Should prevent minting beyond max supply", async function () {
      const { token, owner, addr5 } = await loadFixture(deployDAOFixture);
      const maxSupply = await token.MAX_SUPPLY();
      const currentSupply = await token.totalMinted();
      const excessAmount = maxSupply - currentSupply + 1n;

      await expect(
        token.connect(owner).mint(addr5.address, excessAmount)
      ).to.be.revertedWith("Exceeds max supply");
    });
  });

  describe("Governor - Proposal Creation", function () {
    it("Should allow token holder to create proposal", async function () {
      const { governor, treasury, addr1 } = await loadFixture(deployDAOFixture);

      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [treasury.interface.encodeFunctionData("getBalance", [])];
      const description = "Test Proposal #1";

      await expect(
        governor.connect(addr1).propose(targets, values, calldatas, description)
      ).to.emit(governor, "ProposalCreated");
    });

    it("Should prevent proposal creation with insufficient tokens", async function () {
      const { governor, treasury, addr5 } = await loadFixture(deployDAOFixture);

      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [treasury.interface.encodeFunctionData("getBalance", [])];
      const description = "Test Proposal";

      await expect(
        governor.connect(addr5).propose(targets, values, calldatas, description)
      ).to.be.reverted; // Below proposal threshold
    });
  });

  describe("Governor - Voting", function () {
    it("Should allow voting on active proposal", async function () {
      const { governor, treasury, token, addr1 } = await loadFixture(deployDAOFixture);

      // Create proposal
      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [treasury.interface.encodeFunctionData("getBalance", [])];
      const description = "Test Proposal for Voting";

      const proposeTx = await governor.connect(addr1).propose(targets, values, calldatas, description);
      const receipt = await proposeTx.wait();
      const proposalId = receipt.logs[0].args.proposalId;

      // Wait for voting delay
      await time.increase(86401); // 1 day + 1 second

      // Vote: 0 = Against, 1 = For, 2 = Abstain
      await expect(
        governor.connect(addr1).castVote(proposalId, 1)
      ).to.emit(governor, "VoteCast");
    });

    it("Should count votes correctly", async function () {
      const { governor, treasury, addr1, addr2 } = await loadFixture(deployDAOFixture);

      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [treasury.interface.encodeFunctionData("getBalance", [])];
      const description = "Vote Counting Test";

      const proposeTx = await governor.connect(addr1).propose(targets, values, calldatas, description);
      const receipt = await proposeTx.wait();
      const proposalId = receipt.logs[0].args.proposalId;

      await time.increase(86401);

      // Cast votes
      await governor.connect(addr1).castVote(proposalId, 1); // For
      await governor.connect(addr2).castVote(proposalId, 0); // Against

      const proposalVotes = await governor.proposalVotes(proposalId);
      expect(proposalVotes.forVotes).to.be.gt(0);
      expect(proposalVotes.againstVotes).to.be.gt(0);
    });
  });

  describe("Treasury - Multi-sig", function () {
    it("Should create spending proposal", async function () {
      const { treasury, owner, addr5 } = await loadFixture(deployDAOFixture);

      await expect(
        treasury.createProposal(
          addr5.address,
          ethers.parseEther("1"),
          ethers.ZeroAddress, // ETH
          "Test spending"
        )
      ).to.emit(treasury, "ProposalCreated");
    });

    it("Should require multiple approvals for execution", async function () {
      const { treasury, owner, addr1, addr2, addr5 } = await loadFixture(deployDAOFixture);

      // Fund treasury
      await owner.sendTransaction({
        to: await treasury.getAddress(),
        value: ethers.parseEther("10")
      });

      // Create proposal
      const tx = await treasury.createProposal(
        addr5.address,
        ethers.parseEther("1"),
        ethers.ZeroAddress,
        "Multi-sig test"
      );
      const receipt = await tx.wait();
      const proposalId = 0; // First proposal

      // Approve by signers
      await treasury.connect(owner).approveProposal(proposalId);
      await treasury.connect(addr1).approveProposal(proposalId);

      // Should not execute yet (need 3 approvals)
      const proposal = await treasury.getProposal(proposalId);
      expect(proposal.executed).to.be.false;

      // Third approval triggers execution
      await expect(
        treasury.connect(addr2).approveProposal(proposalId)
      ).to.emit(treasury, "ProposalExecuted");
    });

    it("Should prevent duplicate approvals", async function () {
      const { treasury, owner, addr5 } = await loadFixture(deployDAOFixture);

      await treasury.createProposal(
        addr5.address,
        ethers.parseEther("1"),
        ethers.ZeroAddress,
        "Duplicate test"
      );

      await treasury.connect(owner).approveProposal(0);

      await expect(
        treasury.connect(owner).approveProposal(0)
      ).to.be.revertedWith("Already approved");
    });
  });

  describe("Quadratic Voting", function () {
    it("Should create quadratic voting proposal", async function () {
      const { quadraticVoting, addr1 } = await loadFixture(deployDAOFixture);

      await expect(
        quadraticVoting.connect(addr1).createProposal(
          "Community Grant",
          "Fund open source development",
          7 * 24 * 60 * 60 // 7 days
        )
      ).to.emit(quadraticVoting, "ProposalCreated");
    });

    it("Should calculate quadratic votes correctly", async function () {
      const { quadraticVoting, token, addr1 } = await loadFixture(deployDAOFixture);

      // Create proposal
      await quadraticVoting.createProposal(
        "Test QV",
        "Quadratic voting test",
        7 * 24 * 60 * 60
      );

      // Approve tokens for voting
      const voteAmount = ethers.parseEther("100"); // 100 tokens = 10 votes (sqrt)
      await token.connect(addr1).approve(await quadraticVoting.getAddress(), voteAmount);

      // Vote
      await expect(
        quadraticVoting.connect(addr1).vote(0, voteAmount)
      ).to.emit(quadraticVoting, "VoteCast");

      // Check votes (should be ~10 for 100 tokens)
      const votes = await quadraticVoting.getVotes(0, addr1.address);
      expect(votes).to.be.closeTo(10n, 1n); // Allow small rounding difference
    });

    it("Should allow token withdrawal after voting ends", async function () {
      const { quadraticVoting, token, addr1 } = await loadFixture(deployDAOFixture);

      await quadraticVoting.createProposal(
        "Withdrawal Test",
        "Test token withdrawal",
        2 * 24 * 60 * 60 // 2 days
      );

      const voteAmount = ethers.parseEther("50");
      await token.connect(addr1).approve(await quadraticVoting.getAddress(), voteAmount);
      await quadraticVoting.connect(addr1).vote(0, voteAmount);

      const balanceBefore = await token.balanceOf(addr1.address);

      // Fast forward past voting period
      await time.increase(3 * 24 * 60 * 60); // 3 days

      await expect(
        quadraticVoting.connect(addr1).withdrawTokens(0)
      ).to.emit(quadraticVoting, "TokensRefunded");

      const balanceAfter = await token.balanceOf(addr1.address);
      expect(balanceAfter - balanceBefore).to.equal(voteAmount);
    });
  });

  describe("Integration - Full Governance Flow", function () {
    it("Should execute proposal through full governance cycle", async function () {
      const { governor, timelock, treasury, token, owner, addr1, addr2 } = await loadFixture(deployDAOFixture);

      // Fund treasury
      await owner.sendTransaction({
        to: await treasury.getAddress(),
        value: ethers.parseEther("10")
      });

      // Create proposal to send funds from treasury
      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [
        treasury.interface.encodeFunctionData("createProposal", [
          addr1.address,
          ethers.parseEther("1"),
          ethers.ZeroAddress,
          "Governance-approved spending"
        ])
      ];
      const description = "Full Integration Test";

      const proposeTx = await governor.connect(addr1).propose(targets, values, calldatas, description);
      const receipt = await proposeTx.wait();
      const proposalId = receipt.logs[0].args.proposalId;

      // Wait for voting delay
      await time.increase(86401);

      // Vote (need quorum of 4%)
      await governor.connect(owner).castVote(proposalId, 1);
      await governor.connect(addr1).castVote(proposalId, 1);
      await governor.connect(addr2).castVote(proposalId, 1);

      // Wait for voting period to end
      await time.increase(7 * 24 * 60 * 60 + 1);

      // Proposal should have succeeded
      expect(await governor.state(proposalId)).to.equal(4); // Succeeded

      // Queue proposal in timelock
      const descriptionHash = ethers.id(description);
      await governor.queue(targets, values, calldatas, descriptionHash);

      // Wait for timelock delay
      await time.increase(2 * 24 * 60 * 60 + 1);

      // Execute proposal
      await expect(
        governor.execute(targets, values, calldatas, descriptionHash)
      ).to.not.be.reverted;
    });
  });

  describe("Gas Optimization", function () {
    it("Should report gas costs for key operations", async function () {
      const { governor, treasury, token, addr1 } = await loadFixture(deployDAOFixture);

      // Proposal creation gas
      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [treasury.interface.encodeFunctionData("getBalance", [])];
      const description = "Gas Test";

      const proposeTx = await governor.connect(addr1).propose(targets, values, calldatas, description);
      const proposeReceipt = await proposeTx.wait();
      console.log(`      Gas for proposal creation: ${proposeReceipt.gasUsed}`);

      const proposalId = proposeReceipt.logs[0].args.proposalId;
      await time.increase(86401);

      // Voting gas
      const voteTx = await governor.connect(addr1).castVote(proposalId, 1);
      const voteReceipt = await voteTx.wait();
      console.log(`      Gas for vote casting: ${voteReceipt.gasUsed}`);
    });
  });
});

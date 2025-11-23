// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./GovernanceToken.sol";

/**
 * @title QuadraticVoting
 * @notice Quadratic voting mechanism for more egalitarian governance
 * @dev Implements quadratic cost for votes to prevent whale dominance
 *
 * Quadratic Voting Concept:
 * - Standard voting: 1 token = 1 vote (whales have massive power)
 * - Quadratic voting: Votes = sqrt(tokens spent)
 * - Example: 100 tokens = 10 votes, 10,000 tokens = 100 votes
 * - This gives smaller holders proportionally more influence
 *
 * Features:
 * - Create quadratic voting proposals
 * - Vote with tokens (tokens are locked during vote)
 * - Calculate votes using square root
 * - Time-limited voting periods
 * - Refund tokens after proposal ends
 *
 * Use Cases:
 * - Community grants allocation
 * - Feature prioritization
 * - Public goods funding
 */
contract QuadraticVoting is ReentrancyGuard {
    // Structs
    struct Proposal {
        string title;
        string description;
        address proposer;
        uint256 startTime;
        uint256 endTime;
        bool executed;
        bool cancelled;
        mapping(address => uint256) tokensVoted; // Tokens spent by each voter
        uint256 totalVotes; // Total quadratic votes
        uint256 totalTokensLocked; // Total tokens locked
    }

    // State variables
    GovernanceToken public governanceToken;
    uint256 public nextProposalId;
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    // Constants
    uint256 public constant MIN_VOTING_PERIOD = 1 days;
    uint256 public constant MAX_VOTING_PERIOD = 30 days;

    // Events
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        string title,
        uint256 startTime,
        uint256 endTime
    );
    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        uint256 tokenAmount,
        uint256 votes
    );
    event TokensRefunded(uint256 indexed proposalId, address indexed voter, uint256 amount);
    event ProposalExecuted(uint256 indexed proposalId);
    event ProposalCancelled(uint256 indexed proposalId);

    /**
     * @notice Constructor
     * @param _governanceToken Governance token address
     */
    constructor(address _governanceToken) {
        require(_governanceToken != address(0), "Invalid token address");
        governanceToken = GovernanceToken(_governanceToken);
    }

    /**
     * @notice Create a new quadratic voting proposal
     * @param title Proposal title
     * @param description Proposal description
     * @param votingPeriod Duration of voting in seconds
     * @return proposalId Created proposal ID
     */
    function createProposal(
        string memory title,
        string memory description,
        uint256 votingPeriod
    ) external returns (uint256) {
        require(bytes(title).length > 0, "Title cannot be empty");
        require(votingPeriod >= MIN_VOTING_PERIOD, "Voting period too short");
        require(votingPeriod <= MAX_VOTING_PERIOD, "Voting period too long");

        uint256 proposalId = nextProposalId++;
        Proposal storage proposal = proposals[proposalId];

        proposal.title = title;
        proposal.description = description;
        proposal.proposer = msg.sender;
        proposal.startTime = block.timestamp;
        proposal.endTime = block.timestamp + votingPeriod;

        emit ProposalCreated(
            proposalId,
            msg.sender,
            title,
            proposal.startTime,
            proposal.endTime
        );

        return proposalId;
    }

    /**
     * @notice Cast vote on a proposal using quadratic voting
     * @param proposalId Proposal ID to vote on
     * @param tokenAmount Amount of tokens to spend on this vote
     */
    function vote(uint256 proposalId, uint256 tokenAmount) external nonReentrant {
        require(proposalId < nextProposalId, "Proposal does not exist");
        Proposal storage proposal = proposals[proposalId];

        require(block.timestamp >= proposal.startTime, "Voting not started");
        require(block.timestamp <= proposal.endTime, "Voting ended");
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.cancelled, "Proposal cancelled");
        require(tokenAmount > 0, "Must vote with tokens");
        require(!hasVoted[proposalId][msg.sender], "Already voted");

        // Transfer tokens from voter to contract (locked during vote)
        governanceToken.transferFrom(msg.sender, address(this), tokenAmount);

        // Calculate quadratic votes: votes = sqrt(tokens)
        uint256 votes = sqrt(tokenAmount);

        proposal.tokensVoted[msg.sender] = tokenAmount;
        proposal.totalVotes += votes;
        proposal.totalTokensLocked += tokenAmount;
        hasVoted[proposalId][msg.sender] = true;

        emit VoteCast(proposalId, msg.sender, tokenAmount, votes);
    }

    /**
     * @notice Withdraw tokens after voting period ends
     * @param proposalId Proposal ID to withdraw from
     */
    function withdrawTokens(uint256 proposalId) external nonReentrant {
        require(proposalId < nextProposalId, "Proposal does not exist");
        Proposal storage proposal = proposals[proposalId];

        require(block.timestamp > proposal.endTime, "Voting still active");
        require(hasVoted[proposalId][msg.sender], "Did not vote");

        uint256 amount = proposal.tokensVoted[msg.sender];
        require(amount > 0, "No tokens to withdraw");

        proposal.tokensVoted[msg.sender] = 0;
        governanceToken.transfer(msg.sender, amount);

        emit TokensRefunded(proposalId, msg.sender, amount);
    }

    /**
     * @notice Get votes for a specific address
     * @param proposalId Proposal ID
     * @param voter Voter address
     * @return Number of quadratic votes
     */
    function getVotes(uint256 proposalId, address voter) external view returns (uint256) {
        uint256 tokenAmount = proposals[proposalId].tokensVoted[voter];
        return sqrt(tokenAmount);
    }

    /**
     * @notice Get proposal details
     * @param proposalId Proposal ID
     * @return title Proposal title
     * @return description Proposal description
     * @return proposer Proposer address
     * @return startTime Start timestamp
     * @return endTime End timestamp
     * @return totalVotes Total quadratic votes
     * @return totalTokensLocked Total tokens locked
     * @return executed Whether executed
     * @return cancelled Whether cancelled
     */
    function getProposal(uint256 proposalId)
        external
        view
        returns (
            string memory title,
            string memory description,
            address proposer,
            uint256 startTime,
            uint256 endTime,
            uint256 totalVotes,
            uint256 totalTokensLocked,
            bool executed,
            bool cancelled
        )
    {
        Proposal storage proposal = proposals[proposalId];
        return (
            proposal.title,
            proposal.description,
            proposal.proposer,
            proposal.startTime,
            proposal.endTime,
            proposal.totalVotes,
            proposal.totalTokensLocked,
            proposal.executed,
            proposal.cancelled
        );
    }

    /**
     * @notice Calculate square root using Babylonian method
     * @param x Number to calculate square root of
     * @return y Square root
     */
    function sqrt(uint256 x) internal pure returns (uint256 y) {
        if (x == 0) return 0;

        uint256 z = (x + 1) / 2;
        y = x;

        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
    }

    /**
     * @notice Check if proposal is active
     * @param proposalId Proposal ID
     * @return True if active
     */
    function isActive(uint256 proposalId) external view returns (bool) {
        Proposal storage proposal = proposals[proposalId];
        return (
            block.timestamp >= proposal.startTime &&
            block.timestamp <= proposal.endTime &&
            !proposal.executed &&
            !proposal.cancelled
        );
    }
}

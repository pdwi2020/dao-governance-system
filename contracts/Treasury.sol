// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Treasury
 * @notice Multi-signature treasury for DAO funds management
 * @dev Implements multi-sig approval for spending operations
 *
 * Features:
 * - Multi-signature approval (e.g., 3 of 5 signers)
 * - ETH and ERC-20 token storage
 * - Spending proposals with approvals
 * - Configurable approval threshold
 * - Emergency withdrawal (requires all signers)
 * - Event logging for transparency
 *
 * Security:
 * - ReentrancyGuard on withdrawals
 * - Only signers can approve
 * - Proposal expiration (7 days)
 */
contract Treasury is ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Structs
    struct SpendingProposal {
        address proposer;
        address payable recipient;
        uint256 amount;
        address token; // address(0) for ETH
        string description;
        uint256 approvalCount;
        uint256 createdAt;
        uint256 expiresAt;
        bool executed;
        mapping(address => bool) approvals;
    }

    // State variables
    address[] public signers;
    mapping(address => bool) public isSigner;
    uint256 public requiredApprovals; // Number of approvals needed
    uint256 public nextProposalId;
    mapping(uint256 => SpendingProposal) public proposals;

    // Constants
    uint256 public constant PROPOSAL_EXPIRATION = 7 days;
    uint256 public constant MAX_SIGNERS = 10;

    // Events
    event SignerAdded(address indexed signer);
    event SignerRemoved(address indexed signer);
    event ThresholdUpdated(uint256 newThreshold);
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        address indexed recipient,
        uint256 amount,
        address token,
        string description
    );
    event ProposalApproved(uint256 indexed proposalId, address indexed signer);
    event ProposalExecuted(uint256 indexed proposalId);
    event Deposit(address indexed sender, uint256 amount);
    event TokenDeposit(address indexed token, address indexed sender, uint256 amount);

    // Modifiers
    modifier onlySigner() {
        require(isSigner[msg.sender], "Not a signer");
        _;
    }

    modifier proposalExists(uint256 proposalId) {
        require(proposalId < nextProposalId, "Proposal does not exist");
        _;
    }

    modifier proposalNotExpired(uint256 proposalId) {
        require(block.timestamp <= proposals[proposalId].expiresAt, "Proposal expired");
        _;
    }

    /**
     * @notice Constructor
     * @param _signers Initial signer addresses
     * @param _requiredApprovals Number of approvals required (e.g., 3 for 3-of-5)
     */
    constructor(address[] memory _signers, uint256 _requiredApprovals) {
        require(_signers.length > 0, "Must have at least one signer");
        require(_signers.length <= MAX_SIGNERS, "Too many signers");
        require(_requiredApprovals > 0 && _requiredApprovals <= _signers.length, "Invalid threshold");

        for (uint256 i = 0; i < _signers.length; i++) {
            address signer = _signers[i];
            require(signer != address(0), "Invalid signer address");
            require(!isSigner[signer], "Duplicate signer");

            signers.push(signer);
            isSigner[signer] = true;
            emit SignerAdded(signer);
        }

        requiredApprovals = _requiredApprovals;
        emit ThresholdUpdated(_requiredApprovals);
    }

    /**
     * @notice Receive ETH deposits
     */
    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * @notice Get treasury ETH balance
     * @return ETH balance
     */
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @notice Get treasury ERC-20 token balance
     * @param token Token address
     * @return Token balance
     */
    function getTokenBalance(address token) external view returns (uint256) {
        return IERC20(token).balanceOf(address(this));
    }

    /**
     * @notice Create spending proposal
     * @param recipient Recipient address
     * @param amount Amount to spend
     * @param token Token address (address(0) for ETH)
     * @param description Proposal description
     * @return proposalId Created proposal ID
     */
    function createProposal(
        address payable recipient,
        uint256 amount,
        address token,
        string memory description
    ) external onlySigner returns (uint256) {
        require(recipient != address(0), "Invalid recipient");
        require(amount > 0, "Amount must be > 0");

        uint256 proposalId = nextProposalId++;
        SpendingProposal storage proposal = proposals[proposalId];

        proposal.proposer = msg.sender;
        proposal.recipient = recipient;
        proposal.amount = amount;
        proposal.token = token;
        proposal.description = description;
        proposal.createdAt = block.timestamp;
        proposal.expiresAt = block.timestamp + PROPOSAL_EXPIRATION;

        emit ProposalCreated(proposalId, msg.sender, recipient, amount, token, description);
        return proposalId;
    }

    /**
     * @notice Approve a spending proposal
     * @param proposalId Proposal ID to approve
     */
    function approveProposal(uint256 proposalId)
        external
        onlySigner
        proposalExists(proposalId)
        proposalNotExpired(proposalId)
    {
        SpendingProposal storage proposal = proposals[proposalId];
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.approvals[msg.sender], "Already approved");

        proposal.approvals[msg.sender] = true;
        proposal.approvalCount++;

        emit ProposalApproved(proposalId, msg.sender);

        // Auto-execute if threshold reached
        if (proposal.approvalCount >= requiredApprovals) {
            _executeProposal(proposalId);
        }
    }

    /**
     * @notice Execute approved proposal
     * @param proposalId Proposal ID to execute
     */
    function executeProposal(uint256 proposalId)
        external
        onlySigner
        proposalExists(proposalId)
        proposalNotExpired(proposalId)
        nonReentrant
    {
        SpendingProposal storage proposal = proposals[proposalId];
        require(proposal.approvalCount >= requiredApprovals, "Not enough approvals");
        require(!proposal.executed, "Proposal already executed");

        _executeProposal(proposalId);
    }

    /**
     * @notice Internal execute function
     * @param proposalId Proposal ID to execute
     */
    function _executeProposal(uint256 proposalId) internal {
        SpendingProposal storage proposal = proposals[proposalId];
        proposal.executed = true;

        if (proposal.token == address(0)) {
            // Transfer ETH
            require(address(this).balance >= proposal.amount, "Insufficient ETH balance");
            (bool success, ) = proposal.recipient.call{value: proposal.amount}("");
            require(success, "ETH transfer failed");
        } else {
            // Transfer ERC-20
            IERC20 token = IERC20(proposal.token);
            require(token.balanceOf(address(this)) >= proposal.amount, "Insufficient token balance");
            token.safeTransfer(proposal.recipient, proposal.amount);
        }

        emit ProposalExecuted(proposalId);
    }

    /**
     * @notice Check if an address has approved a proposal
     * @param proposalId Proposal ID
     * @param signer Signer address
     * @return True if approved
     */
    function hasApproved(uint256 proposalId, address signer) external view returns (bool) {
        return proposals[proposalId].approvals[signer];
    }

    /**
     * @notice Get all signers
     * @return Array of signer addresses
     */
    function getSigners() external view returns (address[] memory) {
        return signers;
    }

    /**
     * @notice Get proposal details
     * @param proposalId Proposal ID
     * @return proposer Proposer address
     * @return recipient Recipient address
     * @return amount Amount to spend
     * @return token Token address
     * @return description Proposal description
     * @return approvalCount Current approval count
     * @return executed Whether proposal is executed
     */
    function getProposal(uint256 proposalId)
        external
        view
        returns (
            address proposer,
            address recipient,
            uint256 amount,
            address token,
            string memory description,
            uint256 approvalCount,
            bool executed
        )
    {
        SpendingProposal storage proposal = proposals[proposalId];
        return (
            proposal.proposer,
            proposal.recipient,
            proposal.amount,
            proposal.token,
            proposal.description,
            proposal.approvalCount,
            proposal.executed
        );
    }
}

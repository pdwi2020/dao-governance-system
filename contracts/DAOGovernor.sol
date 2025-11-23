// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";

/**
 * @title DAOGovernor
 * @notice Main governance contract for DAO operations
 * @dev Extends OpenZeppelin Governor with multiple modules
 *
 * Features:
 * - Token-weighted voting (1 token = 1 vote)
 * - Voting options: For, Against, Abstain
 * - Quorum requirement: 4% of total supply
 * - Voting delay: 1 day (86400 blocks)
 * - Voting period: 7 days (604800 blocks)
 * - Proposal threshold: 1,000 tokens
 * - Timelock integration for delayed execution
 * - Vote delegation support
 *
 * Proposal Lifecycle:
 * 1. Pending (during voting delay)
 * 2. Active (voting period)
 * 3. Succeeded/Defeated (based on votes)
 * 4. Queued (in timelock)
 * 5. Executed (after timelock delay)
 */
contract DAOGovernor is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{
    /// @notice Proposal created event extension
    event ProposalCreatedWithDetails(
        uint256 proposalId,
        address proposer,
        string description,
        uint256 startBlock,
        uint256 endBlock
    );

    /**
     * @notice Constructor
     * @param _token Governance token address
     * @param _timelock Timelock controller address
     */
    constructor(
        IVotes _token,
        TimelockController _timelock
    )
        Governor("DAO Governor")
        GovernorSettings(
            1 days, /* voting delay - 1 day */
            7 days, /* voting period - 7 days */
            1000e18 /* proposal threshold - 1,000 tokens */
        )
        GovernorVotes(_token)
        GovernorVotesQuorumFraction(4) /* 4% quorum */
        GovernorTimelockControl(_timelock)
    {}

    /**
     * @notice Create a new proposal
     * @param targets Target contract addresses
     * @param values ETH values to send
     * @param calldatas Function call data
     * @param description Proposal description
     * @return Proposal ID
     */
    function propose(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) public override(Governor) returns (uint256) {
        uint256 proposalId = super.propose(targets, values, calldatas, description);

        emit ProposalCreatedWithDetails(
            proposalId,
            msg.sender,
            description,
            proposalSnapshot(proposalId),
            proposalDeadline(proposalId)
        );

        return proposalId;
    }

    /**
     * @notice Cast a vote on a proposal
     * @param proposalId The proposal ID
     * @param support Vote type (0=Against, 1=For, 2=Abstain)
     * @return Vote weight
     */
    function castVote(uint256 proposalId, uint8 support)
        public
        override(Governor)
        returns (uint256)
    {
        return super.castVote(proposalId, support);
    }

    /**
     * @notice Cast vote with reason
     * @param proposalId The proposal ID
     * @param support Vote type (0=Against, 1=For, 2=Abstain)
     * @param reason Voting reason
     * @return Vote weight
     */
    function castVoteWithReason(
        uint256 proposalId,
        uint8 support,
        string calldata reason
    ) public override(Governor) returns (uint256) {
        return super.castVoteWithReason(proposalId, support, reason);
    }

    /**
     * @notice Get proposal state
     * @param proposalId The proposal ID
     * @return Current state
     */
    function state(uint256 proposalId)
        public
        view
        override(Governor, GovernorTimelockControl)
        returns (ProposalState)
    {
        return super.state(proposalId);
    }

    /**
     * @notice Get voting power at specific block
     * @param account Address to check
     * @param blockNumber Block number
     * @return Voting power
     */
    function getVotes(address account, uint256 blockNumber)
        public
        view
        override(Governor)
        returns (uint256)
    {
        return super.getVotes(account, blockNumber);
    }

    /**
     * @notice Check if proposal needs to be queued
     * @param proposalId The proposal ID
     * @return True if needs queuing
     */
    function proposalNeedsQueuing(uint256 proposalId)
        public
        view
        override(Governor, GovernorTimelockControl)
        returns (bool)
    {
        return super.proposalNeedsQueuing(proposalId);
    }

    // Required overrides for multiple inheritance

    function votingDelay()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.votingDelay();
    }

    function votingPeriod()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.votingPeriod();
    }

    function quorum(uint256 blockNumber)
        public
        view
        override(Governor, GovernorVotesQuorumFraction)
        returns (uint256)
    {
        return super.quorum(blockNumber);
    }

    function proposalThreshold()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.proposalThreshold();
    }

    function _execute(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) {
        super._execute(proposalId, targets, values, calldatas, descriptionHash);
    }

    function _cancel(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) returns (uint256) {
        return super._cancel(targets, values, calldatas, descriptionHash);
    }

    function _executor()
        internal
        view
        override(Governor, GovernorTimelockControl)
        returns (address)
    {
        return super._executor();
    }
}

/**
 * Contract addresses for different networks
 * Update these after deploying contracts
 */
export const CONTRACTS = {
  // Sepolia Testnet
  11155111: {
    GovernanceToken: process.env.NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS_SEPOLIA || '0x...',
    DAOGovernor: process.env.NEXT_PUBLIC_DAO_GOVERNOR_ADDRESS_SEPOLIA || '0x...',
    DAOTimelock: process.env.NEXT_PUBLIC_DAO_TIMELOCK_ADDRESS_SEPOLIA || '0x...',
    Treasury: process.env.NEXT_PUBLIC_TREASURY_ADDRESS_SEPOLIA || '0x...',
    QuadraticVoting: process.env.NEXT_PUBLIC_QUADRATIC_VOTING_ADDRESS_SEPOLIA || '0x...',
  },
  // Polygon Mumbai Testnet
  80001: {
    GovernanceToken: process.env.NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS_MUMBAI || '0x...',
    DAOGovernor: process.env.NEXT_PUBLIC_DAO_GOVERNOR_ADDRESS_MUMBAI || '0x...',
    DAOTimelock: process.env.NEXT_PUBLIC_DAO_TIMELOCK_ADDRESS_MUMBAI || '0x...',
    Treasury: process.env.NEXT_PUBLIC_TREASURY_ADDRESS_MUMBAI || '0x...',
    QuadraticVoting: process.env.NEXT_PUBLIC_QUADRATIC_VOTING_ADDRESS_MUMBAI || '0x...',
  },
  // Hardhat Local
  31337: {
    GovernanceToken: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    DAOGovernor: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    DAOTimelock: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
    Treasury: '0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9',
    QuadraticVoting: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9',
  },
} as const;

/**
 * Governance Token ABI (ERC-20Votes)
 */
export const GOVERNANCE_TOKEN_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function delegate(address delegatee)',
  'function delegates(address account) view returns (address)',
  'function getVotes(address account) view returns (uint256)',
  'function getPastVotes(address account, uint256 blockNumber) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'event DelegateChanged(address indexed delegator, address indexed fromDelegate, address indexed toDelegate)',
  'event DelegateVotesChanged(address indexed delegate, uint256 previousBalance, uint256 newBalance)',
] as const;

/**
 * DAO Governor ABI
 */
export const DAO_GOVERNOR_ABI = [
  'function propose(address[] targets, uint256[] values, bytes[] calldatas, string description) returns (uint256)',
  'function castVote(uint256 proposalId, uint8 support) returns (uint256)',
  'function castVoteWithReason(uint256 proposalId, uint8 support, string reason) returns (uint256)',
  'function queue(address[] targets, uint256[] values, bytes[] calldatas, bytes32 descriptionHash) returns (uint256)',
  'function execute(address[] targets, uint256[] values, bytes[] calldatas, bytes32 descriptionHash) returns (uint256)',
  'function state(uint256 proposalId) view returns (uint8)',
  'function proposalVotes(uint256 proposalId) view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)',
  'function proposalSnapshot(uint256 proposalId) view returns (uint256)',
  'function proposalDeadline(uint256 proposalId) view returns (uint256)',
  'function proposalThreshold() view returns (uint256)',
  'function votingDelay() view returns (uint256)',
  'function votingPeriod() view returns (uint256)',
  'function quorum(uint256 blockNumber) view returns (uint256)',
  'function getVotes(address account, uint256 blockNumber) view returns (uint256)',
  'function hasVoted(uint256 proposalId, address account) view returns (bool)',
  'event ProposalCreated(uint256 proposalId, address proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)',
  'event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight, string reason)',
  'event ProposalQueued(uint256 proposalId, uint256 eta)',
  'event ProposalExecuted(uint256 proposalId)',
] as const;

/**
 * Treasury ABI
 */
export const TREASURY_ABI = [
  'function createProposal(address payable recipient, uint256 amount, address token, string description) returns (uint256)',
  'function approveProposal(uint256 proposalId)',
  'function executeProposal(uint256 proposalId)',
  'function getProposal(uint256 proposalId) view returns (address proposer, address recipient, uint256 amount, address token, string description, uint256 approvalCount, bool executed)',
  'function hasApproved(uint256 proposalId, address signer) view returns (bool)',
  'function getSigners() view returns (address[])',
  'function requiredApprovals() view returns (uint256)',
  'function nextProposalId() view returns (uint256)',
  'function getBalance() view returns (uint256)',
  'function getTokenBalance(address token) view returns (uint256)',
  'event ProposalCreated(uint256 indexed proposalId, address indexed proposer, address indexed recipient, uint256 amount, address token, string description)',
  'event ProposalApproved(uint256 indexed proposalId, address indexed signer)',
  'event ProposalExecuted(uint256 indexed proposalId)',
] as const;

/**
 * Quadratic Voting ABI
 */
export const QUADRATIC_VOTING_ABI = [
  'function createProposal(string title, string description, uint256 votingPeriod) returns (uint256)',
  'function vote(uint256 proposalId, uint256 tokenAmount)',
  'function withdrawTokens(uint256 proposalId)',
  'function getProposal(uint256 proposalId) view returns (string title, string description, address proposer, uint256 startTime, uint256 endTime, uint256 totalVotes, uint256 totalTokensLocked, bool executed, bool cancelled)',
  'function getVotes(uint256 proposalId, address voter) view returns (uint256)',
  'function isActive(uint256 proposalId) view returns (bool)',
  'function nextProposalId() view returns (uint256)',
  'event ProposalCreated(uint256 indexed proposalId, address indexed proposer, string title, uint256 startTime, uint256 endTime)',
  'event VoteCast(uint256 indexed proposalId, address indexed voter, uint256 tokenAmount, uint256 votes)',
  'event TokensRefunded(uint256 indexed proposalId, address indexed voter, uint256 amount)',
] as const;

/**
 * Proposal states enum matching Solidity
 */
export enum ProposalState {
  Pending,
  Active,
  Canceled,
  Defeated,
  Succeeded,
  Queued,
  Expired,
  Executed,
}

/**
 * Get state label for display
 */
export function getProposalStateLabel(state: ProposalState): string {
  const labels = {
    [ProposalState.Pending]: 'Pending',
    [ProposalState.Active]: 'Active',
    [ProposalState.Canceled]: 'Canceled',
    [ProposalState.Defeated]: 'Defeated',
    [ProposalState.Succeeded]: 'Succeeded',
    [ProposalState.Queued]: 'Queued',
    [ProposalState.Expired]: 'Expired',
    [ProposalState.Executed]: 'Executed',
  };
  return labels[state] || 'Unknown';
}

/**
 * Get state color for UI
 */
export function getProposalStateColor(state: ProposalState): string {
  const colors = {
    [ProposalState.Pending]: 'text-yellow-500',
    [ProposalState.Active]: 'text-green-500',
    [ProposalState.Canceled]: 'text-gray-500',
    [ProposalState.Defeated]: 'text-red-500',
    [ProposalState.Succeeded]: 'text-blue-500',
    [ProposalState.Queued]: 'text-purple-500',
    [ProposalState.Expired]: 'text-gray-500',
    [ProposalState.Executed]: 'text-green-600',
  };
  return colors[state] || 'text-gray-500';
}

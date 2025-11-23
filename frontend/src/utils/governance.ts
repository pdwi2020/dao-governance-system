import { keccak256, toHex } from 'viem';

/**
 * Generate proposal ID from proposal parameters
 */
export function getProposalId(
  targets: string[],
  values: bigint[],
  calldatas: string[],
  descriptionHash: string
): bigint {
  // This matches the Governor contract's proposal ID calculation
  const encoded = toHex({
    targets,
    values,
    calldatas,
    descriptionHash,
  });
  return BigInt(keccak256(encoded as `0x${string}`));
}

/**
 * Get description hash for proposal
 */
export function getDescriptionHash(description: string): `0x${string}` {
  return keccak256(toHex(description));
}

/**
 * Calculate quorum percentage
 */
export function calculateQuorumPercentage(
  quorum: bigint,
  totalSupply: bigint
): number {
  if (totalSupply === 0n) return 0;
  return (Number(quorum) / Number(totalSupply)) * 100;
}

/**
 * Check if proposal has reached quorum
 */
export function hasReachedQuorum(
  totalVotes: bigint,
  quorum: bigint
): boolean {
  return totalVotes >= quorum;
}

/**
 * Calculate voting power as percentage
 */
export function calculateVotingPowerPercentage(
  userVotes: bigint,
  totalSupply: bigint
): number {
  if (totalSupply === 0n) return 0;
  return (Number(userVotes) / Number(totalSupply)) * 100;
}

/**
 * Parse proposal description to extract metadata
 */
export function parseProposalDescription(description: string): {
  title: string;
  body: string;
  metadata?: Record<string, any>;
} {
  // Format: Title\n\nBody\n\n[metadata]
  const parts = description.split('\n\n');

  if (parts.length === 1) {
    return { title: description, body: '' };
  }

  const title = parts[0];
  let body = '';
  let metadata;

  // Check if last part is JSON metadata
  try {
    const lastPart = parts[parts.length - 1];
    if (lastPart.startsWith('[') && lastPart.endsWith(']')) {
      metadata = JSON.parse(lastPart);
      body = parts.slice(1, -1).join('\n\n');
    } else {
      body = parts.slice(1).join('\n\n');
    }
  } catch {
    body = parts.slice(1).join('\n\n');
  }

  return { title, body, metadata };
}

/**
 * Format proposal description for submission
 */
export function formatProposalDescription(
  title: string,
  body: string,
  metadata?: Record<string, any>
): string {
  let description = title;

  if (body) {
    description += '\n\n' + body;
  }

  if (metadata) {
    description += '\n\n' + JSON.stringify(metadata);
  }

  return description;
}

/**
 * Calculate time until voting starts (voting delay)
 */
export function getVotingStartTime(
  snapshotBlock: number,
  currentBlock: number
): number {
  const SECONDS_PER_BLOCK = 12;
  const blocksUntilStart = Math.max(0, snapshotBlock - currentBlock);
  return blocksUntilStart * SECONDS_PER_BLOCK;
}

/**
 * Calculate time until voting ends
 */
export function getVotingEndTime(
  deadlineBlock: number,
  currentBlock: number
): number {
  const SECONDS_PER_BLOCK = 12;
  const blocksUntilEnd = Math.max(0, deadlineBlock - currentBlock);
  return blocksUntilEnd * SECONDS_PER_BLOCK;
}

/**
 * Get vote type label
 */
export function getVoteTypeLabel(voteType: number): string {
  const labels = ['Against', 'For', 'Abstain'];
  return labels[voteType] || 'Unknown';
}

/**
 * Get vote type color
 */
export function getVoteTypeColor(voteType: number): string {
  const colors = ['text-red-500', 'text-green-500', 'text-gray-500'];
  return colors[voteType] || 'text-gray-500';
}

/**
 * Calculate quadratic votes from token amount
 */
export function calculateQuadraticVotes(tokenAmount: bigint): number {
  return Math.floor(Math.sqrt(Number(tokenAmount)));
}

/**
 * Validate proposal inputs
 */
export function validateProposalInputs(
  targets: string[],
  values: bigint[],
  calldatas: string[]
): { valid: boolean; error?: string } {
  if (targets.length === 0) {
    return { valid: false, error: 'At least one target required' };
  }

  if (targets.length !== values.length || targets.length !== calldatas.length) {
    return { valid: false, error: 'Mismatched array lengths' };
  }

  for (const target of targets) {
    if (!/^0x[a-fA-F0-9]{40}$/.test(target)) {
      return { valid: false, error: 'Invalid target address' };
    }
  }

  return { valid: true };
}

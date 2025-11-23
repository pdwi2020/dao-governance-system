import { formatEther } from 'viem';

/**
 * Shorten an Ethereum address for display
 */
export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format wei to tokens with custom decimals
 */
export function formatTokens(wei: bigint, decimals: number = 2): string {
  const tokens = formatEther(wei);
  const num = parseFloat(tokens);
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format large numbers with abbreviations (K, M, B)
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%';
  const percentage = (value / total) * 100;
  return percentage.toFixed(2) + '%';
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(endTime: number): string {
  const now = Math.floor(Date.now() / 1000);
  const remaining = endTime - now;

  if (remaining <= 0) return 'Ended';

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/**
 * Format date to readable string
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format block number to estimated date
 */
export function formatBlockToDate(blockNumber: number, currentBlock: number): string {
  const SECONDS_PER_BLOCK = 12; // Ethereum average
  const blockDiff = blockNumber - currentBlock;
  const secondsDiff = blockDiff * SECONDS_PER_BLOCK;
  const futureTimestamp = Math.floor(Date.now() / 1000) + secondsDiff;
  return formatDate(futureTimestamp);
}

/**
 * Truncate long strings
 */
export function truncate(str: string, maxLength: number = 50): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
}

/**
 * Format voting power with suffix
 */
export function formatVotingPower(votes: bigint): string {
  const num = Number(formatEther(votes));
  return formatCompactNumber(num) + ' votes';
}

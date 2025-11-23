import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useBlockNumber } from 'wagmi';
import { CONTRACTS, DAO_GOVERNOR_ABI } from '@/lib/contracts';
import { getDescriptionHash } from '@/utils/governance';

export function useGovernor() {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.DAOGovernor
    : undefined;

  // Get current block number
  const { data: currentBlock } = useBlockNumber();

  // Read governance parameters
  const { data: votingDelay } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'votingDelay',
    query: { enabled: !!contractAddress },
  });

  const { data: votingPeriod } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'votingPeriod',
    query: { enabled: !!contractAddress },
  });

  const { data: proposalThreshold } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'proposalThreshold',
    query: { enabled: !!contractAddress },
  });

  const { data: quorum } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'quorum',
    args: currentBlock ? [currentBlock] : undefined,
    query: { enabled: !!contractAddress && !!currentBlock },
  });

  // Write functions
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Create proposal
  const propose = async (
    targets: `0x${string}`[],
    values: bigint[],
    calldatas: `0x${string}`[],
    description: string
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: DAO_GOVERNOR_ABI,
      functionName: 'propose',
      args: [targets, values, calldatas, description],
    });
  };

  // Cast vote
  const castVote = async (proposalId: bigint, support: 0 | 1 | 2) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: DAO_GOVERNOR_ABI,
      functionName: 'castVote',
      args: [proposalId, support],
    });
  };

  // Cast vote with reason
  const castVoteWithReason = async (
    proposalId: bigint,
    support: 0 | 1 | 2,
    reason: string
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: DAO_GOVERNOR_ABI,
      functionName: 'castVoteWithReason',
      args: [proposalId, support, reason],
    });
  };

  // Queue proposal
  const queue = async (
    targets: `0x${string}`[],
    values: bigint[],
    calldatas: `0x${string}`[],
    description: string
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    const descriptionHash = getDescriptionHash(description);

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: DAO_GOVERNOR_ABI,
      functionName: 'queue',
      args: [targets, values, calldatas, descriptionHash],
    });
  };

  // Execute proposal
  const execute = async (
    targets: `0x${string}`[],
    values: bigint[],
    calldatas: `0x${string}`[],
    description: string
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    const descriptionHash = getDescriptionHash(description);

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: DAO_GOVERNOR_ABI,
      functionName: 'execute',
      args: [targets, values, calldatas, descriptionHash],
    });
  };

  // Get proposal state
  const getProposalState = async (proposalId: bigint) => {
    if (!contractAddress) return null;

    try {
      const state = await useReadContract({
        address: contractAddress as `0x${string}`,
        abi: DAO_GOVERNOR_ABI,
        functionName: 'state',
        args: [proposalId],
      });
      return state;
    } catch (error) {
      console.error('Error getting proposal state:', error);
      return null;
    }
  };

  return {
    // Contract info
    contractAddress,
    currentBlock,

    // Governance parameters
    votingDelay,
    votingPeriod,
    proposalThreshold,
    quorum,

    // Write functions
    propose,
    castVote,
    castVoteWithReason,
    queue,
    execute,
    getProposalState,

    // Transaction state
    isPending,
    isConfirming,
    isSuccess,
    error: writeError,
    hash,
  };
}

// Helper hook to get proposal details
export function useProposal(proposalId: bigint | undefined) {
  const { chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.DAOGovernor
    : undefined;

  const { data: state } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'state',
    args: proposalId ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && !!proposalId },
  });

  const { data: votes } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'proposalVotes',
    args: proposalId ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && !!proposalId },
  });

  const { data: snapshot } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'proposalSnapshot',
    args: proposalId ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && !!proposalId },
  });

  const { data: deadline } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'proposalDeadline',
    args: proposalId ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && !!proposalId },
  });

  return {
    state,
    votes,
    snapshot,
    deadline,
  };
}

// Helper hook to check if user has voted
export function useHasVoted(proposalId: bigint | undefined) {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.DAOGovernor
    : undefined;

  const { data: hasVoted } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: DAO_GOVERNOR_ABI,
    functionName: 'hasVoted',
    args: proposalId && address ? [proposalId, address] : undefined,
    query: { enabled: !!contractAddress && !!proposalId && !!address },
  });

  return hasVoted;
}

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACTS, QUADRATIC_VOTING_ABI } from '@/lib/contracts';

export function useQuadraticVoting() {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.QuadraticVoting
    : undefined;

  // Read functions
  const { data: nextProposalId } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: QUADRATIC_VOTING_ABI,
    functionName: 'nextProposalId',
    query: { enabled: !!contractAddress },
  });

  // Write functions
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Create quadratic voting proposal
  const createProposal = async (
    title: string,
    description: string,
    votingPeriod: number
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: QUADRATIC_VOTING_ABI,
      functionName: 'createProposal',
      args: [title, description, BigInt(votingPeriod)],
    });
  };

  // Vote with tokens
  const vote = async (proposalId: bigint, tokenAmount: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: QUADRATIC_VOTING_ABI,
      functionName: 'vote',
      args: [proposalId, tokenAmount],
    });
  };

  // Withdraw tokens after voting ends
  const withdrawTokens = async (proposalId: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: QUADRATIC_VOTING_ABI,
      functionName: 'withdrawTokens',
      args: [proposalId],
    });
  };

  return {
    // Contract info
    contractAddress,

    // Read data
    nextProposalId,

    // Write functions
    createProposal,
    vote,
    withdrawTokens,

    // Transaction state
    isPending,
    isConfirming,
    isSuccess,
    error: writeError,
    hash,
  };
}

// Helper hook to get quadratic voting proposal details
export function useQuadraticProposal(proposalId: bigint | undefined) {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.QuadraticVoting
    : undefined;

  const { data: proposal } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: QUADRATIC_VOTING_ABI,
    functionName: 'getProposal',
    args: proposalId !== undefined ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && proposalId !== undefined },
  });

  const { data: userVotes } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: QUADRATIC_VOTING_ABI,
    functionName: 'getVotes',
    args: proposalId !== undefined && address ? [proposalId, address] : undefined,
    query: { enabled: !!contractAddress && proposalId !== undefined && !!address },
  });

  const { data: isActive } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: QUADRATIC_VOTING_ABI,
    functionName: 'isActive',
    args: proposalId !== undefined ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && proposalId !== undefined },
  });

  return {
    proposal,
    userVotes,
    isActive,
  };
}

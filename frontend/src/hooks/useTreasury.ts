import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACTS, TREASURY_ABI } from '@/lib/contracts';

export function useTreasury() {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.Treasury
    : undefined;

  // Read functions
  const { data: balance } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
    functionName: 'getBalance',
    query: { enabled: !!contractAddress },
  });

  const { data: signers } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
    functionName: 'getSigners',
    query: { enabled: !!contractAddress },
  });

  const { data: requiredApprovals } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
    functionName: 'requiredApprovals',
    query: { enabled: !!contractAddress },
  });

  const { data: nextProposalId } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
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

  // Create spending proposal
  const createProposal = async (
    recipient: `0x${string}`,
    amount: bigint,
    token: `0x${string}`,
    description: string
  ) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: TREASURY_ABI,
      functionName: 'createProposal',
      args: [recipient, amount, token, description],
    });
  };

  // Approve proposal
  const approveProposal = async (proposalId: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: TREASURY_ABI,
      functionName: 'approveProposal',
      args: [proposalId],
    });
  };

  // Execute proposal
  const executeProposal = async (proposalId: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: TREASURY_ABI,
      functionName: 'executeProposal',
      args: [proposalId],
    });
  };

  return {
    // Contract info
    contractAddress,

    // Read data
    balance,
    signers,
    requiredApprovals,
    nextProposalId,

    // Write functions
    createProposal,
    approveProposal,
    executeProposal,

    // Transaction state
    isPending,
    isConfirming,
    isSuccess,
    error: writeError,
    hash,
  };
}

// Helper hook to get treasury proposal details
export function useTreasuryProposal(proposalId: bigint | undefined) {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.Treasury
    : undefined;

  const { data: proposal } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
    functionName: 'getProposal',
    args: proposalId !== undefined ? [proposalId] : undefined,
    query: { enabled: !!contractAddress && proposalId !== undefined },
  });

  const { data: hasApproved } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: TREASURY_ABI,
    functionName: 'hasApproved',
    args: proposalId !== undefined && address ? [proposalId, address] : undefined,
    query: { enabled: !!contractAddress && proposalId !== undefined && !!address },
  });

  return {
    proposal,
    hasApproved,
  };
}

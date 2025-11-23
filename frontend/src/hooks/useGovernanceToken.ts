import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACTS, GOVERNANCE_TOKEN_ABI } from '@/lib/contracts';

export function useGovernanceToken() {
  const { address, chain } = useAccount();

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.GovernanceToken
    : undefined;

  // Read functions
  const { data: balance } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: GOVERNANCE_TOKEN_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  const { data: totalSupply } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: GOVERNANCE_TOKEN_ABI,
    functionName: 'totalSupply',
    query: {
      enabled: !!contractAddress,
    },
  });

  const { data: delegate } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: GOVERNANCE_TOKEN_ABI,
    functionName: 'delegates',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  const { data: votingPower } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: GOVERNANCE_TOKEN_ABI,
    functionName: 'getVotes',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  // Write functions
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Delegate voting power
  const delegateVotingPower = async (delegatee: `0x${string}`) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: GOVERNANCE_TOKEN_ABI,
      functionName: 'delegate',
      args: [delegatee],
    });
  };

  // Transfer tokens
  const transferTokens = async (to: `0x${string}`, amount: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: GOVERNANCE_TOKEN_ABI,
      functionName: 'transfer',
      args: [to, amount],
    });
  };

  // Approve tokens
  const approveTokens = async (spender: `0x${string}`, amount: bigint) => {
    if (!contractAddress) throw new Error('Contract not found');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: GOVERNANCE_TOKEN_ABI,
      functionName: 'approve',
      args: [spender, amount],
    });
  };

  return {
    // Contract info
    contractAddress,

    // Read data
    balance,
    totalSupply,
    delegate,
    votingPower,

    // Write functions
    delegateVotingPower,
    transferTokens,
    approveTokens,

    // Transaction state
    isPending,
    isConfirming,
    isSuccess,
    error: writeError,
    hash,
  };
}

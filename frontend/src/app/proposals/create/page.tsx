'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useGovernor } from '@/hooks/useGovernor';
import { useGovernanceToken } from '@/hooks/useGovernanceToken';
import { formatTokens } from '@/utils/format';
import { validateProposalInputs, formatProposalDescription } from '@/utils/governance';
import toast from 'react-hot-toast';
import { parseEther, encodeFunctionData } from 'viem';

export default function CreateProposalPage() {
  const { address, isConnected } = useAccount();
  const { propose, proposalThreshold, isPending, isConfirming, isSuccess } = useGovernor();
  const { votingPower } = useGovernanceToken();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetAddress, setTargetAddress] = useState('');
  const [ethValue, setEthValue] = useState('');
  const [functionSignature, setFunctionSignature] = useState('');
  const [functionArgs, setFunctionArgs] = useState('');

  const canPropose = votingPower && proposalThreshold
    ? votingPower >= proposalThreshold
    : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canPropose) {
      toast.error('Insufficient voting power to create proposal');
      return;
    }

    if (!title || !description) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Prepare proposal data
      const targets = targetAddress ? [targetAddress as `0x${string}`] : [];
      const values = ethValue ? [parseEther(ethValue)] : [0n];

      let calldatas: `0x${string}`[] = ['0x'];
      if (functionSignature) {
        // Simple function encoding (in production, use proper ABI encoding)
        const args = functionArgs ? JSON.parse(`[${functionArgs}]`) : [];
        calldatas = [encodeFunctionData({
          abi: [{
            name: functionSignature.split('(')[0],
            type: 'function',
            inputs: [], // Should parse from signature
            outputs: [],
          }],
          functionName: functionSignature.split('(')[0],
          args,
        })];
      }

      const fullDescription = formatProposalDescription(title, description);

      // Validate inputs
      const validation = validateProposalInputs(
        targets.length > 0 ? targets : ['0x0000000000000000000000000000000000000000'],
        values,
        calldatas
      );

      if (!validation.valid) {
        toast.error(validation.error || 'Invalid proposal inputs');
        return;
      }

      // Create proposal
      await propose(
        targets.length > 0 ? targets : ['0x0000000000000000000000000000000000000000'] as `0x${string}`[],
        values,
        calldatas,
        fullDescription
      );

      toast.success('Proposal created successfully!');

      // Reset form after success
      if (isSuccess) {
        setTitle('');
        setDescription('');
        setTargetAddress('');
        setEthValue('');
        setFunctionSignature('');
        setFunctionArgs('');
      }
    } catch (error: any) {
      console.error('Error creating proposal:', error);
      toast.error(error.message || 'Failed to create proposal');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-primary-500">
              DAO Governance
            </Link>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/proposals" className="hover:text-primary-500 transition-colors">
                Proposals
              </Link>
              <Link href="/treasury" className="hover:text-primary-500 transition-colors">
                Treasury
              </Link>
              <Link href="/delegate" className="hover:text-primary-500 transition-colors">
                Delegate
              </Link>
              <Link href="/activity" className="hover:text-primary-500 transition-colors">
                My Activity
              </Link>
            </nav>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-12">
            <Link href="/proposals" className="text-primary-400 hover:underline mb-4 inline-block">
              ← Back to Proposals
            </Link>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
              Create Proposal
            </h1>
            <p className="text-gray-400 text-lg">
              Submit a new governance proposal for the DAO
            </p>
          </div>

          {!isConnected ? (
            <div className="card text-center py-16">
              <p className="text-gray-400 mb-4">Connect your wallet to create proposals</p>
              <ConnectButton />
            </div>
          ) : !canPropose ? (
            <div className="card text-center py-16">
              <p className="text-red-400 text-lg mb-2">Insufficient Voting Power</p>
              <p className="text-gray-400 mb-4">
                You need {proposalThreshold ? formatTokens(proposalThreshold, 0) : '-'} tokens to create a proposal
              </p>
              <p className="text-gray-500 text-sm">
                Your current voting power: {votingPower ? formatTokens(votingPower, 0) : '0'} tokens
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Basic Information */}
              <div className="card mb-6">
                <h2 className="text-2xl font-bold mb-6">Basic Information</h2>

                <div className="mb-6">
                  <label className="label">
                    Proposal Title *
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Fund Community Development"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={100}
                  />
                  <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
                </div>

                <div className="mb-6">
                  <label className="label">
                    Description *
                  </label>
                  <textarea
                    className="input min-h-[150px]"
                    placeholder="Describe your proposal in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Provide detailed information about what your proposal aims to achieve
                  </p>
                </div>
              </div>

              {/* Action Details (Optional) */}
              <div className="card mb-6">
                <h2 className="text-2xl font-bold mb-6">Action Details (Optional)</h2>
                <p className="text-sm text-gray-400 mb-6">
                  If your proposal requires on-chain execution, specify the target contract and function call
                </p>

                <div className="mb-6">
                  <label className="label">
                    Target Contract Address
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="0x..."
                    value={targetAddress}
                    onChange={(e) => setTargetAddress(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    The contract address to call (e.g., Treasury contract)
                  </p>
                </div>

                <div className="mb-6">
                  <label className="label">
                    ETH Value
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0.0"
                    value={ethValue}
                    onChange={(e) => setEthValue(e.target.value)}
                    step="0.001"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Amount of ETH to send with the transaction
                  </p>
                </div>

                <div className="mb-6">
                  <label className="label">
                    Function Signature
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., transfer(address,uint256)"
                    value={functionSignature}
                    onChange={(e) => setFunctionSignature(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    The function to call on the target contract
                  </p>
                </div>

                <div className="mb-6">
                  <label className="label">
                    Function Arguments (JSON array)
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder='e.g., "0x123...", "1000000000000000000"'
                    value={functionArgs}
                    onChange={(e) => setFunctionArgs(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Arguments for the function call, comma-separated
                  </p>
                </div>
              </div>

              {/* Submit */}
              <div className="card">
                <h2 className="text-2xl font-bold mb-6">Submit Proposal</h2>
                <p className="text-sm text-gray-400 mb-6">
                  Once submitted, your proposal will go through:
                </p>
                <ol className="text-sm text-gray-400 mb-6 space-y-2 list-decimal list-inside">
                  <li>Voting Delay: 1 day before voting starts</li>
                  <li>Voting Period: 7 days for token holders to vote</li>
                  <li>If passed: 2-day timelock before execution</li>
                </ol>

                <button
                  type="submit"
                  className="btn-primary w-full"
                  disabled={!title || !description || isPending || isConfirming}
                >
                  {isPending && 'Preparing transaction...'}
                  {isConfirming && 'Creating proposal...'}
                  {!isPending && !isConfirming && 'Submit Proposal'}
                </button>

                {(isPending || isConfirming) && (
                  <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-blue-400 text-sm text-center">
                      {isPending && '⏳ Waiting for wallet confirmation...'}
                      {isConfirming && '⏳ Transaction confirming on blockchain...'}
                    </p>
                  </div>
                )}
              </div>
            </form>
          )}

          {/* Help Section */}
          <div className="mt-8 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
            <h3 className="font-semibold mb-3">💡 Tips for Good Proposals</h3>
            <ul className="text-sm text-gray-300 space-y-2">
              <li>• Be clear and concise in your title</li>
              <li>• Provide detailed rationale in the description</li>
              <li>• Include relevant data and metrics</li>
              <li>• Consider potential objections</li>
              <li>• Discuss in community channels before submitting</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useGovernor, useHasVoted } from '@/hooks/useGovernor';
import { ProposalState, getProposalStateLabel, getProposalStateColor } from '@/lib/contracts';
import { formatAddress, formatTokens } from '@/utils/format';
import toast from 'react-hot-toast';

// Mock proposal data (in production, fetch from events or subgraph)
const mockProposal = {
  id: '1',
  title: 'Fund Community Development',
  description: `## Overview

This proposal requests 10 ETH from the DAO treasury to fund community development initiatives for Q1 2025.

## Rationale

Our community has been growing rapidly, and we need dedicated resources to:
- Organize virtual and in-person events
- Create educational content
- Support community moderators
- Develop community tools and dashboards

## Budget Breakdown

- Events: 4 ETH
- Content Creation: 3 ETH
- Moderator Stipends: 2 ETH
- Tools Development: 1 ETH

## Expected Outcomes

- 5+ community events
- 20+ educational articles/videos
- Improved community engagement
- Better onboarding experience`,
  proposer: '0x1234567890123456789012345678901234567890',
  state: ProposalState.Active,
  forVotes: '150000',
  againstVotes: '25000',
  abstainVotes: '5000',
  startBlock: 12345,
  endBlock: 12845,
  targets: ['0xTreasuryAddress'],
  values: ['10000000000000000000'], // 10 ETH
  calldatas: ['0x...'],
};

export default function ProposalDetailPage() {
  const params = useParams();
  const proposalId = params.id as string;

  const { address, isConnected } = useAccount();
  const { castVote, castVoteWithReason, queue, execute, isPending, isConfirming } = useGovernor();
  const hasVoted = useHasVoted(BigInt(proposalId));

  const [voteType, setVoteType] = useState<0 | 1 | 2>(1); // 0=Against, 1=For, 2=Abstain
  const [voteReason, setVoteReason] = useState('');
  const [showVoteModal, setShowVoteModal] = useState(false);

  const proposal = mockProposal; // In production, fetch based on proposalId

  const totalVotes = parseInt(proposal.forVotes) + parseInt(proposal.againstVotes) + parseInt(proposal.abstainVotes);
  const forPercentage = totalVotes > 0 ? (parseInt(proposal.forVotes) / totalVotes * 100).toFixed(1) : '0';
  const againstPercentage = totalVotes > 0 ? (parseInt(proposal.againstVotes) / totalVotes * 100).toFixed(1) : '0';
  const abstainPercentage = totalVotes > 0 ? (parseInt(proposal.abstainVotes) / totalVotes * 100).toFixed(1) : '0';

  const handleVote = async () => {
    try {
      if (voteReason) {
        await castVoteWithReason(BigInt(proposalId), voteType, voteReason);
      } else {
        await castVote(BigInt(proposalId), voteType);
      }
      toast.success('Vote submitted!');
      setShowVoteModal(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to cast vote');
    }
  };

  const handleQueue = async () => {
    try {
      await queue(
        proposal.targets as `0x${string}`[],
        proposal.values.map(v => BigInt(v)),
        proposal.calldatas as `0x${string}`[],
        proposal.title + '\n\n' + proposal.description
      );
      toast.success('Proposal queued!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to queue proposal');
    }
  };

  const handleExecute = async () => {
    try {
      await execute(
        proposal.targets as `0x${string}`[],
        proposal.values.map(v => BigInt(v)),
        proposal.calldatas as `0x${string}`[],
        proposal.title + '\n\n' + proposal.description
      );
      toast.success('Proposal executed!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to execute proposal');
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
        <div className="max-w-6xl mx-auto">
          {/* Back Link */}
          <Link href="/proposals" className="text-primary-400 hover:underline mb-6 inline-block">
            ← Back to Proposals
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left: Proposal Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold mb-3">{proposal.title}</h1>
                    <p className="text-gray-400 text-sm">
                      Proposed by {formatAddress(proposal.proposer)}
                    </p>
                  </div>
                  <span className={`badge badge-${proposal.state === ProposalState.Active ? 'active' : proposal.state === ProposalState.Succeeded ? 'succeeded' : 'executed'}`}>
                    {getProposalStateLabel(proposal.state)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="card">
                <h2 className="text-2xl font-bold mb-4">Description</h2>
                <div className="prose prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-gray-300 text-sm leading-relaxed">
                    {proposal.description}
                  </pre>
                </div>
              </div>

              {/* Action Details */}
              <div className="card">
                <h2 className="text-2xl font-bold mb-4">Proposed Actions</h2>
                <div className="space-y-4">
                  {proposal.targets.map((target, i) => (
                    <div key={i} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400 mb-1">Target</p>
                          <p className="font-mono">{formatAddress(target)}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1">Value</p>
                          <p className="font-semibold">{parseInt(proposal.values[i]) / 1e18} ETH</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Voting */}
            <div className="space-y-6">
              {/* Vote Stats */}
              <div className="card">
                <h2 className="text-xl font-bold mb-4">Current Results</h2>

                {/* Vote Breakdown */}
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-500 font-semibold">For</span>
                      <span className="text-green-500 font-bold">{forPercentage}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${forPercentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {(parseInt(proposal.forVotes) / 1000).toFixed(0)}K votes
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-red-500 font-semibold">Against</span>
                      <span className="text-red-500 font-bold">{againstPercentage}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{ width: `${againstPercentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {(parseInt(proposal.againstVotes) / 1000).toFixed(0)}K votes
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-500 font-semibold">Abstain</span>
                      <span className="text-gray-500 font-bold">{abstainPercentage}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gray-500 h-2 rounded-full"
                        style={{ width: `${abstainPercentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {(parseInt(proposal.abstainVotes) / 1000).toFixed(0)}K votes
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Total Votes</span>
                    <span className="font-semibold">{(totalVotes / 1000).toFixed(0)}K</span>
                  </div>
                </div>
              </div>

              {/* Cast Vote */}
              {isConnected && proposal.state === ProposalState.Active && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4">Cast Your Vote</h2>

                  {hasVoted ? (
                    <div className="text-center py-4">
                      <p className="text-green-500 font-semibold mb-2">✓ You've already voted</p>
                      <p className="text-sm text-gray-400">Thank you for participating!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <button
                          onClick={() => { setVoteType(1); setShowVoteModal(true); }}
                          className="w-full bg-green-500/10 hover:bg-green-500/20 border-2 border-green-500 text-green-500 font-semibold py-3 rounded-lg transition-colors"
                        >
                          Vote For
                        </button>
                        <button
                          onClick={() => { setVoteType(0); setShowVoteModal(true); }}
                          className="w-full bg-red-500/10 hover:bg-red-500/20 border-2 border-red-500 text-red-500 font-semibold py-3 rounded-lg transition-colors"
                        >
                          Vote Against
                        </button>
                        <button
                          onClick={() => { setVoteType(2); setShowVoteModal(true); }}
                          className="w-full bg-gray-500/10 hover:bg-gray-500/20 border-2 border-gray-500 text-gray-500 font-semibold py-3 rounded-lg transition-colors"
                        >
                          Abstain
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Admin Actions */}
              {proposal.state === ProposalState.Succeeded && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4">Queue Proposal</h2>
                  <button
                    onClick={handleQueue}
                    className="btn-primary w-full"
                    disabled={isPending || isConfirming}
                  >
                    Queue in Timelock
                  </button>
                </div>
              )}

              {proposal.state === ProposalState.Queued && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4">Execute Proposal</h2>
                  <p className="text-sm text-gray-400 mb-4">
                    Timelock delay has passed. Execute to apply changes.
                  </p>
                  <button
                    onClick={handleExecute}
                    className="btn-primary w-full"
                    disabled={isPending || isConfirming}
                  >
                    Execute Proposal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Vote Modal */}
      {showVoteModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              Confirm Your Vote: {voteType === 1 ? 'For' : voteType === 0 ? 'Against' : 'Abstain'}
            </h2>

            <div className="mb-6">
              <label className="label">Reason (Optional)</label>
              <textarea
                className="input min-h-[100px]"
                placeholder="Explain your vote..."
                value={voteReason}
                onChange={(e) => setVoteReason(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowVoteModal(false)}
                className="btn-secondary flex-1"
                disabled={isPending || isConfirming}
              >
                Cancel
              </button>
              <button
                onClick={handleVote}
                className="btn-primary flex-1"
                disabled={isPending || isConfirming}
              >
                {isPending || isConfirming ? 'Voting...' : 'Confirm Vote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

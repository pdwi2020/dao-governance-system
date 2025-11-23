'use client';

import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useGovernanceToken } from '@/hooks/useGovernanceToken';
import { formatTokens, formatAddress, formatDate } from '@/utils/format';
import { ProposalState, getProposalStateLabel } from '@/lib/contracts';

// Mock activity data (in production, fetch from events or subgraph)
const mockActivity = {
  votescast: [
    {
      proposalId: '1',
      proposalTitle: 'Fund Community Development',
      vote: 'For',
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 2,
      votingPower: '50000',
    },
    {
      proposalId: '2',
      proposalTitle: 'Update Governance Parameters',
      vote: 'For',
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 7,
      votingPower: '50000',
    },
  ],
  proposalsCreated: [
    {
      proposalId: '3',
      title: 'Marketing Budget Allocation',
      status: ProposalState.Executed,
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 14,
    },
  ],
  delegationHistory: [
    {
      from: null,
      to: '0x1234567890123456789012345678901234567890',
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 30,
    },
  ],
};

export default function ActivityPage() {
  const { address, isConnected } = useAccount();
  const { balance, votingPower, delegate } = useGovernanceToken();

  const isDelegatedToSelf = delegate?.toLowerCase() === address?.toLowerCase();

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
              <Link href="/activity" className="text-primary-500">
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
          {/* Page Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
              My Activity
            </h1>
            <p className="text-gray-400 text-lg">
              Your governance participation history
            </p>
          </div>

          {!isConnected ? (
            <div className="card text-center py-16">
              <p className="text-gray-400 mb-4">Connect your wallet to view your activity</p>
              <ConnectButton />
            </div>
          ) : (
            <>
              {/* User Stats Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="card text-center">
                  <p className="text-3xl font-bold text-primary-500">{mockActivity.votescast.length}</p>
                  <p className="text-gray-400 text-sm">Votes Cast</p>
                </div>
                <div className="card text-center">
                  <p className="text-3xl font-bold text-purple-500">{mockActivity.proposalsCreated.length}</p>
                  <p className="text-gray-400 text-sm">Proposals Created</p>
                </div>
                <div className="card text-center">
                  <p className="text-3xl font-bold text-green-500">
                    {votingPower ? formatTokens(votingPower, 0) : '0'}
                  </p>
                  <p className="text-gray-400 text-sm">Voting Power</p>
                </div>
                <div className="card text-center">
                  <p className="text-xl font-bold text-blue-500 mt-1">
                    {isDelegatedToSelf ? 'Self' : delegate ? 'Delegated' : 'None'}
                  </p>
                  <p className="text-gray-400 text-sm">Delegation</p>
                </div>
              </div>

              {/* Activity Tabs */}
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Votes Cast */}
                <div className="card lg:col-span-2">
                  <h2 className="text-2xl font-bold mb-6">Votes Cast</h2>

                  {mockActivity.votescast.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-400 mb-4">No votes cast yet</p>
                      <Link href="/proposals" className="btn-primary">
                        Browse Proposals
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mockActivity.votescast.map((vote, index) => (
                        <Link
                          key={index}
                          href={`/proposals/${vote.proposalId}`}
                          className="block p-4 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-primary-500 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold mb-1">{vote.proposalTitle}</h3>
                              <p className="text-sm text-gray-400">Proposal #{vote.proposalId}</p>
                            </div>
                            <div className="text-right">
                              <span className={`badge ${
                                vote.vote === 'For' ? 'badge-active' :
                                vote.vote === 'Against' ? 'badge-defeated' :
                                'bg-gray-500/10 text-gray-500 border-gray-500/20'
                              }`}>
                                {vote.vote}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{formatDate(vote.timestamp)}</span>
                            <span>{(parseInt(vote.votingPower) / 1000).toFixed(0)}K voting power</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Proposals Created */}
                <div className="card">
                  <h2 className="text-2xl font-bold mb-6">Proposals Created</h2>

                  {mockActivity.proposalsCreated.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-400 text-sm mb-4">No proposals created</p>
                      <Link href="/proposals/create" className="btn-primary text-sm">
                        Create Proposal
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mockActivity.proposalsCreated.map((proposal) => (
                        <Link
                          key={proposal.proposalId}
                          href={`/proposals/${proposal.proposalId}`}
                          className="block p-4 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-primary-500 transition-colors"
                        >
                          <h3 className="font-semibold mb-2 text-sm">{proposal.title}</h3>
                          <div className="flex items-center justify-between">
                            <span className={`badge badge-${
                              proposal.status === ProposalState.Active ? 'active' :
                              proposal.status === ProposalState.Executed ? 'executed' :
                              'succeeded'
                            } text-xs`}>
                              {getProposalStateLabel(proposal.status)}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDate(proposal.timestamp)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Delegation History */}
              <div className="card mt-6">
                <h2 className="text-2xl font-bold mb-6">Delegation History</h2>

                {mockActivity.delegationHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400 mb-4">No delegation history</p>
                    <Link href="/delegate" className="btn-primary">
                      Manage Delegation
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {mockActivity.delegationHistory.map((delegation, index) => (
                      <div
                        key={index}
                        className="p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-gray-500">→</span>
                            <div>
                              <p className="text-sm font-semibold">
                                Delegated to {
                                  delegation.to.toLowerCase() === address?.toLowerCase()
                                    ? 'yourself'
                                    : formatAddress(delegation.to)
                                }
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {formatDate(delegation.timestamp)}
                              </p>
                            </div>
                          </div>
                          <span className="badge badge-active text-xs">Active</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-3 gap-6 mt-8">
                <Link href="/proposals" className="card hover:border-primary-500 transition-all cursor-pointer">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <span>🗳️</span>
                    Vote on Proposals
                  </h3>
                  <p className="text-sm text-gray-400">
                    Browse active proposals and cast your vote
                  </p>
                </Link>

                <Link href="/proposals/create" className="card hover:border-primary-500 transition-all cursor-pointer">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <span>📝</span>
                    Create Proposal
                  </h3>
                  <p className="text-sm text-gray-400">
                    Submit a new governance proposal
                  </p>
                </Link>

                <Link href="/delegate" className="card hover:border-primary-500 transition-all cursor-pointer">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <span>👥</span>
                    Manage Delegation
                  </h3>
                  <p className="text-sm text-gray-400">
                    Change your voting power delegation
                  </p>
                </Link>
              </div>

              {/* Participation Score (Optional) */}
              <div className="mt-6 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
                <h3 className="font-semibold mb-4 text-lg">Participation Score</h3>
                <div className="flex items-center gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-full border-4 border-primary-500 flex items-center justify-center">
                      <span className="text-2xl font-bold text-primary-500">
                        {mockActivity.votescast.length > 0 ? Math.min(100, mockActivity.votescast.length * 30) : 0}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-300 mb-2">
                      Your participation score is based on votes cast, proposals created, and delegation activity.
                    </p>
                    <div className="flex gap-3 text-xs">
                      <span className="text-green-500">✓ {mockActivity.votescast.length} Votes</span>
                      <span className="text-blue-500">✓ {mockActivity.proposalsCreated.length} Proposals</span>
                      <span className="text-purple-500">✓ {delegate ? 'Delegated' : 'Not Delegated'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

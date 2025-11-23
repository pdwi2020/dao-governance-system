'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { ProposalState, getProposalStateLabel, getProposalStateColor } from '@/lib/contracts';

// Mock proposals for display (in production, fetch from events or subgraph)
const mockProposals = [
  {
    id: '1',
    title: 'Fund Community Development',
    description: 'Allocate 10 ETH from treasury for community development initiatives',
    proposer: '0x1234...5678',
    state: ProposalState.Active,
    forVotes: '150000',
    againstVotes: '25000',
    abstainVotes: '5000',
    startBlock: 12345,
    endBlock: 12845,
  },
  {
    id: '2',
    title: 'Update Governance Parameters',
    description: 'Increase voting period from 7 to 10 days',
    proposer: '0xabcd...efgh',
    state: ProposalState.Succeeded,
    forVotes: '500000',
    againstVotes: '50000',
    abstainVotes: '10000',
    startBlock: 12000,
    endBlock: 12500,
  },
  {
    id: '3',
    title: 'Marketing Budget Allocation',
    description: 'Approve 5 ETH for Q1 marketing campaigns',
    proposer: '0x9876...4321',
    state: ProposalState.Executed,
    forVotes: '300000',
    againstVotes: '75000',
    abstainVotes: '15000',
    startBlock: 11500,
    endBlock: 12000,
  },
];

type FilterType = 'all' | 'active' | 'succeeded' | 'executed' | 'defeated';

export default function ProposalsPage() {
  const { isConnected } = useAccount();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProposals = mockProposals.filter((proposal) => {
    // Filter by status
    if (filter !== 'all') {
      const stateMatches =
        (filter === 'active' && proposal.state === ProposalState.Active) ||
        (filter === 'succeeded' && proposal.state === ProposalState.Succeeded) ||
        (filter === 'executed' && proposal.state === ProposalState.Executed) ||
        (filter === 'defeated' && proposal.state === ProposalState.Defeated);
      if (!stateMatches) return false;
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        proposal.title.toLowerCase().includes(query) ||
        proposal.description.toLowerCase().includes(query) ||
        proposal.id.includes(query)
      );
    }

    return true;
  });

  const activeCount = mockProposals.filter(p => p.state === ProposalState.Active).length;
  const succeededCount = mockProposals.filter(p => p.state === ProposalState.Succeeded).length;
  const executedCount = mockProposals.filter(p => p.state === ProposalState.Executed).length;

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
              <Link href="/proposals" className="text-primary-500">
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
        {/* Page Header */}
        <div className="mb-12 flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
              Proposals
            </h1>
            <p className="text-gray-400 text-lg">
              View and vote on governance proposals
            </p>
          </div>
          {isConnected && (
            <Link href="/proposals/create" className="btn-primary">
              Create Proposal
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary-500">{mockProposals.length}</p>
            <p className="text-gray-400 text-sm">Total Proposals</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-500">{activeCount}</p>
            <p className="text-gray-400 text-sm">Active</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-500">{succeededCount}</p>
            <p className="text-gray-400 text-sm">Succeeded</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-600">{executedCount}</p>
            <p className="text-gray-400 text-sm">Executed</p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="card mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="label text-sm">Search Proposals</label>
              <input
                type="text"
                className="input"
                placeholder="Search by title, description, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter */}
            <div>
              <label className="label text-sm">Filter by Status</label>
              <select
                className="input"
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
              >
                <option value="all">All Proposals</option>
                <option value="active">Active</option>
                <option value="succeeded">Succeeded</option>
                <option value="executed">Executed</option>
                <option value="defeated">Defeated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Proposals List */}
        {filteredProposals.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-gray-400 text-lg mb-2">No proposals found</p>
            <p className="text-gray-500 text-sm mb-6">
              {searchQuery || filter !== 'all'
                ? 'Try adjusting your filters'
                : 'Be the first to create a proposal!'}
            </p>
            {isConnected && (
              <Link href="/proposals/create" className="btn-primary">
                Create Proposal
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProposals.map((proposal) => {
              const totalVotes = parseInt(proposal.forVotes) + parseInt(proposal.againstVotes) + parseInt(proposal.abstainVotes);
              const forPercentage = totalVotes > 0 ? (parseInt(proposal.forVotes) / totalVotes * 100).toFixed(1) : '0';
              const againstPercentage = totalVotes > 0 ? (parseInt(proposal.againstVotes) / totalVotes * 100).toFixed(1) : '0';

              return (
                <Link
                  key={proposal.id}
                  href={`/proposals/${proposal.id}`}
                  className="card hover:border-primary-500 transition-all cursor-pointer block"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold">{proposal.title}</h3>
                        <span className={`badge badge-${proposal.state === ProposalState.Active ? 'active' : proposal.state === ProposalState.Succeeded ? 'succeeded' : proposal.state === ProposalState.Executed ? 'executed' : 'defeated'}`}>
                          {getProposalStateLabel(proposal.state)}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mb-2">{proposal.description}</p>
                      <p className="text-gray-500 text-xs">
                        Proposed by {proposal.proposer}
                      </p>
                    </div>
                  </div>

                  {/* Vote Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-500">For: {forPercentage}%</span>
                      <span className="text-red-500">Against: {againstPercentage}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div className="h-full flex">
                        <div
                          className="bg-green-500"
                          style={{ width: `${forPercentage}%` }}
                        />
                        <div
                          className="bg-red-500"
                          style={{ width: `${againstPercentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{(parseInt(proposal.forVotes) / 1000).toFixed(0)}K votes</span>
                      <span>{(totalVotes / 1000).toFixed(0)}K total</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
          <h3 className="font-semibold mb-4 text-lg">Proposal Lifecycle</h3>
          <div className="grid md:grid-cols-5 gap-4 text-sm text-gray-300">
            <div>
              <p className="font-semibold text-yellow-500 mb-1">Pending</p>
              <p>Waiting for voting delay (1 day)</p>
            </div>
            <div>
              <p className="font-semibold text-green-500 mb-1">Active</p>
              <p>Voting period (7 days)</p>
            </div>
            <div>
              <p className="font-semibold text-blue-500 mb-1">Succeeded</p>
              <p>Passed, ready to queue</p>
            </div>
            <div>
              <p className="font-semibold text-purple-500 mb-1">Queued</p>
              <p>In timelock (2 days)</p>
            </div>
            <div>
              <p className="font-semibold text-green-600 mb-1">Executed</p>
              <p>Changes applied</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

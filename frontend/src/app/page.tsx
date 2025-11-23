'use client';

import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useGovernanceToken } from '@/hooks/useGovernanceToken';
import { useGovernor } from '@/hooks/useGovernor';
import { useTreasury } from '@/hooks/useTreasury';
import { formatTokens, formatCompactNumber } from '@/utils/format';

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const { balance, totalSupply, votingPower, delegate } = useGovernanceToken();
  const { proposalThreshold, quorum, votingDelay, votingPeriod } = useGovernor();
  const { balance: treasuryBalance, requiredApprovals, signers } = useTreasury();

  const votingPowerPercentage = totalSupply && votingPower
    ? ((Number(votingPower) / Number(totalSupply)) * 100).toFixed(4)
    : '0';

  const isDelegated = delegate && delegate.toLowerCase() === address?.toLowerCase();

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
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
            Welcome to DAO Governance
          </h1>
          <p className="text-gray-400 text-lg">
            Participate in decentralized decision-making
          </p>
        </div>

        {isConnected ? (
          <>
            {/* User Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="card text-center">
                <p className="text-gray-400 text-sm mb-1">Your Balance</p>
                <p className="text-3xl font-bold text-primary-500">
                  {balance ? formatTokens(balance, 0) : '0'}
                </p>
                <p className="text-gray-500 text-xs">DGOV Tokens</p>
              </div>

              <div className="card text-center">
                <p className="text-gray-400 text-sm mb-1">Voting Power</p>
                <p className="text-3xl font-bold text-purple-500">
                  {votingPower ? formatTokens(votingPower, 0) : '0'}
                </p>
                <p className="text-gray-500 text-xs">{votingPowerPercentage}% of total</p>
              </div>

              <div className="card text-center">
                <p className="text-gray-400 text-sm mb-1">Delegation</p>
                <p className="text-xl font-bold text-green-500 mt-2">
                  {isDelegated ? 'Self' : delegate ? 'Delegated' : 'None'}
                </p>
                {!isDelegated && (
                  <Link href="/delegate" className="text-primary-400 text-xs hover:underline mt-1 block">
                    Delegate Now
                  </Link>
                )}
              </div>

              <div className="card text-center">
                <p className="text-gray-400 text-sm mb-1">Treasury</p>
                <p className="text-3xl font-bold text-blue-500">
                  {treasuryBalance ? formatTokens(treasuryBalance, 2) : '0'}
                </p>
                <p className="text-gray-500 text-xs">ETH</p>
              </div>
            </div>

            {/* Governance Parameters */}
            <div className="card mb-8">
              <h2 className="text-2xl font-bold mb-6">Governance Parameters</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Proposal Threshold</p>
                  <p className="text-xl font-semibold">
                    {proposalThreshold ? formatTokens(proposalThreshold, 0) : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Quorum Required</p>
                  <p className="text-xl font-semibold">
                    {quorum ? formatTokens(quorum, 0) : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Voting Delay</p>
                  <p className="text-xl font-semibold">
                    {votingDelay ? `${Number(votingDelay) / 86400} days` : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Voting Period</p>
                  <p className="text-xl font-semibold">
                    {votingPeriod ? `${Number(votingPeriod) / 86400} days` : '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6">
              <Link href="/proposals/create" className="card hover:border-primary-500 transition-all cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>📝</span>
                  Create Proposal
                </h3>
                <p className="text-sm text-gray-400">
                  Submit a new governance proposal for the DAO to vote on
                </p>
              </Link>

              <Link href="/proposals" className="card hover:border-primary-500 transition-all cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>🗳️</span>
                  View Proposals
                </h3>
                <p className="text-sm text-gray-400">
                  Browse all proposals and cast your vote on active ones
                </p>
              </Link>

              <Link href="/delegate" className="card hover:border-primary-500 transition-all cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>👥</span>
                  Manage Delegation
                </h3>
                <p className="text-sm text-gray-400">
                  Delegate your voting power or vote yourself
                </p>
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-3xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-gray-400 mb-8">
              Connect your wallet to participate in DAO governance
            </p>
            <ConnectButton />
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
          <h3 className="font-semibold mb-4 text-lg">How Governance Works</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
            <div>
              <p className="font-semibold text-white mb-2">1. Delegate</p>
              <p>Delegate your voting power to yourself or a representative to participate in governance.</p>
            </div>
            <div>
              <p className="font-semibold text-white mb-2">2. Propose</p>
              <p>Create proposals if you meet the threshold. Proposals go through voting delay then voting period.</p>
            </div>
            <div>
              <p className="font-semibold text-white mb-2">3. Execute</p>
              <p>Passed proposals are queued in timelock for 2 days then executed automatically.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

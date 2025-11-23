'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useGovernanceToken } from '@/hooks/useGovernanceToken';
import { formatTokens, formatAddress, formatCompactNumber } from '@/utils/format';
import toast from 'react-hot-toast';

export default function DelegatePage() {
  const { address, isConnected } = useAccount();
  const {
    balance,
    totalSupply,
    delegate: currentDelegate,
    votingPower,
    delegateVotingPower,
    isPending,
    isConfirming,
  } = useGovernanceToken();

  const [delegateAddress, setDelegateAddress] = useState('');

  const isDelegatedToSelf = currentDelegate?.toLowerCase() === address?.toLowerCase();
  const votingPowerPercentage = totalSupply && votingPower
    ? ((Number(votingPower) / Number(totalSupply)) * 100).toFixed(4)
    : '0';

  const handleDelegate = async (to: string) => {
    try {
      await delegateVotingPower(to as `0x${string}`);
      toast.success(to === address ? 'Delegated to yourself!' : 'Delegation successful!');
      setDelegateAddress('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delegate');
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
              <Link href="/delegate" className="text-primary-500">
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
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
              Delegate Voting Power
            </h1>
            <p className="text-gray-400 text-lg">
              Manage your voting power delegation
            </p>
          </div>

          {!isConnected ? (
            <div className="card text-center py-16">
              <p className="text-gray-400 mb-4">Connect your wallet to manage delegation</p>
              <ConnectButton />
            </div>
          ) : (
            <>
              {/* Current Status */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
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
                  <p className="text-gray-400 text-sm mb-1">Delegation Status</p>
                  <p className="text-xl font-bold text-green-500 mt-2">
                    {currentDelegate ? (isDelegatedToSelf ? 'Self' : 'Delegated') : 'Not Delegated'}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {currentDelegate && !isDelegatedToSelf ? formatAddress(currentDelegate) : ''}
                  </p>
                </div>
              </div>

              {/* Delegate to Self */}
              <div className="card mb-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">Delegate to Yourself</h2>
                    <p className="text-gray-400 text-sm mb-4">
                      Enable your voting power by delegating to yourself. This is required to vote on proposals.
                    </p>
                    {isDelegatedToSelf && (
                      <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-500 px-3 py-1 rounded-full text-sm">
                        <span>✓</span>
                        <span>Already delegated to yourself</span>
                      </div>
                    )}
                  </div>
                  {!isDelegatedToSelf && (
                    <button
                      onClick={() => address && handleDelegate(address)}
                      className="btn-primary"
                      disabled={!address || isPending || isConfirming}
                    >
                      {isPending || isConfirming ? 'Delegating...' : 'Delegate to Self'}
                    </button>
                  )}
                </div>
              </div>

              {/* Delegate to Another Address */}
              <div className="card mb-6">
                <h2 className="text-2xl font-bold mb-4">Delegate to Another Address</h2>
                <p className="text-gray-400 text-sm mb-6">
                  Transfer your voting power to a representative you trust. You can change or revoke delegation at any time.
                </p>

                <div className="flex gap-3">
                  <input
                    type="text"
                    className="input flex-1"
                    placeholder="0x... (delegate address)"
                    value={delegateAddress}
                    onChange={(e) => setDelegateAddress(e.target.value)}
                  />
                  <button
                    onClick={() => handleDelegate(delegateAddress)}
                    className="btn-primary"
                    disabled={!delegateAddress || isPending || isConfirming}
                  >
                    {isPending || isConfirming ? 'Delegating...' : 'Delegate'}
                  </button>
                </div>

                {delegateAddress && delegateAddress.toLowerCase() === address?.toLowerCase() && (
                  <p className="text-yellow-500 text-sm mt-2">
                    ⚠️ This is your own address. Use "Delegate to Self" button above instead.
                  </p>
                )}
              </div>

              {/* Current Delegation Info */}
              {currentDelegate && currentDelegate !== address && (
                <div className="card bg-blue-500/10 border-blue-500/20">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <span>ℹ️</span>
                    Currently Delegated
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Delegate Address:</span>
                      <span className="font-mono">{currentDelegate}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Your Voting Power:</span>
                      <span className="font-semibold">{votingPower ? formatTokens(votingPower, 0) : '0'} votes</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-4">
                    Your delegate can vote on your behalf. You retain ownership of your tokens and can revoke delegation anytime.
                  </p>
                </div>
              )}

              {/* Info Sections */}
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <div className="card">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <span>💡</span>
                    Why Delegate?
                  </h3>
                  <ul className="text-sm text-gray-400 space-y-2">
                    <li>• <strong>Required to vote:</strong> Must delegate to participate</li>
                    <li>• <strong>Delegation is flexible:</strong> Change anytime, no lock-up</li>
                    <li>• <strong>Maintain ownership:</strong> Keep full control of your tokens</li>
                    <li>• <strong>Support representatives:</strong> Empower trusted community members</li>
                  </ul>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <span>🔒</span>
                    Security Notes
                  </h3>
                  <ul className="text-sm text-gray-400 space-y-2">
                    <li>• Delegates can only vote, not transfer your tokens</li>
                    <li>• You can revoke delegation instantly</li>
                    <li>• Your tokens remain in your wallet</li>
                    <li>• Voting power updates after each delegation change</li>
                  </ul>
                </div>
              </div>

              {/* How It Works */}
              <div className="mt-6 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
                <h3 className="font-semibold mb-4 text-lg">How Delegation Works</h3>
                <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
                  <div>
                    <p className="font-semibold text-white mb-2">1. Choose Delegate</p>
                    <p>Select yourself or another address to receive your voting power.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-2">2. Sign Transaction</p>
                    <p>Confirm the delegation transaction in your wallet.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-2">3. Vote Enabled</p>
                    <p>Your delegate can now vote with your power on all proposals.</p>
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

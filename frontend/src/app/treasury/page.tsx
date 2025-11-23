'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { useTreasury, useTreasuryProposal } from '@/hooks/useTreasury';
import { formatTokens, formatAddress, formatDate } from '@/utils/format';
import toast from 'react-hot-toast';
import { parseEther, zeroAddress } from 'viem';

// Mock treasury proposals
const mockTreasuryProposals = [
  {
    id: 0,
    proposer: '0x1234...5678',
    recipient: '0xabcd...efgh',
    amount: '5000000000000000000', // 5 ETH
    token: zeroAddress,
    description: 'Q1 Marketing Budget',
    approvalCount: 2,
    executed: false,
  },
  {
    id: 1,
    proposer: '0x9876...4321',
    recipient: '0xdef0...1234',
    amount: '3000000000000000000', // 3 ETH
    token: zeroAddress,
    description: 'Community Event Sponsorship',
    approvalCount: 3,
    executed: true,
  },
];

export default function TreasuryPage() {
  const { address, isConnected } = useAccount();
  const {
    balance,
    signers,
    requiredApprovals,
    createProposal,
    approveProposal,
    isPending,
    isConfirming,
  } = useTreasury();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const isSigner = signers?.some(s => s.toLowerCase() === address?.toLowerCase());

  const handleCreateProposal = async () => {
    if (!recipient || !amount || !description) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await createProposal(
        recipient as `0x${string}`,
        parseEther(amount),
        zeroAddress,
        description
      );

      toast.success('Treasury proposal created!');
      setShowCreateModal(false);
      setRecipient('');
      setAmount('');
      setDescription('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create proposal');
    }
  };

  const handleApprove = async (proposalId: number) => {
    try {
      await approveProposal(BigInt(proposalId));
      toast.success('Proposal approved!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve proposal');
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
              <Link href="/treasury" className="text-primary-500">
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
          {/* Page Header */}
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
                Treasury
              </h1>
              <p className="text-gray-400 text-lg">
                Manage DAO funds with multi-signature approval
              </p>
            </div>
            {isSigner && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                Create Spending Proposal
              </button>
            )}
          </div>

          {/* Treasury Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card text-center">
              <p className="text-gray-400 text-sm mb-1">Total Balance</p>
              <p className="text-4xl font-bold text-primary-500">
                {balance ? formatTokens(balance, 4) : '0'}
              </p>
              <p className="text-gray-500 text-xs">ETH</p>
            </div>

            <div className="card text-center">
              <p className="text-gray-400 text-sm mb-1">Signers</p>
              <p className="text-4xl font-bold text-purple-500">
                {signers?.length || 0}
              </p>
              <p className="text-gray-500 text-xs">Multi-sig Members</p>
            </div>

            <div className="card text-center">
              <p className="text-gray-400 text-sm mb-1">Required Approvals</p>
              <p className="text-4xl font-bold text-blue-500">
                {requiredApprovals?.toString() || '0'}
              </p>
              <p className="text-gray-500 text-xs">of {signers?.length || 0}</p>
            </div>
          </div>

          {/* Signers List */}
          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-4">Multi-sig Signers</h2>
            <div className="space-y-2">
              {signers?.map((signer, index) => (
                <div
                  key={signer}
                  className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-gray-500 text-sm">#{index + 1}</span>
                    <span className="font-mono">{signer}</span>
                  </div>
                  {signer.toLowerCase() === address?.toLowerCase() && (
                    <span className="badge badge-active">You</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Spending Proposals */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Spending Proposals</h2>

            {mockTreasuryProposals.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400 mb-4">No spending proposals yet</p>
                {isSigner && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                  >
                    Create First Proposal
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {mockTreasuryProposals.map((proposal) => {
                  const needsApprovals = (requiredApprovals || 0) - proposal.approvalCount;
                  const canExecute = proposal.approvalCount >= (requiredApprovals || 0);

                  return (
                    <div
                      key={proposal.id}
                      className="p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{proposal.description}</h3>
                          <p className="text-sm text-gray-400">
                            Proposed by {proposal.proposer}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary-500">
                            {(parseInt(proposal.amount) / 1e18).toFixed(2)} ETH
                          </p>
                          <p className="text-sm text-gray-400">
                            To: {formatAddress(proposal.recipient)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-700">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-sm text-gray-400">Approvals: </span>
                            <span className="font-semibold">
                              {proposal.approvalCount}/{requiredApprovals}
                            </span>
                          </div>
                          {proposal.executed ? (
                            <span className="badge badge-executed">Executed</span>
                          ) : canExecute ? (
                            <span className="badge badge-succeeded">Ready to Execute</span>
                          ) : (
                            <span className="badge badge-pending">
                              Needs {needsApprovals} more
                            </span>
                          )}
                        </div>

                        {!proposal.executed && isSigner && (
                          <button
                            onClick={() => handleApprove(proposal.id)}
                            className="btn-primary text-sm px-4 py-2"
                            disabled={isPending || isConfirming}
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="mt-8 card bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
            <h3 className="font-semibold mb-4 text-lg">How Treasury Works</h3>
            <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
              <div>
                <p className="font-semibold text-white mb-2">1. Propose</p>
                <p>Any signer can create a spending proposal with recipient and amount.</p>
              </div>
              <div>
                <p className="font-semibold text-white mb-2">2. Approve</p>
                <p>Other signers review and approve. Requires {requiredApprovals?.toString()} of {signers?.length} approvals.</p>
              </div>
              <div>
                <p className="font-semibold text-white mb-2">3. Execute</p>
                <p>Once threshold is reached, proposal automatically executes and funds are sent.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Create Proposal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Create Spending Proposal</h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="label">Recipient Address</label>
                <input
                  type="text"
                  className="input"
                  placeholder="0x..."
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Amount (ETH)</label>
                <input
                  type="number"
                  className="input"
                  placeholder="0.0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  step="0.001"
                  min="0"
                />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  className="input min-h-[100px]"
                  placeholder="Purpose of this spending..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary flex-1"
                disabled={isPending || isConfirming}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProposal}
                className="btn-primary flex-1"
                disabled={!recipient || !amount || !description || isPending || isConfirming}
              >
                {isPending || isConfirming ? 'Creating...' : 'Create Proposal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

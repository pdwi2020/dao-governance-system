# DAO Governance Frontend

Modern Next.js 14 frontend for the DAO Governance System with full Web3 integration.

## 🌟 Features

### Pages
- **Dashboard** - Governance overview, user stats, quick actions
- **Proposals** - Browse all governance proposals
- **Create Proposal** - Submit new proposals
- **Proposal Detail** - Vote on proposals, view results
- **Treasury** - Multi-sig treasury management
- **Delegate** - Manage voting power delegation
- **My Activity** - User's governance history

### Functionality
- ✅ Wallet connection (RainbowKit)
- ✅ Multi-chain support (Sepolia, Mumbai, Hardhat)
- ✅ Token delegation
- ✅ Proposal creation and voting
- ✅ Treasury proposal management
- ✅ Real-time vote tracking
- ✅ Transaction state management
- ✅ Error handling with toast notifications

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MetaMask or compatible wallet
- Testnet ETH (Sepolia/Mumbai)

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Add your WalletConnect Project ID
# NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
# Build
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Pages
│   │   ├── page.tsx           # Dashboard
│   │   ├── proposals/         # Proposals pages
│   │   ├── treasury/          # Treasury page
│   │   ├── delegate/          # Delegation page
│   │   └── activity/          # Activity page
│   ├── components/            # Reusable components
│   ├── hooks/                 # Custom hooks
│   │   ├── useGovernanceToken.ts
│   │   ├── useGovernor.ts
│   │   ├── useTreasury.ts
│   │   └── useQuadraticVoting.ts
│   ├── lib/                   # Configuration
│   │   ├── wagmi.ts          # Wagmi config
│   │   └── contracts.ts       # Contract ABIs
│   └── utils/                 # Utilities
│       ├── format.ts          # Formatting helpers
│       └── governance.ts      # Governance helpers
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

## 🔧 Configuration

### Contract Addresses

Update `src/lib/contracts.ts` with your deployed contract addresses:

```typescript
export const CONTRACTS = {
  11155111: { // Sepolia
    GovernanceToken: '0xYourAddress',
    DAOGovernor: '0xYourAddress',
    // ...
  },
  // ...
};
```

### Environment Variables

```bash
# WalletConnect Project ID (required)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# Contract Addresses (optional, can use contracts.ts)
NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_DAO_GOVERNOR_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_DAO_TIMELOCK_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_TREASURY_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_QUADRATIC_VOTING_ADDRESS_SEPOLIA=0x...
```

## 🎨 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Web3**: Wagmi v2, Viem
- **Wallet**: RainbowKit
- **State**: React Query (TanStack Query)
- **Notifications**: React Hot Toast

## 📚 Usage Guide

### 1. Connect Wallet

Click "Connect Wallet" and select your preferred wallet. Switch to Sepolia or Mumbai testnet.

### 2. Get Governance Tokens

If you don't have tokens:
- Contact the DAO treasury
- Participate in airdrops
- Receive delegation

### 3. Delegate Voting Power

Go to **Delegate** page:
- Delegate to yourself to vote directly
- Or delegate to a representative

### 4. Participate in Governance

**Create Proposal:**
1. Go to **Create Proposal**
2. Fill in title and description
3. Optionally add on-chain actions
4. Submit proposal

**Vote on Proposal:**
1. Go to **Proposals**
2. Click on active proposal
3. Choose For, Against, or Abstain
4. Optionally add reason
5. Submit vote

**Manage Treasury:**
1. Go to **Treasury**
2. Create spending proposal (if you're a signer)
3. Approve proposals from other signers
4. Execute when threshold reached

## 🔍 Features Explained

### Delegation

Delegation is **required** to participate in governance:
- You must delegate to yourself or others to activate voting power
- Delegation is instant and free
- You can change delegation anytime
- Your tokens remain in your wallet

### Proposal Lifecycle

1. **Pending** (1 day) - Voting delay period
2. **Active** (7 days) - Voting period
3. **Succeeded/Defeated** - Based on votes
4. **Queued** (2 days) - Timelock delay
5. **Executed** - Changes applied

### Treasury Multi-sig

- Requires M-of-N approvals (default: 3 of 5)
- Any signer can create spending proposal
- Other signers must approve
- Executes automatically when threshold reached

## 🐛 Troubleshooting

### Wallet Not Connecting
- Ensure you're on supported network (Sepolia/Mumbai)
- Clear browser cache
- Try different wallet

### Transactions Failing
- Check you have enough ETH for gas
- Verify you have sufficient governance tokens
- Ensure you've delegated voting power

### Contract Not Found
- Verify contracts are deployed on current network
- Check contract addresses in `contracts.ts`
- Ensure network is supported

## 📖 API Reference

### Hooks

#### `useGovernanceToken()`
```typescript
const {
  balance,           // User's token balance
  totalSupply,       // Total token supply
  delegate,          // Current delegate address
  votingPower,       // User's voting power
  delegateVotingPower, // Function to delegate
  isPending,         // Transaction pending
  isConfirming,      // Transaction confirming
  isSuccess,         // Transaction success
} = useGovernanceToken();
```

#### `useGovernor()`
```typescript
const {
  votingDelay,       // Voting delay in seconds
  votingPeriod,      // Voting period in seconds
  proposalThreshold, // Tokens needed to propose
  quorum,            // Quorum required
  propose,           // Create proposal
  castVote,          // Vote on proposal
  queue,             // Queue proposal
  execute,           // Execute proposal
  isPending,
  isConfirming,
  isSuccess,
} = useGovernor();
```

#### `useTreasury()`
```typescript
const {
  balance,           // Treasury ETH balance
  signers,           // Multi-sig signers
  requiredApprovals, // Approvals needed
  createProposal,    // Create spending proposal
  approveProposal,   // Approve proposal
  executeProposal,   // Execute proposal
  isPending,
  isConfirming,
  isSuccess,
} = useTreasury();
```

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy
```

### Docker

```bash
# Build image
docker build -t dao-frontend .

# Run container
docker run -p 3000:3000 dao-frontend
```

## 📝 License

MIT

## 👤 Author

**Paritosh Dwivedi**
- GitHub: [@pdwi2020](https://github.com/pdwi2020)
- LinkedIn: [paritosh-dwivedi-792120308](https://www.linkedin.com/in/paritosh-dwivedi-792120308/)

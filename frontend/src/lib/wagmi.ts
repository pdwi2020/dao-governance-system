import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia, polygonMumbai, hardhat } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'DAO Governance',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [
    sepolia,
    polygonMumbai,
    ...(process.env.NODE_ENV === 'development' ? [hardhat] : []),
  ],
  ssr: true,
});

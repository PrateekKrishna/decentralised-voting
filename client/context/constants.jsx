import abi from './ABI.json';

export const contractABI = abi.abi;
export const contractAddress =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0xbf5B6B537E8357D2e2B95FFA6f9D2b9A508447B8';

// Public endpoint used to show elections to visitors who have no wallet.
export const readOnlyRpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';

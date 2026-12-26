import abi from './ABI.json';

export const contractABI = abi.abi;
// Address printed by web3/scripts/deploy.js. Required: there is no default contract.
export const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
if (!contractAddress) throw new Error('NEXT_PUBLIC_CONTRACT_ADDRESS is not set');

// Public endpoint used to show elections to visitors who have no wallet.
export const readOnlyRpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';

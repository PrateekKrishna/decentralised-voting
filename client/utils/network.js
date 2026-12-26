export const SEPOLIA_CHAIN_ID = "0xaa36a7";

// Asks the wallet to move to Sepolia and throws if it does not. Call this before every wallet
// request: on mainnet a transaction would spend real ETH.
export async function ensureSepolia(ethereum) {
  const current = () => ethereum.request({ method: "eth_chainId" });
  if ((await current()) === SEPOLIA_CHAIN_ID) return;
  await ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: SEPOLIA_CHAIN_ID }],
  });
  if ((await current()) !== SEPOLIA_CHAIN_ID) {
    throw new Error("Switch MetaMask to the Sepolia test network to continue");
  }
}

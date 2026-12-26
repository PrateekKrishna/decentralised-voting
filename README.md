# Dection

A decentralised voting app. Elections, candidates and votes live in a smart contract on the Ethereum Sepolia test network, with no central database.

**Live demo:** https://dection-voting.vercel.app (browsing needs no wallet; voting needs MetaMask with Sepolia test ETH)

**Contract:** [`0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7`](https://sepolia.etherscan.io/address/0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7) on Sepolia

## Stack

Next.js, Ethers.js, Solidity 0.8.9, Hardhat, OpenZeppelin upgradeable proxies, Three.js.

## How it works

1. A voter registers an ID number and password. The contract ties that account to the wallet that registered it.
2. An organiser creates an election, adds candidates, then starts it.
3. Each registered ID can vote once, until the end date.
4. The organiser ends the election and anyone can read the tally.

## Limitations

This is a learning project, not a system for real elections. ID numbers are checked against a bundled list of 1,000 made-up numbers, not the real Aadhaar service. Transaction data on Ethereum is public, so votes are not secret: never enter a real Aadhaar number or a password you use elsewhere.

## Run locally

```bash
cd web3 && npm install && npm test     # contract tests
cd client && npm install && npm run dev
```

To deploy your own contract, run `node scripts/new-wallet.js` in `web3`, fund the address it prints with Sepolia ETH, and run `npx hardhat run scripts/deploy.js --network sepolia`. Then set `NEXT_PUBLIC_CONTRACT_ADDRESS` in `client/.env.local`.

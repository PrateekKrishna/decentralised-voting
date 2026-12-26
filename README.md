# Dection

A decentralised voting app. Elections, candidates and votes live in a smart contract on the Ethereum Sepolia test network, with no central database.

**Live demo:** https://dection-drab.vercel.app (needs MetaMask with Sepolia ETH)

The demo may run an earlier version of the site and contract than this repository.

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

To deploy your own contract, copy `web3/.env.example` to `web3/.env`, fill it in, and run `npx hardhat run scripts/deploy.js --network sepolia`. Then set `NEXT_PUBLIC_CONTRACT_ADDRESS` in `client/.env.local`.

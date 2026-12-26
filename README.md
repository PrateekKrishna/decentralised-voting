# Dection

A decentralised voting app. Elections, candidates and votes live in a smart contract on the Ethereum Sepolia test network. There is no backend server and no central database.

| | |
|---|---|
| **Live demo** | https://dection-voting.vercel.app |
| **Contract** | [`0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7`](https://sepolia.etherscan.io/address/0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7) on Sepolia |
| **Website** | Next.js 13, React 18, Ethers.js 5, Tailwind CSS, Three.js |
| **Contract tools** | Solidity 0.8.9, Hardhat, OpenZeppelin upgradeable proxies |

This is a learning project, not a system for real elections. See [Limitations](#limitations).

## Contents

- [Architecture](#architecture)
- [Try the demo](#try-the-demo)
- [How an election works](#how-an-election-works)
- [Smart contracts](#smart-contracts)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deploy your own copy](#deploy-your-own-copy)
- [Command reference](#command-reference)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)

## Architecture

```mermaid
flowchart LR
    V[Visitor] --> S[Next.js site on Vercel]
    S -- "read elections (no wallet)" --> R[Public Sepolia RPC]
    S -- "sign up, log in, vote, manage" --> M[MetaMask]
    M --> R
    R --> P[Proxy contract<br/>permanent address, holds the data]
    P -- delegates to --> I[UserInfo implementation<br/>holds the logic]
```

- **Reading** elections and results goes through a public RPC endpoint, so visitors can browse without a wallet.
- **Writing** (signing up, creating elections, voting) is a transaction that the user confirms in MetaMask and pays for with test ETH.
- **Network check:** before every wallet request the site asks MetaMask to switch to Sepolia and stops if it does not. This prevents spending real ETH on mainnet by mistake. See [`client/utils/network.js`](client/utils/network.js).

## Try the demo

You need [MetaMask](https://metamask.io/download/) and a little Sepolia test ETH, which is free from a faucet such as [Google Cloud's](https://cloud.google.com/application/web3/faucet/ethereum/sepolia). Use a separate wallet that holds no real money.

1. Open the [sign-up page](https://dection-voting.vercel.app/signup), click **Connect metamask** and approve the switch to Sepolia.
2. Enter a nickname, the sample ID shown on the page, a made-up password and a made-up date of birth. Note the ID and password.
3. Click **Sign Up**, check that MetaMask says Sepolia, and confirm.
4. Open **Dashboard**, choose an open election and click **Cast Vote** on a candidate.
5. Enter your password and confirm in MetaMask. Reload the dashboard to see the new total.

MetaMask may label the site as malicious. Its scanner gave the same result for made-up addresses on free hosts such as `vercel.app` and `github.io` when checked in December 2026, so the warning does not appear to be specific to this app.

## How an election works

```mermaid
stateDiagram-v2
    [*] --> PRESTART: createElection
    PRESTART --> PRESTART: addCandidates
    PRESTART --> ONGOING: startVoting
    ONGOING --> ONGOING: doVote
    ONGOING --> END: endVoting
    END --> [*]: getElectionResults
```

1. **Register.** The browser hashes the password with bcrypt and calls `createUser`. The contract stores the account under the hash of its ID number and links it to the wallet that sent the transaction.
2. **Log in.** The site calls `checkCredentials`, a free read. It succeeds only if the password hash matches **and** the call comes from the wallet that registered the account.
3. **Create.** Any registered user can create an election with a start date in the future and a later end date. That user becomes its organiser.
4. **Add candidates.** Only the organiser can do this, and only before voting starts.
5. **Start.** The organiser opens voting. The start date is informational: the contract does not open voting by itself.
6. **Vote.** Each registered ID can vote once per election, until the end date.
7. **End.** The organiser closes the election, and then anyone can read the results. Votes are refused after the end date, but results appear on the site only once the organiser ends the election.

## Smart contracts

| File | Purpose |
|---|---|
| [`Election.sol`](web3/contracts/Election.sol) | `ElectionInfo`: election data, phases, vote counting and read functions |
| [`User.sol`](web3/contracts/User.sol) | `UserInfo`: accounts and authentication. Inherits `ElectionInfo` and is the contract that gets deployed |
| `Contract.sol` | Empty template file, unused |

### Main functions

| Function | Who can call it | What it does |
|---|---|---|
| `createUser` | Anyone, once per ID | Registers an account and links it to the calling wallet |
| `checkCredentials` | Anyone (read) | Checks the password hash and calling wallet |
| `createElection` | Registered users | Creates an election in the `PRESTART` phase |
| `addCandidates` | Organiser, before voting | Adds a candidate |
| `startVoting` / `endVoting` | Organiser | Moves the election to the next phase |
| `doVote` | Registered users, once per election | Records a vote |
| `getAllElections` / `getElectionById` | Anyone (read) | Returns election details and total votes |
| `getElectionResults` | Anyone (read), after the end | Returns candidates and their votes |

### Security rules

- **Wallet binding.** Transaction data is public, so anyone can copy a password hash from the chain. Every authenticated call must therefore also come from the wallet that registered the account.
- **One vote per ID.** Each election records which ID hashes have voted.
- **Registered voters only.** An unknown ID has no linked wallet, so it always fails authentication.
- **One-time setup.** `initializer` cannot run twice, so nobody can reset the elections.

These rules are covered by [`web3/test/security.js`](web3/test/security.js).

### Upgradeable proxy

The contract is deployed behind an OpenZeppelin proxy. The proxy keeps a permanent address and all the data, and forwards calls to an implementation that holds the logic. The wallet that deployed it can replace the implementation, so users have to trust that wallet.

`web3/.openzeppelin/unknown-11155111.json` records the Sepolia deployment. It contains only public information. Keep it in Git, because OpenZeppelin uses it to check that an upgrade is safe.

## Project structure

```text
client/                  Next.js website
  context/index.jsx      Every contract call, shared through React context
  context/constants.jsx  Contract address and RPC settings
  context/ABI.json       Contract interface used by the website
  utils/network.js       Sepolia network check
  utils/aadhar.json      1,000 made-up ID numbers
  pages/                 Home and login, sign-up, dashboard, election, create election, add candidate, profile
web3/                    Hardhat project
  contracts/             Solidity source
  scripts/               Deployment and helper scripts
  test/                  Contract tests
```

## Run it locally

You need Git and a recent Node.js. It was last tested with Node.js 24; the scripts need at least 20.12.

```bash
git clone https://github.com/PrateekKrishna/decentralised-voting.git
cd decentralised-voting
```

**Run the contract tests.** These use a temporary local blockchain, so they need no wallet or test ETH.

```bash
cd web3
npm ci
npm test
```

**Run the website** against the live Sepolia contract:

```bash
cd ../client
npm ci
echo "NEXT_PUBLIC_CONTRACT_ADDRESS=0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7" > .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

| File | Variable | Required | Purpose |
|---|---|---|---|
| `client/.env.local` | `NEXT_PUBLIC_CONTRACT_ADDRESS` | Yes | Contract the website uses. It will not build without this |
| `client/.env.local` | `NEXT_PUBLIC_RPC_URL` | No | Sepolia endpoint for reads. Defaults to a public one |
| `web3/.env` | `SEPOLIA_RPC_URL` | To deploy | Sepolia endpoint for deployment |
| `web3/.env` | `DEPLOYER_PRIVATE_KEY` | To deploy | Key of the deployment wallet |

Git ignores both files. **Never commit `web3/.env`**: whoever has that key controls the contract. Back it up somewhere private.

## Deploy your own copy

### 1. Create and fund a wallet

```bash
cd web3
npm ci
node scripts/new-wallet.js
```

This saves a new private key to `web3/.env` and prints only the public address. Send Sepolia test ETH to that address from a faucet.

### 2. Deploy the contract

If this is a separate deployment, first delete `web3/.openzeppelin/unknown-11155111.json`. Otherwise OpenZeppelin reuses the recorded proxy admin, which belongs to the original wallet, and you will not be able to upgrade your contract.

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

The script prints the address of the new contract.

### 3. Add sample elections (optional)

```bash
CONTRACT_ADDRESS=0xYourContract npx hardhat run scripts/seed.js --network sepolia
```

This adds one open and one finished election, both labelled "Sample". It does nothing if the contract already has elections.

### 4. Deploy the website on Vercel

1. Import your fork at [vercel.com/new](https://vercel.com/new).
2. Set **Root Directory** to `client`. Vercel detects Next.js.
3. Add the environment variable `NEXT_PUBLIC_CONTRACT_ADDRESS` with your contract address.
4. Click **Deploy**.

After that, every push to `main` redeploys the site. If you change the environment variable, redeploy for it to take effect.

### After changing a contract

Run the tests, then regenerate the interface used by the website. From `web3`:

```bash
npx hardhat compile
node -e 'require("fs").writeFileSync("../client/context/ABI.json", JSON.stringify({abi: require("./artifacts/contracts/User.sol/UserInfo.json").abi}, null, 2))'
```

Deploy the new contract and update `NEXT_PUBLIC_CONTRACT_ADDRESS`. A new deployment starts empty.

## Command reference

| Folder | Command | What it does |
|---|---|---|
| `web3` | `npm test` | Runs all contract tests |
| `web3` | `npx hardhat compile` | Compiles the contracts |
| `web3` | `node scripts/new-wallet.js` | Creates a deployment wallet |
| `web3` | `npx hardhat run scripts/deploy.js --network sepolia` | Deploys the contract |
| `web3` | `npx hardhat run scripts/seed.js --network sepolia` | Adds sample elections. Needs `CONTRACT_ADDRESS` |
| `web3` | `node scripts/send-test-eth.js` | Sends 0.01 test ETH from the deployment wallet to an address you paste |
| `client` | `npm run dev` | Starts the website for development |
| `client` | `npm run build` | Creates a production build |
| `client` | `npm start` | Serves the production build |

## Troubleshooting

| Problem | What to do |
|---|---|
| `NEXT_PUBLIC_CONTRACT_ADDRESS is not set` | Add it to `client/.env.local`, or to the project settings on Vercel |
| Login fails with the right password | Switch MetaMask to the account you signed up with |
| Sign-up says "Something went wrong" | The ID may already be registered. Reload the page for another sample ID |
| MetaMask shows a balance of 0 | Turn on test networks in MetaMask and choose Sepolia |
| A second vote has no effect | Expected: each ID can vote once per election. The site does not show a message for this yet |
| Deployment hangs | The network fee may have risen above the fixed `gasPrice` in `web3/hardhat.config.js`. Raise it and try again |

## Limitations

- **Votes are not secret.** Transactions are public, so anyone can see which wallet and ID voted for which candidate, even before results appear on the site.
- **Personal details are public.** Names, dates of birth and password hashes are stored on the chain, and every password uses the same bcrypt salt. Never enter a real Aadhaar number, real personal details or a password you use elsewhere.
- **IDs are not verified.** They are checked only in the browser, against a bundled list of made-up numbers. One person can register several IDs, so this does not guarantee one vote per person.
- **Accounts cannot be recovered.** An account works only with the wallet that created it.
- **The deployer is trusted.** The deployment wallet can upgrade the contract.

## Credits

Built by a team. This repository is a fork of [thatrajaryan/decentralised-voting](https://github.com/thatrajaryan/decentralised-voting) and keeps the full commit history.

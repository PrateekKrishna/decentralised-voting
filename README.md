# Dection

A decentralised voting app. Elections, candidates and votes live in a smart contract on the Ethereum Sepolia test network. There is no backend server and no central database.

| | |
|---|---|
| **Live demo** | https://dection-voting.vercel.app |
| **Contract** | [`0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7`](https://sepolia.etherscan.io/address/0xaCd0eE40AFE1Ea7c91f9Ffd6BfDfeCA4f70Ef0A7) on Sepolia |
| **Website** | Next.js 13, React 18, Ethers.js 5, Tailwind CSS, Three.js |
| **Contract tools** | Solidity 0.8.9, Hardhat, OpenZeppelin upgradeable proxies |

This is a learning project, not a system for real elections. See [Limitations](#limitations).

**Never used a blockchain before?** Begin with [New to web3? Start here](#new-to-web3-start-here). It explains every idea from scratch.

## Contents

- [New to web3? Start here](#new-to-web3-start-here)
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

## New to web3? Start here

This part assumes you know nothing about blockchain. Each idea is explained with an example from this app. If you already know web3, skip to [Architecture](#architecture).

### 1. The problem

Most apps keep their data in a database owned by one company. In an ordinary voting app, whoever runs that database could change the vote counts, and you would have no way to tell.

Dection keeps its data on a **blockchain** instead. The rules and the votes are public, and no one can quietly edit the past.

### 2. What is a blockchain?

Imagine a notebook that thousands of computers each keep a full copy of.

- New entries are added in batches called **blocks**.
- Each block contains a fingerprint of the block before it, which links them in a **chain**.
- Changing an old entry would change its fingerprint and break every later link, so the other computers would reject the altered copy.
- The computers, called **nodes**, follow shared rules to agree on which block comes next.

The result is a record that anyone can read and add to, but no single person controls.

### 3. What are Ethereum and Sepolia?

**Ethereum** is a blockchain that can run programs as well as record payments. Its currency is called **ether (ETH)**.

There are separate Ethereum networks:

| Network | Money | Used for |
|---|---|---|
| **Mainnet** | Real ETH, worth real money | Real apps |
| **Sepolia** | Test ETH, free and worth nothing | Practice and testing |

Dection runs only on Sepolia, so nothing in it costs real money. A website that gives away test ETH is called a **faucet**.

### 4. What is a wallet?

A wallet is your identity on the blockchain. It has two main parts:

| Part | Think of it as | Share it? |
|---|---|---|
| **Address**, such as `0xaCd0…f0A7` | Your account number | Yes |
| **Private key** | The key that signs for you | **Never** |

When you approve something, your wallet uses the private key to create a **digital signature**. It proves the request came from you without revealing the key.

A **recovery phrase** is 12 or 24 words that can recreate your private keys. Anyone who has it controls your wallet, and no company can reset it if you lose it.

**MetaMask** is a wallet that runs in your browser. Websites can ask it to do things, but it does not send a transaction until you confirm.

### 5. What is a transaction, and what is gas?

There are two ways to use a blockchain:

| | Reading | Writing |
|---|---|---|
| **Example** | Viewing the dashboard | Signing up or voting |
| **Needs your approval?** | No | Yes, in MetaMask |
| **Costs a fee?** | No | Yes |
| **Speed** | Almost instant | Usually 12 to 30 seconds |

A write is called a **transaction**. Computers around the world have to process and store it, so you pay a small fee called **gas**. Bigger jobs use more gas:

> fee = gas used × gas price

These are real figures from the sample elections in this app, at a gas price of 0.1 gwei (1 gwei is a billionth of an ETH):

| Action | Gas used | Fee in test ETH |
|---|---|---|
| [Create an election](https://sepolia.etherscan.io/tx/0x851fed59b43b7d120f4bb49aa7f606a7659dd2de0daa7c1bdbc7859094e1a825) | 1,044,793 | 0.000104 |
| [Register a user](https://sepolia.etherscan.io/tx/0xe0f305c1ae9e09fd3b37b4dfe2c856f8889d1eaa6df3bc130ff1ba60884eded0) | 925,237 | 0.000093 |
| [Add a candidate](https://sepolia.etherscan.io/tx/0xed58ec991512d2d07b286eba457effbb797ad6b3602f0756e73be0ecbbbe5b71) | 605,870 | 0.000061 |
| [Vote](https://sepolia.etherscan.io/tx/0xd0d62fc62d00fd501b3d54ba71ccf7f7992628dbc77bdc687b32fafce81b1cba) | 382,400 | 0.000038 |
| [End an election](https://sepolia.etherscan.io/tx/0xb62a6c864c90855df22ca034f18232d08831f7b9eeb3cea9f09d143b85a42645) | 53,708 | 0.000005 |

The links open **Etherscan**, a website for looking up anything on the blockchain. Every transaction here is public.

### 6. What is a smart contract?

A **smart contract** is a program stored on the blockchain. It has its own address, its own data and functions that people can call. It is like a vending machine: it follows its built-in rules, with no shopkeeper deciding each case.

Dection's rules are written in a language called **Solidity**. This line from [`Election.sol`](web3/contracts/Election.sol) stops double voting:

```solidity
require(!elections[_electionid].voted[keccak256(abi.encodePacked(_aadhar))], "Voter has already voted");
```

`require` means "this must be true, or stop". In plain English: *this ID must not have voted in this election already.* If it has, the transaction is **reverted**, meaning nothing changes, although the gas already used is still paid.

### 7. What is a hash?

A **hash** is a fingerprint of some data. The same input always gives the same result, but a tiny change gives a completely different one, and you cannot run it backwards:

```text
vote  →  0x0932bdf85fc8aa10ac3c22f02317f8f53d4b4f52235ed1eabb3a4cbbe08b5c41
Vote  →  0xc533daae9af40f17755fbcb0e0b27215f3acee2e97c8cf0fff170286809b7f63
```

Dection uses hashes to label accounts by ID and to avoid storing passwords as plain text. A hash is not the same as secrecy, though: if the input is easy to guess, someone can hash their guesses and compare. This is one reason to use made-up details here.

### 8. How does a website talk to a contract?

The website needs three things:

1. **The contract's address**, so it knows where to look.
2. **The ABI**, a list of the contract's functions and what each one expects. It is like a menu. Ours is [`client/context/ABI.json`](client/context/ABI.json).
3. **A connection to a node.** Reads use a public **RPC endpoint**, which is a web address that answers questions about the blockchain. Writes go through MetaMask.

The **Ethers.js** library combines these, so calling the contract looks like calling an ordinary JavaScript function:

```js
const tx = await smartContract.doVote(electionID, candidateID, aadhar, password); // MetaMask opens
await tx.wait(); // wait until the vote is in a block
```

### 9. Putting it together: what happens when you vote

```mermaid
sequenceDiagram
    actor You
    participant Site as Dection website
    participant MM as MetaMask
    participant SC as Smart contract
    You->>Site: Click Cast Vote and enter password
    Site->>Site: Hash the password
    Site->>MM: Are we on Sepolia?
    MM-->>Site: Yes
    Site->>MM: Please send doVote(...)
    MM->>You: Show the fee and ask for approval
    You->>MM: Confirm
    MM->>SC: Send the signed transaction
    SC->>SC: Right password and wallet? Election open? Not voted yet?
    SC->>SC: Add 1 to the candidate and mark the ID as voted
    SC-->>Site: Included in a block
```

If any check fails, the whole transaction is reverted and no vote is counted.

### 10. What is a proxy?

A contract's code cannot be edited after it is deployed, which makes fixing bugs difficult. A common solution is to use two contracts:

- The **proxy** has the permanent address and stores the data. It is like a shop's reception desk.
- The **implementation** contains the rules. It is like the staff behind the desk, who can be replaced without the shop moving.

The website always talks to the proxy. This makes fixes possible, but it also means that whoever controls the proxy can change the rules, so users have to trust them.

### 11. What is really decentralised here?

| Part | Decentralised? | Why |
|---|---|---|
| Votes, elections and accounts | Yes | Stored on the blockchain |
| Voting rules | Partly | Public and enforced by the contract, but the deployment wallet can upgrade it |
| Website | No | Hosted on Vercel, although anyone can call the contract without it |
| ID numbers | No | A made-up list bundled with the website |

### Glossary

| Word | Meaning |
|---|---|
| **ABI** | The list of functions a contract offers |
| **Address** | The public identifier of a wallet or contract |
| **Block** | A batch of transactions added to the chain together |
| **Deploy** | To put a contract on the blockchain |
| **Etherscan** | A website for looking up blockchain activity |
| **Faucet** | A website that gives out free test ETH |
| **Gas** | The unit that measures the work a transaction needs |
| **Gwei** | A billionth of an ETH, used for gas prices |
| **Hardhat** | The tool used here to compile, test and deploy contracts |
| **Hash** | A fingerprint of data |
| **Node** | A computer that keeps a copy of the blockchain |
| **Private key** | The secret that controls a wallet |
| **Proxy** | A contract that forwards calls to replaceable code |
| **Revert** | To cancel a transaction so that nothing changes |
| **RPC endpoint** | A web address used to communicate with a node |
| **Solidity** | The language the contracts are written in |
| **Testnet** | A practice network whose money has no value |

### Suggested reading order

1. [Try the demo](#try-the-demo), then look up your transaction on Etherscan.
2. Read [How an election works](#how-an-election-works).
3. Read [`User.sol`](web3/contracts/User.sol), starting at `createUser`, then `do_Vote` in [`Election.sol`](web3/contracts/Election.sol).
4. Read [`client/context/index.jsx`](client/context/index.jsx) to see the website call those functions.
5. [Run it locally](#run-it-locally), break a rule in a contract and watch a test fail.

To go further, see the [Ethereum developer documentation](https://ethereum.org/en/developers/docs/) and the free [CryptoZombies](https://cryptozombies.io/) Solidity course.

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

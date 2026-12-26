/** @type import('hardhat/config').HardhatUserConfig */
require('@openzeppelin/hardhat-upgrades');
require("@nomicfoundation/hardhat-chai-matchers");

// Copy .env.example to .env. Never commit a private key: anyone holding it controls the contract.
try { process.loadEnvFile(`${__dirname}/.env`); } catch { /* no .env: local network only */ }
const { SEPOLIA_RPC_URL, DEPLOYER_PRIVATE_KEY } = process.env;


module.exports = {
  solidity: {
    version: '0.8.9',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: SEPOLIA_RPC_URL && DEPLOYER_PRIVATE_KEY ? {
    // A fixed 0.1 gwei: the node's own estimate has no margin, so transactions get stuck when fees rise.
    sepolia: { url: SEPOLIA_RPC_URL, accounts: [DEPLOYER_PRIVATE_KEY], gasPrice: 100_000_000 }
  } : {}
};

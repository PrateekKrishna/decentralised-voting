// Creates a new deployer wallet and saves its key to web3/.env. Prints only the public address.
// Usage: node scripts/new-wallet.js
const fs = require('fs');
const path = require('path');
const { Wallet } = require('ethers');

const file = path.join(__dirname, '..', '.env');
if (fs.existsSync(file)) {
    console.error('web3/.env already exists. Move it away first if you want a new wallet.');
    process.exit(1);
}
const wallet = Wallet.createRandom();
fs.writeFileSync(file, [
    'SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com',
    `DEPLOYER_PRIVATE_KEY=${wallet.privateKey}`,
    '',
].join('\n'), { mode: 0o600 });
console.log('Saved the new key to web3/.env. Keep that file private.');
console.log('Send Sepolia test ETH to this address:', wallet.address);

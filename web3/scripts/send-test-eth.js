// Sends 0.01 Sepolia test ETH from the deployer wallet, for trying the app from another account.
// Usage: node scripts/send-test-eth.js   (it asks for the address)
const path = require('path');
const readline = require('readline/promises');
const { ethers } = require('ethers');

process.loadEnvFile(path.join(__dirname, '..', '.env'));

async function main() {
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    const to = (await prompt.question('Paste your MetaMask address and press Enter: ')).trim();
    prompt.close();
    if (!ethers.utils.isAddress(to)) throw new Error('That is not a valid address. It should start with 0x and be 42 characters long. Nothing was sent.');
    const provider = new ethers.providers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    if ((await provider.getNetwork()).chainId !== 11155111) throw new Error('Not on Sepolia, nothing sent.');
    const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
    const tx = await wallet.sendTransaction({
        to,
        value: ethers.utils.parseEther('0.01'),
        gasPrice: ethers.utils.parseUnits('0.1', 'gwei'),
    });
    console.log('Sent, waiting for confirmation...');
    await tx.wait();
    console.log(`Done. Sent 0.01 test ETH to ${to}.`);
}

main().catch((error) => {
    console.error(error.reason || error.message);
    process.exitCode = 1;
});

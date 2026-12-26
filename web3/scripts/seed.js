// Adds one open and one finished sample election to a freshly deployed contract.
// Usage: CONTRACT_ADDRESS=0x... npx hardhat run scripts/seed.js --network sepolia
const { randomBytes } = require('crypto');
const { ethers } = require('hardhat');

async function main() {
    const contract = await ethers.getContractAt('UserInfo', process.env.CONTRACT_ADDRESS);
    if (!(await contract.numberOfElections()).isZero()) {
        console.log('The contract already has elections, nothing to do.');
        return;
    }
    const [signer] = await ethers.getSigners();
    let nonce = await signer.getTransactionCount();
    const password = randomBytes(32).toString('hex'); // sample accounts are never signed in to
    const organiser = 'sample-organiser';
    const start = (await ethers.provider.getBlock('latest')).timestamp + 3600;
    const end = start + 365 * 24 * 3600;

    // Queued with explicit nonces so they are mined in order without waiting for each one.
    const sent = [];
    const send = async (method, ...args) =>
        sent.push(await contract[method](...args, { nonce: nonce++, gasLimit: 4000000 }));

    await send('createUser', 'Sample organiser', '2000-01-01', organiser, password);
    for (const name of ['Sample: Best programming language', 'Sample: Next hackathon theme']) {
        await send('createElection', '', organiser, name, start, end, password);
    }
    for (const [id, name, party] of [
        [0, 'Go', 'Compiled'], [0, 'Python', 'Interpreted'], [0, 'Java', 'JVM'],
        [1, 'Healthcare', 'Track A'], [1, 'Education', 'Track B'],
    ]) await send('addCandidates', name, id, party, '', '', organiser, password);
    await send('startVoting', 0, organiser, password);
    await send('startVoting', 1, organiser, password);
    for (const [voter, choice] of [['sample-voter-1', 0], ['sample-voter-2', 1], ['sample-voter-3', 1]]) {
        await send('createUser', 'Sample voter', '2000-01-01', voter, password);
        await send('doVote', 1, choice, voter, password);
    }
    await send('endVoting', 1, organiser, password);

    const receipts = await Promise.all(sent.map((tx) => tx.wait()));
    console.log(`Sample elections added in ${receipts.length} transactions.`);
}

main().catch((error) => {
    console.error(error.reason || error.message);
    process.exitCode = 1;
});

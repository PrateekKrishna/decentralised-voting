// Deploys UserInfo (which includes ElectionInfo) behind an upgradeable proxy.
// Usage: npx hardhat run scripts/deploy.js --network sepolia
const { ethers, upgrades } = require('hardhat');

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Deploying from:", deployer.address);
    const User = await ethers.getContractFactory("UserInfo");
    const user = await upgrades.deployProxy(User, [], { initializer: "initializer" });
    await user.deployed();
    console.log("Contract deployed to:", user.address);
    console.log("Set NEXT_PUBLIC_CONTRACT_ADDRESS to this address in client/.env.local");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

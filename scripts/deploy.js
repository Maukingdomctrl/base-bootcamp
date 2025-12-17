const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...");

  // pick contract name from env
  const contractName = process.env.CONTRACT || "BasicMath";

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await deployer.getBalance();
  console.log(
    "Account balance:",
    hre.ethers.utils.formatEther(balance),
    "ETH"
  );

  const Factory = await hre.ethers.getContractFactory(contractName);
  console.log(`Deploying ${contractName}...`);

  const contract = await Factory.deploy();
  await contract.deployed(); // ✅ ethers v5

  console.log(`${contractName} deployed to:`, contract.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

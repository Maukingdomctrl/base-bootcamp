const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting Imports Exercise Deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await deployer.getBalance();
  console.log("Account balance:", hre.ethers.utils.formatEther(balance), "ETH\n");

  // Deploy ImportsExercise
  console.log("1️⃣  Deploying ImportsExercise...");
  const ImportsExercise = await hre.ethers.getContractFactory("ImportsExercise");
  const importsExercise = await ImportsExercise.deploy();
  await importsExercise.deployed();
  console.log("   ✅ ImportsExercise deployed to:", importsExercise.address);

  // Summary
  console.log("\n" + "═".repeat(50));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("═".repeat(50));
  console.log("ImportsExercise:", importsExercise.address);
  console.log("═".repeat(50));
  console.log("\n🎯 Submit this address to Base Bootcamp:", importsExercise.address);

  // Verification command
  console.log("\n📝 VERIFICATION COMMAND:");
  console.log("-".repeat(50));
  console.log(`npx hardhat verify --network base_sepolia --config hardhat.config.cjs ${importsExercise.address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

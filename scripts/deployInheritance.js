const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting Inheritance Exercise Deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await deployer.getBalance();
  console.log("Account balance:", hre.ethers.utils.formatEther(balance), "ETH\n");

  // 1. Deploy Salesperson (idNumber=55555, managerId=12345, hourlyRate=20)
  console.log("1️⃣  Deploying Salesperson...");
  const Salesperson = await hre.ethers.getContractFactory("Salesperson");
  const salesperson = await Salesperson.deploy(55555, 12345, 20);
  await salesperson.deployed();
  console.log("   ✅ Salesperson deployed to:", salesperson.address);

  // 2. Deploy EngineeringManager (idNumber=54321, managerId=11111, annualSalary=200000)
  console.log("2️⃣  Deploying EngineeringManager...");
  const EngineeringManager = await hre.ethers.getContractFactory("EngineeringManager");
  const engineeringManager = await EngineeringManager.deploy(54321, 11111, 200000);
  await engineeringManager.deployed();
  console.log("   ✅ EngineeringManager deployed to:", engineeringManager.address);

  // 3. Deploy InheritanceSubmission
  console.log("3️⃣  Deploying InheritanceSubmission...");
  const InheritanceSubmission = await hre.ethers.getContractFactory("InheritanceSubmission");
  const submission = await InheritanceSubmission.deploy(
    salesperson.address,
    engineeringManager.address
  );
  await submission.deployed();
  console.log("   ✅ InheritanceSubmission deployed to:", submission.address);

  // Summary
  console.log("\n" + "═".repeat(50));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("═".repeat(50));
  console.log("Salesperson:          ", salesperson.address);
  console.log("EngineeringManager:   ", engineeringManager.address);
  console.log("InheritanceSubmission:", submission.address);
  console.log("═".repeat(50));
  console.log("\n🎯 Submit this address to Base Bootcamp:", submission.address);

  // Verification commands
  console.log("\n📝 VERIFICATION COMMANDS:");
  console.log("-".repeat(50));
  console.log(`npx hardhat verify --network base_sepolia --config hardhat.config.cjs ${salesperson.address} 55555 12345 20`);
  console.log("");
  console.log(`npx hardhat verify --network base_sepolia --config hardhat.config.cjs ${engineeringManager.address} 54321 11111 200000`);
  console.log("");
  console.log(`npx hardhat verify --network base_sepolia --config hardhat.config.cjs ${submission.address} "${salesperson.address}" "${engineeringManager.address}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

const hre = require("hardhat");

async function main() {
  console.log("Starting EmployeeStorage deployment...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await deployer.getBalance();
  console.log(
    "Account balance:",
    hre.ethers.utils.formatEther(balance),
    "ETH"
  );

  const SHARES = 1000;
  const NAME = "Pat";
  const SALARY = 50000;
  const ID_NUMBER = "112358132134";

  const EmployeeStorage = await hre.ethers.getContractFactory("EmployeeStorage");
  console.log("Deploying EmployeeStorage with values:");
  console.log("  shares:", SHARES);
  console.log("  name:", NAME);
  console.log("  salary:", SALARY);
  console.log("  idNumber:", ID_NUMBER);

  const employeeStorage = await EmployeeStorage.deploy(
    SHARES,
    NAME,
    SALARY,
    ID_NUMBER
  );
  await employeeStorage.deployed();

  console.log("EmployeeStorage deployed to:", employeeStorage.address);

  console.log("\nVerifying stored values...");
  const storedName = await employeeStorage.name();
  const storedId = await employeeStorage.idNumber();
  const storedShares = await employeeStorage.viewShares();
  const storedSalary = await employeeStorage.viewSalary();

  console.log("  Stored name:", storedName);
  console.log("  Stored shares:", storedShares.toString());
  console.log("  Stored salary:", storedSalary.toString());
  console.log("  Stored idNumber:", storedId.toString());

  console.log("\nWaiting for block confirmations...");
  await employeeStorage.deployTransaction.wait(6);

  console.log("\nVerifying contract on Basescan...");
  try {
    await hre.run("verify:verify", {
      address: employeeStorage.address,
      constructorArguments: [SHARES, NAME, SALARY, ID_NUMBER],
    });
    console.log("Contract verified successfully!");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("Contract already verified!");
    } else {
      console.log("Verification error:", error.message);
    }
  }

  console.log("\n========================================");
  console.log("Deployment Summary");
  console.log("========================================");
  console.log("Contract: EmployeeStorage");
  console.log("Address:", employeeStorage.address);
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("========================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
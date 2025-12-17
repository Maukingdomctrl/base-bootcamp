const hre = require("hardhat");

async function main() {
  const txHash = "0xf691b23225a4eb9faba5b51a667fa7a4bf65782a6c57749ce5c38b9cbc94ac7a";
  
  console.log("Analyzing failed transaction:", txHash);
  console.log("===========================================\n");

  try {
    const tx = await hre.ethers.provider.getTransaction(txHash);
    const receipt = await hre.ethers.provider.getTransactionReceipt(txHash);

    console.log("Transaction Details:");
    console.log("  From:", tx.from);
    console.log("  To:", tx.to);
    console.log("  Value:", hre.ethers.utils.formatEther(tx.value), "ETH");
    console.log("  Gas Limit:", tx.gasLimit.toString());
    console.log("  Gas Price:", hre.ethers.utils.formatUnits(tx.gasPrice, "gwei"), "Gwei");
    console.log("  Data:", tx.data.substring(0, 66) + "...");

    console.log("\nReceipt:");
    console.log("  Status:", receipt.status === 1 ? "Success" : "Failed");
    console.log("  Gas Used:", receipt.gasUsed.toString());
    console.log("  Block:", receipt.blockNumber);

    if (receipt.status === 0) {
      console.log("\n⚠️  Transaction failed!");
      console.log("\nPossible reasons:");
      console.log("  1. Invalid index in updateCar() - car doesn't exist");
      console.log("  2. Invalid parameters passed to function");
      console.log("  3. Gas limit too low");
      console.log("  4. Contract has a bug (less likely)");
    }

    const contractAddress = tx.to;
    console.log("\n\nTrying to call the contract to understand the error...");
    
    const GarageManager = await hre.ethers.getContractFactory("GarageManager");
    const garageManager = GarageManager.attach(contractAddress);

    console.log("\nChecking your current cars...");
    const cars = await garageManager.getUserCars(tx.from);
    console.log("  You have", cars.length, "car(s)");
    
    if (cars.length > 0) {
      cars.forEach((car, i) => {
        console.log(`  Car ${i}: ${car.make} ${car.model} (${car.color})`);
      });
    }

  } catch (error) {
    console.error("\nError analyzing transaction:", error.message);
  }

  console.log("\n===========================================");
  console.log("\nRecommendations:");
  console.log("1. Use the interaction script: npx hardhat run scripts/interactGarage.js --network base_sepolia");
  console.log("2. Check you're not updating a car that doesn't exist");
  console.log("3. Verify contract is deployed correctly");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
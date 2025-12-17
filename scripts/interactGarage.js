const hre = require("hardhat");

async function main() {
  const contractAddress = "0x9eB1Fa4cD9bd29ca2C8e72217a642811c1F6176d";
  
  console.log("Connecting to GarageManager at:", contractAddress);
  
  const [signer] = await hre.ethers.getSigners();
  console.log("Using account:", signer.address);

  const GarageManager = await hre.ethers.getContractFactory("GarageManager");
  const garageManager = GarageManager.attach(contractAddress);

  console.log("\n=== Testing GarageManager Functions ===\n");

  console.log("1. Adding a car...");
  try {
    const tx = await garageManager.addCar("Toyota", "Camry", "Blue", 4);
    console.log("Transaction hash:", tx.hash);
    await tx.wait();
    console.log("✓ Car added successfully!");
  } catch (error) {
    console.error("✗ Failed to add car:", error.message);
  }

  console.log("\n2. Getting my cars...");
  try {
    const myCars = await garageManager.getMyCars();
    console.log("✓ Number of cars:", myCars.length);
    if (myCars.length > 0) {
      console.log("\nYour cars:");
      myCars.forEach((car, index) => {
        console.log(`  Car ${index + 1}:`);
        console.log(`    Make: ${car.make}`);
        console.log(`    Model: ${car.model}`);
        console.log(`    Color: ${car.color}`);
        console.log(`    Doors: ${car.numberOfDoors.toString()}`);
      });
    }
  } catch (error) {
    console.error("✗ Failed to get cars:", error.message);
  }

  console.log("\n3. Getting another user's cars...");
  try {
    const otherAddress = "0x089B42092B06348b2CC2241012bA24Dd3058921C";
    const userCars = await garageManager.getUserCars(otherAddress);
    console.log(`✓ User ${otherAddress} has ${userCars.length} car(s)`);
  } catch (error) {
    console.error("✗ Failed to get user cars:", error.message);
  }

  console.log("\n4. Testing update car (if you have cars)...");
  try {
    const myCars = await garageManager.getMyCars();
    if (myCars.length > 0) {
      const tx = await garageManager.updateCar(0, "Honda", "Civic", "Red", 4);
      await tx.wait();
      console.log("✓ Car updated successfully!");
      
      const updatedCars = await garageManager.getMyCars();
      console.log("Updated car:", updatedCars[0].make, updatedCars[0].model);
    } else {
      console.log("⚠ No cars to update. Add a car first.");
    }
  } catch (error) {
    console.error("✗ Failed to update car:", error.message);
  }

  console.log("\n=== Testing Complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
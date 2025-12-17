require("dotenv").config();

console.log("Testing API Key Configuration...\n");

const PRIVATE_KEY = process.env.PRIVATE_KEY;
const BASESCAN_API_KEY = process.env.BASESCAN_API_KEY;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;

console.log("PRIVATE_KEY:", PRIVATE_KEY ? "✓ Found" : "✗ Not found");
console.log("BASESCAN_API_KEY:", BASESCAN_API_KEY ? `✓ Found (${BASESCAN_API_KEY.substring(0, 8)}...)` : "✗ Not found");
console.log("ETHERSCAN_API_KEY:", ETHERSCAN_API_KEY ? `✓ Found (${ETHERSCAN_API_KEY.substring(0, 8)}...)` : "✗ Not found");

if (!BASESCAN_API_KEY && !ETHERSCAN_API_KEY) {
  console.log("\n⚠️  ERROR: No API key found!");
  console.log("Please add to your .env file:");
  console.log("BASESCAN_API_KEY=your_api_key_here");
} else {
  console.log("\n✓ Configuration looks good!");
}
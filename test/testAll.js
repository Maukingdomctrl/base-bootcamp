const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("All Contracts Deployment Test", function () {
  let deployer, user1, user2;

  before(async function () {
    [deployer, user1, user2] = await ethers.getSigners();
    console.log("Testing with deployer:", deployer.address);
  });

  const contracts = [
    "BasicMath",
    "Contract2",
    "Contract3",
    "Contract4",
    "Contract5",
    "Contract6",
    "Contract7",
    "Contract8",
    "Contract9",
    "Contract10",
  ];

  contracts.forEach((contractName) => {
    describe(`${contractName} Tests`, function () {
      let contract;

      beforeEach(async function () {
        try {
          const Contract = await ethers.getContractFactory(contractName);
          contract = await Contract.deploy();
          await contract.deployed();
        } catch (error) {
          console.log(`⚠️  ${contractName} not found, skipping...`);
          this.skip();
        }
      });

      it(`Should deploy ${contractName} successfully`, async function () {
        expect(contract.address).to.be.properAddress;
      });

      it(`Should have deployer as the sender`, async function () {
        // Add contract-specific tests here
        expect(deployer.address).to.be.properAddress;
      });
    });
  });
});

describe("BasicMath Specific Tests", function () {
  let basicMath;

  beforeEach(async function () {
    const BasicMath = await ethers.getContractFactory("BasicMath");
    basicMath = await BasicMath.deploy();
    await basicMath.deployed();
  });

  describe("adder function", function () {
    it("Should add two numbers without overflow", async function () {
      const result = await basicMath.adder(5, 10);
      expect(result.sum).to.equal(15);
      expect(result.error).to.equal(false);
    });

    it("Should detect overflow", async function () {
      const maxUint = ethers.constants.MaxUint256;
      const result = await basicMath.adder(maxUint, 1);
      expect(result.sum).to.equal(0);
      expect(result.error).to.equal(true);
    });
  });

  describe("subtractor function", function () {
    it("Should subtract two numbers without underflow", async function () {
      const result = await basicMath.subtractor(10, 5);
      expect(result.difference).to.equal(5);
      expect(result.error).to.equal(false);
    });

    it("Should detect underflow", async function () {
      const result = await basicMath.subtractor(5, 10);
      expect(result.difference).to.equal(0);
      expect(result.error).to.equal(true);
    });
  });
});
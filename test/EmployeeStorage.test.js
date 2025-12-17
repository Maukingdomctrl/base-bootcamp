const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EmployeeStorage", function () {
  let employeeStorage;
  
  const SHARES = 1000;
  const NAME = "Pat";
  const SALARY = 50000;
  const ID_NUMBER = "112358132134";

  beforeEach(async function () {
    const EmployeeStorage = await ethers.getContractFactory("EmployeeStorage");
    employeeStorage = await EmployeeStorage.deploy(
      SHARES,
      NAME,
      SALARY,
      ID_NUMBER
    );
    await employeeStorage.deployed();
  });

  describe("Deployment", function () {
    it("Should deploy with correct initial values", async function () {
      expect(await employeeStorage.name()).to.equal(NAME);
      expect(await employeeStorage.idNumber()).to.equal(ID_NUMBER);
      expect(await employeeStorage.viewShares()).to.equal(SHARES);
      expect(await employeeStorage.viewSalary()).to.equal(SALARY);
    });
  });

  describe("View Functions", function () {
    it("Should return salary via viewSalary", async function () {
      const salary = await employeeStorage.viewSalary();
      expect(salary).to.equal(50000);
    });

    it("Should return shares via viewShares", async function () {
      const shares = await employeeStorage.viewShares();
      expect(shares).to.equal(1000);
    });
  });

  describe("grantShares", function () {
    it("Should grant shares successfully when under 5000 limit", async function () {
      await employeeStorage.grantShares(500);
      expect(await employeeStorage.viewShares()).to.equal(1500);
    });

    it("Should grant shares up to exactly 5000", async function () {
      await employeeStorage.grantShares(4000);
      expect(await employeeStorage.viewShares()).to.equal(5000);
    });

    it("Should revert with TooManyShares when total exceeds 5000", async function () {
      await expect(
        employeeStorage.grantShares(4500)
      ).to.be.revertedWithCustomError(employeeStorage, "TooManyShares")
        .withArgs(5500);
    });

    it("Should revert with string message when _newShares > 5000", async function () {
      await expect(
        employeeStorage.grantShares(5001)
      ).to.be.revertedWith("Too many shares");
    });

    it("Should revert with string message when _newShares equals 10000", async function () {
      await expect(
        employeeStorage.grantShares(10000)
      ).to.be.revertedWith("Too many shares");
    });

    it("Should handle multiple grants correctly", async function () {
      await employeeStorage.grantShares(1000);
      expect(await employeeStorage.viewShares()).to.equal(2000);
      
      await employeeStorage.grantShares(2000);
      expect(await employeeStorage.viewShares()).to.equal(4000);
      
      await employeeStorage.grantShares(1000);
      expect(await employeeStorage.viewShares()).to.equal(5000);
    });

    it("Should revert after reaching 5000 limit", async function () {
      await employeeStorage.grantShares(4000);
      
      await expect(
        employeeStorage.grantShares(1)
      ).to.be.revertedWithCustomError(employeeStorage, "TooManyShares")
        .withArgs(5001);
    });
  });

  describe("debugResetShares", function () {
    it("Should reset shares to 1000", async function () {
      await employeeStorage.grantShares(2000);
      expect(await employeeStorage.viewShares()).to.equal(3000);
      
      await employeeStorage.debugResetShares();
      expect(await employeeStorage.viewShares()).to.equal(1000);
    });

    it("Should allow granting after reset", async function () {
      await employeeStorage.grantShares(4000);
      await employeeStorage.debugResetShares();
      
      await employeeStorage.grantShares(3000);
      expect(await employeeStorage.viewShares()).to.equal(4000);
    });
  });

  describe("Storage Packing", function () {
    it("Should pack shares and salary in the same storage slot", async function () {
      const slot0 = await employeeStorage.checkForPacking(0);
      
      expect(slot0).to.not.equal(0);
      
      const sharesInSlot = slot0.and(ethers.BigNumber.from("0xFFFF"));
      expect(sharesInSlot).to.equal(1000);
    });

    it("Should verify storage optimization", async function () {
      await employeeStorage.grantShares(500);
      const slot0After = await employeeStorage.checkForPacking(0);
      
      const sharesInSlot = slot0After.and(ethers.BigNumber.from("0xFFFF"));
      expect(sharesInSlot).to.equal(1500);
    });
  });

  describe("State Variables", function () {
    it("Should have public name accessible", async function () {
      const name = await employeeStorage.name();
      expect(name).to.equal("Pat");
    });

    it("Should have public idNumber accessible", async function () {
      const idNumber = await employeeStorage.idNumber();
      expect(idNumber.toString()).to.equal("112358132134");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle granting 0 shares", async function () {
      await employeeStorage.grantShares(0);
      expect(await employeeStorage.viewShares()).to.equal(1000);
    });

    it("Should handle maximum valid ID numbers", async function () {
      const EmployeeStorage = await ethers.getContractFactory("EmployeeStorage");
      const employee = await EmployeeStorage.deploy(
        100,
        "Test",
        75000,
        ethers.constants.MaxUint256
      );
      await employee.deployed();

      expect(await employee.idNumber()).to.equal(ethers.constants.MaxUint256);
    });
  });
});
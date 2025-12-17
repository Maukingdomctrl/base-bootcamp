const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Inheritance Exercise", function () {
  
  // ============================================
  // Salaried
  // ============================================
  
  describe("Salaried", function () {
    let salaried;

    beforeEach(async function () {
      const Salaried = await ethers.getContractFactory("Salaried");
      salaried = await Salaried.deploy(12345, 67890, 100000);
      await salaried.deployed();
    });

    it("should set idNumber correctly", async function () {
      const idNumber = await salaried.idNumber();
      expect(idNumber.toNumber()).to.equal(12345);
    });

    it("should set managerId correctly", async function () {
      const managerId = await salaried.managerId();
      expect(managerId.toNumber()).to.equal(67890);
    });

    it("should set annualSalary correctly", async function () {
      const annualSalary = await salaried.annualSalary();
      expect(annualSalary.toNumber()).to.equal(100000);
    });

    it("should return annualSalary from getAnnualCost", async function () {
      const cost = await salaried.getAnnualCost();
      expect(cost.toNumber()).to.equal(100000);
    });
  });

  // ============================================
  // Hourly
  // ============================================
  
  describe("Hourly", function () {
    let hourly;

    beforeEach(async function () {
      const Hourly = await ethers.getContractFactory("Hourly");
      hourly = await Hourly.deploy(11111, 22222, 50);
      await hourly.deployed();
    });

    it("should set idNumber correctly", async function () {
      const idNumber = await hourly.idNumber();
      expect(idNumber.toNumber()).to.equal(11111);
    });

    it("should set managerId correctly", async function () {
      const managerId = await hourly.managerId();
      expect(managerId.toNumber()).to.equal(22222);
    });

    it("should set hourlyRate correctly", async function () {
      const hourlyRate = await hourly.hourlyRate();
      expect(hourlyRate.toNumber()).to.equal(50);
    });

    it("should return hourlyRate * 2080 from getAnnualCost", async function () {
      const cost = await hourly.getAnnualCost();
      expect(cost.toNumber()).to.equal(104000);
    });
  });

  // ============================================
  // Manager
  // ============================================
  
  describe("Manager", function () {
    let manager;

    beforeEach(async function () {
      const Manager = await ethers.getContractFactory("Manager");
      manager = await Manager.deploy();
      await manager.deployed();
    });

    it("should add employee ids with addReport", async function () {
      await manager.addReport(111);
      await manager.addReport(222);
      await manager.addReport(333);

      const id0 = await manager.employeeIds(0);
      const id1 = await manager.employeeIds(1);
      const id2 = await manager.employeeIds(2);

      expect(id0.toNumber()).to.equal(111);
      expect(id1.toNumber()).to.equal(222);
      expect(id2.toNumber()).to.equal(333);
    });

    it("should reset employee ids with resetReports", async function () {
      await manager.addReport(111);
      await manager.addReport(222);
      await manager.resetReports();

      try {
        await manager.employeeIds(0);
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).to.exist;
      }
    });
  });

  // ============================================
  // Salesperson (inherits Hourly)
  // ============================================
  
  describe("Salesperson", function () {
    let salesperson;

    beforeEach(async function () {
      const Salesperson = await ethers.getContractFactory("Salesperson");
      salesperson = await Salesperson.deploy(55555, 12345, 20);
      await salesperson.deployed();
    });

    it("should set idNumber correctly", async function () {
      const idNumber = await salesperson.idNumber();
      expect(idNumber.toNumber()).to.equal(55555);
    });

    it("should set managerId correctly", async function () {
      const managerId = await salesperson.managerId();
      expect(managerId.toNumber()).to.equal(12345);
    });

    it("should set hourlyRate correctly", async function () {
      const hourlyRate = await salesperson.hourlyRate();
      expect(hourlyRate.toNumber()).to.equal(20);
    });

    it("should return hourlyRate * 2080 from getAnnualCost", async function () {
      const cost = await salesperson.getAnnualCost();
      expect(cost.toNumber()).to.equal(41600);
    });
  });

  // ============================================
  // EngineeringManager (inherits Salaried and Manager)
  // ============================================
  
  describe("EngineeringManager", function () {
    let engineeringManager;

    beforeEach(async function () {
      const EngineeringManager = await ethers.getContractFactory("EngineeringManager");
      engineeringManager = await EngineeringManager.deploy(54321, 11111, 200000);
      await engineeringManager.deployed();
    });

    it("should set idNumber correctly", async function () {
      const idNumber = await engineeringManager.idNumber();
      expect(idNumber.toNumber()).to.equal(54321);
    });

    it("should set managerId correctly", async function () {
      const managerId = await engineeringManager.managerId();
      expect(managerId.toNumber()).to.equal(11111);
    });

    it("should set annualSalary correctly", async function () {
      const annualSalary = await engineeringManager.annualSalary();
      expect(annualSalary.toNumber()).to.equal(200000);
    });

    it("should return annualSalary from getAnnualCost", async function () {
      const cost = await engineeringManager.getAnnualCost();
      expect(cost.toNumber()).to.equal(200000);
    });

    it("should have addReport from Manager", async function () {
      await engineeringManager.addReport(111);
      await engineeringManager.addReport(222);

      const id0 = await engineeringManager.employeeIds(0);
      const id1 = await engineeringManager.employeeIds(1);

      expect(id0.toNumber()).to.equal(111);
      expect(id1.toNumber()).to.equal(222);
    });

    it("should have resetReports from Manager", async function () {
      await engineeringManager.addReport(111);
      await engineeringManager.resetReports();

      try {
        await engineeringManager.employeeIds(0);
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).to.exist;
      }
    });
  });

  // ============================================
  // InheritanceSubmission
  // ============================================
  
  describe("InheritanceSubmission", function () {
    let submission;
    let salesperson;
    let engineeringManager;

    beforeEach(async function () {
      const Salesperson = await ethers.getContractFactory("Salesperson");
      salesperson = await Salesperson.deploy(55555, 12345, 20);
      await salesperson.deployed();

      const EngineeringManager = await ethers.getContractFactory("EngineeringManager");
      engineeringManager = await EngineeringManager.deploy(54321, 11111, 200000);
      await engineeringManager.deployed();

      const InheritanceSubmission = await ethers.getContractFactory("InheritanceSubmission");
      submission = await InheritanceSubmission.deploy(
        salesperson.address,
        engineeringManager.address
      );
      await submission.deployed();
    });

    it("should store salesPerson address correctly", async function () {
      expect(await submission.salesPerson()).to.equal(salesperson.address);
    });

    it("should store engineeringManager address correctly", async function () {
      expect(await submission.engineeringManager()).to.equal(engineeringManager.address);
    });
  });

});

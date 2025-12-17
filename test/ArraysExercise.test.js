const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ArraysExercise", function () {
  let arraysExercise;
  let owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const ArraysExercise = await ethers.getContractFactory("ArraysExercise");
    arraysExercise = await ArraysExercise.deploy();
    await arraysExercise.deployed();
  });

  describe("Initial State", function () {
    it("Should initialize numbers array with 1-10", async function () {
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(10);
      for (let i = 0; i < 10; i++) {
        expect(numbers[i]).to.equal(i + 1);
      }
    });

    it("Should access individual elements via public getter", async function () {
      expect(await arraysExercise.numbers(0)).to.equal(1);
      expect(await arraysExercise.numbers(5)).to.equal(6);
      expect(await arraysExercise.numbers(9)).to.equal(10);
    });
  });

  describe("getNumbers", function () {
    it("Should return the complete numbers array", async function () {
      const numbers = await arraysExercise.getNumbers();
      expect(numbers).to.deep.equal([1,2,3,4,5,6,7,8,9,10]);
    });

    it("Should return updated array after modifications", async function () {
      await arraysExercise.appendToNumbers([11, 12]);
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(12);
      expect(numbers[10]).to.equal(11);
      expect(numbers[11]).to.equal(12);
    });
  });

  describe("resetNumbers", function () {
    it("Should reset numbers array to initial state", async function () {
      await arraysExercise.appendToNumbers([11, 12, 13]);
      await arraysExercise.resetNumbers();
      
      const numbers = await arraysExercise.getNumbers();
      expect(numbers).to.deep.equal([1,2,3,4,5,6,7,8,9,10]);
    });

    it("Should reset after multiple modifications", async function () {
      await arraysExercise.appendToNumbers([11]);
      await arraysExercise.appendToNumbers([12]);
      await arraysExercise.resetNumbers();
      
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(10);
    });
  });

  describe("appendToNumbers", function () {
    it("Should append single number", async function () {
      await arraysExercise.appendToNumbers([11]);
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(11);
      expect(numbers[10]).to.equal(11);
    });

    it("Should append multiple numbers", async function () {
      await arraysExercise.appendToNumbers([11, 12, 13, 14, 15]);
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(15);
      expect(numbers[14]).to.equal(15);
    });

    it("Should append empty array without error", async function () {
      await arraysExercise.appendToNumbers([]);
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(10);
    });

    it("Should handle multiple append operations", async function () {
      await arraysExercise.appendToNumbers([11, 12]);
      await arraysExercise.appendToNumbers([13, 14]);
      const numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(14);
      expect(numbers).to.deep.equal([1,2,3,4,5,6,7,8,9,10,11,12,13,14]);
    });
  });

  describe("saveTimestamp", function () {
    it("Should save sender and timestamp", async function () {
      const timestamp = 1609459200;
      await arraysExercise.saveTimestamp(timestamp);
      
      expect(await arraysExercise.senders(0)).to.equal(owner.address);
      expect(await arraysExercise.timestamps(0)).to.equal(timestamp);
    });

    it("Should save multiple timestamps from same sender", async function () {
      await arraysExercise.saveTimestamp(1000000000);
      await arraysExercise.saveTimestamp(2000000000);
      
      expect(await arraysExercise.senders(0)).to.equal(owner.address);
      expect(await arraysExercise.senders(1)).to.equal(owner.address);
      expect(await arraysExercise.timestamps(0)).to.equal(1000000000);
      expect(await arraysExercise.timestamps(1)).to.equal(2000000000);
    });

    it("Should save timestamps from different senders", async function () {
      await arraysExercise.connect(owner).saveTimestamp(1000000000);
      await arraysExercise.connect(addr1).saveTimestamp(2000000000);
      
      expect(await arraysExercise.senders(0)).to.equal(owner.address);
      expect(await arraysExercise.senders(1)).to.equal(addr1.address);
    });
  });

  describe("afterY2K", function () {
    it("Should return empty arrays when no timestamps saved", async function () {
      const [recentTimestamps, recentSenders] = await arraysExercise.afterY2K();
      expect(recentTimestamps.length).to.equal(0);
      expect(recentSenders.length).to.equal(0);
    });

    it("Should filter timestamps after Y2K", async function () {
      await arraysExercise.saveTimestamp(946702700);
      await arraysExercise.saveTimestamp(946702900);
      await arraysExercise.saveTimestamp(1609459200);
      
      const [recentTimestamps, recentSenders] = await arraysExercise.afterY2K();
      expect(recentTimestamps.length).to.equal(2);
      expect(recentTimestamps[0]).to.equal(946702900);
      expect(recentTimestamps[1]).to.equal(1609459200);
    });

    it("Should return corresponding senders", async function () {
      await arraysExercise.connect(owner).saveTimestamp(946702900);
      await arraysExercise.connect(addr1).saveTimestamp(1609459200);
      await arraysExercise.connect(addr2).saveTimestamp(1700000000);
      
      const [recentTimestamps, recentSenders] = await arraysExercise.afterY2K();
      expect(recentSenders.length).to.equal(3);
      expect(recentSenders[0]).to.equal(owner.address);
      expect(recentSenders[1]).to.equal(addr1.address);
      expect(recentSenders[2]).to.equal(addr2.address);
    });

    it("Should exclude timestamps before or equal to Y2K", async function () {
      await arraysExercise.saveTimestamp(946702800);
      await arraysExercise.saveTimestamp(946702799);
      
      const [recentTimestamps, recentSenders] = await arraysExercise.afterY2K();
      expect(recentTimestamps.length).to.equal(0);
      expect(recentSenders.length).to.equal(0);
    });

    it("Should handle mixed timestamps correctly", async function () {
      await arraysExercise.connect(owner).saveTimestamp(900000000);
      await arraysExercise.connect(addr1).saveTimestamp(1000000000);
      await arraysExercise.connect(owner).saveTimestamp(946702800);
      await arraysExercise.connect(addr2).saveTimestamp(1500000000);
      
      const [recentTimestamps, recentSenders] = await arraysExercise.afterY2K();
      expect(recentTimestamps.length).to.equal(2);
      expect(recentTimestamps[0]).to.equal(1000000000);
      expect(recentTimestamps[1]).to.equal(1500000000);
      expect(recentSenders[0]).to.equal(addr1.address);
      expect(recentSenders[1]).to.equal(addr2.address);
    });
  });

  describe("resetSenders", function () {
    it("Should reset senders array", async function () {
      await arraysExercise.saveTimestamp(1000000000);
      await arraysExercise.saveTimestamp(2000000000);
      
      await arraysExercise.resetSenders();
      
      const [, recentSenders] = await arraysExercise.afterY2K();
      expect(recentSenders.length).to.equal(0);
    });
  });

  describe("resetTimestamps", function () {
    it("Should reset timestamps array", async function () {
      await arraysExercise.saveTimestamp(1000000000);
      await arraysExercise.saveTimestamp(2000000000);
      
      await arraysExercise.resetTimestamps();
      
      const [recentTimestamps] = await arraysExercise.afterY2K();
      expect(recentTimestamps.length).to.equal(0);
    });
  });

  describe("Combined Operations", function () {
    it("Should handle all operations together", async function () {
      await arraysExercise.appendToNumbers([11, 12]);
      await arraysExercise.saveTimestamp(1609459200);
      
      let numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(12);
      
      const [timestamps, senders] = await arraysExercise.afterY2K();
      expect(timestamps.length).to.equal(1);
      expect(senders.length).to.equal(1);
      
      await arraysExercise.resetNumbers();
      await arraysExercise.resetTimestamps();
      await arraysExercise.resetSenders();
      
      numbers = await arraysExercise.getNumbers();
      expect(numbers.length).to.equal(10);
    });
  });
});
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ControlStructures", function () {
  let controlStructures;

  beforeEach(async function () {
    const ControlStructures = await ethers.getContractFactory("ControlStructures");
    controlStructures = await ControlStructures.deploy();
    await controlStructures.deployed();
  });

  describe("fizzBuzz", function () {
    it('Should return "Fizz" for numbers divisible by 3', async function () {
      expect(await controlStructures.fizzBuzz(3)).to.equal("Fizz");
      expect(await controlStructures.fizzBuzz(6)).to.equal("Fizz");
      expect(await controlStructures.fizzBuzz(9)).to.equal("Fizz");
      expect(await controlStructures.fizzBuzz(12)).to.equal("Fizz");
    });

    it('Should return "Buzz" for numbers divisible by 5', async function () {
      expect(await controlStructures.fizzBuzz(5)).to.equal("Buzz");
      expect(await controlStructures.fizzBuzz(10)).to.equal("Buzz");
      expect(await controlStructures.fizzBuzz(20)).to.equal("Buzz");
    });

    it('Should return "FizzBuzz" for numbers divisible by both 3 and 5', async function () {
      expect(await controlStructures.fizzBuzz(15)).to.equal("FizzBuzz");
      expect(await controlStructures.fizzBuzz(30)).to.equal("FizzBuzz");
      expect(await controlStructures.fizzBuzz(45)).to.equal("FizzBuzz");
      expect(await controlStructures.fizzBuzz(60)).to.equal("FizzBuzz");
    });

    it('Should return "Splat" for numbers not divisible by 3 or 5', async function () {
      expect(await controlStructures.fizzBuzz(1)).to.equal("Splat");
      expect(await controlStructures.fizzBuzz(2)).to.equal("Splat");
      expect(await controlStructures.fizzBuzz(4)).to.equal("Splat");
      expect(await controlStructures.fizzBuzz(7)).to.equal("Splat");
      expect(await controlStructures.fizzBuzz(11)).to.equal("Splat");
    });
  });

  describe("doNotDisturb", function () {
    it('Should return "Morning!" for times between 800 and 1199', async function () {
      expect(await controlStructures.doNotDisturb(800)).to.equal("Morning!");
      expect(await controlStructures.doNotDisturb(900)).to.equal("Morning!");
      expect(await controlStructures.doNotDisturb(1000)).to.equal("Morning!");
      expect(await controlStructures.doNotDisturb(1199)).to.equal("Morning!");
    });

    it('Should revert with "At lunch!" for times between 1200 and 1259', async function () {
      await expect(
        controlStructures.doNotDisturb(1200)
      ).to.be.revertedWith("At lunch!");
      
      await expect(
        controlStructures.doNotDisturb(1230)
      ).to.be.revertedWith("At lunch!");
      
      await expect(
        controlStructures.doNotDisturb(1259)
      ).to.be.revertedWith("At lunch!");
    });

    it('Should return "Afternoon!" for times between 1300 and 1799', async function () {
      expect(await controlStructures.doNotDisturb(1300)).to.equal("Afternoon!");
      expect(await controlStructures.doNotDisturb(1400)).to.equal("Afternoon!");
      expect(await controlStructures.doNotDisturb(1500)).to.equal("Afternoon!");
      expect(await controlStructures.doNotDisturb(1799)).to.equal("Afternoon!");
    });

    it('Should return "Evening!" for times between 1800 and 2200', async function () {
      expect(await controlStructures.doNotDisturb(1800)).to.equal("Evening!");
      expect(await controlStructures.doNotDisturb(1900)).to.equal("Evening!");
      expect(await controlStructures.doNotDisturb(2000)).to.equal("Evening!");
      expect(await controlStructures.doNotDisturb(2200)).to.equal("Evening!");
    });

    it('Should revert with AfterHours error for times > 2200', async function () {
      await expect(
        controlStructures.doNotDisturb(2201)
      ).to.be.revertedWithCustomError(controlStructures, "AfterHours");
      
      await expect(
        controlStructures.doNotDisturb(2300)
      ).to.be.revertedWithCustomError(controlStructures, "AfterHours");
    });

    it('Should revert with AfterHours error for times < 800', async function () {
      await expect(
        controlStructures.doNotDisturb(799)
      ).to.be.revertedWithCustomError(controlStructures, "AfterHours");
      
      await expect(
        controlStructures.doNotDisturb(700)
      ).to.be.revertedWithCustomError(controlStructures, "AfterHours");
      
      await expect(
        controlStructures.doNotDisturb(0)
      ).to.be.revertedWithCustomError(controlStructures, "AfterHours");
    });

    it('Should panic for times >= 2400', async function () {
      await expect(
        controlStructures.doNotDisturb(2400)
      ).to.be.reverted; // Panic causes revert
      
      await expect(
        controlStructures.doNotDisturb(2500)
      ).to.be.reverted;
    });
  });
});
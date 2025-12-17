const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Imports Exercise", function () {

  let importsExercise;

  beforeEach(async function () {
    const ImportsExercise = await ethers.getContractFactory("ImportsExercise");
    importsExercise = await ImportsExercise.deploy();
    await importsExercise.deployed();
  });

  // ============================================
  // saveHaiku
  // ============================================

  describe("saveHaiku", function () {
    it("should save haiku lines correctly", async function () {
      await importsExercise.saveHaiku(
        "Breaking changes come",
        "Blockchain state is immutable",
        "Deploy again friend"
      );

      const haiku = await importsExercise.getHaiku();
      expect(haiku.line1).to.equal("Breaking changes come");
      expect(haiku.line2).to.equal("Blockchain state is immutable");
      expect(haiku.line3).to.equal("Deploy again friend");
    });

    it("should overwrite previous haiku", async function () {
      await importsExercise.saveHaiku("Line 1", "Line 2", "Line 3");
      await importsExercise.saveHaiku("New Line 1", "New Line 2", "New Line 3");

      const haiku = await importsExercise.getHaiku();
      expect(haiku.line1).to.equal("New Line 1");
      expect(haiku.line2).to.equal("New Line 2");
      expect(haiku.line3).to.equal("New Line 3");
    });
  });

  // ============================================
  // getHaiku
  // ============================================

  describe("getHaiku", function () {
    it("should return empty strings initially", async function () {
      const haiku = await importsExercise.getHaiku();
      expect(haiku.line1).to.equal("");
      expect(haiku.line2).to.equal("");
      expect(haiku.line3).to.equal("");
    });

    it("should return Haiku struct type", async function () {
      await importsExercise.saveHaiku("First", "Second", "Third");

      const haiku = await importsExercise.getHaiku();
      
      // Check it returns as object with correct properties
      expect(haiku).to.have.property("line1");
      expect(haiku).to.have.property("line2");
      expect(haiku).to.have.property("line3");
    });
  });

  // ============================================
  // shruggieHaiku
  // ============================================

  describe("shruggieHaiku", function () {
    it("should add shruggie emoji to line3", async function () {
      await importsExercise.saveHaiku(
        "Breaking changes come",
        "Blockchain state is immutable",
        "Deploy again friend"
      );

      const shruggied = await importsExercise.shruggieHaiku();
      expect(shruggied.line3).to.equal("Deploy again friend 🤷");
    });

    it("should NOT modify original haiku", async function () {
      await importsExercise.saveHaiku(
        "Breaking changes come",
        "Blockchain state is immutable",
        "Deploy again friend"
      );

      // Call shruggieHaiku
      await importsExercise.shruggieHaiku();

      // Original should be unchanged
      const original = await importsExercise.getHaiku();
      expect(original.line3).to.equal("Deploy again friend");
    });

    it("should keep line1 and line2 unchanged", async function () {
      await importsExercise.saveHaiku("First", "Second", "Third");

      const shruggied = await importsExercise.shruggieHaiku();
      expect(shruggied.line1).to.equal("First");
      expect(shruggied.line2).to.equal("Second");
    });

    it("should return Haiku struct type", async function () {
      await importsExercise.saveHaiku("A", "B", "C");

      const shruggied = await importsExercise.shruggieHaiku();
      
      expect(shruggied).to.have.property("line1");
      expect(shruggied).to.have.property("line2");
      expect(shruggied).to.have.property("line3");
    });
  });

  // ============================================
  // Public haiku getter (auto-generated)
  // ============================================

  describe("public haiku variable", function () {
    it("should have auto-generated getter that returns individual members", async function () {
      await importsExercise.saveHaiku("One", "Two", "Three");

      // Auto-generated getter returns tuple, not struct
      const result = await importsExercise.haiku();
      expect(result.line1).to.equal("One");
      expect(result.line2).to.equal("Two");
      expect(result.line3).to.equal("Three");
    });
  });

});

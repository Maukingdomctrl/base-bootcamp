const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GarageManager", function () {
  let garageManager;
  let owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const GarageManager = await ethers.getContractFactory("GarageManager");
    garageManager = await GarageManager.deploy();
    await garageManager.deployed();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(garageManager.address).to.not.equal(ethers.constants.AddressZero);
    });
  });

  describe("addCar", function () {
    it("Should add a car to sender's garage", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(1);
      expect(cars[0].make).to.equal("Toyota");
      expect(cars[0].model).to.equal("Camry");
      expect(cars[0].color).to.equal("Blue");
      expect(cars[0].numberOfDoors.toNumber()).to.equal(4);
    });

    it("Should add multiple cars to same user", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      await garageManager.connect(addr1).addCar("Ford", "Mustang", "Black", 2);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(3);
      expect(cars[0].make).to.equal("Toyota");
      expect(cars[1].make).to.equal("Honda");
      expect(cars[2].make).to.equal("Ford");
    });

    it("Should keep cars separate for different users", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr2).addCar("Honda", "Civic", "Red", 4);
      
      const cars1 = await garageManager.connect(addr1).getMyCars();
      const cars2 = await garageManager.connect(addr2).getMyCars();
      
      expect(cars1.length).to.equal(1);
      expect(cars2.length).to.equal(1);
      expect(cars1[0].make).to.equal("Toyota");
      expect(cars2[0].make).to.equal("Honda");
    });

    it("Should handle cars with different door counts", async function () {
      await garageManager.connect(addr1).addCar("Ford", "Mustang", "Black", 2);
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Jeep", "Wrangler", "Green", 2);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].numberOfDoors.toNumber()).to.equal(2);
      expect(cars[1].numberOfDoors.toNumber()).to.equal(4);
      expect(cars[2].numberOfDoors.toNumber()).to.equal(2);
    });

    it("Should use msg.sender to determine owner", async function () {
      await garageManager.connect(addr1).addCar("Tesla", "Model 3", "White", 4);
      
      const carsAddr1 = await garageManager.connect(addr1).getMyCars();
      const carsOwner = await garageManager.connect(owner).getMyCars();
      
      expect(carsAddr1.length).to.equal(1);
      expect(carsOwner.length).to.equal(0);
    });
  });

  describe("getMyCars", function () {
    it("Should return empty array for user with no cars", async function () {
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(0);
    });

    it("Should return all cars for the caller", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(2);
      expect(cars[0].make).to.equal("Toyota");
      expect(cars[1].make).to.equal("Honda");
    });

    it("Should only return caller's cars, not other users", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr2).addCar("Honda", "Civic", "Red", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(1);
      expect(cars[0].make).to.equal("Toyota");
    });

    it("Should return cars in order they were added", async function () {
      await garageManager.connect(addr1).addCar("First", "Car", "Red", 4);
      await garageManager.connect(addr1).addCar("Second", "Car", "Blue", 4);
      await garageManager.connect(addr1).addCar("Third", "Car", "Green", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("First");
      expect(cars[1].make).to.equal("Second");
      expect(cars[2].make).to.equal("Third");
    });
  });

  describe("getUserCars", function () {
    it("Should return cars for specified user", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      
      const cars = await garageManager.getUserCars(addr1.address);
      expect(cars.length).to.equal(2);
      expect(cars[0].make).to.equal("Toyota");
      expect(cars[1].make).to.equal("Honda");
    });

    it("Should return empty array for user with no cars", async function () {
      const cars = await garageManager.getUserCars(addr1.address);
      expect(cars.length).to.equal(0);
    });

    it("Should allow anyone to view any user's cars", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      
      const carsFromAddr2 = await garageManager.connect(addr2).getUserCars(addr1.address);
      const carsFromOwner = await garageManager.connect(owner).getUserCars(addr1.address);
      
      expect(carsFromAddr2.length).to.equal(1);
      expect(carsFromOwner.length).to.equal(1);
      expect(carsFromAddr2[0].make).to.equal("Toyota");
    });

    it("Should return different cars for different users", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr2).addCar("Honda", "Civic", "Red", 4);
      
      const cars1 = await garageManager.getUserCars(addr1.address);
      const cars2 = await garageManager.getUserCars(addr2.address);
      
      expect(cars1[0].make).to.equal("Toyota");
      expect(cars2[0].make).to.equal("Honda");
    });
  });

  describe("updateCar", function () {
    beforeEach(async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
    });

    it("Should update car at valid index", async function () {
      await garageManager.connect(addr1).updateCar(0, "Ford", "Mustang", "Black", 2);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("Ford");
      expect(cars[0].model).to.equal("Mustang");
      expect(cars[0].color).to.equal("Black");
      expect(cars[0].numberOfDoors.toNumber()).to.equal(2);
    });

    it("Should update all properties of the car", async function () {
      await garageManager.connect(addr1).updateCar(1, "Tesla", "Model S", "Silver", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[1].make).to.equal("Tesla");
      expect(cars[1].model).to.equal("Model S");
      expect(cars[1].color).to.equal("Silver");
      expect(cars[1].numberOfDoors.toNumber()).to.equal(4);
    });

    it("Should update second car without affecting first", async function () {
      await garageManager.connect(addr1).updateCar(1, "Tesla", "Model 3", "White", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("Toyota");
      expect(cars[1].make).to.equal("Tesla");
    });

    it("Should revert with BadCarIndex for invalid index", async function () {
      try {
        await garageManager.connect(addr1).updateCar(5, "Ford", "Mustang", "Black", 2);
        expect.fail("Should have reverted");
      } catch (error) {
        expect(error.message).to.include("BadCarIndex");
      }
    });

    it("Should revert when user has no cars", async function () {
      try {
        await garageManager.connect(addr2).updateCar(0, "Ford", "Mustang", "Black", 2);
        expect.fail("Should have reverted");
      } catch (error) {
        expect(error.message).to.include("BadCarIndex");
      }
    });

    it("Should revert for index equal to array length", async function () {
      try {
        await garageManager.connect(addr1).updateCar(2, "Ford", "Mustang", "Black", 2);
        expect.fail("Should have reverted");
      } catch (error) {
        expect(error.message).to.include("BadCarIndex");
      }
    });

    it("Should only allow user to update their own cars", async function () {
      await garageManager.connect(addr2).addCar("BMW", "M3", "Silver", 4);
      await garageManager.connect(addr1).updateCar(0, "Ford", "Mustang", "Black", 2);
      
      const cars1 = await garageManager.connect(addr1).getMyCars();
      const cars2 = await garageManager.connect(addr2).getMyCars();
      
      expect(cars1[0].make).to.equal("Ford");
      expect(cars2[0].make).to.equal("BMW");
    });

    it("Should update car at index 0", async function () {
      await garageManager.connect(addr1).updateCar(0, "Updated", "First", "Yellow", 2);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("Updated");
    });
  });

  describe("resetMyGarage", function () {
    it("Should delete all cars for sender", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      
      await garageManager.connect(addr1).resetMyGarage();
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(0);
    });

    it("Should only reset sender's garage", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr2).addCar("Honda", "Civic", "Red", 4);
      
      await garageManager.connect(addr1).resetMyGarage();
      
      const cars1 = await garageManager.connect(addr1).getMyCars();
      const cars2 = await garageManager.connect(addr2).getMyCars();
      
      expect(cars1.length).to.equal(0);
      expect(cars2.length).to.equal(1);
    });

    it("Should allow adding cars after reset", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).resetMyGarage();
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(1);
      expect(cars[0].make).to.equal("Honda");
    });

    it("Should handle reset with no cars", async function () {
      await garageManager.connect(addr1).resetMyGarage();
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(0);
    });

    it("Should completely clear the garage", async function () {
      await garageManager.connect(addr1).addCar("Car1", "Model1", "Red", 4);
      await garageManager.connect(addr1).addCar("Car2", "Model2", "Blue", 4);
      await garageManager.connect(addr1).addCar("Car3", "Model3", "Green", 4);
      
      await garageManager.connect(addr1).resetMyGarage();
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(0);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle empty strings in car properties", async function () {
      await garageManager.connect(addr1).addCar("", "", "", 0);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("");
      expect(cars[0].model).to.equal("");
      expect(cars[0].color).to.equal("");
      expect(cars[0].numberOfDoors.toNumber()).to.equal(0);
    });

    it("Should handle very long strings", async function () {
      const longString = "A".repeat(100);
      await garageManager.connect(addr1).addCar(longString, longString, longString, 4);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal(longString);
    });

    it("Should handle large number of doors", async function () {
      await garageManager.connect(addr1).addCar("Bus", "School", "Yellow", 10);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].numberOfDoors.toNumber()).to.equal(10);
    });

    it("Should handle zero doors", async function () {
      await garageManager.connect(addr1).addCar("Concept", "Car", "Silver", 0);
      
      const cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].numberOfDoors.toNumber()).to.equal(0);
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete workflow", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr1).addCar("Honda", "Civic", "Red", 4);
      
      let cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(2);
      
      await garageManager.connect(addr1).updateCar(0, "Ford", "Mustang", "Black", 2);
      
      cars = await garageManager.connect(addr1).getMyCars();
      expect(cars[0].make).to.equal("Ford");
      
      const carsFromOther = await garageManager.getUserCars(addr1.address);
      expect(carsFromOther.length).to.equal(2);
      
      await garageManager.connect(addr1).resetMyGarage();
      
      cars = await garageManager.connect(addr1).getMyCars();
      expect(cars.length).to.equal(0);
    });

    it("Should maintain data integrity across multiple users", async function () {
      await garageManager.connect(addr1).addCar("Toyota", "Camry", "Blue", 4);
      await garageManager.connect(addr2).addCar("Honda", "Civic", "Red", 4);
      await garageManager.connect(owner).addCar("Ford", "F150", "Black", 4);
      
      const cars1 = await garageManager.getUserCars(addr1.address);
      const cars2 = await garageManager.getUserCars(addr2.address);
      const carsOwner = await garageManager.getUserCars(owner.address);
      
      expect(cars1.length).to.equal(1);
      expect(cars2.length).to.equal(1);
      expect(carsOwner.length).to.equal(1);
      
      expect(cars1[0].make).to.equal("Toyota");
      expect(cars2[0].make).to.equal("Honda");
      expect(carsOwner[0].make).to.equal("Ford");
    });
  });
});
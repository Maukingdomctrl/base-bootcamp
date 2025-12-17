const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FavoriteRecords", function () {
  let favoriteRecords;
  let owner, addr1, addr2;

  const approvedAlbums = [
    "Thriller",
    "Back in Black",
    "The Bodyguard",
    "The Dark Side of the Moon",
    "Their Greatest Hits (1971-1975)",
    "Hotel California",
    "Come On Over",
    "Rumours",
    "Saturday Night Fever"
  ];

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const FavoriteRecords = await ethers.getContractFactory("FavoriteRecords");
    favoriteRecords = await FavoriteRecords.deploy();
    await favoriteRecords.deployed();
  });

  describe("Deployment", function () {
    it("Should load all approved records", async function () {
      for (let album of approvedAlbums) {
        expect(await favoriteRecords.approvedRecords(album)).to.equal(true);
      }
    });

    it("Should return false for non-approved albums", async function () {
      expect(await favoriteRecords.approvedRecords("Random Album")).to.equal(false);
      expect(await favoriteRecords.approvedRecords("Not Approved")).to.equal(false);
    });
  });

  describe("getApprovedRecords", function () {
    it("Should return all approved records", async function () {
      const records = await favoriteRecords.getApprovedRecords();
      expect(records.length).to.equal(9);
      expect(records).to.deep.equal(approvedAlbums);
    });

    it("Should return records in correct order", async function () {
      const records = await favoriteRecords.getApprovedRecords();
      expect(records[0]).to.equal("Thriller");
      expect(records[8]).to.equal("Saturday Night Fever");
    });
  });

  describe("addRecord", function () {
    it("Should add approved record to user favorites", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      expect(await favoriteRecords.userFavorites(addr1.address, "Thriller")).to.equal(true);
    });

    it("Should allow adding multiple records", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Back in Black");
      await favoriteRecords.connect(addr1).addRecord("Rumours");

      expect(await favoriteRecords.userFavorites(addr1.address, "Thriller")).to.equal(true);
      expect(await favoriteRecords.userFavorites(addr1.address, "Back in Black")).to.equal(true);
      expect(await favoriteRecords.userFavorites(addr1.address, "Rumours")).to.equal(true);
    });

    it("Should revert with NotApproved for unapproved album", async function () {
      await expect(
        favoriteRecords.connect(addr1).addRecord("Random Album")
      ).to.be.revertedWithCustomError(favoriteRecords, "NotApproved")
        .withArgs("Random Album");
    });

    it("Should revert with album name in error", async function () {
      await expect(
        favoriteRecords.connect(addr1).addRecord("Not On List")
      ).to.be.revertedWithCustomError(favoriteRecords, "NotApproved")
        .withArgs("Not On List");
    });

    it("Should allow different users to add same record", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr2).addRecord("Thriller");

      expect(await favoriteRecords.userFavorites(addr1.address, "Thriller")).to.equal(true);
      expect(await favoriteRecords.userFavorites(addr2.address, "Thriller")).to.equal(true);
    });

    it("Should not affect other users when adding record", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      
      expect(await favoriteRecords.userFavorites(addr1.address, "Thriller")).to.equal(true);
      expect(await favoriteRecords.userFavorites(addr2.address, "Thriller")).to.equal(false);
    });

    it("Should handle adding same record twice", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      
      expect(await favoriteRecords.userFavorites(addr1.address, "Thriller")).to.equal(true);
    });

    it("Should add all approved albums successfully", async function () {
      for (let album of approvedAlbums) {
        await favoriteRecords.connect(addr1).addRecord(album);
        expect(await favoriteRecords.userFavorites(addr1.address, album)).to.equal(true);
      }
    });
  });

  describe("getUserFavorites", function () {
    it("Should return empty array for user with no favorites", async function () {
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(0);
    });

    it("Should return single favorite", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(1);
      expect(favorites[0]).to.equal("Thriller");
    });

    it("Should return multiple favorites", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Back in Black");
      await favoriteRecords.connect(addr1).addRecord("Rumours");
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(3);
      expect(favorites).to.include("Thriller");
      expect(favorites).to.include("Back in Black");
      expect(favorites).to.include("Rumours");
    });

    it("Should return all approved albums if all added", async function () {
      for (let album of approvedAlbums) {
        await favoriteRecords.connect(addr1).addRecord(album);
      }
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(9);
      expect(favorites).to.deep.equal(approvedAlbums);
    });

    it("Should return different favorites for different users", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Rumours");
      
      await favoriteRecords.connect(addr2).addRecord("Back in Black");
      
      const favorites1 = await favoriteRecords.getUserFavorites(addr1.address);
      const favorites2 = await favoriteRecords.getUserFavorites(addr2.address);
      
      expect(favorites1.length).to.equal(2);
      expect(favorites2.length).to.equal(1);
      expect(favorites1).to.include("Thriller");
      expect(favorites1).to.include("Rumours");
      expect(favorites2).to.include("Back in Black");
    });

    it("Should not include non-favorite albums", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites).to.not.include("Back in Black");
      expect(favorites).to.not.include("Rumours");
    });
  });

  describe("resetUserFavorites", function () {
    it("Should reset user favorites to empty", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Back in Black");
      await favoriteRecords.connect(addr1).addRecord("Rumours");
      
      let favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(3);
      
      await favoriteRecords.connect(addr1).resetUserFavorites();
      
      favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(0);
    });

    it("Should only reset sender's favorites", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr2).addRecord("Back in Black");
      
      await favoriteRecords.connect(addr1).resetUserFavorites();
      
      const favorites1 = await favoriteRecords.getUserFavorites(addr1.address);
      const favorites2 = await favoriteRecords.getUserFavorites(addr2.address);
      
      expect(favorites1.length).to.equal(0);
      expect(favorites2.length).to.equal(1);
    });

    it("Should allow adding favorites after reset", async function () {
      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).resetUserFavorites();
      await favoriteRecords.connect(addr1).addRecord("Back in Black");
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(1);
      expect(favorites[0]).to.equal("Back in Black");
    });

    it("Should handle reset with no favorites", async function () {
      await favoriteRecords.connect(addr1).resetUserFavorites();
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(0);
    });

    it("Should reset all favorites completely", async function () {
      for (let album of approvedAlbums) {
        await favoriteRecords.connect(addr1).addRecord(album);
      }
      
      await favoriteRecords.connect(addr1).resetUserFavorites();
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(0);
      
      for (let album of approvedAlbums) {
        expect(await favoriteRecords.userFavorites(addr1.address, album)).to.equal(false);
      }
    });
  });

  describe("Edge Cases", function () {
    it("Should handle empty string album name", async function () {
      await expect(
        favoriteRecords.connect(addr1).addRecord("")
      ).to.be.revertedWithCustomError(favoriteRecords, "NotApproved");
    });

    it("Should be case sensitive", async function () {
      await expect(
        favoriteRecords.connect(addr1).addRecord("thriller")
      ).to.be.revertedWithCustomError(favoriteRecords, "NotApproved");
    });

    it("Should handle special characters in album names", async function () {
      expect(await favoriteRecords.approvedRecords("Their Greatest Hits (1971-1975)")).to.equal(true);
      await favoriteRecords.connect(addr1).addRecord("Their Greatest Hits (1971-1975)");
      expect(await favoriteRecords.userFavorites(addr1.address, "Their Greatest Hits (1971-1975)")).to.equal(true);
    });
  });

  describe("Integration", function () {
    it("Should handle complete workflow", async function () {
      const approved = await favoriteRecords.getApprovedRecords();
      expect(approved.length).to.equal(9);

      await favoriteRecords.connect(addr1).addRecord("Thriller");
      await favoriteRecords.connect(addr1).addRecord("Back in Black");
      
      const favorites = await favoriteRecords.getUserFavorites(addr1.address);
      expect(favorites.length).to.equal(2);
      
      await expect(
        favoriteRecords.connect(addr1).addRecord("Not Approved")
      ).to.be.revertedWithCustomError(favoriteRecords, "NotApproved");
    });
  });
});
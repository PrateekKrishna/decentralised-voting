const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Security", function () {
  const pw = "hash";
  let c, owner, attacker, voter;

  beforeEach(async function () {
    [owner, attacker, voter] = await ethers.getSigners();
    const F = await ethers.getContractFactory("UserInfo");
    c = await F.deploy();
    await c.deployed();
    await c.initializer();
    await c.createUser("Owner", "2000-01-01", "111", pw);
    const now = (await ethers.provider.getBlock("latest")).timestamp;
    await c.createElection("img", "111", "GE", now + 1000, now + 5000, pw);
    await c.addCandidates("A", 0, "P", "i", "i", "111", pw);
    await c.addCandidates("B", 0, "Q", "i", "i", "111", pw);
  });

  it("rejects a vote from an unregistered ID with an empty password", async function () {
    await c.startVoting(0, "111", pw);
    await expect(c.connect(attacker).doVote(0, 0, "999", "")).to.be.revertedWith("User not authenticated");
  });

  it("rejects replayed credentials sent from another wallet", async function () {
    await expect(c.connect(attacker).startVoting(0, "111", pw)).to.be.revertedWith("User not authenticated");
  });

  it("cannot be initialised twice", async function () {
    await expect(c.connect(attacker).initializer()).to.be.revertedWith("Already initialized");
    expect(await c.numberOfElections()).to.equal(1);
  });

  it("does not expose the unauthenticated election creator", async function () {
    expect(c.init).to.equal(undefined);
  });

  it("rejects votes after the end date", async function () {
    await c.connect(voter).createUser("V", "2000-01-01", "222", pw);
    await c.startVoting(0, "111", pw);
    await ethers.provider.send("evm_increaseTime", [6000]);
    await ethers.provider.send("evm_mine");
    await expect(c.connect(voter).doVote(0, 0, "222", pw)).to.be.revertedWith("Voting period is over");
  });

  it("counts votes and returns the right tally", async function () {
    await c.connect(voter).createUser("V", "2000-01-01", "222", pw);
    await c.startVoting(0, "111", pw);
    await c.doVote(0, 1, "111", pw);
    await c.connect(voter).doVote(0, 1, "222", pw);
    await expect(c.connect(voter).doVote(0, 1, "222", pw)).to.be.revertedWith("Voter has already voted");
    await c.endVoting(0, "111", pw);
    const [candidates, votes] = await c.getElectionResults(0);
    expect(candidates.map((x) => x.name)).to.deep.equal(["A", "B"]);
    expect(votes.map((v) => v.toNumber())).to.deep.equal([0, 2]);
  });
});

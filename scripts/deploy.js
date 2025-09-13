const hre = require("hardhat");

async function main() {
  const NFTMarket = await hre.ethers.getContractFactory("NFTMarket");
  const nftMarket = await NFTMarket.deploy();

  await nftMarket.waitForDeployment();

  console.log("NFTMarket deployed to:", await nftMarket.getAddress());
  
  // Save the contract address and ABI to a file for the frontend
  const fs = require('fs');
  const contractsDir = __dirname + "/../src/contracts";

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    contractsDir + "/contract-address.json",
    JSON.stringify({ NFTMarket: await nftMarket.getAddress() }, undefined, 2)
  );

  const NFTMarketArtifact = await hre.artifacts.readArtifact("NFTMarket");

  fs.writeFileSync(
    contractsDir + "/NFTMarket.json",
    JSON.stringify(NFTMarketArtifact, null, 2)
  );

  console.log("Contract address and ABI saved to src/contracts/");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
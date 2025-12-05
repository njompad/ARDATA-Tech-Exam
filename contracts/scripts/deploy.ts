import "@nomicfoundation/hardhat-ethers";
import hre from "hardhat";

async function main() {
  const Token = await hre.ethers.getContractFactory("MyERC20Token");
  const token = await Token.deploy();

  await token.waitForDeployment();

  console.log("MyToken deployed to:", await token.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

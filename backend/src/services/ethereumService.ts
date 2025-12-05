import { ethers } from "ethers";
import redisClient from "../config/redis";
import { AccountBalance } from "../models/AccountBalance";

const RPC_URL = process.env.RPC_URL!;
if (!RPC_URL) {
  throw new Error("RPC_URL is not defined in .env");
}

const provider = new ethers.JsonRpcProvider(`${RPC_URL}`);
// Cache keys
const CACHE_GAS = "eth:gasPrice";
const CACHE_BLOCK = "eth:blockNumber";

export async function getEthereumInfo(address: string) {
  // Fetch cached values
  let gasPriceRaw = await redisClient.get(CACHE_GAS);
  let blockNumberRaw = await redisClient.get(CACHE_BLOCK);

  let gasPrice: string | null = gasPriceRaw ? gasPriceRaw.toString() : null;
  let blockNumber: string | null = blockNumberRaw ? blockNumberRaw.toString() : null;

  // Fetch from provider if cache miss
  if (!gasPrice) {
    const feeData = await provider.getFeeData();
    gasPrice = feeData.gasPrice?.toString() ?? "0";
    await redisClient.setEx(CACHE_GAS, 60, gasPrice);
  }

  if (!blockNumber) {
    const blockNum = await provider.getBlockNumber();
    blockNumber = blockNum.toString();
    await redisClient.setEx(CACHE_BLOCK, 60, blockNumber);
  }

  const balanceWei = await provider.getBalance(address);
  const balanceEth = ethers.formatEther(balanceWei);

  // Save or update balance in MongoDB
  await AccountBalance.findOneAndUpdate(
    { address },
    { balanceEth, lastUpdated: new Date() },
    { upsert: true, new: true }
  );

  return {
    address,
    balanceEth,
    gasPriceWei: gasPrice,
    gasPriceGwei: Number(gasPrice) / 1e9,
    blockNumber: Number(blockNumber),
  };
}
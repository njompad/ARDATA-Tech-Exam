import { ethers } from "ethers";
import MyTokenABI from "../../../frontend/eth-wallet-ui/src/contracts/MyERC20Token.json";

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS!, MyTokenABI.abi, provider);

export async function getTokenInfo(address: string) {
    const balance = await contract.balanceOf(address);
    const totalSupply = await contract.totalSupply();
    return {
        address,
        balance: ethers.formatUnits(balance, 18),
        totalSupply: ethers.formatUnits(totalSupply, 18),
    };
}

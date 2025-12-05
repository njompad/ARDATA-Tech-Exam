import React, { useState } from "react";
import { ethers } from "ethers";
import { styled } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { Button, Typography, Box, TextField } from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import MyTokenABI from "../contracts/MyERC20Token.json";

interface Transaction {
    hash: string;
    from: string;
    to: string;
    value: string;
    timestamp: string;
    block: string;
}

// Styled MUI TableCell and TableRow
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: theme.palette.common.black,
        color: theme.palette.common.white,
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 14,
    },
}));

const EllipsisCell = styled(StyledTableCell)({
    maxWidth: 150,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
});

const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS!;
const REACT_APP_ETHERSCAN_APIKEY = process.env.REACT_APP_ETHERSCAN_APIKEY!;

const WalletView: React.FC = () => {
    const [account, setAccount] = useState<string | null>(null);
    const [balance, setBalance] = useState<string | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [error, setError] = useState<string | null>(null);

    const [tokenBalance, setTokenBalance] = useState<string>("0");
    const [mintAmount, setMintAmount] = useState<number>(0);
    const [loadingMint, setLoadingMint] = useState(false);
    const [processingTx, setProcessingTx] = useState(false);

    const connectWallet = async () => {
        try {
            if (!window.ethereum) {
                setError("MetaMask is not installed!");
                return;
            }

            const provider = new ethers.BrowserProvider(window.ethereum);

            await switchToSepolia();

            const accounts = await provider.send("eth_requestAccounts", []);
            const userAccount = accounts[0];
            setAccount(userAccount);

            const balanceBN = await provider.getBalance(userAccount);
            setBalance(ethers.formatEther(balanceBN));
            fetchTokenBalance(provider, userAccount);
            fetchTransactions(userAccount);
        } catch (err: any) {
            console.error(err);
            setError("Failed to connect wallet.");
        }
    };

    const switchToSepolia = async () => {
        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: "0xaa36a7" }],
            });
        } catch (switchError: any) {
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: "wallet_addEthereumChain",
                        params: [
                            {
                                chainId: "0xaa36a7",
                                chainName: "Sepolia Test Network",
                            },
                        ],
                    });
                } catch (addError) {
                    console.error("Failed to add Sepolia network", addError);
                }
            } else {
                console.error("Failed to switch to Sepolia", switchError);
            }
        }
    };


    const fetchTransactions = async (address: string) => {
        try {
            if (!REACT_APP_ETHERSCAN_APIKEY) throw new Error("Etherscan API key not set in .env");

            const response = await fetch(
                `https://api.etherscan.io/v2/api?chainid=11155111&module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=10&sort=desc&apikey=${REACT_APP_ETHERSCAN_APIKEY}`
            );
            const data = await response.json();

            if (data.status === "1") {
                const txs = data.result.slice(0, 10).map((tx: any) => ({
                    hash: tx.hash,
                    from: tx.from,
                    to: tx.to,
                    value: ethers.formatEther(tx.value),
                    timestamp: new Date(Number(tx.timeStamp) * 1000).toLocaleString(),
                    block: tx.blockNumber,
                }));
                setTransactions(txs);
            } else {
                setTransactions([]);
                setError("No transactions found...");
            }
        } catch (err) {
            console.error(err);
            setError("Failed to fetch transactions!");
        }
    };

    const getContract = async (provider: ethers.BrowserProvider) => {
        const signer = await provider.getSigner();
        return new ethers.Contract(CONTRACT_ADDRESS, MyTokenABI.abi, signer);
    };

    const fetchTokenBalance = async (provider: ethers.BrowserProvider, userAccount: string) => {
        try {
            const contract = await getContract(provider);
            const balance = await contract.balanceOf(userAccount);
            setTokenBalance(ethers.formatUnits(balance, 18));
        } catch (err) {
            console.error(err);
        }
    };

    const mintToken = async () => {
        if (!account || mintAmount <= 0) return;
        setLoadingMint(true);
        setProcessingTx(false);

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = await getContract(provider);
            const tx = await contract.mint(account, ethers.parseUnits(mintAmount.toString(), 18));
            setProcessingTx(true);
            await tx.wait();
            alert("Tokens minted successfully!");
            setTransactions(prev => [
                {
                    hash: tx.hash,
                    from: account,
                    to: account,
                    value: mintAmount.toString(),
                    timestamp: new Date().toLocaleString(),
                    block: "pending",
                },
                ...prev
            ]);
            await fetchTokenBalance(provider, account);
            await fetchTokenDataFromBackend();
            await fetchTransactions(account);
        } catch (err: any) {
            console.error(err);
            alert("Minting failed: " + (err instanceof Error ? err.message : String(err)));
        } finally {
            setLoadingMint(false);
            setProcessingTx(false);
        }
    };

    const fetchTokenDataFromBackend = async () => {
        if (!account) return;
        try {
            const response = await fetch(`http://localhost:3001/token/${account}`);
            const data = await response.json();
            setTokenBalance(data.balance);
        } catch (err) {
            console.error("Failed to fetch token data:", err);
        }
    };



    return (
        <Box sx={{ margin: "20px auto", padding: 2 }}>
            <Typography variant="h4" gutterBottom>Ethereum Wallet</Typography>

            {!account ? (
                <Button variant="contained" color="primary" onClick={connectWallet}>
                    Connect MetaMask
                </Button>
            ) : (
                <>
                    <Box sx={{
                        display: "flex", justifyContent: "space-between",
                        bgcolor: "background.paper", padding: 2, borderRadius: 1,
                        mb: 3, boxShadow: 1, flexWrap: "wrap", gap: 1, alignItems: "center"
                    }}>
                        <Typography><strong>Address:</strong> {account}</Typography>
                        <Typography><strong>ETH Balance:</strong> {Number(balance).toFixed(5)} ETH</Typography>
                        <Typography><strong>Token Balance:</strong> {tokenBalance ?? "0"} MTK</Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                        <TextField
                            label="Amount to mint"
                            type="number"
                            value={mintAmount}
                            onChange={(e) => setMintAmount(Number(e.target.value))}
                        />
                        <Button variant="contained" color="primary" onClick={mintToken} disabled={loadingMint || processingTx}>
                            {loadingMint && !processingTx && "Minting..."}
                            {processingTx && "Processing transaction..."}
                            {!loadingMint && !processingTx && "Mint Tokens"}
                        </Button>
                    </Box>

                    <Typography variant="h6" gutterBottom>Last 10 Transactions</Typography>
                    {transactions.length === 0 ? (
                        <Typography>No transactions found</Typography>
                    ) : (
                        <TableContainer component={Paper}>
                            <Table sx={{ minWidth: 700 }}>
                                <TableHead>
                                    <TableRow>
                                        <StyledTableCell>Transaction Hash</StyledTableCell>
                                        <StyledTableCell>Block</StyledTableCell>
                                        <StyledTableCell>From</StyledTableCell>
                                        <StyledTableCell>To</StyledTableCell>
                                        <StyledTableCell>Amount</StyledTableCell>
                                        <StyledTableCell>Time</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {transactions.map((tx) => (
                                        <TableRow key={tx.hash}>
                                            <EllipsisCell><Tooltip title={tx.hash}><span>{tx.hash.substring(0, 10)}...</span></Tooltip></EllipsisCell>
                                            <StyledTableCell>{tx.block}</StyledTableCell>
                                            <EllipsisCell><Tooltip title={tx.from}><span>{tx.from}</span></Tooltip></EllipsisCell>
                                            <EllipsisCell><Tooltip title={tx.to}><span>{tx.to}</span></Tooltip></EllipsisCell>
                                            <StyledTableCell>{Number(tx.value).toFixed(4)} ETH</StyledTableCell>
                                            <StyledTableCell>{tx.timestamp}</StyledTableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </>
            )}
            {error && <Typography color="error">{error}</Typography>}
        </Box>
    );
};

export default WalletView;
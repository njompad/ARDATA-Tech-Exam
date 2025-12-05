# Overview:
This project is a lightweight web-based dashboard that allows users to connect their Ethereum wallet (via MetaMask), check balances, track recent transactions, and interact with smart contracts. It is built using TypeScript, React, and ethers.js, with clean UI state management and responsive updates.

## List of prerequisites or dependencies:
Git
Node -v 22 up
NPM
Redis v3.0.504 : https://github.com/microsoftarchive/redis/releases
MongoDB Cloud Acc : https://account.mongodb.com/account/login
Metamask Wallet 
Alchemy API Key (Sepolia testnet) : https://www.alchemy.com/
Etherscan API Key: https://etherscan.io/login

## Instructions to set up and run the application locally:
1. Clone the repo and add the .env variables for the frontend, backend and contracts

### Frontend .env file
REACT_APP_ETHERSCAN_APIKEY=Your_Etherscan_Api_Key_Here
REACT_APP_CONTRACT_ADDRESS=Your_Contract_Address_Here
REACT_APP_ALCHEMY_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/Your_Api_Key_Here

### Backend .env file
MONGO_URI=Your_Mongo_URI_Here
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/Your_Api_Key_Here
REDIS_URL=redis://127.0.0.1:Port_Number_Here
CONTRACT_ADDRESS=Your_Contract_Address_Here

### Contracts .env file
PRIVATE_KEY=Your_Wallet_Private_Key_Here
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/Your_Api_Key_Here

Note: Do not forget to generate API Keys

### To run the frontend
1. cd frontend/eth-wallet-ui
2. npm start

### To run the backend
1. cd backend
2. npx ts-node src/index.ts

### To run the contracts
1. cd contracts
2. npx hardhat compile
3. npx hardhat run scripts/deploy.ts --network sepolia

Note: Do not forget to install the dependencies

## Docker Compose usage instructions (if applicable)
N/A

## Key assumptions or architectural decisions you made:
1. Frontend : React + MUI + Ethers.js for stateful, responsive, pre-built, styled components and for blockchain interactions (provider, signer, contract calls). 
2. Backend : REST API for token data, caching balances.
3. Contracts : Standard ERC20, mintable, Sepolia testnet.
4. Error handling: returns proper status codes for unauthorized or missing data.

## Known issues or limitations (if any):
1. Docker not implemented.
2. ERC-20 was used for the Ethereum smart contract, ERC-721 was not implemented.
3. The ERC20 token is mintable by the owner
4. operates on the Sepolia testnet, so transactions and token minting are test-only.
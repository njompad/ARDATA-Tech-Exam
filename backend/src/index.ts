import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import ethereumRoutes from "./routes/ethereum";
import { connectMongo } from "./config/mongo";
import tokenRoutes from "./routes/token";

const app = express();

app.use(cors());
app.use(express.json());

connectMongo();
app.use("/eth", ethereumRoutes);
app.use("/token", tokenRoutes);

app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
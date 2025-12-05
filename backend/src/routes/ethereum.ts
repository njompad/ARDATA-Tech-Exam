import { Router } from "express";
import { getEthereumInfo } from "../services/ethereumService";

const router = Router();

router.get("/info/:address", async (req, res) => {
  try {
    const { address } = req.params;

    const info = await getEthereumInfo(address);

    res.json(info);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch Ethereum info",
      details: error instanceof Error ? error.message : error
    });
  }
});

export default router;

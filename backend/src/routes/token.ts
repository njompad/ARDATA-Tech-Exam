import { Router } from "express";
import { getTokenInfo } from "../services/tokenService";

const router = Router();

router.get("/:address", async (req, res) => {
    try {
        const { address } = req.params;
        const info = await getTokenInfo(address);
        res.json(info);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;

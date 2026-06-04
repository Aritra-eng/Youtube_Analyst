import express from "express";
import { askQuestion, getVideoHistory, getVideoById } from "../controllers/qaController.js";

const router = express.Router();

router.post("/qa", askQuestion);
router.get("/videos", getVideoHistory);
router.get("/videos/:videoId", getVideoById);

export default router;
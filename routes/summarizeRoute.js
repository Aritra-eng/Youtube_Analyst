import express from "express";
import validateYoutubeURL from "../middleware/validateRequest.js";

import { summarizeVideo }
from "../controllers/summarizeController.js";

const router = express.Router();

router.post(
    "/summarize",
    validateYoutubeURL,
    summarizeVideo
);

export default router;
import { Router } from "express";
import * as c from "../controllers/stats.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.get("/", requireAuth, h(c.mine));
export default router;

import { Router } from "express";
import * as weather from "../controllers/weather.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/", requireAuth, asyncHandler(weather.current));
export default router;

import { Router } from "express";
import * as auth from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/config", auth.config);
router.post("/register", authLimiter, asyncHandler(auth.register));
router.post("/login", authLimiter, asyncHandler(auth.login));
router.post("/google", authLimiter, asyncHandler(auth.googleLogin));
router.get("/me", requireAuth, auth.me);
router.patch("/me", requireAuth, asyncHandler(auth.updateMe));
export default router;

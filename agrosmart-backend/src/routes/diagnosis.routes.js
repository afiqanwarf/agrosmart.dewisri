import { Router } from "express";
import * as c from "../controllers/diagnosis.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { analyzeLimiter } from "../middleware/rateLimit.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);
router.post("/analyze", analyzeLimiter, h(c.analyze));
router.get("/", h(c.list));
router.get("/:id", h(c.detail));
router.post("/:id/save", h(c.save));
router.delete("/:id", h(c.remove));
export default router;

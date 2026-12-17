import { Router } from "express";
import * as c from "../controllers/carePlan.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);
router.get("/", h(c.list));
router.post("/", writeLimiter, h(c.create));
router.delete("/:id", h(c.remove));
router.put("/:id/steps/:stepId", h(c.markStep));
router.delete("/:id/steps/:stepId", h(c.clearStep));
export default router;

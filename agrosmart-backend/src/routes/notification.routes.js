import { Router } from "express";
import * as c from "../controllers/notification.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);
router.get("/", h(c.list));
router.post("/read", h(c.markRead));
router.post("/dismiss", h(c.dismiss));
export default router;

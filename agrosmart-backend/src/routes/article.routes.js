import { Router } from "express";
import * as c from "../controllers/article.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);
router.get("/", h(c.list));
router.get("/:id", h(c.detail));
router.post("/:id/favorite", h(c.favorite));
export default router;

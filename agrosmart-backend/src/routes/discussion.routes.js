import { Router } from "express";
import * as c from "../controllers/discussion.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth); // semua alamat diskusi hanya untuk anggota yang sudah masuk

router.get("/", h(c.list));
router.post("/", writeLimiter, h(c.create));
router.get("/:id", h(c.detail));
router.delete("/:id", h(c.remove));
router.post("/:id/like", h(c.like));
router.post("/:id/save", h(c.save));
router.post("/:id/comments", writeLimiter, h(c.addComment));
router.delete("/:id/comments/:commentId", h(c.removeComment));

export default router;

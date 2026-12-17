import { Router } from "express";
import * as c from "../controllers/plant.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler as h } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);
router.get("/", h(c.catalog));
router.get("/mine", h(c.mine));
router.put("/mine/:plantId", h(c.add));
router.delete("/mine/:plantId", h(c.remove));
router.put("/mine/:plantId/tasks/:taskId", h(c.markDone));
router.delete("/mine/:plantId/tasks/:taskId", h(c.clearDone));
export default router;

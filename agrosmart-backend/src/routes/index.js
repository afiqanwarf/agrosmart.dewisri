// Daftar semua alamat API. Modul baru (diskusi, artikel, dll.) ditambahkan di sini.
import { Router } from "express";
import { pool } from "../config/db.js";
import authRoutes from "./auth.routes.js";
import articleRoutes from "./article.routes.js";
import carePlanRoutes from "./carePlan.routes.js";
import diagnosisRoutes from "./diagnosis.routes.js";
import discussionRoutes from "./discussion.routes.js";
import notificationRoutes from "./notification.routes.js";
import plantRoutes from "./plant.routes.js";
import statsRoutes from "./stats.routes.js";
import weatherRoutes from "./weather.routes.js";

const router = Router();

router.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "terhubung" });
  } catch {
    res.status(503).json({ status: "error", database: "tidak terhubung" });
  }
});

router.use("/auth", authRoutes);
router.use("/discussions", discussionRoutes);
router.use("/articles", articleRoutes);
router.use("/plants", plantRoutes);
router.use("/stats", statsRoutes);
router.use("/diagnoses", diagnosisRoutes);
router.use("/care-plans", carePlanRoutes);
router.use("/weather", weatherRoutes);
router.use("/notifications", notificationRoutes);

export default router;

import cors from "cors";
import express from "express";
import helmet from "helmet";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import routes from "./routes/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(__dirname, "../uploads");
const FRONTEND_DIST = [
  path.resolve(__dirname, "../../agrosmart-frontend/dist"),
  path.resolve(__dirname, "../dist"),
  path.resolve(__dirname, "../public"),
].find((dir) => existsSync(path.join(dir, "index.html")));
mkdirSync(path.join(UPLOADS_DIR, "discussions"), { recursive: true });

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(
  helmet({
    // Izinkan YouTube embed (butuh Referer), Google Fonts, Google Sign-In (popup), dan pratinjau foto data-URL
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  })
);
app.use(cors({ origin: env.clientOrigins }));
// Alamat diagnosis & diskusi menerima foto (sudah dikompres browser), jadi batasnya lebih besar. Dipasang SEBELUM parser umum.
app.use("/api/diagnoses/analyze", express.json({ limit: "3mb" }));
app.use("/api/discussions", express.json({ limit: "600kb" }));
app.use("/api/auth/me", express.json({ limit: "300kb" }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));
app.use("/api", routes);
app.use("/api", notFound);

if (FRONTEND_DIST) {
  app.use(
    express.static(FRONTEND_DIST, {
      maxAge: "1d",
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("sw.js") || filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    })
  );
  app.get("*", (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
} else {
  app.use(notFound);
}

app.use(errorHandler);

export default app;

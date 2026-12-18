// Membaca file .env dan memastikan isinya lengkap sebelum server jalan.
import "dotenv/config";

for (const key of ["JWT_SECRET", "DB_NAME"]) {
  if (!process.env[key]) {
    console.error(`❌ ${key} belum diisi di file .env (salin dari .env.example)`);
    process.exit(1);
  }
}

const rawPort = (process.env.PORT || "").trim();

export const env = {
  port: rawPort ? (/^\d+$/.test(rawPort) ? Number(rawPort) : rawPort) : 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES || "7d",
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()),
  googleClientId: (process.env.GOOGLE_CLIENT_ID || "").trim(),
  gemini: {
    apiKey: (process.env.GEMINI_API_KEY || "").trim(),
    model: (process.env.GEMINI_MODEL || "gemini-3.1-flash-lite").trim(),
    // Model cadangan: dicoba berurutan jika model utama sibuk (503), kuota penuh (429), atau tidak ada (404)
    fallbackModels: (process.env.GEMINI_FALLBACK_MODELS ?? "gemini-flash-lite-latest,gemini-flash-latest,gemini-3-flash-preview").split(",").map((m) => m.trim()).filter(Boolean),
    baseUrl: process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta",
    dailyLimit: Number(process.env.AI_DAILY_LIMIT) || 15,
  },
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
  },
};

if (env.nodeEnv === "production" && (env.jwtSecret.length < 32 || env.jwtSecret.includes("ganti"))) {
  console.error("❌ JWT_SECRET terlalu lemah untuk production. Buat dengan: npm run secret");
  process.exit(1);
}

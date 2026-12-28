import dns from "node:dns";
import net from "node:net";

// Prioritaskan IPv4 agar koneksi ke Gemini/Open-Meteo tidak menggantung di server shared hosting
dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") net.setDefaultAutoSelectFamily(false);

import app from "./app.js";
import { pool } from "./config/db.js";
import { ensureSchema } from "./config/ensureSchema.js";
import { env } from "./config/env.js";

try {
  await pool.query("SELECT 1");
  await ensureSchema();
} catch (err) {
  console.error("❌ Tidak bisa terhubung ke MySQL:", err.code ?? err.message);
  console.error("Cek: (1) MySQL di XAMPP sudah Start, (2) isi DB_* di file .env, (3) sudah menjalankan: npm run db:setup");
  process.exit(1);
}

if (!env.gemini.apiKey) console.warn("⚠️  GEMINI_API_KEY belum diisi: fitur Diagnosis AI nonaktif sampai kunci dipasang di .env");
if (!env.googleClientId) console.warn("⚠️  GOOGLE_CLIENT_ID belum diisi: tombol Login Google menunggu konfigurasi Client ID di .env");

app.listen(env.port, () => {
  console.log(`✅ AgroSmart API berjalan di http://localhost:${env.port}/api/health (Gemini: ${env.gemini.model})`);
});

// Mengecek koneksi, API key, dan nama model Gemini. Jalankan: npm run gemini:check
import { env } from "../src/config/env.js";
import { pingGemini } from "../src/services/gemini.service.js";

const { apiKey, model, baseUrl } = env.gemini;
console.log(`Node ${process.version} | model: ${model} | alamat: ${baseUrl}`);

if (!apiKey) { console.error("❌ GEMINI_API_KEY belum diisi di file .env"); process.exit(1); }
if (/localhost|127\.0\.0\.1/.test(baseUrl)) {
  console.warn("⚠️  GEMINI_API_BASE mengarah ke komputer sendiri (Gemini PALSU). Hapus baris itu dari .env untuk menguji Gemini asli.");
}

// ===== Langkah 1: bisakah komputer ini menjangkau Google? (cepat, tidak memakai kuota) =====
console.log("\nLangkah 1: menghubungi Google dan mengambil daftar model...");
let res;
try {
  res = await fetch(`${baseUrl}/models?pageSize=100`, { headers: { "x-goog-api-key": apiKey }, signal: AbortSignal.timeout(15000) });
} catch (err) {
  const code = err.cause?.code ?? err.name;
  console.error(`❌ Tidak bisa menjangkau Google (${code}).`);
  if (code === "TimeoutError" || /TIMEOUT|ETIMEDOUT/.test(code)) {
    console.error("Koneksi tertahan sebelum sampai ke Google. Penyebab yang paling sering:");
    console.error("  1. Jaringan/WiFi memblokir atau membatasi akses (kampus, kantor, atau operator tertentu). Coba pindah WiFi atau pakai hotspot HP.");
    console.error("  2. Jaringan IPv6 bermasalah. Coba di PowerShell:  $env:NODE_OPTIONS=\"--dns-result-order=ipv4first\"; npm run gemini:check");
    console.error("  3. Antivirus/firewall memblokir Node.js. Coba matikan sementara atau izinkan node.exe.");
    console.error("  4. Jaringan butuh proxy. Node tidak memakai proxy sistem secara otomatis.");
    console.error("Cek cepat: buka https://generativelanguage.googleapis.com/ di browser. Jika halaman terbuka (walau 404), browser bisa, tapi Node tertahan (lihat poin 2-4).");
  } else if (code === "ENOTFOUND") {
    console.error("Nama server Google tidak ditemukan (masalah DNS/internet). Cek koneksi internet laptopmu.");
  }
  process.exit(1);
}

const bodyText = await res.text();
if (!res.ok) {
  console.error(`❌ Google menjawab ${res.status}: ${bodyText.slice(0, 300)}`);
  if (res.status === 400 || res.status === 403) console.error("Kemungkinan: API key salah/belum aktif, atau wilayahmu belum didukung. Buat kunci baru di https://aistudio.google.com/apikey");
  process.exit(1);
}
console.log("✅ Koneksi ke Google dan API key berfungsi.");

let names = [];
try {
  names = (JSON.parse(bodyText).models ?? [])
    .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
    .map((m) => String(m.name).replace(/^models\//, ""));
} catch { /* abaikan */ }
if (names.length) {
  console.log(`Model yang tersedia untuk kunci ini (yang berawalan gemini): ${names.filter((n) => n.startsWith("gemini")).slice(0, 15).join(", ")}`);
  for (const m of env.gemini.fallbackModels) {
    if (!names.includes(m)) console.warn(`⚠️  Model cadangan "${m}" tidak ada di daftar kuncimu. Ubah GEMINI_FALLBACK_MODELS di .env (atau kosongkan).`);
  }
  if (!names.includes(model)) {
    console.error(`❌ Model "${model}" tidak ada di daftar. Ubah GEMINI_MODEL di .env ke salah satu nama di atas (pilih yang "flash" atau "flash-lite").`);
    process.exit(1);
  }
}

// ===== Langkah 2: panggilan kecil ke model =====
console.log(`\nLangkah 2: menguji model "${model}" (bisa sampai 1 menit jika perlu pindah model)...`);
try {
  const { text, model: used } = await pingGemini();
  console.log(`✅ Berhasil. Jawaban "${text}" dari model ${used}.`);
  if (used !== model) {
    console.warn(`⚠️  Model utama (${model}) sedang sibuk/tidak tersedia, jadi dijawab model cadangan (${used}). Ini normal; aplikasi akan melakukan hal yang sama.`);
  }
} catch (err) {
  console.error(`❌ Gagal: ${err.message}`);
  console.error("Lihat baris 'Gemini error ...' di atas untuk penyebab dari Google (kuota habis, model tidak tersedia, dll).");
  process.exit(1);
}

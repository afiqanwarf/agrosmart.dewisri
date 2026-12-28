// Pemanggil Google Gemini (REST). Satu-satunya file yang tahu cara bicara dengan Gemini.
import dns from "node:dns";
import net from "node:net";
import { env } from "../config/env.js";
import { HttpError } from "../utils/HttpError.js";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") net.setDefaultAutoSelectFamily(false);

const SYSTEM_INSTRUCTION = `Kamu adalah asisten penyuluh pertanian untuk Kelompok Wanita Tani (KWT) di Banyumas, Jawa Tengah.
Tugasmu: memeriksa SATU foto tanaman (daun, buah, batang, atau seluruh tanaman) dan memberi diagnosis awal yang aman dan mudah dipahami ibu-ibu petani.

Aturan penting:
1. Tentukan dulu apakah foto menampilkan tanaman. Jika bukan tanaman (orang, hewan, benda, tulisan, dsb.), isi isPlant=false dan jelaskan singkat di "note".
2. Nilai kualitas foto. Jika buram, terlalu gelap/terang, atau terlalu jauh sehingga gejala tidak terlihat, isi quality="kurang_jelas" dan jelaskan cara memperbaiki foto di "note".
3. Jangan menebak. Jika tidak yakin, turunkan confidence dan katakan terus terang. confidence adalah angka 0-100 yang jujur. Jangan memberi angka tinggi jika gejala tidak jelas atau bisa disebabkan banyak hal.
4. Jika tanaman terlihat sehat, isi healthy=true, disease="Tanaman Sehat", plan=[] dan durationDays=0.
5. Gunakan bahasa Indonesia yang sederhana, tanpa istilah teknis yang rumit. Nama penyakit boleh memuat nama ilmiah dalam kurung.
6. JANGAN menyebut merek pestisida atau dosis/takaran bahan kimia. Utamakan cara budidaya dan tindakan sederhana (buang bagian sakit, atur penyiraman, kebersihan lahan, drainase). Jika perlu obat, katakan "gunakan sesuai petunjuk label atau tanyakan ke penyuluh pertanian".
7. "plan" berisi 2-4 langkah perawatan berkala yang sederhana dan bisa dicentang (label singkat, everyDays 1-14), dan durationDays 7-42 hari. "id" langkah: huruf kecil tanpa spasi (contoh: buang, siram, cek).
8. Hasil ini hanyalah perkiraan awal, bukan pengganti pemeriksaan langsung oleh penyuluh.`;

const str = { type: "STRING" };
const SCHEMA = {
  type: "OBJECT",
  properties: {
    isPlant: { type: "BOOLEAN" },
    quality: { type: "STRING", enum: ["jelas", "kurang_jelas"] },
    note: str,
    plant: str,
    disease: str,
    healthy: { type: "BOOLEAN" },
    confidence: { type: "INTEGER" },
    symptoms: str,
    cause: str,
    treatment: { type: "ARRAY", items: str },
    prevention: { type: "ARRAY", items: str },
    plan: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { id: str, label: str, everyDays: { type: "INTEGER" } },
        required: ["id", "label", "everyDays"],
      },
    },
    durationDays: { type: "INTEGER" },
  },
  required: ["isPlant", "quality", "note", "plant", "disease", "healthy", "confidence", "symptoms", "cause", "treatment", "prevention", "plan", "durationDays"],
};

// Membatasi jumlah panggilan AI yang berjalan bersamaan (menjaga batas kecepatan tier gratis)
let running = 0;
const MAX_CONCURRENT = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Satu kali panggilan ke satu model. Hasil: { ok: true, data } atau { ok: false, status } (status 0 = jaringan/timeout)
async function requestOnce(model, body, timeoutMs) {
  let res;
  try {
    res = await fetch(`${env.gemini.baseUrl}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.gemini.apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    console.error(`Gemini (${model}) tidak terjangkau:`, err.name, err.cause?.code ?? err.message);
    return { ok: false, status: 0 };
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 600);
    console.error(`Gemini error ${res.status} (${model}):`, detail); // detail hanya di terminal server
    return { ok: false, status: res.status };
  }
  try {
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, status: 502 };
  }
}

function finalError(status) {
  if (status === 429) return new HttpError(429, "Kuota AI sedang penuh. Coba lagi beberapa menit lagi.");
  if (status === 503) return new HttpError(503, "Layanan AI sedang ramai. Coba lagi beberapa menit lagi.");
  if (status === 0) return new HttpError(504, "Layanan AI tidak merespons. Coba lagi sebentar lagi.");
  return new HttpError(502, "Layanan AI sedang bermasalah. Coba lagi nanti.");
}

// Mencoba model utama, lalu model cadangan. Mengembalikan { data, model } (model = yang benar-benar menjawab).
async function callGemini(body, timeoutMs = 20000) {
  const { apiKey, model, fallbackModels } = env.gemini;
  if (!apiKey) throw new HttpError(503, "Fitur diagnosis AI belum diaktifkan di server.");
  if (running >= MAX_CONCURRENT) throw new HttpError(429, "Sedang banyak yang memakai diagnosis. Coba lagi sebentar lagi.");

  running++;
  try {
    const chain = [model, ...fallbackModels.filter((m) => m !== model)];
    const deadline = Date.now() + 50000; // jaga total waktu tunggu di bawah batas gateway hosting (60 detik)
    let lastStatus = 0;

    for (const m of chain) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        const left = deadline - Date.now();
        if (left < 3000) throw finalError(lastStatus);
        const r = await requestOnce(m, body, Math.min(timeoutMs, left));
        if (r.ok) return { data: r.data, model: m };
        lastStatus = r.status;
        // Kunci/permintaan ditolak: model lain juga akan menolak, jadi berhenti
        if (r.status === 400 || r.status === 401 || r.status === 403) throw new HttpError(502, "Layanan AI menolak permintaan. Hubungi pengurus aplikasi.");
        // Model sibuk (503): coba sekali lagi di model yang sama. Selain itu langsung ganti model.
        if (!(r.status === 503 && attempt === 1)) break;
        await sleep(1500);
      }
    }
    throw finalError(lastStatus);
  } finally {
    running--;
  }
}

function extractText(data) {
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  return parts.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("");
}

export async function diagnoseImage(base64Jpeg) {
  const { data, model } = await callGemini({
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: [{
      role: "user",
      parts: [
        { inline_data: { mime_type: "image/jpeg", data: base64Jpeg } },
        { text: "Periksa foto tanaman ini dan jawab sesuai format yang diminta." },
      ],
    }],
    generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 0.2 },
  });

  const text = extractText(data);
  if (!text) {
    console.error("Gemini tanpa jawaban:", JSON.stringify(data?.promptFeedback ?? data?.candidates?.[0]?.finishReason ?? "").slice(0, 300));
    throw new HttpError(502, "AI tidak memberi jawaban untuk foto ini. Coba foto lain.");
  }
  try {
    return { result: JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "")), model };
  } catch {
    console.error("Jawaban Gemini bukan JSON valid:", text.slice(0, 300));
    throw new HttpError(502, "Jawaban AI tidak bisa dibaca. Coba lagi.");
  }
}

// Untuk skrip pengecekan kunci/model (npm run gemini:check)
export async function pingGemini() {
  const { data, model } = await callGemini({
    contents: [{ role: "user", parts: [{ text: "Balas hanya dengan kata: OK" }] }],
  }, 40000);
  return { text: extractText(data).trim(), model };
}

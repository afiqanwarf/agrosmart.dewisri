// Gemini PALSU untuk uji coba tampilan tanpa memakai kuota. Jawabannya tetap sama apa pun fotonya.
// Pakai: jalankan "npm run mock:gemini", lalu di .env isi GEMINI_API_BASE=http://localhost:4010/v1beta dan GEMINI_API_KEY=apa-saja
// Ganti skenario: curl -X POST http://localhost:4010/mode/healthy   (sick | healthy | notplant | blurry | quota)
import http from "node:http";

let mode = "sick";
const answers = {
  sick: { isPlant: true, quality: "jelas", note: "", plant: "Tomat", disease: "Bercak Daun (Septoria)", healthy: false, confidence: 88,
    symptoms: "Bercak kecil bulat dengan tepi gelap dan pusat keabu-abuan pada daun bagian bawah.",
    cause: "Jamur yang menyebar lewat percikan air saat udara lembap dan sering hujan.",
    treatment: ["Petik dan musnahkan daun yang bergejala.", "Siram di pangkal tanaman, hindari membasahi daun.", "Jika menyebar, gunakan obat sesuai petunjuk label atau tanyakan ke penyuluh pertanian."],
    prevention: ["Atur jarak tanam agar udara mengalir.", "Beri mulsa di pangkal batang.", "Lakukan rotasi tanaman."],
    plan: [{ id: "buang", label: "Petik & musnahkan daun bergejala", everyDays: 3 }, { id: "siram", label: "Siram di pangkal, hindari daun", everyDays: 1 }, { id: "cek", label: "Periksa apakah bercak menyebar", everyDays: 2 }],
    durationDays: 21 },
  healthy: { isPlant: true, quality: "jelas", note: "", plant: "Cabai", disease: "Tanaman Sehat", healthy: true, confidence: 94,
    symptoms: "Daun hijau segar, tidak ada bercak.", cause: "Tanaman dalam kondisi baik.",
    treatment: ["Lanjutkan penyiraman dan pemupukan sesuai jadwal."], prevention: ["Periksa daun secara rutin, terutama setelah hujan."], plan: [], durationDays: 0 },
  notplant: { isPlant: false, quality: "jelas", note: "Foto ini menampilkan orang, bukan tanaman.", plant: "", disease: "", healthy: false, confidence: 0, symptoms: "", cause: "", treatment: [], prevention: [], plan: [], durationDays: 0 },
  blurry: { isPlant: true, quality: "kurang_jelas", note: "Foto buram. Dekatkan kamera ke daun dan pastikan fokus.", plant: "Tidak diketahui", disease: "Tidak dapat dipastikan", healthy: false, confidence: 30, symptoms: "", cause: "", treatment: [], prevention: [], plan: [], durationDays: 0 },
};

http.createServer((req, res) => {
  const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
  const m = /^\/mode\/(\w+)$/.exec(req.url ?? "");
  if (req.method === "POST" && m) { mode = m[1]; return send(200, { mode }); }

  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.method === "GET" && /\/models(\?|$)/.test(req.url ?? "")) {
      if (!req.headers["x-goog-api-key"]) return send(403, { error: { message: "API key missing" } });
      return send(200, { models: ["gemini-3.8-flash", "gemini-3.5-flash-lite"].map((n) => ({ name: `models/${n}`, supportedGenerationMethods: ["generateContent"] })) });
    }
    if (!/\/models\/[^/]+:generateContent$/.test(req.url ?? "")) return send(404, { error: "not found" });
    if (!req.headers["x-goog-api-key"]) return send(403, { error: { message: "API key missing" } });
    let payload; try { payload = JSON.parse(body); } catch { return send(400, { error: { message: "bad json" } }); }
    console.log(`[mock] mode=${mode} url=${req.url} gambar=${JSON.stringify(payload).includes("inline_data")} schema=${!!payload.generationConfig?.responseSchema}`);
    const model = decodeURIComponent((/\/models\/([^/:]+):/.exec(req.url ?? "") ?? [])[1] ?? "");
    if (mode === "quota") return send(429, { error: { message: "Quota exceeded" } });
    if (mode === "allbusy" || (mode === "busy" && model === "gemini-3.8-flash")) return send(503, { error: { code: 503, message: "high demand", status: "UNAVAILABLE" } });
    const out = payload.generationConfig?.responseSchema ? JSON.stringify(answers[mode] ?? answers.sick) : "OK";
    send(200, { candidates: [{ content: { parts: [{ text: out }] }, finishReason: "STOP" }] });
  });
}).listen(4010, () => console.log("Gemini palsu aktif di http://localhost:4010 (hanya untuk uji coba)"));

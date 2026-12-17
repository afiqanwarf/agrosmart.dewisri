// Jawaban AI tidak pernah dipercaya mentah-mentah: tipe, panjang, dan isinya dirapikan di sini.
const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v, min, max, fallback) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};
const list = (v, maxItems, maxLen) =>
  (Array.isArray(v) ? v : []).map((x) => text(x, maxLen)).filter(Boolean).slice(0, maxItems);

export function normalizeDiagnosis(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const healthy = r.healthy === true;
  const used = new Set();

  const plan = healthy ? [] : (Array.isArray(r.plan) ? r.plan : []).slice(0, 5).map((s, i) => {
    let id = text(s?.id, 20).toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!id || used.has(id)) id = `langkah${i + 1}`;
    used.add(id);
    return { id, label: text(s?.label, 100), everyDays: int(s?.everyDays, 1, 30, 3) };
  }).filter((s) => s.label);

  return {
    isPlant: r.isPlant === true,
    quality: r.quality === "jelas" ? "jelas" : "kurang_jelas",
    note: text(r.note, 300),
    plant: text(r.plant, 60) || "Tanaman",
    disease: healthy ? "Tanaman Sehat" : text(r.disease, 120) || "Tidak dapat dipastikan",
    healthy,
    confidence: int(r.confidence, 0, 100, 0),
    symptoms: text(r.symptoms, 600),
    cause: text(r.cause, 600),
    treatment: list(r.treatment, 6, 250),
    prevention: list(r.prevention, 6, 250),
    plan,
    durationDays: plan.length ? int(r.durationDays, 7, 42, 14) : 0,
  };
}

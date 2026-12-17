import { pool } from "../config/db.js";

const parse = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };

const format = (r) => ({
  id: r.id, plant: r.plant, disease: r.disease, healthy: !!r.healthy, confidence: r.confidence,
  symptoms: r.symptoms, cause: r.cause,
  treatment: parse(r.treatment, []), prevention: parse(r.prevention, []), plan: parse(r.plan, []),
  durationDays: r.durationDays, articleId: r.articleId, photo: r.photo, saved: !!r.saved, createdAt: r.createdAt,
});

const SELECT = `SELECT id, plant, disease, healthy, confidence, symptoms, cause, treatment, prevention, plan,
  duration_days AS durationDays, article_id AS articleId, photo_thumb AS photo, saved, created_at AS createdAt FROM diagnoses`;

export async function create(d) {
  const [r] = await pool.query(
    `INSERT INTO diagnoses (user_id, plant, disease, healthy, confidence, symptoms, cause, treatment, prevention, plan,
                            duration_days, article_id, photo_thumb, model)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.userId, d.plant, d.disease, d.healthy ? 1 : 0, d.confidence, d.symptoms, d.cause,
     JSON.stringify(d.treatment), JSON.stringify(d.prevention), JSON.stringify(d.plan),
     d.durationDays, d.articleId, d.thumb, d.model]);
  return r.insertId;
}

export async function findById(id, userId) {
  const [rows] = await pool.query(`${SELECT} WHERE id = ? AND user_id = ? LIMIT 1`, [id, userId]);
  return rows[0] ? format(rows[0]) : null;
}

export async function listSaved(userId, limit = 20) {
  const [rows] = await pool.query(`${SELECT} WHERE user_id = ? AND saved = 1 ORDER BY created_at DESC, id DESC LIMIT ?`, [userId, limit]);
  return rows.map(format);
}

export async function markSaved(id, userId) {
  await pool.query("UPDATE diagnoses SET saved = 1 WHERE id = ? AND user_id = ?", [id, userId]);
}

export async function remove(id, userId) {
  const [r] = await pool.query("DELETE FROM diagnoses WHERE id = ? AND user_id = ?", [id, userId]);
  return r.affectedRows > 0;
}

// Hasil yang tidak pernah disimpan dibuang setelah 1 hari
export async function purgeUnsaved(userId) {
  await pool.query("DELETE FROM diagnoses WHERE user_id = ? AND saved = 0 AND created_at < NOW() - INTERVAL 1 DAY", [userId]);
}

import { pool } from "../config/db.js";

const parse = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };

export async function findByDiagnosis(diagnosisId, userId) {
  const [rows] = await pool.query("SELECT id FROM care_plans WHERE diagnosis_id = ? AND user_id = ? LIMIT 1", [diagnosisId, userId]);
  return rows[0]?.id ?? null;
}

export async function create({ userId, diagnosisId, plant, disease, startDate, durationDays, steps, articleId }) {
  const [r] = await pool.query(
    `INSERT INTO care_plans (user_id, diagnosis_id, plant, disease, start_date, duration_days, steps, article_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, diagnosisId, plant, disease, startDate, durationDays, JSON.stringify(steps), articleId]);
  return r.insertId;
}

export async function listMine(userId) {
  const [plans] = await pool.query(
    `SELECT p.id, p.diagnosis_id AS diagnosisId, p.plant, p.disease, DATE_FORMAT(p.start_date, '%Y-%m-%d') AS startDate,
            p.duration_days AS durationDays, p.steps, p.article_id AS articleId, d.photo_thumb AS photo
     FROM care_plans p LEFT JOIN diagnoses d ON d.id = p.diagnosis_id
     WHERE p.user_id = ? ORDER BY p.created_at DESC, p.id DESC`, [userId]);
  const [logs] = await pool.query(
    `SELECT l.plan_id, l.step_id, DATE_FORMAT(l.done_on, '%Y-%m-%d') AS d
     FROM care_plan_logs l JOIN care_plans p ON p.id = l.plan_id WHERE p.user_id = ?`, [userId]);
  const done = {};
  for (const l of logs) done[`${l.plan_id}:${l.step_id}`] = l.d;
  return { plans: plans.map((p) => ({ ...p, steps: parse(p.steps, []) })), done };
}

export async function findOwned(id, userId) {
  const [rows] = await pool.query("SELECT id, steps FROM care_plans WHERE id = ? AND user_id = ? LIMIT 1", [id, userId]);
  return rows[0] ? { id: rows[0].id, steps: parse(rows[0].steps, []) } : null;
}

export async function remove(id, userId) {
  const [r] = await pool.query("DELETE FROM care_plans WHERE id = ? AND user_id = ?", [id, userId]);
  return r.affectedRows > 0;
}

export async function setStepDone(planId, stepId, date) {
  await pool.query(
    `INSERT INTO care_plan_logs (plan_id, step_id, done_on) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE done_on = VALUES(done_on)`, [planId, stepId, date]);
}

export async function clearStep(planId, stepId) {
  await pool.query("DELETE FROM care_plan_logs WHERE plan_id = ? AND step_id = ?", [planId, stepId]);
}

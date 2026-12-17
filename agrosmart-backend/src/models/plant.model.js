import { pool } from "../config/db.js";

export async function listCatalog() {
  const [rows] = await pool.query(
    `SELECT id, name, icon, color, base_water AS baseWater, fertilize_every AS fertilizeEvery,
            pest_check_every AS pestCheckEvery, tip FROM plants ORDER BY name`);
  return rows;
}

export async function exists(plantId) {
  const [rows] = await pool.query("SELECT 1 FROM plants WHERE id = ? LIMIT 1", [plantId]);
  return rows.length > 0;
}

export async function mine(userId) {
  const [plants] = await pool.query("SELECT plant_id FROM user_plants WHERE user_id = ? ORDER BY added_at, plant_id", [userId]);
  const [logs] = await pool.query(
    "SELECT plant_id, task_id, DATE_FORMAT(done_on, '%Y-%m-%d') AS d FROM care_logs WHERE user_id = ?", [userId]);
  const done = {};
  for (const l of logs) done[`${l.plant_id}:${l.task_id}`] = l.d;
  return { plantIds: plants.map((p) => p.plant_id), done };
}

export async function owns(userId, plantId) {
  const [rows] = await pool.query("SELECT 1 FROM user_plants WHERE user_id = ? AND plant_id = ? LIMIT 1", [userId, plantId]);
  return rows.length > 0;
}

export async function add(userId, plantId) {
  await pool.query("INSERT IGNORE INTO user_plants (user_id, plant_id) VALUES (?, ?)", [userId, plantId]);
}

export async function remove(userId, plantId) {
  await pool.query("DELETE FROM user_plants WHERE user_id = ? AND plant_id = ?", [userId, plantId]);
  await pool.query("DELETE FROM care_logs WHERE user_id = ? AND plant_id = ?", [userId, plantId]);
}

export async function setTaskDone(userId, plantId, taskId, date) {
  await pool.query(
    `INSERT INTO care_logs (user_id, plant_id, task_id, done_on) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE done_on = VALUES(done_on)`, [userId, plantId, taskId, date]);
}

export async function clearTask(userId, plantId, taskId) {
  await pool.query("DELETE FROM care_logs WHERE user_id = ? AND plant_id = ? AND task_id = ?", [userId, plantId, taskId]);
}

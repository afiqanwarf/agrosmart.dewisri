import { pool } from "../config/db.js";

export async function countSince(userId, hours) {
  const [[r]] = await pool.query(
    "SELECT COUNT(*) AS n FROM ai_usage WHERE user_id = ? AND created_at > NOW() - INTERVAL ? HOUR", [userId, hours]);
  return Number(r.n);
}

export async function record(userId) {
  await pool.query("INSERT INTO ai_usage (user_id) VALUES (?)", [userId]);
  await pool.query("DELETE FROM ai_usage WHERE created_at < NOW() - INTERVAL 7 DAY"); // bersih-bersih
}

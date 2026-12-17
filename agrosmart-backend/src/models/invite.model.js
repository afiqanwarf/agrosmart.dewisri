import { pool } from "../config/db.js";

export async function isActive(code) {
  const [rows] = await pool.query("SELECT id FROM invite_codes WHERE code = ? AND is_active = 1 LIMIT 1", [code]);
  return rows.length > 0;
}

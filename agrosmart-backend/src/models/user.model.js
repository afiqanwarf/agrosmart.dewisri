// Semua perintah SQL untuk tabel users. Selalu pakai tanda "?" (bukan menempel teks) agar aman dari SQL injection.
import { pool } from "../config/db.js";

const PUBLIC_COLS = "id, name, email, phone, avatar_url AS avatarUrl, bio, role";

export async function findByPhone(phone) {
  const [rows] = await pool.query(
    "SELECT id, name, email, phone, password_hash, google_id, avatar_url AS avatarUrl, bio, role FROM users WHERE phone = ? LIMIT 1",
    [phone]
  );
  return rows[0] ?? null;
}

export async function findByEmail(email) {
  const [rows] = await pool.query(
    "SELECT id, name, email, phone, password_hash, google_id, avatar_url AS avatarUrl, bio, role FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] ?? null;
}

export async function findByGoogleId(googleId) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLS} FROM users WHERE google_id = ? LIMIT 1`,
    [googleId]
  );
  return rows[0] ?? null;
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT ${PUBLIC_COLS} FROM users WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function create({ name, email = null, phone = null, passwordHash = null, googleId = null, avatarUrl = null, bio = null }) {
  const [result] = await pool.query(
    "INSERT INTO users (name, email, phone, password_hash, google_id, avatar_url, bio) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, email, phone, passwordHash, googleId, avatarUrl, bio]
  );
  return result.insertId;
}

export async function linkGoogle(id, { googleId, avatarUrl, name }) {
  await pool.query(
    "UPDATE users SET google_id = COALESCE(google_id, ?), avatar_url = COALESCE(?, avatar_url), name = COALESCE(NULLIF(?, ''), name) WHERE id = ?",
    [googleId, avatarUrl, name, id]
  );
}

export async function updateProfile(id, { name, bio, phone, avatarUrl }) {
  const sets = ["name = ?"];
  const params = [name];

  if (bio !== undefined) { sets.push("bio = ?"); params.push(bio); }
  if (phone !== undefined) { sets.push("phone = ?"); params.push(phone); }
  if (avatarUrl !== undefined) { sets.push("avatar_url = ?"); params.push(avatarUrl); }

  params.push(id);
  await pool.query(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, params);
  return findById(id);
}

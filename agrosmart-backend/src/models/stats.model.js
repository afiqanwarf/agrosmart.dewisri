import { pool } from "../config/db.js";

export async function forUser(userId) {
  const [[r]] = await pool.query(
    `SELECT (SELECT COUNT(*) FROM article_reads WHERE user_id = ?) AS articlesRead,
            (SELECT COUNT(*) FROM discussions WHERE user_id = ?) AS discussions,
            (SELECT COUNT(*) FROM user_plants WHERE user_id = ?) AS plants`, [userId, userId, userId]);
  return { articlesRead: Number(r.articlesRead), discussions: Number(r.discussions), plants: Number(r.plants) };
}

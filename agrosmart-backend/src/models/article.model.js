import { pool } from "../config/db.js";

const BASE = `
  SELECT a.id, a.title, a.summary, a.tag, a.kind, a.video_url AS videoUrl, a.read_minutes AS readMinutes, a.created_at AS createdAt,
         (SELECT COUNT(*) FROM article_reads r WHERE r.article_id = a.id) AS views,
         EXISTS(SELECT 1 FROM article_favorites f WHERE f.article_id = a.id AND f.user_id = ?) AS favorited
  FROM articles a`;

const format = (r) => ({
  id: r.id, title: r.title, summary: r.summary, tag: r.tag, kind: r.kind, videoUrl: r.videoUrl ?? null,
  readMinutes: r.readMinutes, createdAt: r.createdAt, views: Number(r.views), favorited: !!r.favorited,
});

export async function list({ userId, tag, q, sort, favoritesOnly, limit, offset }) {
  const where = [];
  const params = [userId];
  if (tag) { where.push("a.tag = ?"); params.push(tag); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(a.title LIKE ? OR a.summary LIKE ?)");
    params.push(like, like);
  }
  const order = sort === "new" ? "createdAt DESC, id DESC" : "views DESC, id DESC";
  const outer = favoritesOnly ? "WHERE favorited = 1" : "";
  const sql = `SELECT * FROM (${BASE} ${where.length ? "WHERE " + where.join(" AND ") : ""}) t ${outer} ORDER BY ${order} LIMIT ? OFFSET ?`;
  const [rows] = await pool.query(sql, [...params, limit, offset]);
  return rows.map(format);
}

export async function findById(id, userId) {
  const [rows] = await pool.query(`SELECT x.*, a2.content FROM (${BASE} WHERE a.id = ?) x JOIN articles a2 ON a2.id = x.id`, [userId, id]);
  return rows[0] ? { ...format(rows[0]), content: rows[0].content } : null;
}

export async function markRead(articleId, userId) {
  await pool.query("INSERT IGNORE INTO article_reads (article_id, user_id) VALUES (?, ?)", [articleId, userId]);
}

export async function toggleFavorite(articleId, userId) {
  const [del] = await pool.query("DELETE FROM article_favorites WHERE article_id = ? AND user_id = ?", [articleId, userId]);
  const favorited = del.affectedRows === 0;
  if (favorited) await pool.query("INSERT IGNORE INTO article_favorites (article_id, user_id) VALUES (?, ?)", [articleId, userId]);
  return { favorited };
}

// Mencari artikel yang paling terkait dengan nama tanaman (untuk tautan "Baca di Edukasi")
export async function findRelatedId(plantName) {
  const name = String(plantName).slice(0, 40).replace(/[\\%_]/g, "\\$&");
  const [byPlant] = await pool.query(
    "SELECT id FROM articles WHERE title LIKE ? OR summary LIKE ? ORDER BY id LIMIT 1", [`%${name}%`, `%${name}%`]);
  if (byPlant[0]) return byPlant[0].id;
  const [general] = await pool.query("SELECT id FROM articles WHERE title LIKE '%Penyakit%' ORDER BY id LIMIT 1");
  return general[0]?.id ?? null;
}

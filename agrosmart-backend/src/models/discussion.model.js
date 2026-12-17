// Perintah SQL untuk diskusi, komentar, like, dan simpan. Selalu pakai "?" untuk nilai dari pengguna.
import { pool } from "../config/db.js";

// Kueri dasar: diskusi + penulis + jumlah like/komentar + apakah SAYA sudah like/simpan
const BASE = `
  SELECT d.id, d.title, d.body, d.tag, d.photo_url AS photoUrl, d.created_at AS createdAt,
         u.id AS authorId, u.name AS authorName, u.avatar_url AS authorAvatar,
         (SELECT COUNT(*) FROM discussion_likes l WHERE l.discussion_id = d.id) AS likes,
         (SELECT COUNT(*) FROM comments c WHERE c.discussion_id = d.id) AS comments,
         EXISTS(SELECT 1 FROM discussion_likes l WHERE l.discussion_id = d.id AND l.user_id = ?) AS liked,
         EXISTS(SELECT 1 FROM discussion_saves s WHERE s.discussion_id = d.id AND s.user_id = ?) AS saved
  FROM discussions d JOIN users u ON u.id = d.user_id`;

const format = (r) => ({
  id: r.id,
  title: r.title,
  body: r.body,
  tag: r.tag,
  photoUrl: r.photoUrl ?? null,
  createdAt: r.createdAt,
  author: { id: r.authorId, name: r.authorName, avatarUrl: r.authorAvatar ?? null },
  likes: Number(r.likes),
  comments: Number(r.comments),
  liked: !!r.liked,
  saved: !!r.saved,
});

export async function list({ userId, tag, q, sort, limit, offset }) {
  const where = [];
  const params = [userId, userId];
  if (tag) { where.push("d.tag = ?"); params.push(tag); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`; // karakter khusus LIKE di-escape
    where.push("(d.title LIKE ? OR d.body LIKE ?)");
    params.push(like, like);
  }
  const order = sort === "popular" ? "(likes * 2 + comments) DESC, createdAt DESC" : "createdAt DESC, id DESC";
  const sql = `SELECT * FROM (${BASE} ${where.length ? "WHERE " + where.join(" AND ") : ""}) t ORDER BY ${order} LIMIT ? OFFSET ?`;
  const [rows] = await pool.query(sql, [...params, limit, offset]);
  return rows.map(format);
}

export async function findById(id, userId) {
  const [rows] = await pool.query(`${BASE} WHERE d.id = ? LIMIT 1`, [userId, userId, id]);
  return rows[0] ? format(rows[0]) : null;
}

export async function create({ userId, title, body, tag, photoUrl = null }) {
  const [r] = await pool.query(
    "INSERT INTO discussions (user_id, title, body, tag, photo_url) VALUES (?, ?, ?, ?, ?)",
    [userId, title, body, tag, photoUrl]
  );
  return r.insertId;
}

export async function remove(id) {
  await pool.query("DELETE FROM discussions WHERE id = ?", [id]);
}

// ----- Komentar -----
const formatComment = (r) => ({
  id: r.id,
  body: r.body,
  createdAt: r.createdAt,
  author: { id: r.authorId, name: r.authorName, avatarUrl: r.authorAvatar ?? null },
});
const COMMENT_SELECT = `SELECT c.id, c.body, c.created_at AS createdAt, c.user_id AS authorId, u.name AS authorName, u.avatar_url AS authorAvatar
                        FROM comments c JOIN users u ON u.id = c.user_id`;

export async function listComments(discussionId) {
  const [rows] = await pool.query(`${COMMENT_SELECT} WHERE c.discussion_id = ? ORDER BY c.created_at ASC, c.id ASC LIMIT 200`, [discussionId]);
  return rows.map(formatComment);
}

export async function findComment(commentId, discussionId) {
  const [rows] = await pool.query(`${COMMENT_SELECT} WHERE c.id = ? AND c.discussion_id = ? LIMIT 1`, [commentId, discussionId]);
  return rows[0] ? formatComment(rows[0]) : null;
}

export async function addComment({ discussionId, userId, body }) {
  const [r] = await pool.query("INSERT INTO comments (discussion_id, user_id, body) VALUES (?, ?, ?)", [discussionId, userId, body]);
  return findComment(r.insertId, discussionId);
}

export async function removeComment(commentId) {
  await pool.query("DELETE FROM comments WHERE id = ?", [commentId]);
}

// ----- Like & simpan (toggle: kalau sudah ada dihapus, kalau belum ditambah) -----
export async function toggleLike(discussionId, userId) {
  const [del] = await pool.query("DELETE FROM discussion_likes WHERE discussion_id = ? AND user_id = ?", [discussionId, userId]);
  const liked = del.affectedRows === 0;
  if (liked) await pool.query("INSERT IGNORE INTO discussion_likes (discussion_id, user_id) VALUES (?, ?)", [discussionId, userId]);
  const [[row]] = await pool.query("SELECT COUNT(*) AS n FROM discussion_likes WHERE discussion_id = ?", [discussionId]);
  return { liked, likes: Number(row.n) };
}

export async function toggleSave(discussionId, userId) {
  const [del] = await pool.query("DELETE FROM discussion_saves WHERE discussion_id = ? AND user_id = ?", [discussionId, userId]);
  const saved = del.affectedRows === 0;
  if (saved) await pool.query("INSERT IGNORE INTO discussion_saves (discussion_id, user_id) VALUES (?, ?)", [discussionId, userId]);
  return { saved };
}

import { articles as seedArticles } from "../../scripts/articles-data.js";
import { pool } from "./db.js";

/** Ensure schema updates and baseline video education entries exist without dropping existing rows. */
export async function ensureSchema() {
  const [userCols] = await pool.query("SHOW COLUMNS FROM users");
  const userByName = Object.fromEntries(userCols.map((c) => [c.Field, c]));

  if (!userByName.email) {
    await pool.query("ALTER TABLE users ADD COLUMN email VARCHAR(191) NULL UNIQUE AFTER name");
  }
  if (!userByName.google_id) {
    await pool.query("ALTER TABLE users ADD COLUMN google_id VARCHAR(64) NULL UNIQUE AFTER password_hash");
  }
  if (!userByName.avatar_url) {
    await pool.query("ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500) NULL AFTER google_id");
  } else if (/varchar\(500\)/i.test(userByName.avatar_url.Type)) {
    await pool.query("ALTER TABLE users MODIFY COLUMN avatar_url MEDIUMTEXT NULL");
  }
  if (!userByName.bio) {
    await pool.query("ALTER TABLE users ADD COLUMN bio VARCHAR(100) NULL AFTER avatar_url");
  }
  if (userByName.phone && userByName.phone.Null === "NO") {
    await pool.query("ALTER TABLE users MODIFY COLUMN phone VARCHAR(15) NULL");
  }
  if (userByName.password_hash && userByName.password_hash.Null === "NO") {
    await pool.query("ALTER TABLE users MODIFY COLUMN password_hash VARCHAR(100) NULL");
  }

  const [artCols] = await pool.query("SHOW COLUMNS FROM articles");
  const artByName = Object.fromEntries(artCols.map((c) => [c.Field, c]));
  if (!artByName.video_url) {
    await pool.query("ALTER TABLE articles ADD COLUMN video_url VARCHAR(255) NULL AFTER kind");
  }

  const [discCols] = await pool.query("SHOW COLUMNS FROM discussions");
  const discByName = Object.fromEntries(discCols.map((c) => [c.Field, c]));
  if (!discByName.photo_url) {
    await pool.query("ALTER TABLE discussions ADD COLUMN photo_url VARCHAR(255) NULL AFTER tag");
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notification_reads (
      user_id   INT UNSIGNED NOT NULL,
      notif_key VARCHAR(80) NOT NULL,
      dismissed TINYINT(1) NOT NULL DEFAULT 0,
      read_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, notif_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  const [[counts]] = await pool.query(
    "SELECT SUM(tag != 'Video') AS readCount, SUM(tag = 'Video') AS videoCount FROM articles"
  );
  const missingArticles = [
    ...(Number(counts.readCount ?? 0) === 0 ? seedArticles.filter((x) => x.tag !== "Video") : []),
    ...(Number(counts.videoCount ?? 0) === 0 ? seedArticles.filter((x) => x.tag === "Video") : []),
  ];
  for (const a of missingArticles) {
    await pool.query(
      "INSERT INTO articles (title, summary, content, tag, kind, video_url, read_minutes) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [a.title, a.summary, a.content, a.tag, a.kind, a.videoUrl ?? null, a.readMinutes]
    );
  }
}

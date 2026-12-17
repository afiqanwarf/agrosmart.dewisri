// Membuat akun & diskusi contoh untuk mencoba aplikasi. Jalankan: npm run db:demo
// Hanya untuk pengembangan, JANGAN dipakai di server sungguhan.
import bcrypt from "bcryptjs";
import { env } from "../src/config/env.js";
import { pool } from "../src/config/db.js";
import * as Discussion from "../src/models/discussion.model.js";
import * as User from "../src/models/user.model.js";
import { articles } from "./articles-data.js";

if (env.nodeEnv === "production") { console.error("Tidak boleh dijalankan di production."); process.exit(1); }

const people = [
  { name: "Bu Sari", phone: "081234567890" },
  { name: "Pak Joko", phone: "081200000002" },
  { name: "Bu Wati", phone: "081200000003" },
];
const hash = await bcrypt.hash("123456", 10);
const ids = [];
for (const p of people) {
  const found = await User.findByPhone(p.phone);
  ids.push(found ? found.id : await User.create({ name: p.name, phone: p.phone, passwordHash: hash }));
}
console.log("✅ Akun contoh siap (kata sandi semua: 123456). Utama: 081234567890");

const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM discussions");
if (n === 0) {
  const a = await Discussion.create({ userId: ids[0], tag: "Tanya Jawab",
    title: "Rekomendasi pupuk untuk tanaman cabai di musim hujan?",
    body: "Halo teman-teman, ada rekomendasi pupuk yang bagus untuk cabai di musim hujan?" });
  const b = await Discussion.create({ userId: ids[1], tag: "Diskusi",
    title: "Pengalaman menanam kangkung di polybag",
    body: "Saya coba tanam kangkung di polybag halaman rumah, hasilnya lumayan. Ada yang punya pengalaman serupa?" });
  const c = await Discussion.create({ userId: ids[2], tag: "Tips",
    title: "Tips mencegah busuk akar saat hujan terus-menerus",
    body: "Pastikan lubang drainase polybag tidak tersumbat dan jangan siram kalau tanah masih basah." });
  await Discussion.addComment({ discussionId: a, userId: ids[1], body: "Coba pupuk kandang yang sudah matang, jangan terlalu banyak nitrogen." });
  await Discussion.addComment({ discussionId: a, userId: ids[2], body: "Saya pakai pupuk NPK seimbang, hasilnya cukup bagus." });
  await Discussion.toggleLike(a, ids[1]); await Discussion.toggleLike(a, ids[2]); await Discussion.toggleLike(c, ids[0]);
  await Discussion.addComment({ discussionId: b, userId: ids[0], body: "Cocok! Kangkung cepat panen, cuma perlu sering disiram." });
  console.log("✅ 3 diskusi contoh dibuat");
}
const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM articles");
if (total === 0) {
  for (const a of articles) {
    await pool.query(
      "INSERT INTO articles (title, summary, content, tag, kind, video_url, read_minutes) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [a.title, a.summary, a.content, a.tag, a.kind, a.videoUrl ?? null, a.readMinutes]);
  }
  console.log(`✅ ${articles.length} artikel contoh dibuat (isi perlu ditinjau penyuluh/pengurus)`);
}
await pool.end();

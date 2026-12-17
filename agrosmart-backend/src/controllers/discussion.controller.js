import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR } from "../app.js";
import * as Discussion from "../models/discussion.model.js";
import { HttpError } from "../utils/HttpError.js";
import { parseJpegDataUrl } from "../utils/image.js";

const TAGS = ["Diskusi", "Tanya Jawab", "Tips"];
const str = (v) => (typeof v === "string" ? v : "");
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

function parseId(v, message = "Diskusi tidak ditemukan.") {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, message);
  return n;
}

// Mengambil diskusi, atau menolak dengan 404 kalau tidak ada
async function getOr404(id, userId) {
  const d = await Discussion.findById(id, userId);
  if (!d) throw new HttpError(404, "Diskusi tidak ditemukan.");
  return d;
}

const canModerate = (user, authorId) => user.id === authorId || user.role === "pengurus";

async function removeDiscussionFile(photoUrl) {
  if (!photoUrl || !photoUrl.startsWith("/api/uploads/discussions/")) return;
  const filename = path.basename(photoUrl);
  if (!filename || filename.includes("..")) return;
  await unlink(path.join(UPLOADS_DIR, "discussions", filename)).catch(() => {});
}

export async function list(req, res) {
  const tag = TAGS.includes(str(req.query.tag)) ? req.query.tag : null;
  const q = str(req.query.q).trim().slice(0, 100);
  const sort = req.query.sort === "popular" ? "popular" : "new";
  const limit = clamp(parseInt(str(req.query.limit), 10) || 20, 1, 50);
  const offset = Math.max(parseInt(str(req.query.offset), 10) || 0, 0);
  const items = await Discussion.list({ userId: req.user.id, tag, q, sort, limit, offset });
  res.json({ items });
}

export async function create(req, res) {
  const text = str(req.body?.text).trim();
  const tag = req.body?.tag === undefined || req.body?.tag === null ? "Diskusi" : str(req.body.tag);
  if (text.length < 3) throw new HttpError(400, "Tulis minimal 3 karakter.");
  if (text.length > 5000) throw new HttpError(400, "Teks terlalu panjang (maksimal 5000 karakter).");
  if (!TAGS.includes(tag)) throw new HttpError(400, "Tag tidak valid.");

  let photoUrl = null;
  if (req.body?.photo) {
    const parsed = parseJpegDataUrl(req.body.photo, 350_000, "Foto diskusi");
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.jpg`;
    await writeFile(path.join(UPLOADS_DIR, "discussions", filename), Buffer.from(parsed.base64, "base64"));
    photoUrl = `/api/uploads/discussions/${filename}`;
  }

  // Baris pertama = judul, sisanya = isi. Jika baris pertama terlalu panjang, judul dipotong dan isi memuat semua teks.
  const [first, ...rest] = text.split("\n");
  const firstLine = first.trim();
  const title = firstLine.length > 150 ? `${firstLine.slice(0, 147)}…` : firstLine;
  const body = firstLine.length > 150 ? text : rest.join("\n").trim();

  try {
    const id = await Discussion.create({ userId: req.user.id, title, body, tag, photoUrl });
    res.status(201).json({ discussion: await Discussion.findById(id, req.user.id) });
  } catch (err) {
    await removeDiscussionFile(photoUrl);
    throw err;
  }
}

export async function detail(req, res) {
  const id = parseId(req.params.id);
  const discussion = await getOr404(id, req.user.id);
  const commentList = await Discussion.listComments(id);
  res.json({ discussion: { ...discussion, commentList } });
}

export async function remove(req, res) {
  const id = parseId(req.params.id);
  const d = await getOr404(id, req.user.id);
  if (!canModerate(req.user, d.author.id)) throw new HttpError(403, "Kamu tidak bisa menghapus diskusi orang lain.");
  await Discussion.remove(id);
  await removeDiscussionFile(d.photoUrl);
  res.json({ ok: true });
}

export async function like(req, res) {
  const id = parseId(req.params.id);
  await getOr404(id, req.user.id);
  res.json(await Discussion.toggleLike(id, req.user.id));
}

export async function save(req, res) {
  const id = parseId(req.params.id);
  await getOr404(id, req.user.id);
  res.json(await Discussion.toggleSave(id, req.user.id));
}

export async function addComment(req, res) {
  const id = parseId(req.params.id);
  const text = str(req.body?.text).trim();
  if (!text) throw new HttpError(400, "Komentar tidak boleh kosong.");
  if (text.length > 1000) throw new HttpError(400, "Komentar terlalu panjang (maksimal 1000 karakter).");
  await getOr404(id, req.user.id);
  const comment = await Discussion.addComment({ discussionId: id, userId: req.user.id, body: text });
  res.status(201).json({ comment });
}

export async function removeComment(req, res) {
  const id = parseId(req.params.id);
  const commentId = parseId(req.params.commentId, "Komentar tidak ditemukan.");
  const c = await Discussion.findComment(commentId, id);
  if (!c) throw new HttpError(404, "Komentar tidak ditemukan.");
  if (!canModerate(req.user, c.author.id)) throw new HttpError(403, "Kamu tidak bisa menghapus komentar orang lain.");
  await Discussion.removeComment(commentId);
  res.json({ ok: true });
}

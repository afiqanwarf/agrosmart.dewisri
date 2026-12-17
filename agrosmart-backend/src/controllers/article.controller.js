import * as Article from "../models/article.model.js";
import { HttpError } from "../utils/HttpError.js";

const TAGS = ["Tips", "Artikel", "Tutorial", "Video"];
const str = (v) => (typeof v === "string" ? v : "");
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

function parseId(v) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, "Artikel tidak ditemukan.");
  return n;
}

export async function list(req, res) {
  const items = await Article.list({
    userId: req.user.id,
    tag: TAGS.includes(str(req.query.tag)) ? req.query.tag : null,
    q: str(req.query.q).trim().slice(0, 100),
    sort: req.query.sort === "new" ? "new" : "popular",
    favoritesOnly: req.query.favorites === "1",
    limit: clamp(parseInt(str(req.query.limit), 10) || 20, 1, 50),
    offset: Math.max(parseInt(str(req.query.offset), 10) || 0, 0),
  });
  res.json({ items });
}

export async function detail(req, res) {
  const id = parseId(req.params.id);
  const exists = await Article.findById(id, req.user.id);
  if (!exists) throw new HttpError(404, "Artikel tidak ditemukan.");
  await Article.markRead(id, req.user.id); // dihitung dibaca (sekali per anggota)
  res.json({ article: await Article.findById(id, req.user.id) });
}

export async function favorite(req, res) {
  const id = parseId(req.params.id);
  if (!(await Article.findById(id, req.user.id))) throw new HttpError(404, "Artikel tidak ditemukan.");
  res.json(await Article.toggleFavorite(id, req.user.id));
}

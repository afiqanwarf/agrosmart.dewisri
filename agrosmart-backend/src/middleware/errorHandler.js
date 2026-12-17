import { HttpError } from "../utils/HttpError.js";

export function notFound(_req, res) {
  res.status(404).json({ message: "Alamat API tidak ditemukan." });
}

// Semua error berakhir di sini, selalu dibalas dalam bentuk { message }
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Format data tidak valid." });
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Data terlalu besar." });
  console.error(err); // detail hanya di terminal server, tidak dikirim ke pengguna
  res.status(500).json({ message: "Terjadi kesalahan di server. Coba lagi nanti." });
}

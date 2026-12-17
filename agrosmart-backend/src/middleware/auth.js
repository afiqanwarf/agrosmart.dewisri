// Penjaga: hanya permintaan dengan token login yang sah yang boleh lewat.
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as User from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new HttpError(401, "Silakan masuk terlebih dahulu.");

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Sesi berakhir. Silakan masuk lagi.");
  }

  const user = await User.findById(payload.sub); // akun yang sudah dihapus otomatis ditolak
  if (!user) throw new HttpError(401, "Akun tidak ditemukan. Silakan masuk lagi.");
  req.user = {
    id: user.id,
    name: user.name,
    email: user.email ?? null,
    phone: user.phone ?? null,
    avatarUrl: user.avatarUrl ?? null,
    bio: user.bio ?? null,
    role: user.role,
  };
  next();
});

// Contoh pemakaian nanti: router.post("/artikel", requireAuth, requireRole("pengurus"), ...)
export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, "Kamu tidak punya izin untuk ini."));

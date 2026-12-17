import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as Invite from "../models/invite.model.js";
import * as User from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";
import { parseJpegDataUrl } from "../utils/image.js";
import { isValidEmail, isValidPhone, normalizeEmail, normalizePhone } from "../utils/validate.js";

const BCRYPT_COST = 10;
// Dipakai agar waktu respons login sama, baik akun terdaftar maupun tidak
const DUMMY_HASH = bcrypt.hashSync("kata-sandi-palsu", BCRYPT_COST);

const str = (v) => (typeof v === "string" ? v : "");
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email ?? null,
  phone: u.phone ?? null,
  avatarUrl: u.avatarUrl ?? null,
  bio: u.bio ?? null,
  role: u.role,
});
const signToken = (u) =>
  jwt.sign({ role: u.role }, env.jwtSecret, { subject: String(u.id), expiresIn: env.jwtExpires, algorithm: "HS256" });

export function config(_req, res) {
  res.json({ googleClientId: env.googleClientId || null });
}

export async function register(req, res) {
  const name = str(req.body?.name).trim();
  const rawEmail = str(req.body?.email);
  const rawPhone = str(req.body?.phone);
  const password = str(req.body?.password);
  const inviteCode = str(req.body?.inviteCode).trim().toUpperCase();

  const email = rawEmail.trim() ? normalizeEmail(rawEmail) : null;
  const phone = rawPhone.trim() ? normalizePhone(rawPhone) : null;

  if (name.length < 2 || name.length > 100) throw new HttpError(400, "Nama harus 2–100 karakter.");
  if (!email && !phone) throw new HttpError(400, "Isi alamat email (Gmail) atau nomor HP.");
  if (email && !isValidEmail(email)) throw new HttpError(400, "Format email tidak valid.");
  if (phone && !isValidPhone(phone)) throw new HttpError(400, "Nomor HP tidak valid. Contoh: 081234567890");
  if (password.length < 6 || Buffer.byteLength(password) > 72) throw new HttpError(400, "Kata sandi minimal 6 karakter.");

  if (inviteCode && !(await Invite.isActive(inviteCode))) {
    throw new HttpError(403, "Kode undangan KWT tidak sesuai.");
  }

  if (email && (await User.findByEmail(email))) {
    throw new HttpError(409, "Email ini sudah terdaftar. Silakan masuk.");
  }
  if (phone && (await User.findByPhone(phone))) {
    throw new HttpError(409, "Nomor HP ini sudah terdaftar. Silakan masuk.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  let id;
  try {
    id = await User.create({ name, email, phone, passwordHash });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") throw new HttpError(409, "Email atau nomor HP sudah terdaftar. Silakan masuk.");
    throw err;
  }
  const user = await User.findById(id);
  res.status(201).json({ user: publicUser(user), token: signToken(user) });
}

export async function login(req, res) {
  const rawIdentifier = str(req.body?.identifier || req.body?.email || req.body?.phone).trim();
  const password = str(req.body?.password);
  if (!rawIdentifier || !password) throw new HttpError(400, "Isi email atau nomor HP dan kata sandi.");

  const isEmail = rawIdentifier.includes("@");
  const user = isEmail
    ? await User.findByEmail(normalizeEmail(rawIdentifier))
    : await User.findByPhone(normalizePhone(rawIdentifier));

  if (user && !user.password_hash) {
    throw new HttpError(401, "Akun ini terdaftar lewat Google. Silakan masuk menggunakan tombol Google.");
  }

  const ok = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Email / nomor HP atau kata sandi salah.");

  res.json({ user: publicUser(user), token: signToken(user) });
}

async function verifyGoogleCredential(credential) {
  if (!env.googleClientId) {
    throw new HttpError(503, "Login Google belum diaktifkan di server. Isi GOOGLE_CLIENT_ID di .env backend.");
  }
  let res;
  try {
    res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, {
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new HttpError(504, "Gagal menghubungi layanan Google. Coba lagi sebentar lagi.");
  }
  if (!res.ok) throw new HttpError(401, "Token Google tidak valid atau kedaluwarsa.");
  const data = await res.json();
  if (data.aud !== env.googleClientId) {
    throw new HttpError(401, "Token Google bukan untuk aplikasi ini.");
  }
  if (!(data.email_verified === true || data.email_verified === "true")) {
    throw new HttpError(401, "Akun Google belum terverifikasi.");
  }
  const email = normalizeEmail(data.email);
  if (!isValidEmail(email) || !data.sub) {
    throw new HttpError(401, "Data akun Google tidak lengkap.");
  }
  return {
    googleId: String(data.sub),
    email,
    name: str(data.name).trim().slice(0, 100) || email.split("@")[0],
    avatarUrl: str(data.picture).trim().slice(0, 500) || null,
  };
}

export async function googleLogin(req, res) {
  const credential = str(req.body?.credential).trim();
  if (!credential) throw new HttpError(400, "Kredensial Google tidak ditemukan.");

  const profile = await verifyGoogleCredential(credential);

  let user = await User.findByGoogleId(profile.googleId);
  if (!user) {
    const byEmail = await User.findByEmail(profile.email);
    if (byEmail) {
      await User.linkGoogle(byEmail.id, profile);
      user = await User.findById(byEmail.id);
    } else {
      const id = await User.create({
        name: profile.name,
        email: profile.email,
        googleId: profile.googleId,
        avatarUrl: profile.avatarUrl,
      });
      user = await User.findById(id);
    }
  }

  res.json({ user: publicUser(user), token: signToken(user) });
}

export function me(req, res) {
  res.json({ user: req.user });
}

export async function updateMe(req, res) {
  const name = str(req.body?.name).trim();
  if (name.length < 2 || name.length > 100) throw new HttpError(400, "Nama harus 2–100 karakter.");

  let bio;
  if (req.body?.bio !== undefined) {
    const cleanBio = str(req.body.bio).trim();
    if (cleanBio.length > 100) throw new HttpError(400, "Peran / bio maksimal 100 karakter.");
    bio = cleanBio || null;
  }

  let phone;
  if (req.body?.phone !== undefined) {
    const rawPhone = str(req.body.phone).trim();
    if (!rawPhone) {
      phone = null;
    } else {
      const normalized = normalizePhone(rawPhone);
      if (!isValidPhone(normalized)) throw new HttpError(400, "Nomor HP tidak valid. Contoh: 081234567890");
      const existing = await User.findByPhone(normalized);
      if (existing && existing.id !== req.user.id) {
        throw new HttpError(409, "Nomor HP ini sudah digunakan akun lain.");
      }
      phone = normalized;
    }
  }

  let avatarUrl;
  if (req.body?.avatarUrl !== undefined) {
    if (req.body.avatarUrl === null || req.body.avatarUrl === "") {
      avatarUrl = null;
    } else {
      const parsed = parseJpegDataUrl(req.body.avatarUrl, 180_000, "Foto profil");
      avatarUrl = parsed.dataUrl;
    }
  }

  try {
    const user = await User.updateProfile(req.user.id, { name, bio, phone, avatarUrl });
    res.json({ user: publicUser(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") throw new HttpError(409, "Nomor HP sudah digunakan akun lain.");
    throw err;
  }
}

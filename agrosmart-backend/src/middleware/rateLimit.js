import rateLimit from "express-rate-limit";

// Membatasi percobaan login/daftar agar kata sandi tidak bisa ditebak berulang-ulang
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." },
});

// Membatasi pembuatan diskusi/komentar agar tidak dibanjiri spam
export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Terlalu cepat. Tunggu sebentar lalu coba lagi." },
});

// Diagnosis AI: dibatasi per anggota (bukan per IP, karena satu WiFi KWT dipakai bersama)
export const analyzeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `user-${req.user.id}`,
  message: { message: "Terlalu sering mendiagnosis. Tunggu beberapa menit lalu coba lagi." },
});

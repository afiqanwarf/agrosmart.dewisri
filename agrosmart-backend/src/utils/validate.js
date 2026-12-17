// Nomor HP disamakan formatnya: 62812... atau +62 812... menjadi 0812...
export function normalizePhone(raw) {
  let p = String(raw ?? "").replace(/\D/g, "");
  if (p.startsWith("62")) p = "0" + p.slice(2);
  return p;
}
export const isValidPhone = (p) => /^08\d{8,11}$/.test(p);

export function normalizeEmail(raw) {
  return String(raw ?? "").trim().toLowerCase();
}
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 191;

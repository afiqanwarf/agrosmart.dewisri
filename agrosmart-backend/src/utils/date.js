import { HttpError } from "./HttpError.js";

const DAY = 24 * 60 * 60 * 1000;

// Tanggal (YYYY-MM-DD) dikirim dari HP, tapi dibatasi maksimal selisih 1 hari dari waktu server
export function parseClientDate(value) {
  const date = typeof value === "string" ? value : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) throw new HttpError(400, "Tanggal tidak valid.");
  const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
  if (Math.abs(Date.parse(`${date}T00:00:00Z`) - today) > DAY) throw new HttpError(400, "Tanggal tidak valid.");
  return date;
}

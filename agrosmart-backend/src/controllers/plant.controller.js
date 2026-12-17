import * as Plant from "../models/plant.model.js";
import { HttpError } from "../utils/HttpError.js";

const TASKS = ["pupuk", "hama", "gulma"];
const DAY = 24 * 60 * 60 * 1000;

function plantParam(v) {
  if (!/^[a-z0-9_-]{1,30}$/.test(String(v))) throw new HttpError(404, "Tanaman tidak ditemukan.");
  return String(v);
}
function taskParam(v) {
  if (!TASKS.includes(v)) throw new HttpError(404, "Tugas perawatan tidak dikenal.");
  return v;
}

export async function catalog(_req, res) {
  res.json({ items: await Plant.listCatalog() });
}

export async function mine(req, res) {
  res.json(await Plant.mine(req.user.id));
}

export async function add(req, res) {
  const plantId = plantParam(req.params.plantId);
  if (!(await Plant.exists(plantId))) throw new HttpError(404, "Tanaman tidak ditemukan.");
  await Plant.add(req.user.id, plantId);
  res.json({ ok: true });
}

export async function remove(req, res) {
  await Plant.remove(req.user.id, plantParam(req.params.plantId));
  res.json({ ok: true });
}

export async function markDone(req, res) {
  const plantId = plantParam(req.params.plantId);
  const taskId = taskParam(req.params.taskId);
  const date = typeof req.body?.date === "string" ? req.body.date : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw new HttpError(400, "Tanggal tidak valid.");
  }
  // Tanggal dikirim dari HP (zona waktu pengguna), tapi dibatasi maksimal selisih 1 hari dari waktu server
  const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
  if (Math.abs(Date.parse(`${date}T00:00:00Z`) - today) > DAY) throw new HttpError(400, "Tanggal tidak valid.");
  if (!(await Plant.owns(req.user.id, plantId))) throw new HttpError(404, "Tanaman belum ada di daftarmu.");
  await Plant.setTaskDone(req.user.id, plantId, taskId, date);
  res.json({ ok: true });
}

export async function clearDone(req, res) {
  const plantId = plantParam(req.params.plantId);
  const taskId = taskParam(req.params.taskId);
  await Plant.clearTask(req.user.id, plantId, taskId);
  res.json({ ok: true });
}

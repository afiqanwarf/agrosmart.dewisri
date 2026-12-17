import * as CarePlan from "../models/carePlan.model.js";
import * as Diagnosis from "../models/diagnosis.model.js";
import { HttpError } from "../utils/HttpError.js";
import { parseClientDate } from "../utils/date.js";

function parseId(v, message = "Rencana perawatan tidak ditemukan.") {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, message);
  return n;
}

async function ownedOr404(req) {
  const plan = await CarePlan.findOwned(parseId(req.params.id), req.user.id);
  if (!plan) throw new HttpError(404, "Rencana perawatan tidak ditemukan.");
  return plan;
}

function stepOr404(plan, stepId) {
  if (!plan.steps.some((s) => s.id === stepId)) throw new HttpError(404, "Langkah perawatan tidak ditemukan.");
  return stepId;
}

export async function list(req, res) {
  res.json(await CarePlan.listMine(req.user.id));
}

// Memulai perawatan berkala dari hasil diagnosis (satu diagnosis = satu rencana)
export async function create(req, res) {
  const diagnosisId = parseId(req.body?.diagnosisId, "Hasil diagnosis tidak ditemukan.");
  const startDate = parseClientDate(req.body?.startDate);
  const d = await Diagnosis.findById(diagnosisId, req.user.id);
  if (!d) throw new HttpError(404, "Hasil diagnosis tidak ditemukan.");
  if (d.healthy || d.plan.length === 0) throw new HttpError(400, "Tanaman sehat tidak perlu rencana perawatan penyakit.");

  let id = await CarePlan.findByDiagnosis(diagnosisId, req.user.id);
  if (!id) {
    id = await CarePlan.create({
      userId: req.user.id, diagnosisId, plant: d.plant, disease: d.disease, startDate,
      durationDays: d.durationDays || 14, steps: d.plan, articleId: d.articleId,
    });
  }
  await Diagnosis.markSaved(diagnosisId, req.user.id); // otomatis masuk riwayat
  res.status(201).json({ id });
}

export async function remove(req, res) {
  const plan = await ownedOr404(req);
  await CarePlan.remove(plan.id, req.user.id);
  res.json({ ok: true });
}

export async function markStep(req, res) {
  const plan = await ownedOr404(req);
  const stepId = stepOr404(plan, req.params.stepId);
  await CarePlan.setStepDone(plan.id, stepId, parseClientDate(req.body?.date));
  res.json({ ok: true });
}

export async function clearStep(req, res) {
  const plan = await ownedOr404(req);
  await CarePlan.clearStep(plan.id, stepOr404(plan, req.params.stepId));
  res.json({ ok: true });
}

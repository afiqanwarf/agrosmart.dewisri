import { env } from "../config/env.js";
import * as Article from "../models/article.model.js";
import * as Diagnosis from "../models/diagnosis.model.js";
import * as Usage from "../models/usage.model.js";
import { diagnoseImage } from "../services/gemini.service.js";
import { normalizeDiagnosis } from "../services/diagnosisNormalizer.js";
import { HttpError } from "../utils/HttpError.js";
import { parseJpegDataUrl } from "../utils/image.js";

function parseId(v) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, "Hasil diagnosis tidak ditemukan.");
  return n;
}

export async function analyze(req, res) {
  const image = parseJpegDataUrl(req.body?.image, 1_500_000, "Foto");
  const thumb = parseJpegDataUrl(req.body?.thumb, 150_000, "Pratinjau foto");

  const used = await Usage.countSince(req.user.id, 24);
  if (used >= env.gemini.dailyLimit) {
    throw new HttpError(429, `Batas diagnosis hari ini (${env.gemini.dailyLimit}x) sudah tercapai. Coba lagi besok.`);
  }

  const { result: raw, model: usedModel } = await diagnoseImage(image.base64);
  await Usage.record(req.user.id); // dihitung setelah AI benar-benar menjawab
  const r = normalizeDiagnosis(raw);

  if (!r.isPlant) {
    return res.json({ outcome: "not_plant", message: r.note || "Foto ini sepertinya bukan tanaman. Foto daun atau bagian tanaman yang ingin diperiksa." });
  }
  const blurry = r.quality !== "jelas";
  if (blurry && r.confidence < 70) {
    return res.json({ outcome: "unclear", message: r.note || "Foto kurang jelas. Foto lagi dari dekat, dengan cahaya cukup, dan pastikan tidak buram." });
  }

  await Diagnosis.purgeUnsaved(req.user.id);
  const id = await Diagnosis.create({
    userId: req.user.id, plant: r.plant, disease: r.disease, healthy: r.healthy, confidence: r.confidence,
    symptoms: r.symptoms, cause: r.cause, treatment: r.treatment, prevention: r.prevention, plan: r.plan,
    durationDays: r.durationDays, articleId: r.healthy ? null : await Article.findRelatedId(r.plant),
    thumb: thumb.dataUrl, model: usedModel,
  });
  res.status(201).json({
    outcome: "ok",
    diagnosis: await Diagnosis.findById(id, req.user.id),
    warning: blurry ? "Foto kurang jelas, hasil bisa kurang akurat." : "",
  });
}

export async function list(req, res) {
  res.json({ items: await Diagnosis.listSaved(req.user.id) });
}

export async function detail(req, res) {
  const d = await Diagnosis.findById(parseId(req.params.id), req.user.id);
  if (!d) throw new HttpError(404, "Hasil diagnosis tidak ditemukan.");
  res.json({ diagnosis: d });
}

export async function save(req, res) {
  const id = parseId(req.params.id);
  if (!(await Diagnosis.findById(id, req.user.id))) throw new HttpError(404, "Hasil diagnosis tidak ditemukan.");
  await Diagnosis.markSaved(id, req.user.id);
  res.json({ diagnosis: await Diagnosis.findById(id, req.user.id) });
}

export async function remove(req, res) {
  if (!(await Diagnosis.remove(parseId(req.params.id), req.user.id))) throw new HttpError(404, "Hasil diagnosis tidak ditemukan.");
  res.json({ ok: true });
}

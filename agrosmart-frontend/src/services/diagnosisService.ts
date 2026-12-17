import type { DiagnosisAnalyzeResponse, DiagnosisResult } from "../types";
import { compressJpeg } from "../utils/image";
import { api } from "./api";

export async function analyzeImage(file: File): Promise<DiagnosisAnalyzeResponse> {
  const [image, thumb] = await Promise.all([
    compressJpeg(file, 1280, 1_300_000),
    compressJpeg(file, 480, 130_000),
  ]);
  return api<DiagnosisAnalyzeResponse>("/diagnoses/analyze", {
    method: "POST",
    body: { image, thumb },
  });
}

export async function getHistory(): Promise<DiagnosisResult[]> {
  const res = await api<{ items: DiagnosisResult[] }>("/diagnoses");
  return res.items;
}

export async function getDiagnosis(id: number): Promise<DiagnosisResult> {
  const res = await api<{ diagnosis: DiagnosisResult }>(`/diagnoses/${id}`);
  return res.diagnosis;
}

export async function saveToHistory(id: number): Promise<DiagnosisResult> {
  const res = await api<{ diagnosis: DiagnosisResult }>(`/diagnoses/${id}/save`, { method: "POST" });
  return res.diagnosis;
}

export async function removeFromHistory(id: number): Promise<void> {
  await api<{ ok: true }>(`/diagnoses/${id}`, { method: "DELETE" });
}

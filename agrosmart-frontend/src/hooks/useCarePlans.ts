import { useToast } from "../components/ui/Toast";
import { api } from "../services/api";
import type { CarePlan, DiagnosisResult } from "../types";
import { useFetch } from "./useFetch";
import { ymd } from "./usePlants";

interface CarePlansResponse {
  plans: CarePlan[];
  done: Record<string, string>;
}

export function useCarePlans() {
  const toast = useToast();
  const { data, setData, loading, error, reload } = useFetch<CarePlansResponse>(
    () => api<CarePlansResponse>("/care-plans"),
    []
  );

  const plans = data?.plans ?? [];
  const done = data?.done ?? {};
  const fail = (err: unknown) => toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");

  const hasPlan = (diagnosisId: number) =>
    plans.some((p) => p.diagnosisId === diagnosisId || p.id === diagnosisId);

  const addFromDiagnosis = async (r: DiagnosisResult): Promise<boolean> => {
    if (!r.plan || r.plan.length === 0) return false;
    if (hasPlan(r.id)) return true;
    try {
      await api<{ id: number }>("/care-plans", {
        method: "POST",
        body: { diagnosisId: r.id, startDate: ymd() },
      });
      await reload();
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  };

  const removePlan = async (id: number) => {
    if (!data) return;
    const prev = data;
    setData({
      plans: data.plans.filter((p) => p.id !== id),
      done: Object.fromEntries(Object.entries(data.done).filter(([k]) => !k.startsWith(`${id}:`))),
    });
    try {
      await api<{ ok: true }>(`/care-plans/${id}`, { method: "DELETE" });
    } catch (err) {
      setData(prev);
      fail(err);
    }
  };

  const lastDone = (planId: number, stepId: string) => done[`${planId}:${stepId}`];

  const toggleStep = async (planId: number, stepId: string) => {
    if (!data) return;
    const prev = data;
    const key = `${planId}:${stepId}`;
    const today = ymd();
    const wasDone = data.done[key] === today;
    const nextDone = { ...data.done };
    if (wasDone) delete nextDone[key]; else nextDone[key] = today;
    setData({ ...data, done: nextDone });
    try {
      if (wasDone) {
        await api<{ ok: true }>(`/care-plans/${planId}/steps/${encodeURIComponent(stepId)}`, { method: "DELETE" });
      } else {
        await api<{ ok: true }>(`/care-plans/${planId}/steps/${encodeURIComponent(stepId)}`, {
          method: "PUT",
          body: { date: today },
        });
      }
    } catch (err) {
      setData(prev);
      fail(err);
    }
  };

  return { plans, hasPlan, addFromDiagnosis, removePlan, lastDone, toggleStep, loading, error };
}

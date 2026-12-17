import { useToast } from "../components/ui/Toast";
import type { PlantInfo } from "../data/plants";
import { addPlant, clearTask, getMyPlants, listPlantCatalog, markTask, removePlant } from "../services/plantService";
import { useFetch } from "./useFetch";

// Tanggal lokal (bukan UTC), format YYYY-MM-DD
export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const daysBetween = (a: string, b: string) =>
  Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);

interface PlantsData { catalog: PlantInfo[]; ids: string[]; done: Record<string, string> }

export function usePlants() {
  const toast = useToast();
  const { data, setData, loading, error } = useFetch<PlantsData>(async () => {
    const [catalog, mine] = await Promise.all([listPlantCatalog(), getMyPlants()]);
    return { catalog, ids: mine.plantIds, done: mine.done };
  }, []);

  const catalog = data?.catalog ?? [];
  const ids = data?.ids ?? [];
  const done = data?.done ?? {};
  const myPlants = ids.map((id) => catalog.find((p) => p.id === id)).filter((p): p is PlantInfo => !!p);
  const fail = (err: unknown) => toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");

  // Tambah / hapus tanaman. Tampilan berubah dulu, dibatalkan jika server menolak.
  const toggle = async (id: string) => {
    if (!data) return;
    const prev = data;
    const had = data.ids.includes(id);
    setData({
      ...data,
      ids: had ? data.ids.filter((x) => x !== id) : [...data.ids, id],
      done: had ? Object.fromEntries(Object.entries(data.done).filter(([k]) => !k.startsWith(`${id}:`))) : data.done,
    });
    try { await (had ? removePlant(id) : addPlant(id)); } catch (err) { setData(prev); fail(err); }
  };

  // Centang / batalkan tugas perawatan hari ini
  const toggleTask = async (plantId: string, taskId: string) => {
    if (!data) return;
    const prev = data;
    const key = `${plantId}:${taskId}`;
    const today = ymd();
    const wasDone = data.done[key] === today;
    const nextDone = { ...data.done };
    if (wasDone) delete nextDone[key]; else nextDone[key] = today;
    setData({ ...data, done: nextDone });
    try { await (wasDone ? clearTask(plantId, taskId) : markTask(plantId, taskId, today)); } catch (err) { setData(prev); fail(err); }
  };

  return {
    catalog, ids, myPlants, done, toggle, toggleTask,
    has: (id: string) => ids.includes(id),
    ready: !loading && !error && !!data,
    error,
  };
}
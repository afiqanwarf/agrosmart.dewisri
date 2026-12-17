import type { PlantInfo } from "../data/plants";
import { api } from "./api";

export async function listPlantCatalog(): Promise<PlantInfo[]> {
  return (await api<{ items: PlantInfo[] }>("/plants")).items;
}
export const getMyPlants = () => api<{ plantIds: string[]; done: Record<string, string> }>("/plants/mine");
export const addPlant = (id: string) => api<{ ok: true }>(`/plants/mine/${id}`, { method: "PUT" });
export const removePlant = (id: string) => api<{ ok: true }>(`/plants/mine/${id}`, { method: "DELETE" });
export const markTask = (plantId: string, taskId: string, date: string) =>
  api<{ ok: true }>(`/plants/mine/${plantId}/tasks/${taskId}`, { method: "PUT", body: { date } });
export const clearTask = (plantId: string, taskId: string) =>
  api<{ ok: true }>(`/plants/mine/${plantId}/tasks/${taskId}`, { method: "DELETE" });
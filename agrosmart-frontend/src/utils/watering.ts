import type { PlantInfo } from "../data/plants";

export type Sky = "rain" | "cloud" | "sun";
export interface WaterAdvice { count: number; slots: string[]; note: string }

const MORNING = "06.00–08.00";
const EVENING = "16.00–17.30";

// Aturan sederhana: hujan = tidak disiram, berawan = normal, cerah = pagi + sore
export function wateringAdvice(plant: PlantInfo, sky: Sky): WaterAdvice {
  if (sky === "rain") return { count: 0, slots: [], note: "Hujan: tidak perlu disiram. Pastikan air tidak menggenang." };
  if (sky === "sun") return { count: 2, slots: [MORNING, EVENING], note: "Cerah: tanah cepat kering, siram pagi dan sore." };
  return plant.baseWater === 2
    ? { count: 2, slots: [MORNING, EVENING], note: "Berawan: siram seperti biasa, pagi dan sore." }
    : { count: 1, slots: [MORNING], note: "Berawan: cukup siram sekali di pagi hari." };
}
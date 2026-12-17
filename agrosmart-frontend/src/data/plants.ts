// Daftar tanaman diambil dari server (tabel "plants"). File ini hanya berisi tipe datanya.
export type PlantIconKey = "flame" | "cherry" | "leaf" | "salad" | "carrot" | "bean" | "wheat" | "sprout" | "banana";

export interface PlantInfo {
  id: string; name: string; icon: PlantIconKey; color: string;
  baseWater: 1 | 2;        // jumlah siram normal per hari
  fertilizeEvery: number;  // interval pemupukan (hari)
  pestCheckEvery: number;  // interval cek hama (hari)
  tip: string;
}
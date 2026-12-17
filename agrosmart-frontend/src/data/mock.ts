import type { Forecast } from "../types";



export const forecast: Forecast[] = [
  { day: "Sen", icon: "rain", max: 24, min: 20 },
  { day: "Sel", icon: "cloud", max: 26, min: 21 },
  { day: "Rab", icon: "sun", max: 27, min: 22 },
  { day: "Kam", icon: "rain", max: 27, min: 22 },
];

export const user = { name: "Figs", role: "Anggota KWT Dewi Sri", articlesRead: 12, discussions: 3, achievements: 2 };

export interface Notif { id: number; title: string; text: string; time: string; unread: boolean; type: "weather" | "community" | "diagnosis" }
export const notifications: Notif[] = [
  { id: 1, type: "weather", title: "Peringatan hujan lebat", text: "Patikraja diprediksi hujan lebat sore ini. Amankan lahan dan saluran air.", time: "10 menit lalu", unread: true },
  { id: 2, type: "community", title: "PetaniMaju membalas diskusimu", text: "Rekomendasi pupuk untuk cabai di musim hujan…", time: "1 jam lalu", unread: true },
  { id: 3, type: "diagnosis", title: "Hasil diagnosis siap", text: "Tanaman Tomat: bercak hitam pada daun.", time: "Kemarin", unread: false },
];


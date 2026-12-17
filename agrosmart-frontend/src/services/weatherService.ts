import type { WeatherData } from "../types";
import { api } from "./api";

const PREF_KEY = "weather-location-pref";

export interface LocationPref {
  locationId?: string;
  lat?: number;
  lon?: number;
  label?: string;
}

export function getSavedLocationPref(): LocationPref {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (raw) return JSON.parse(raw) as LocationPref;
  } catch { /* ignore */ }
  return { locationId: "patikraja" };
}

export function saveLocationPref(pref: LocationPref) {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch { /* ignore */ }
}

export async function fetchWeather(pref: LocationPref = getSavedLocationPref()): Promise<WeatherData> {
  const params = new URLSearchParams();
  if (pref.lat !== undefined && pref.lon !== undefined) {
    params.set("lat", String(pref.lat));
    params.set("lon", String(pref.lon));
    if (pref.label) params.set("label", pref.label);
  } else {
    params.set("location", pref.locationId || "patikraja");
  }
  return api<WeatherData>(`/weather?${params.toString()}`);
}

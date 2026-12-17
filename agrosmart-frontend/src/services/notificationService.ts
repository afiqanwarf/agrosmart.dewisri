import type { NotificationsResponse } from "../types";
import { api } from "./api";
import { getSavedLocationPref } from "./weatherService";

export async function fetchNotifications(): Promise<NotificationsResponse> {
  const pref = getSavedLocationPref();
  const params = new URLSearchParams();
  if (pref.lat !== undefined && pref.lon !== undefined) {
    params.set("lat", String(pref.lat));
    params.set("lon", String(pref.lon));
    if (pref.label) params.set("label", pref.label);
  } else {
    params.set("location", pref.locationId || "patikraja");
  }
  return api<NotificationsResponse>(`/notifications?${params.toString()}`);
}

export function markNotificationsRead(keys: string[]) {
  return api<{ ok: true }>("/notifications/read", { method: "POST", body: { keys } });
}

export function dismissNotification(key: string) {
  return api<{ ok: true }>("/notifications/dismiss", { method: "POST", body: { key } });
}

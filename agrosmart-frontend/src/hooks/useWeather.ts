import { useCallback, useEffect, useState } from "react";
import { useToast } from "../components/ui/Toast";
import {
  fetchWeather,
  getSavedLocationPref,
  saveLocationPref,
  type LocationPref,
} from "../services/weatherService";
import type { WeatherData } from "../types";

export function useWeather() {
  const toast = useToast();
  const [pref, setPref] = useState<LocationPref>(getSavedLocationPref);
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (target: LocationPref) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchWeather(target);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat cuaca realtime.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(pref);
  }, [pref, load]);

  const selectLocation = (locationId: string) => {
    const next: LocationPref = { locationId };
    saveLocationPref(next);
    setPref(next);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast("Browser tidak mendukung deteksi lokasi GPS.", "error");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: LocationPref = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: "Lokasi GPS Saya",
        };
        saveLocationPref(next);
        setPref(next);
        toast("Lokasi GPS diperbarui");
      },
      () => {
        setLoading(false);
        toast("Izin lokasi ditolak atau GPS tidak aktif.", "error");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const refresh = () => load(pref);

  return { data, loading, error, pref, refresh, selectLocation, useMyLocation };
}

import { useEffect, useState } from "react";

// Mengambil data dari server saat halaman dibuka (dan setiap kali `deps` berubah).
export function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false; // abaikan hasil lama jika pengguna sudah pindah/ubah filter
    setLoading(true);
    setError("");
    fetcher()
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat data."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { data, setData, loading, error, reload: () => setTick((t) => t + 1) };
}

// Menunda nilai (dipakai untuk kolom cari, supaya tidak memanggil server di setiap ketukan)
export function useDebounce<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
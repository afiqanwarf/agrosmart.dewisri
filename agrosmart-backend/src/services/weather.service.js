import { HttpError } from "../utils/HttpError.js";

export const PRESET_LOCATIONS = [
  { id: "patikraja", name: "Patikraja, Banyumas", lat: -7.4567, lon: 109.2117 },
  { id: "purwokerto", name: "Purwokerto, Banyumas", lat: -7.4243, lon: 109.2396 },
  { id: "sokaraja", name: "Sokaraja, Banyumas", lat: -7.4606, lon: 109.2869 },
  { id: "baturraden", name: "Baturraden, Banyumas", lat: -7.3144, lon: 109.2286 },
  { id: "ajibarang", name: "Ajibarang, Banyumas", lat: -7.4114, lon: 109.0764 },
  { id: "wangon", name: "Wangon, Banyumas", lat: -7.5153, lon: 109.0519 },
  { id: "banyumas", name: "Kec. Banyumas, Banyumas", lat: -7.5169, lon: 109.2939 },
];

const DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

function mapWmoCode(code) {
  if (code === 0) return { label: "Cerah", icon: "sun" };
  if (code === 1 || code === 2) return { label: "Cerah Berawan", icon: "sun" };
  if (code === 3) return { label: "Berawan", icon: "cloud" };
  if (code >= 45 && code <= 48) return { label: "Berkabut", icon: "cloud" };
  if (code >= 51 && code <= 57) return { label: "Gerimis", icon: "rain" };
  if (code >= 61 && code <= 65) return { label: code === 65 ? "Hujan Lebat" : "Hujan Ringan", icon: "rain" };
  if (code >= 66 && code <= 67) return { label: "Hujan Dingin", icon: "rain" };
  if (code >= 80 && code <= 82) return { label: code === 82 ? "Hujan Deras" : "Hujan Lokal", icon: "rain" };
  if (code >= 95 && code <= 99) return { label: "Hujan Petir", icon: "rain" };
  return { label: "Berawan", icon: "cloud" };
}

function mapUvLabel(uv) {
  if (uv < 3) return "Rendah";
  if (uv < 6) return "Sedang";
  if (uv < 8) return "Tinggi";
  return "Sangat Tinggi";
}

function shortDayName(isoDate, index) {
  if (index === 0) return "Hari ini";
  const d = new Date(`${isoDate}T00:00:00+07:00`);
  return DAYS_ID[d.getDay()] ?? isoDate;
}

export async function getRealtimeWeather({ locationId, lat, lon, label }) {
  let target = PRESET_LOCATIONS.find((l) => l.id === locationId) ?? PRESET_LOCATIONS[0];
  if (lat !== undefined && lon !== undefined) {
    const nLat = Number(lat);
    const nLon = Number(lon);
    if (!Number.isFinite(nLat) || !Number.isFinite(nLon) || nLat < -90 || nLat > 90 || nLon < -180 || nLon > 180) {
      throw new HttpError(400, "Koordinat lokasi tidak valid.");
    }
    target = {
      id: "custom",
      name: (typeof label === "string" && label.trim().slice(0, 80)) || `Lokasi Saya (${nLat.toFixed(2)}, ${nLon.toFixed(2)})`,
      lat: nLat,
      lon: nLon,
    };
  }

  const key = `${target.lat.toFixed(2)},${target.lon.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return { ...hit.data, location: target };
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${target.lat}&longitude=${target.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max` +
    `&timezone=Asia%2FJakarta&forecast_days=4`;

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    if (hit) return { ...hit.data, location: target, stale: true };
    throw new HttpError(504, "Gagal mengambil data cuaca realtime. Coba lagi sebentar lagi.");
  }

  if (!res.ok) {
    if (hit) return { ...hit.data, location: target, stale: true };
    throw new HttpError(502, "Layanan cuaca sedang bermasalah.");
  }

  const raw = await res.json();
  const cur = raw.current ?? {};
  const daily = raw.daily ?? {};
  const curCond = mapWmoCode(Number(cur.weather_code ?? 3));
  const todayUv = Number(daily.uv_index_max?.[0] ?? 0);

  const forecast = (daily.time ?? []).map((dateStr, i) => {
    const cond = mapWmoCode(Number(daily.weather_code?.[i] ?? 3));
    return {
      date: dateStr,
      day: shortDayName(dateStr, i),
      icon: cond.icon,
      label: cond.label,
      max: Math.round(Number(daily.temperature_2m_max?.[i] ?? 28)),
      min: Math.round(Number(daily.temperature_2m_min?.[i] ?? 22)),
      rainChance: Math.round(Number(daily.precipitation_probability_max?.[i] ?? 0)),
    };
  });

  const payload = {
    location: target,
    locations: PRESET_LOCATIONS,
    updatedAt: new Date().toISOString(),
    source: "Open-Meteo Realtime",
    current: {
      temp: Math.round(Number(cur.temperature_2m ?? 26)),
      feelsLike: Math.round(Number(cur.apparent_temperature ?? cur.temperature_2m ?? 26)),
      humidity: Math.round(Number(cur.relative_humidity_2m ?? 80)),
      windKmh: Math.round(Number(cur.wind_speed_10m ?? 5)),
      uvIndex: Math.round(todayUv * 10) / 10,
      uvLabel: mapUvLabel(todayUv),
      icon: curCond.icon,
      label: curCond.label,
    },
    forecast,
  };

  cache.set(key, { at: Date.now(), data: payload });
  return payload;
}

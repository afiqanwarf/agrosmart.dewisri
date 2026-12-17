import { MapPin, RefreshCw } from "lucide-react";
import type { MouseEvent } from "react";
import { useWeather } from "../../hooks/useWeather";
import WeatherIcon from "./WeatherIcon";

export default function WeatherCard() {
  const { data, loading, error, refresh } = useWeather();

  const handleRefresh = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    refresh();
  };

  const today = data?.forecast?.[0];

  return (
    <div className="card weather-card">
      <div className="weather-loc">
        <MapPin size={16} />
        <span>{data?.location.name ?? "Patikraja, Banyumas"}</span>
        <button
          type="button"
          className="push icon-inline"
          onClick={handleRefresh}
          aria-label="Muat ulang cuaca"
          title="Muat ulang cuaca"
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} />
        </button>
      </div>

      {error && !data ? (
        <p className="meta" style={{ marginTop: 12 }}>{error}</p>
      ) : (
        <>
          <div className="weather-main">
            <div>
              <div className="temp">{data ? `${data.current.temp}°C` : "–°C"}</div>
              <b>{data?.current.label ?? (loading ? "Memuat…" : "–")}</b>
              <p className="meta">
                {today ? `↑ ${today.max}° ↓ ${today.min}°` : "Data cuaca realtime"}
              </p>
            </div>
            <WeatherIcon type={data?.current.icon ?? "cloud"} size={68} />
          </div>
          {data && (
            <div className="forecast">
              {data.forecast.map((f) => (
                <div key={f.date ?? f.day}>
                  <small>{f.day}</small>
                  <WeatherIcon type={f.icon} />
                  <small>{f.max}° / {f.min}°</small>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

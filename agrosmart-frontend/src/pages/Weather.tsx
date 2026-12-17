import { ArrowLeft, Droplets, LocateFixed, MapPin, RefreshCw, Sun, Wind } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PlantIcon from "../components/ui/PlantIcon";
import SectionHeader from "../components/ui/SectionHeader";
import WeatherIcon from "../components/ui/WeatherIcon";
import { usePlants } from "../hooks/usePlants";
import { useWeather } from "../hooks/useWeather";
import { wateringAdvice } from "../utils/watering";

export default function Weather() {
  const navigate = useNavigate();
  const { myPlants, ready, error: plantError } = usePlants();
  const { data, loading, error, pref, refresh, selectLocation, useMyLocation } = useWeather();
  const [selected, setSelected] = useState(0);

  const days = (data?.forecast ?? []).slice(0, 3);
  const day = days[selected] ?? days[0];
  const dayLabel = selected === 0 ? "Hari Ini" : (day?.day ?? "Hari Ini");
  const updatedText = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="page narrow detail">
      <div className="detail-bar">
        <button className="icon-btn plain" onClick={() => navigate(-1)} aria-label="Kembali"><ArrowLeft /></button>
        <b>Cuaca Pertanian</b>
        <button className="icon-btn plain" onClick={refresh} aria-label="Muat ulang" title="Muat ulang">
          <RefreshCw size={18} className={loading ? "spin" : ""} />
        </button>
      </div>

      <div className="loc-bar">
        <div className="loc-select" style={{ flex: 1, marginBottom: 0 }}>
          <MapPin size={16} />
          <select
            className="loc-dropdown"
            aria-label="Pilih lokasi"
            value={pref.lat !== undefined ? "custom" : (data?.location.id ?? pref.locationId ?? "patikraja")}
            onChange={(e) => {
              if (e.target.value !== "custom") selectLocation(e.target.value);
            }}
          >
            {pref.lat !== undefined && (
              <option value="custom">{data?.location.name ?? "Lokasi GPS Saya"}</option>
            )}
            {(data?.locations ?? [{ id: "patikraja", name: "Patikraja, Banyumas" }]).map((loc) => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>
        </div>
        <button type="button" className="icon-btn" onClick={useMyLocation} title="Gunakan lokasi GPS" aria-label="Gunakan lokasi GPS">
          <LocateFixed size={18} color="#1d6b35" />
        </button>
      </div>

      {error && !data ? (
        <div className="card result">
          {error} <button className="see-all" onClick={refresh}>Coba lagi</button>
        </div>
      ) : !data ? (
        <div className="card result">Memuat cuaca realtime…</div>
      ) : (
        <>
          <div className="card weather-big">
            <WeatherIcon type={data.current.icon} size={84} />
            <div>
              <div className="temp">{data.current.temp}°C</div>
              <b>{data.current.label}</b>
              <p className="meta">Terasa seperti {data.current.feelsLike}°C</p>
            </div>
          </div>

          <div className="card info-row">
            <div><Droplets size={20} color="#3b82c4" /><b>{data.current.humidity}%</b><small>Kelembapan</small></div>
            <div><Wind size={20} color="#3b82c4" /><b>{data.current.windKmh} km/jam</b><small>Angin</small></div>
            <div><Sun size={20} color="#f5a623" /><b>{data.current.uvLabel}</b><small>UV ({data.current.uvIndex})</small></div>
          </div>

          <SectionHeader title="Prakiraan 3 Hari ke Depan" />
          <div className="three">
            {days.map((f, i) => (
              <button key={f.date ?? f.day} className={`card day ${selected === i ? "on" : ""}`} onClick={() => setSelected(i)}>
                <b>{i === 0 ? "Hari ini" : f.day}</b>
                <WeatherIcon type={f.icon} size={26} />
                <small>{f.max}° / {f.min}°</small>
                {f.rainChance !== undefined && <small>Hujan {f.rainChance}%</small>}
              </button>
            ))}
          </div>
        </>
      )}

      <SectionHeader title={`Saran Penyiraman · ${dayLabel}`} />
      {!ready ? (
        <div className="card result">{plantError || "Memuat tanaman…"}</div>
      ) : myPlants.length === 0 ? (
        <div className="card result">Belum ada tanaman. <Link to="/tanaman" className="see-all">Tambah tanaman</Link></div>
      ) : (
        <div className="stack">
          {myPlants.map((p) => {
            const a = wateringAdvice(p, day?.icon ?? "cloud");
            return (
              <div key={p.id} className="card water-item">
                <PlantIcon plant={p} size={56} />
                <div>
                  <b>{p.name}</b>
                  <p className="water-count">{a.count === 0 ? "Tidak perlu disiram" : `${a.count}x sehari`}</p>
                  <div className="slots">{a.slots.map((s) => <span key={s} className="slot">{s}</span>)}</div>
                  <small>{a.note}</small>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="meta">
        Siram secukupnya sampai tanah lembap, jangan sampai tergenang.
        {updatedText ? ` Data realtime (${data?.source}) · Diperbarui pukul ${updatedText}.` : ""}
      </p>
    </div>
  );
}

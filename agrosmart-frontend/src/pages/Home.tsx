import { Bell, Camera, CheckCircle2, ChevronRight, Clock, CloudSun, Droplets, Flower2, Leaf, MapPin, PlayCircle, ScanLine, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/images/Logo Agrosmart.svg";
import ArticleCard from "../components/ui/ArticleCard";
import DiscussionCard from "../components/ui/DiscussionCard";
import SectionHeader from "../components/ui/SectionHeader";
import Thumb from "../components/ui/Thumb";
import WeatherCard from "../components/ui/WeatherCard";
import WeatherIcon from "../components/ui/WeatherIcon";
import { getPhoto } from "../components/ui/photos";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { useCarePlans } from "../hooks/useCarePlans";
import { useFetch } from "../hooks/useFetch";
import { daysBetween, usePlants, ymd } from "../hooks/usePlants";
import { useProfile } from "../hooks/useProfile";
import { useWeather } from "../hooks/useWeather";
import { listArticles } from "../services/articleService";
import { getHistory } from "../services/diagnosisService";
import { listDiscussions } from "../services/discussionService";
import { formatDate } from "../utils/time";

const quick = [
  { to: "/diagnosis", label: "Diagnosis Tanaman", icon: Leaf },
  { to: "/cuaca", label: "Cuaca Pertanian", icon: CloudSun },
  { to: "/perawatan", label: "Perawatan Tanaman", icon: Sprout },
  { to: "/tanaman", label: "Tanaman Saya", icon: Flower2 },
  { to: "/edukasi", label: "Edukasi", icon: PlayCircle, desktopOnly: true },
];

export default function Home() {
  const { user } = useAuth();
  const popular = useFetch(() => listDiscussions({ sort: "popular", limit: 3 }), [user?.id]);
  const recs = useFetch(() => listArticles({ limit: 3 }), [user?.id]);
  const history = useFetch(getHistory, [user?.id]);
  const { unreadCount } = useNotifications();
  const { profile } = useProfile();
  const weather = useWeather();
  const plants = usePlants();
  const carePlans = useCarePlans();

  const latestDiag = history.data?.[0];
  const today = ymd();

  // Hitung tugas perawatan rutin & penyakit yang perlu dikerjakan hari ini
  let dueCount = 0;
  for (const p of plants.myPlants) {
    const routine = [
      { id: "pupuk", every: p.fertilizeEvery },
      { id: "hama", every: p.pestCheckEvery },
      { id: "gulma", every: 7 },
    ];
    for (const t of routine) {
      const last = plants.done[`${p.id}:${t.id}`];
      if (!last || (last !== today && daysBetween(last, today) >= t.every)) dueCount++;
    }
  }
  for (const plan of carePlans.plans) {
    const elapsed = daysBetween(plan.startDate, today) + 1;
    if (elapsed > plan.durationDays) continue;
    for (const s of plan.steps) {
      const last = carePlans.lastDone(plan.id, s.id);
      if (!last || (last !== today && daysBetween(last, today) >= s.everyDays)) dueCount++;
    }
  }

  const totalMonitored = plants.myPlants.length + carePlans.plans.length;
  const heroPhoto = getPhoto("hero");
  const heroStyle = heroPhoto
    ? {
        backgroundImage: `linear-gradient(105deg, rgba(14, 54, 24, .92) 0%, rgba(18, 66, 29, .76) 52%, rgba(20, 70, 30, .24) 100%), url(${heroPhoto})`,
      }
    : undefined;

  return (
    <div className="home">
      <div className="home-left">
        <div className="mobile-only m-head">
          <div className="brand"><img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="brand-logo" /></div>
          <Link to="/notifikasi" className="bell" aria-label="Notifikasi">
            <Bell size={22} />
            {unreadCount > 0 && <span className="badge-dot">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </Link>
        </div>
        <div className="mobile-only greeting">
          <h1>Halo, {user?.name || profile.name}!</h1>
          <p>Mari wujudkan pertanian lebih cerdas bersama AgroSmart 👋</p>
        </div>

        <section className="hero" style={heroStyle}>
          <span className="hero-badge"><Sprout size={13} /> KWT Dewi Sri Patikraja</span>
          <h1>Pertanian Cerdas untuk Masa Depan</h1>
          <p>Dapatkan tips, prediksi cuaca, dan solusi pertanian di satu tempat.</p>
          <Link to="/edukasi" className="btn-white">Jelajahi Sekarang <ChevronRight size={16} /></Link>
        </section>

        <div className="quick">
          {quick.map(({ to, label, icon: Icon, desktopOnly }) => (
            <Link key={to} to={to} className={`quick-item ${desktopOnly ? "desktop-only" : ""}`}>
              <span className="quick-icon"><Icon size={22} /></span>
              <span>{label}</span>
              <ChevronRight size={16} className="desktop-only push" />
            </Link>
          ))}
        </div>

        <SectionHeader title="Rekomendasi untuk Anda" to="/edukasi" />
        <div className="grid-3 desktop-only">
          {recs.data?.map((a) => <ArticleCard key={a.id} a={a} />)}
        </div>
        <div className="mobile-only">
          <div className="stack">
            {recs.data?.slice(0, 2).map((a) => <ArticleCard key={a.id} a={a} variant="row" />)}
          </div>
        </div>

        {/* Ringkasan Cuaca & Perawatan Hari Ini khusus tampilan HP */}
        <section className="mobile-only">
          <SectionHeader title="Ringkasan Hari Ini" to="/perawatan" />
          <div className="home-mobile-grid">
            <Link to="/cuaca" className="card m-summary-card">
              <div className="m-summary-top">
                <span className="m-summary-loc"><MapPin size={13} /> {weather.data?.location.name.split(",")[0] ?? "Patikraja"}</span>
                <WeatherIcon type={weather.data?.current.icon ?? "cloud"} size={24} />
              </div>
              <b className="m-summary-val">{weather.data ? `${weather.data.current.temp}°C` : "–°C"}</b>
              <small>{weather.data?.current.label ?? "Memuat cuaca…"}</small>
              {weather.data && (
                <span className="m-summary-foot"><Droplets size={12} /> Lembap {weather.data.current.humidity}%</span>
              )}
            </Link>

            <Link to="/perawatan" className="card m-summary-card">
              <div className="m-summary-top">
                <span className="m-summary-loc"><Sprout size={13} /> Perawatan</span>
                <span className={`m-care-badge ${dueCount > 0 ? "warn" : "ok"}`} aria-hidden="true">
                  {dueCount > 0 ? <Clock size={14} /> : totalMonitored > 0 ? <CheckCircle2 size={14} /> : <Sprout size={14} />}
                </span>
              </div>
              <b className="m-summary-val">
                {totalMonitored === 0 ? "Belum Ada" : dueCount > 0 ? `${dueCount} Tugas` : "Selesai"}
              </b>
              <small>
                {totalMonitored === 0
                  ? "Tambah tanaman untuk jadwal"
                  : dueCount > 0
                  ? "Perlu dicek hari ini"
                  : "Semua tanaman terawat"}
              </small>
              <span className="m-summary-foot">
                <Leaf size={12} /> {totalMonitored === 0 ? "Mulai pantau" : `${totalMonitored} tanaman aktif`}
              </span>
            </Link>
          </div>
        </section>

        <section>
          <SectionHeader title="Riwayat Diagnosis" to="/diagnosis" />
          {history.loading && !history.data ? (
            <div className="card result">Memuat riwayat diagnosis…</div>
          ) : latestDiag ? (
            <Link to={`/diagnosis/hasil?id=${latestDiag.id}`} state={{ result: latestDiag }} className="card history">
              {latestDiag.photo ? (
                <img src={latestDiag.photo} alt={latestDiag.plant} className="hist-thumb" style={{ objectFit: "cover" }} />
              ) : (
                <Thumb kind="tomato" className="hist-thumb" />
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <h3>{latestDiag.plant}</h3>
                <p className="meta">{latestDiag.createdAt ? formatDate(latestDiag.createdAt) : "Baru saja"}</p>
                <p className="hist-disease">{latestDiag.disease}</p>
              </div>
              <span className={latestDiag.healthy ? "pill-ok" : "pill-warn"}>
                {latestDiag.healthy ? "Sehat" : `${latestDiag.confidence}%`}
              </span>
              <ChevronRight className="hist-arrow" />
            </Link>
          ) : (
            <Link to="/diagnosis" className="card history-empty">
              <span className="history-empty-ico" aria-hidden="true">
                <ScanLine size={24} />
              </span>
              <div className="history-empty-copy">
                <b>Ayo scan tanamanmu sekarang!</b>
                <small>Deteksi penyakit daun & dapatkan jadwal perawatannya.</small>
              </div>
              <span className="btn-green sm history-empty-cta">
                <Camera size={15} /> Mulai Scan
              </span>
            </Link>
          )}
        </section>
      </div>

      <aside className="home-right desktop-only">
        <Link to="/cuaca"><WeatherCard /></Link>
        <div className="card side-card">
          <SectionHeader title="Diskusi Populer" to="/komunitas" />
          <div className="side-disc-list">
            {popular.data?.map((d) => <DiscussionCard key={d.id} d={d} />)}
            {!popular.loading && popular.data?.length === 0 && <p className="meta">Belum ada diskusi.</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}

import { CheckCircle2, CloudSun, Droplets, ScanLine, Sprout } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/Logo Agrosmart.svg";

interface Props {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
}

const SLIDE_MS = 4200;

const SLIDES = [
  {
    icon: ScanLine,
    titleLead: "Pusat Cerdas untuk",
    titleAccent: "Kesehatan Tanaman Anda",
    desc: "Deteksi penyakit tanaman lewat foto AI, pantau cuaca lokal realtime, dan kelola perawatan rutin dalam satu aplikasi.",
  },
  {
    icon: CloudSun,
    titleLead: "Pantau Cuaca Lokal,",
    titleAccent: "Cegah Risiko Lebih Awal",
    desc: "Prakiraan cuaca Patikraja membantu menentukan waktu terbaik menyiram, memupuk, dan mencegah serangan jamur.",
  },
  {
    icon: Sprout,
    titleLead: "Jadwal Teratur untuk",
    titleAccent: "Panen Lebih Optimal",
    desc: "Catat perkembangan tiap tanaman KWT Dewi Sri dan dapatkan pengingat perawatan harian secara berkala.",
  },
];

export default function AuthShell({ mode, title, subtitle, children }: Props) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = SLIDES[slide];
  const SlideIcon = current.icon;

  return (
    <div className="auth-page">
      <div className="card auth-shell">
        <div className="auth-panel">
          <div className="auth-brand-row">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="auth-brand-logo" />
          </div>

          {/* Ilustrasi vektor animasi bersih untuk tampilan mobile */}
          <div className="auth-mobile-vector" aria-hidden="true">
            <svg viewBox="0 0 220 118" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="110" cy="64" rx="76" ry="44" fill="#EDF7F0" />
              <circle cx="110" cy="60" r="40" fill="#DCF0E2" />
              <circle cx="174" cy="30" r="14" fill="#FFF4D6" className="vec-sun" />
              <circle cx="174" cy="30" r="8" fill="#FBBF24" className="vec-sun" />
              <path
                d="M46 34C46 34 54 44 54 50C54 54.4 50.4 58 46 58C41.6 58 38 54.4 38 50C38 44 46 34 46 34Z"
                fill="#5BB885"
                className="vec-drop"
              />
              <rect x="76" y="20" width="68" height="82" rx="14" fill="#FFFFFF" stroke="#CBE3D2" strokeWidth="2" />
              <rect x="98" y="26" width="24" height="3.5" rx="1.75" fill="#D5E8DA" />
              <g className="vec-plant">
                <path d="M110 86V52" stroke="#1D6B35" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M110 66C97 66 90 56 91 45C102 45 110 53 110 66Z" fill="#2E9650" />
                <path d="M110 58C123 58 130 48 129 37C118 37 110 45 110 58Z" fill="#4BB56E" />
              </g>
              <path d="M95 86H125" stroke="#1D6B35" strokeWidth="3" strokeLinecap="round" />
              <g className="vec-scan">
                <rect x="82" y="42" width="56" height="2.5" rx="1.25" fill="#1D6B35" fillOpacity="0.85" />
                <rect x="82" y="44" width="56" height="10" fill="url(#scanGrad)" />
              </g>
              <circle cx="155" cy="78" r="11" fill="#1D6B35" className="vec-badge" />
              <path d="M150.5 78L153.5 81L159.5 75" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="scanGrad" x1="110" y1="44" x2="110" y2="54" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2E9650" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#2E9650" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="auth-panel-body">
            <div className="auth-head">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>

            <div className="auth-tabs" role="tablist" aria-label="Pilih mode akun">
              <Link to="/masuk" className={`auth-tab ${mode === "login" ? "on" : ""}`}>Masuk</Link>
              <Link to="/daftar" className={`auth-tab ${mode === "register" ? "on" : ""}`}>Daftar</Link>
            </div>

            {children}
          </div>

          <footer className="auth-legal">
            © 2026 AgroSmart · KWT Dewi Sri Patikraja
          </footer>
        </div>

        <aside
          className="auth-visual"
          aria-label="Ringkasan fitur AgroSmart"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="auth-showcase-stage">
            {/* Kartu 1: Diagnosis AI */}
            <div
              className={`auth-mini-card card-diag ${slide === 0 ? "is-focus" : "is-back"}`}
              onClick={() => setSlide(0)}
            >
              <div className="mini-head">
                <span>Diagnosis AI</span>
                <span className="mini-pill ok">Terdeteksi</span>
              </div>
              <div className="mini-diag-row">
                <svg viewBox="0 0 44 44" className="mini-ring" aria-hidden="true">
                  <circle cx="22" cy="22" r="17" className="mini-ring-bg" />
                  <circle cx="22" cy="22" r="17" className="mini-ring-fg" />
                </svg>
                <div>
                  <b>94% Akurat</b>
                  <small>Bercak Daun · Cabai</small>
                </div>
              </div>
              <div className="mini-bars">
                <span>Panduan Perawatan</span>
                <b>Siap 14 hari</b>
              </div>
            </div>

            {/* Kartu 2: Cuaca Pertanian */}
            <div
              className={`auth-mini-card card-weather ${slide === 1 ? "is-focus" : "is-back"}`}
              onClick={() => setSlide(1)}
            >
              <div className="mini-head">
                <span>Patikraja</span>
                <CloudSun size={15} className="mini-ico" />
              </div>
              <div className="mini-temp">
                <b>28°C</b>
                <small>Cerah Berawan</small>
              </div>
              <div className="mini-meter">
                <div className="mini-meter-fill" style={{ width: "74%" }} />
              </div>
              <div className="mini-bars">
                <span><Droplets size={11} /> Lembap 74%</span>
                <span className="mini-tag">Aman Semprot</span>
              </div>
            </div>

            {/* Kartu 3: Perawatan Berkala */}
            <div
              className={`auth-mini-card card-care ${slide === 2 ? "is-focus" : "is-back"}`}
              onClick={() => setSlide(2)}
            >
              <div className="mini-head">
                <span>Perawatan Berkala</span>
                <span className="mini-pill">Hari ini</span>
              </div>
              <div className="mini-care-list">
                <div><CheckCircle2 size={13} /> <span>Siram Pagi · Cabai</span></div>
                <div><CheckCircle2 size={13} /> <span>Cek Daun · Tomat</span></div>
              </div>
              <div className="mini-meter">
                <div className="mini-meter-fill" style={{ width: "80%" }} />
              </div>
            </div>
          </div>

          <div className="auth-visual-bottom">
            <div key={slide} className="auth-visual-copy">
              <div className="auth-visual-badge">
                <SlideIcon size={20} />
              </div>
              <h2>
                {current.titleLead} <span>{current.titleAccent}</span>
              </h2>
              <p>{current.desc}</p>
            </div>
            <div className="auth-slide-dots" role="tablist" aria-label="Sorotan fitur">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.titleAccent}
                  type="button"
                  className={`${idx === slide ? "on" : ""} ${paused ? "paused" : ""}`}
                  onClick={() => setSlide(idx)}
                  aria-label={`Sorotan ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { CheckCircle2, CloudSun, Droplets, Leaf, ScanLine, Sprout } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/Logo Agrosmart.svg";

interface Props {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
}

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
  const current = SLIDES[slide];
  const SlideIcon = current.icon;

  return (
    <div className="auth-page">
      <div className="card auth-shell">
        <div className="auth-panel">
          <div className="auth-brand-row">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="auth-brand-logo" />
          </div>

          <div className="auth-mobile-showcase">
            <div className="auth-mobile-illus" aria-hidden="true">
              <span className="auth-illus-ring">
                <Leaf size={22} />
              </span>
              <span className="auth-illus-chip top"><ScanLine size={12} /> AI</span>
              <span className="auth-illus-chip bot"><CloudSun size={12} /> 28°C</span>
            </div>
            <div className="auth-mobile-copy">
              <b>Pertanian Cerdas Dewi Sri</b>
              <p>Diagnosis penyakit AI, pantau cuaca realtime, dan jadwal perawatan rutin kebun Anda.</p>
            </div>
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

        <aside className="auth-visual" aria-label="Ringkasan fitur AgroSmart">
          <div className="auth-showcase-stage">
            {/* Kartu 1: Diagnosis AI */}
            <div
              className={`auth-mini-card card-diag ${slide === 0 ? "is-focus" : ""}`}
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
              className={`auth-mini-card card-weather ${slide === 1 ? "is-focus" : ""}`}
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
              className={`auth-mini-card card-care ${slide === 2 ? "is-focus" : ""}`}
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
            <div className="auth-visual-badge">
              <SlideIcon size={20} />
            </div>
            <h2>
              {current.titleLead} <span>{current.titleAccent}</span>
            </h2>
            <p>{current.desc}</p>
            <div className="auth-slide-dots" role="tablist" aria-label="Sorotan fitur">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.titleAccent}
                  type="button"
                  className={idx === slide ? "on" : ""}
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

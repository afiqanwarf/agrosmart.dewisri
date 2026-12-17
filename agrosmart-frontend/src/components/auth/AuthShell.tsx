import { CloudSun, ScanLine, Sprout } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/Logo Agrosmart.svg";
import { getPhoto } from "../ui/photos";

interface Props {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthShell({ mode, title, subtitle, children }: Props) {
  const heroPhoto = getPhoto("hero");
  const visualStyle = heroPhoto
    ? {
        backgroundImage: `linear-gradient(160deg, rgba(16, 62, 28, .86) 15%, rgba(20, 82, 38, .68) 65%, rgba(16, 62, 28, .92)), url(${heroPhoto})`,
      }
    : undefined;

  const pageStyle = heroPhoto
    ? { backgroundImage: `url(${heroPhoto})` }
    : undefined;

  return (
    <div className="auth-page" style={pageStyle}>
      <div className="auth-backdrop" aria-hidden="true" />
      <div className="card auth-shell">
        <aside className="auth-visual" style={visualStyle}>
          <div className="auth-visual-brand">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" />
          </div>

          <div className="auth-visual-copy">
            <h2>Pertanian Cerdas dalam Satu Genggaman</h2>
            <p>Deteksi penyakit tanaman lewat foto, pantau cuaca realtime, dan atur jadwal perawatan berkala.</p>
          </div>

          <div className="auth-visual-pills">
            <span><ScanLine size={15} /> Diagnosis Penyakit AI</span>
            <span><CloudSun size={15} /> Cuaca Pertanian Realtime</span>
            <span><Sprout size={15} /> Perawatan Berkala</span>
          </div>
        </aside>

        <div className="auth-panel">
          <div className="auth-mobile-brand">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" />
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Pilih mode akun">
            <Link to="/masuk" className={`auth-tab ${mode === "login" ? "on" : ""}`}>Masuk</Link>
            <Link to="/daftar" className={`auth-tab ${mode === "register" ? "on" : ""}`}>Daftar</Link>
          </div>

          <div className="auth-head">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}

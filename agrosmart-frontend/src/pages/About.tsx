import logo from "../assets/images/Logo Agrosmart.svg";
import PageHeader from "../components/ui/PageHeader";

export default function About() {
  return (
    <div className="page narrow">
      <PageHeader title="Tentang AgroSmart" />
      <div className="card block about">
        <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="about-logo" />
        <p>Aplikasi pendamping pertanian untuk KWT Dewi Sri Patikraja: diagnosis tanaman AI, saran penyiraman, jadwal perawatan, edukasi, dan komunitas.</p>
        <small>Versi 1.0</small>
      </div>
      <div className="card block">
        <h3>Sumber data</h3>
        <p>Diagnosis penyakit tanaman oleh Google Gemini AI. Prakiraan cuaca realtime dari Open-Meteo.</p>
      </div>
    </div>
  );
}

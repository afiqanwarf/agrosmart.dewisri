import { CalendarDays, Sprout, Wheat } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/ui/PageHeader";

// Data dummy per tanaman. Nanti diganti hasil model/API backend.
const crops: Record<string, { yieldPerHa: number; days: number }> = {
  Padi: { yieldPerHa: 5.5, days: 110 },
  Cabai: { yieldPerHa: 12, days: 100 },
  Tomat: { yieldPerHa: 20, days: 90 },
  Jagung: { yieldPerHa: 6, days: 100 },
};

export default function HarvestPrediction() {
  const [crop, setCrop] = useState("Padi");
  const [area, setArea] = useState("1");
  const [plantDate, setPlantDate] = useState("");
  const [result, setResult] = useState<{ ton: number; date: string } | null>(null);

  const handleCalculate = () => {
    const c = crops[crop];
    const d = new Date(plantDate);
    d.setDate(d.getDate() + c.days);
    setResult({
      ton: Math.round(c.yieldPerHa * Number(area) * 10) / 10,
      date: d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
    });
  };

  return (
    <div className="page narrow">
      <PageHeader title="Prediksi Panen" />
      <div className="card form-card">
        <label className="label">Jenis tanaman</label>
        <div className="chips">
          {Object.keys(crops).map((c) => <button key={c} className={`chip ${crop === c ? "on" : ""}`} onClick={() => setCrop(c)}>{c}</button>)}
        </div>
        <label className="label">Luas lahan (hektar)</label>
        <input className="field" type="number" min="0.1" step="0.1" value={area} onChange={(e) => setArea(e.target.value)} />
        <label className="label">Tanggal tanam</label>
        <input className="field" type="date" value={plantDate} onChange={(e) => setPlantDate(e.target.value)} />
        <button className="btn-green full" disabled={!plantDate || !Number(area)} onClick={handleCalculate}>Hitung Prediksi</button>
      </div>
      {result && (
        <div className="card result-grid">
          <div><Wheat color="#1d6b35" /><small>Estimasi hasil panen</small><b>{result.ton} ton</b></div>
          <div><CalendarDays color="#1d6b35" /><small>Perkiraan tanggal panen</small><b>{result.date}</b></div>
          <p className="meta"><Sprout size={14} /> Perkiraan sementara (data contoh). Akan diganti model prediksi.</p>
        </div>
      )}
    </div>
  );
}
